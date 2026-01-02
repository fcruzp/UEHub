import os
import json
import subprocess
import shutil
import uuid
import time
from typing import List, Optional
from fastapi import FastAPI, HTTPException, BackgroundTasks, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session
import models

app = FastAPI()

# Create thumbnails directory if not exists
THUMBNAILS_DIR = os.path.join(os.getcwd(), "thumbnails")
if not os.path.exists(THUMBNAILS_DIR):
    os.makedirs(THUMBNAILS_DIR)

# Mount thumbnails directory to serve images
app.mount("/api/thumbnails", StaticFiles(directory=THUMBNAILS_DIR), name="thumbnails")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Database
models.init_db()

# Dependency for DB session
def get_db():
    db = models.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Pydantic Schemas ---
class ScanRequest(BaseModel):
    paths: List[str]
    clear_first: Optional[bool] = False

class LaunchRequest(BaseModel):
    project_path: str
    engine_path: Optional[str] = None

class TaskUpdate(BaseModel):
    title: str
    description: Optional[str] = None
    status: str
    progress: float

# --- State for Scanning Logs ---
scan_logs = []
is_scanning = False

# --- Helper Functions ---
def get_thumbnail_path(project_root: str, project_name: str) -> Optional[str]:
    # Priority 1: {ProjectName}.png in root
    root_png = os.path.join(project_root, f"{project_name}.png")
    if os.path.exists(root_png):
        return root_png
    
    # Priority 2: Most recent PNG in Saved/AutoScreenshot or Saved/
    saved_dir = os.path.join(project_root, "Saved")
    if os.path.exists(saved_dir):
        png_files = []
        for root, dirs, files in os.walk(saved_dir):
            for f in files:
                if f.lower().endswith('.png'):
                    png_files.append(os.path.join(root, f))
        if png_files:
            # Sort by modification time
            png_files.sort(key=os.path.getmtime, reverse=True)
            return png_files[0]
            
    return None

def scan_worker(paths: List[str], clear_first: bool = False):
    global is_scanning, scan_logs
    is_scanning = True
    scan_logs = ["Iniciando motor de búsqueda...", f"Analizando {len(paths)} rutas configuradas."]
    
    db = models.SessionLocal()
    
    try:
        if clear_first:
            scan_logs.append("Limpiando base de datos antes del escaneo...")
            db.query(models.Project).delete()
            db.commit()
            scan_logs.append("Base de datos limpia.")

        found_ids = []
        for base_path in paths:
            if not os.path.exists(base_path):
                scan_logs.append(f"ERROR: Ruta no encontrada: {base_path}")
                continue
                
            scan_logs.append(f"Escaneando: {base_path}")
            
            for root, dirs, files in os.walk(base_path):
                # Optimization: Don't go deep into Saved or Intermediate
                if "Intermediate" in root or "Saved" in root or "Binaries" in root:
                    continue
                    
                for file in files:
                    if file.endswith(".uproject"):
                        uproject_path = os.path.join(root, file)
                        project_name = os.path.splitext(file)[0]
                        scan_logs.append(f"FOUND: {file}")
                        
                        try:
                            with open(uproject_path, 'r', encoding='utf-8') as f:
                                data = json.load(f)
                            
                            # Create or update project
                            project_id = str(uuid.uuid5(uuid.NAMESPACE_URL, uproject_path))
                            db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
                            
                            if not db_project:
                                db_project = models.Project(id=project_id, path=uproject_path)
                                db.add(db_project)
                            
                            # Always update metadata from file
                            db_project.description = data.get("Description")
                            
                            db_project.name = project_name
                            db_project.path = uproject_path # Update path in case it changed (but ID is based on path, so this is mostly for consistency)
                            db_project.file_version = data.get("FileVersion")
                            db_project.engine_association = str(data.get("EngineAssociation"))
                            db_project.category = data.get("Category")
                            
                            # Handle Thumbnail: Copy to local thumbnails folder
                            original_thumb = get_thumbnail_path(root, project_name)
                            if original_thumb:
                                extension = os.path.splitext(original_thumb)[1]
                                target_thumb_name = f"{project_id}{extension}"
                                target_thumb_path = os.path.join(THUMBNAILS_DIR, target_thumb_name)
                                try:
                                    shutil.copy2(original_thumb, target_thumb_path)
                                    # Add timestamp to URL to bust browser cache
                                    timestamp = int(time.time())
                                    db_project.thumbnail = f"http://localhost:5000/api/thumbnails/{target_thumb_name}?t={timestamp}"
                                    scan_logs.append(f"Actualizada miniatura: {project_name}")
                                except Exception as thumb_err:
                                    scan_logs.append(f"AVISO: No se pudo copiar miniatura para {project_name}: {str(thumb_err)}")
                            
                            # Internal Plugins
                            db.query(models.ProjectPlugin).filter(models.ProjectPlugin.project_id == project_id).delete()
                            for p in data.get("Plugins", []):
                                plugin = models.ProjectPlugin(
                                    project_id=project_id,
                                    name=p.get("Name"),
                                    enabled=p.get("Enabled", True),
                                    marketplace_url=p.get("MarketplaceURL")
                                )
                                db.add(plugin)
                                
                            # Content Folder Inventory
                            content_path = os.path.join(root, "Content")
                            if os.path.exists(content_path):
                                db.query(models.ProjectAsset).filter(models.ProjectAsset.project_id == project_id).delete()
                                # Top-level folders in Content/
                                subfolders = [f for f in os.listdir(content_path) if os.path.isdir(os.path.join(content_path, f))]
                                for sf in subfolders:
                                    if sf not in ["Collections", "Developers"]: # Skip standard ones if needed
                                        asset = models.ProjectAsset(project_id=project_id, folder_name=sf)
                                        db.add(asset)
                            
                            db.commit()
                            found_ids.append(project_id)
                            scan_logs.append(f"Sincronizado: {project_name}")
                            
                        except Exception as e:
                            scan_logs.append(f"ERROR procesando {file}: {str(e)}")
                                
        # Optional: Purge projects that were not found during this scan (if not clear_first)
        # This acts as a "Clean Sync"
        if not clear_first and found_ids:
            all_projects = db.query(models.Project).all()
            for p in all_projects:
                if p.id not in found_ids:
                    # Double check if file exists, if not, delete
                    if not os.path.exists(p.path):
                        scan_logs.append(f"PURGE: Eliminando proyecto no encontrado en disco: {p.name}")
                        db.delete(p)
            db.commit()

    except Exception as e:
        scan_logs.append(f"CRITICAL ERROR en el motor de búsqueda: {str(e)}")
                            
    finally:
        is_scanning = False
        scan_logs.append("--- ESCANEO FINALIZADO ---")
        db.close()

# --- API Endpoints ---

@app.get("/api/projects")
def get_projects(db: Session = Depends(get_db)):
    projects = db.query(models.Project).all()
    result = []
    for p in projects:
        proj_dict = {
            "id": p.id,
            "name": p.name,
            "path": p.path,
            "uprojectData": {
                "FileVersion": p.file_version,
                "EngineAssociation": p.engine_association,
                "Category": p.category,
                "Description": p.description,
                "Plugins": [{"Name": pl.name, "Enabled": pl.enabled} for pl in p.plugins]
            },
            "thumbnail": p.thumbnail,
            "genre": p.genre or "Undefined",
            "customMetadata": {
                "status": p.status,
                "tags": p.tags or [],
                "version": p.version,
                "lastOpened": p.last_opened,
                "assets": [a.folder_name for a in p.assets]
            },
            "tasks": [
                {"id": t.id, "title": t.title, "description": t.description, "status": t.status, "progress": t.progress} 
                for t in p.tasks
            ]
        }
        result.append(proj_dict)
    return result

@app.put("/api/projects/{project_id}")
def update_project_metadata(project_id: str, data: dict, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Update only specific custom metadata fields
    if "genre" in data: project.genre = data["genre"]
    if "customMetadata" in data:
        cm = data["customMetadata"]
        if "status" in cm: project.status = cm["status"]
        if "version" in cm: project.version = cm["version"]
        if "tags" in cm: project.tags = cm["tags"]
        if "lastOpened" in cm: project.last_opened = cm["lastOpened"]
    
    db.commit()
    return {"status": "ok"}

@app.post("/api/scan")
def start_scan(request: ScanRequest, background_tasks: BackgroundTasks):
    if is_scanning:
        raise HTTPException(status_code=400, detail="Scan already in progress")
    background_tasks.add_task(scan_worker, request.paths, request.clear_first)
    return {"message": "Scan started"}

@app.delete("/api/projects")
def clear_all_projects(db: Session = Depends(get_db)):
    try:
        db.query(models.Project).delete()
        db.commit()
        return {"status": "ok", "message": "All projects deleted"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/projects/purge")
def purge_missing_projects(db: Session = Depends(get_db)):
    projects = db.query(models.Project).all()
    purged = []
    for p in projects:
        if not os.path.exists(p.path):
            purged.append(p.name)
            db.delete(p)
    db.commit()
    return {"status": "ok", "purged": purged}

@app.get("/api/scan/logs")
def get_scan_logs():
    return {"logs": scan_logs, "is_completed": not is_scanning}

@app.post("/api/launch")
def launch_editor(request: LaunchRequest):
    if not os.path.exists(request.project_path):
        raise HTTPException(status_code=404, detail=f"Project file not found at: {request.project_path}")
        
    try:
        engine_exe = request.engine_path
        
        # If engine path is provided, try to find the actual executable
        if engine_exe:
            if os.path.isdir(engine_exe):
                # Try to find common locations relative to root
                for rel_path in [
                    "Engine/Binaries/Win64/UnrealEditor.exe",
                    "Engine/Binaries/Win64/UE4Editor.exe",
                    "Binaries/Win64/UnrealEditor.exe",
                    "Binaries/Win64/UE4Editor.exe"
                ]:
                    test_path = os.path.join(engine_exe, rel_path)
                    if os.path.exists(test_path):
                        engine_exe = test_path
                        break
            
            # If still points to a non-existent file, try alternative name
            if not os.path.exists(engine_exe):
                if "UnrealEditor.exe" in engine_exe:
                    alt = engine_exe.replace("UnrealEditor.exe", "UE4Editor.exe")
                    if os.path.exists(alt): engine_exe = alt
                elif "UE4Editor.exe" in engine_exe:
                    alt = engine_exe.replace("UE4Editor.exe", "UnrealEditor.exe")
                    if os.path.exists(alt): engine_exe = alt

        # Final check and launch
        if engine_exe and os.path.exists(engine_exe) and not os.path.isdir(engine_exe):
            print(f"Launching with explicit engine: {engine_exe}")
            subprocess.Popen([engine_exe, request.project_path], start_new_session=True)
        else:
            print(f"Launching with OS association for: {request.project_path}")
            os.startfile(request.project_path)
            
        return {"message": "Launching..."}
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Launch Error: {error_details}")
        raise HTTPException(status_code=500, detail=f"Failed to launch: {str(e)}")

@app.get("/api/settings")
def get_settings(db: Session = Depends(get_db)):
    settings_db = db.query(models.Setting).all()
    return {s.key: s.value for s in settings_db}

@app.post("/api/open-external")
def open_external(request: dict):
    file_path = request.get("path")
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        # Use notepad specifically as requested
        subprocess.Popen(["notepad.exe", file_path])
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/settings/{key}")
def save_setting(key: str, value: dict, db: Session = Depends(get_db)):
    setting = db.query(models.Setting).filter(models.Setting.key == key).first()
    if not setting:
        setting = models.Setting(key=key, value=value)
        db.add(setting)
    else:
        setting.value = value
    db.commit()
    return {"status": "ok"}

# --- Task Endpoints ---
@app.get("/api/projects/{project_id}/tasks")
def get_project_tasks(project_id: str, db: Session = Depends(get_db)):
    tasks = db.query(models.Task).filter(models.Task.project_id == project_id).all()
    return tasks

@app.post("/api/projects/{project_id}/tasks")
def create_task(project_id: str, task_data: TaskUpdate, db: Session = Depends(get_db)):
    task_id = str(uuid.uuid4())
    new_task = models.Task(
        id=task_id,
        project_id=project_id,
        title=task_data.title,
        description=task_data.description,
        status=task_data.status,
        progress=task_data.progress,
        created_at=time.strftime("%Y-%m-%d")
    )
    db.add(new_task)
    db.commit()
    return new_task

@app.put("/api/tasks/{task_id}")
def update_task(task_id: str, task_data: TaskUpdate, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task.title = task_data.title
    task.description = task_data.description
    task.status = task_data.status
    task.progress = task_data.progress
    db.commit()
    return task

# --- User Endpoints ---
@app.get("/api/users")
def get_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return [{"id": u.id, "username": u.username, "role": u.role, "avatar": u.avatar} for u in users]

@app.post("/api/users")
def create_user(user_data: dict, db: Session = Depends(get_db)):
    new_user = models.User(
        username=user_data.get("username"),
        password=user_data.get("password", "admin"),
        role=user_data.get("role", "developer"),
        avatar=user_data.get("avatar")
    )
    db.add(new_user)
    db.commit()
    return {"id": new_user.id, "username": new_user.username}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)

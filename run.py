import subprocess
import sys
import os
import time
import webbrowser
from pathlib import Path

def get_python_executable():
    """Returns the path to the python executable inside .venv if it exists."""
    cwd = Path.cwd()
    venv_dir = cwd / ".venv"
    
    if venv_dir.exists():
        # Windows
        win_python = venv_dir / "Scripts" / "python.exe"
        if win_python.exists():
            return str(win_python)
        
        # Unix/macOS
        unix_python = venv_dir / "bin" / "python"
        if unix_python.exists():
            return str(unix_python)
            
    return sys.executable

def install_dependencies():
    python_exe = get_python_executable()
    print(f"--- Usando intérprete: {python_exe} ---")
    
    print("--- Instalando dependencias del Backend... ---")
    subprocess.check_call([python_exe, "-m", "pip", "install", "fastapi", "uvicorn", "sqlalchemy", "pydantic"])
    
    print("--- Instalando dependencias del Frontend (NPM)... ---")
    try:
        subprocess.check_call(["npm", "install"], shell=True, cwd=os.getcwd())
    except Exception as e:
        print(f"Error al ejecutar npm install: {e}")
        print("Asegúrate de tener Node.js y NPM instalados.")

def run_stack():
    python_exe = get_python_executable()
    
    # 1. Start Backend in separate process
    print(f"--- Iniciando Backend con: {python_exe} ---")
    backend = subprocess.Popen([python_exe, "server.py"], cwd=os.getcwd())
    
    # 2. Check if Vite is installed and try to run frontend
    print("--- Iniciando Frontend (Vite)... ---")
    # We assume 'npm run dev' is the command. On Windows we use shell=True for npm.
    frontend = subprocess.Popen("npm run dev", shell=True, cwd=os.getcwd())
    
    print("\n--- UE Project Hub está arrancando ---")
    print("Backend: http://localhost:5000")
    print("Frontend: http://localhost:3000")
    
    time.sleep(5)
    webbrowser.open("http://localhost:3000")
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n--- Apagando... ---")
        backend.terminate()
        frontend.terminate()

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--install":
        install_dependencies()
    
    run_stack()

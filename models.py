from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Float, JSON, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship, sessionmaker
from sqlalchemy import create_engine

Base = declarative_base()

class User(Base):
    __tablename__ = 'users'
    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default='developer') # admin, developer, guest
    avatar = Column(String, nullable=True)
    
    tasks = relationship("Task", back_populates="assigned_user")

class Project(Base):
    __tablename__ = 'projects'
    id = Column(String, primary_key=True) # UUID or path-based hash
    name = Column(String, nullable=False)
    path = Column(String, unique=True, nullable=False)
    file_version = Column(Integer)
    engine_association = Column(String)
    category = Column(String)
    description = Column(Text)
    thumbnail = Column(String) # Path to image
    genre = Column(String)
    
    # Custom metadata
    status = Column(String, default='Planning')
    version = Column(String, default='0.0.1')
    tags = Column(JSON, default=[]) # List of strings
    last_opened = Column(String)
    
    # Relationships
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")
    assets = relationship("ProjectAsset", back_populates="project", cascade="all, delete-orphan")
    plugins = relationship("ProjectPlugin", back_populates="project", cascade="all, delete-orphan")

class Task(Base):
    __tablename__ = 'tasks'
    id = Column(String, primary_key=True)
    project_id = Column(String, ForeignKey('projects.id'))
    title = Column(String, nullable=False)
    description = Column(Text)
    status = Column(String, default='todo') # todo, doing, done
    progress = Column(Float, default=0.0)
    user_id = Column(Integer, ForeignKey('users.id'))
    image_url = Column(String) # For attachments
    created_at = Column(String)
    
    project = relationship("Project", back_populates="tasks")
    assigned_user = relationship("User", back_populates="tasks")

class ProjectAsset(Base):
    __tablename__ = 'project_assets'
    id = Column(Integer, primary_key=True)
    project_id = Column(String, ForeignKey('projects.id'))
    folder_name = Column(String, nullable=False)
    
    project = relationship("Project", back_populates="assets")

class ProjectPlugin(Base):
    __tablename__ = 'project_plugins'
    id = Column(Integer, primary_key=True)
    project_id = Column(String, ForeignKey('projects.id'))
    name = Column(String, nullable=False)
    enabled = Column(Boolean, default=True)
    marketplace_url = Column(String)
    
    project = relationship("Project", back_populates="plugins")

class Setting(Base):
    __tablename__ = 'settings'
    id = Column(Integer, primary_key=True)
    key = Column(String, unique=True, nullable=False)
    value = Column(JSON, nullable=False)

# Database setup
DATABASE_URL = "sqlite:///./uehub.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    # Create default admin if not exists
    admin = db.query(User).filter(User.username == 'admin').first()
    if not admin:
        new_admin = User(username='admin', password='admin', role='admin', avatar='https://i.pravatar.cc/150?u=admin')
        db.add(new_admin)
        db.commit()
    db.close()

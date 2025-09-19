from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import jwt
from contextlib import asynccontextmanager

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup logic (if any)
    yield
    # Shutdown logic
    client.close()

# Create the main app without a prefix
app = FastAPI(lifespan=lifespan)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
SECRET_KEY = "your-secret-key-change-in-production"

# Admin credentials (in production, use proper authentication)
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin123"

# Define Models
class Project(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    target_amount: float
    current_amount: float = 0.0
    image_url: str
    deadline: str  # ISO date string
    contact_info: str
    payment_details: dict  # QR code data, phone numbers, etc.
    status: str = "active"  # active, completed, paused
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProjectCreate(BaseModel):
    title: str
    description: str
    target_amount: float
    image_url: str
    deadline: str
    contact_info: str
    payment_details: dict

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    target_amount: Optional[float] = None
    current_amount: Optional[float] = None
    image_url: Optional[str] = None
    deadline: Optional[str] = None
    contact_info: Optional[str] = None
    payment_details: Optional[dict] = None
    status: Optional[str] = None

class AdminLogin(BaseModel):
    username: str
    password: str

class AdminToken(BaseModel):
    access_token: str
    token_type: str

def prepare_for_mongo(data):
    """Prepare data for MongoDB storage"""
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
    return data

def parse_from_mongo(item):
    """Parse data from MongoDB"""
    if item.get('created_at') and isinstance(item['created_at'], str):
        item['created_at'] = datetime.fromisoformat(item['created_at'])
    if item.get('updated_at') and isinstance(item['updated_at'], str):
        item['updated_at'] = datetime.fromisoformat(item['updated_at'])
    return item

def create_access_token(data: dict):
    """Create JWT token"""
    return jwt.encode(data, SECRET_KEY, algorithm="HS256")

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verify JWT token"""
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Public endpoints
@api_router.get("/")
async def root():
    return {"message": "Social Donations API"}

@api_router.get("/projects", response_model=List[Project])
async def get_projects():
    """Get all active projects"""
    projects = await db.projects.find({"status": "active"}).to_list(length=None)
    return [Project(**parse_from_mongo(project)) for project in projects]

@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    """Get a specific project"""
    project = await db.projects.find_one({"id": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return Project(**parse_from_mongo(project))

# Admin authentication
@api_router.post("/admin/login", response_model=AdminToken)
async def admin_login(login_data: AdminLogin):
    """Admin login"""
    if login_data.username != ADMIN_USERNAME or login_data.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token({"sub": login_data.username, "admin": True})
    return {"access_token": access_token, "token_type": "bearer"}

# Admin endpoints (protected)
@api_router.post("/admin/projects", response_model=Project)
async def create_project(project_data: ProjectCreate, token_data = Depends(verify_token)):
    """Create a new project (admin only)"""
    if not token_data.get("admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    project = Project(**project_data.dict())
    project_dict = prepare_for_mongo(project.dict())
    await db.projects.insert_one(project_dict)
    return project

@api_router.put("/admin/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, project_data: ProjectUpdate, token_data = Depends(verify_token)):
    """Update a project (admin only)"""
    if not token_data.get("admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if project exists
    existing_project = await db.projects.find_one({"id": project_id})
    if not existing_project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Update only provided fields
    update_data = {k: v for k, v in project_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    update_data = prepare_for_mongo(update_data)
    await db.projects.update_one({"id": project_id}, {"$set": update_data})
    
    # Return updated project
    updated_project = await db.projects.find_one({"id": project_id})
    return Project(**parse_from_mongo(updated_project))

@api_router.delete("/admin/projects/{project_id}")
async def delete_project(project_id: str, token_data = Depends(verify_token)):
    """Delete a project (admin only)"""
    if not token_data.get("admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {"message": "Project deleted successfully"}

@api_router.get("/admin/projects", response_model=List[Project])
async def get_all_projects_admin(token_data = Depends(verify_token)):
    """Get all projects including inactive ones (admin only)"""
    if not token_data.get("admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    projects = await db.projects.find().to_list(length=None)
    return [Project(**parse_from_mongo(project)) for project in projects]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Allowed origins:", os.environ.get("CORS_ORIGINS"))


# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)



#app = FastAPI(lifespan=lifespan)
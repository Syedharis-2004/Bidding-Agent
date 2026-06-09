from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from app.schemas.base import MongoBaseModel, PyObjectId

class ProjectBase(BaseModel):
    title: str
    description: str
    budget: float
    skills: List[str] = []
    source: str
    url: str
    external_id: str
    date_found: datetime = Field(default_factory=datetime.utcnow)

class ProjectResponse(MongoBaseModel, ProjectBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")

class ProjectMatchBase(BaseModel):
    match_score: int
    strengths: List[str] = []
    missing_skills: List[str] = []
    explanation: str
    status: str = "pending"  # pending, approved, archived

class ProjectMatchCreate(ProjectMatchBase):
    user_id: PyObjectId
    project_id: PyObjectId

class ProjectMatchResponse(MongoBaseModel, ProjectMatchBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    project_id: PyObjectId
    project_details: Optional[ProjectResponse] = None
    created_at: datetime

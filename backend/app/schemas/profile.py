from typing import List, Optional
from pydantic import BaseModel, Field, HttpUrl
from app.schemas.base import MongoBaseModel, PyObjectId

class ProfileBase(BaseModel):
    full_name: str
    bio: str
    skills: List[str] = []
    experience: str
    hourly_rate: float
    preferred_categories: List[str] = []
    portfolio_links: List[str] = []
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    resume_path: Optional[str] = None

class ProfileCreate(ProfileBase):
    pass

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[List[str]] = None
    experience: Optional[str] = None
    hourly_rate: Optional[float] = None
    preferred_categories: Optional[List[str]] = None
    portfolio_links: Optional[List[str]] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    resume_path: Optional[str] = None

class ProfileResponse(MongoBaseModel, ProfileBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId

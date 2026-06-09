from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from app.schemas.base import MongoBaseModel, PyObjectId

class ProposalBase(BaseModel):
    match_id: PyObjectId
    project_id: PyObjectId
    short_proposal: str
    detailed_proposal: str
    professional_proposal: str
    friendly_proposal: str
    selected_tone: Optional[str] = "professional"
    status: str = "draft"  # draft, submitted, approved, rejected, delivered

class ProposalCreate(BaseModel):
    match_id: str
    tone: Optional[str] = "professional"

class ProposalStatusUpdate(BaseModel):
    status: str = Field(..., description="Must be one of: draft, submitted, approved, rejected, delivered")
    selected_tone: Optional[str] = None

class ProposalResponse(MongoBaseModel, ProposalBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    created_at: datetime
    updated_at: Optional[datetime] = None

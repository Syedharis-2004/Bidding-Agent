from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from app.schemas.base import MongoBaseModel, PyObjectId

class FeedbackBase(BaseModel):
    match_id: PyObjectId
    relevance: str = Field(..., description="relevant or not_relevant")
    proposal_quality: Optional[str] = Field(None, description="good or bad")
    comments: Optional[str] = None

class FeedbackCreate(BaseModel):
    match_id: str
    relevance: str
    proposal_quality: Optional[str] = None
    comments: Optional[str] = None

class FeedbackResponse(MongoBaseModel, FeedbackBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    created_at: datetime

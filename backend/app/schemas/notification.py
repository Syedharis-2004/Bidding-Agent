from datetime import datetime
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field
from app.schemas.base import MongoBaseModel, PyObjectId

class NotificationBase(BaseModel):
    type: str  # high_match, proposal_generated, limit_reached
    message: str
    is_read: bool = False
    metadata: Dict[str, Any] = Field(default_factory=dict)

class NotificationResponse(MongoBaseModel, NotificationBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    created_at: datetime

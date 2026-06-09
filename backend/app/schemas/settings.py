from typing import List, Optional
from pydantic import BaseModel, Field
from app.schemas.base import MongoBaseModel, PyObjectId

class AgentSettingsBase(BaseModel):
    daily_bid_limit: int = Field(default=10, ge=1)
    match_threshold: int = Field(default=70, ge=0, le=100)
    preferred_budget_min: float = Field(default=0.0, ge=0.0)
    preferred_budget_max: float = Field(default=100000.0, ge=0.0)
    preferred_categories: List[str] = Field(default_factory=list)
    auto_proposal_generation: bool = Field(default=True)
    auto_bid_mode: bool = Field(default=False)

class AgentSettingsUpdate(BaseModel):
    daily_bid_limit: Optional[int] = None
    match_threshold: Optional[int] = None
    preferred_budget_min: Optional[float] = None
    preferred_budget_max: Optional[float] = None
    preferred_categories: Optional[List[str]] = None
    auto_proposal_generation: Optional[bool] = None
    auto_bid_mode: Optional[bool] = None

class AgentSettingsResponse(MongoBaseModel, AgentSettingsBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId

from typing import List, Dict, Any
from pydantic import BaseModel

class DailyActivityData(BaseModel):
    date: str
    discovered: int
    matches: int
    proposals: int

class MatchScoreDistribution(BaseModel):
    range: str  # 0-50, 50-70, 70-80, 80-90, 90-100
    count: int

class ProposalStatusDistribution(BaseModel):
    status: str  # draft, submitted, approved, rejected, delivered
    count: int

class DashboardAnalyticsResponse(BaseModel):
    projects_found_total: int
    relevant_projects_total: int
    average_match_score: float
    proposals_count: int
    bids_used_today: int
    daily_limit: int
    daily_activity: List[DailyActivityData]
    match_distribution: List[MatchScoreDistribution]
    proposal_status_distribution: List[ProposalStatusDistribution]

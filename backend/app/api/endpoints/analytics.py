from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from app.core.database import get_db
from app.schemas.analytics import DashboardAnalyticsResponse, DailyActivityData, MatchScoreDistribution, ProposalStatusDistribution
from app.api.deps import get_current_user
from bson import ObjectId

router = APIRouter()

@router.get("/dashboard", response_model=DashboardAnalyticsResponse)
async def get_dashboard_analytics(current_user: dict = Depends(get_current_user)):
    db = get_db()
    user_id = current_user["_id"]
    
    # 1. Basic Stats
    projects_found_total = await db.projects.count_documents({})
    relevant_projects_total = await db.project_matches.count_documents({
        "user_id": user_id,
        "match_score": {"$gte": 70}  # standard threshold
    })
    
    # Average Match Score
    avg_pipeline = [
        {"$match": {"user_id": user_id}},
        {"$group": {"_id": None, "avg_score": {"$avg": "$match_score"}}}
    ]
    avg_res = await db.project_matches.aggregate(avg_pipeline).to_list(1)
    average_match_score = round(avg_res[0]["avg_score"], 1) if avg_res else 0.0
    
    # Proposals Count
    proposals_count = await db.proposals.count_documents({"user_id": user_id})
    
    # Bids used today (count of submitted/approved/delivered proposals today)
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    bids_used_today = await db.proposals.count_documents({
        "user_id": user_id,
        "status": {"$in": ["submitted", "approved", "rejected", "delivered"]},
        "created_at": {"$gte": today_start}
    })
    
    # Daily limit from settings
    settings = await db.agent_settings.find_one({"user_id": user_id})
    daily_limit = settings.get("daily_bid_limit", 10) if settings else 10
    
    # 2. Daily Activity (Last 7 Days)
    daily_activity = []
    for i in range(6, -1, -1):
        day_date = datetime.utcnow().date() - timedelta(days=i)
        day_start = datetime.combine(day_date, datetime.min.time())
        day_end = datetime.combine(day_date, datetime.max.time())
        
        discovered_count = await db.projects.count_documents({
            "date_found": {"$gte": day_start, "$lte": day_end}
        })
        matches_count = await db.project_matches.count_documents({
            "user_id": user_id,
            "created_at": {"$gte": day_start, "$lte": day_end}
        })
        proposals_count_day = await db.proposals.count_documents({
            "user_id": user_id,
            "created_at": {"$gte": day_start, "$lte": day_end}
        })
        
        daily_activity.append(DailyActivityData(
            date=day_date.strftime("%b %d"),
            discovered=discovered_count,
            matches=matches_count,
            proposals=proposals_count_day
        ))
        
    # 3. Match Score Distribution
    match_distribution = []
    ranges = [
        ("0-50", 0, 49),
        ("50-70", 50, 69),
        ("70-80", 70, 79),
        ("80-90", 80, 89),
        ("90-100", 90, 100)
    ]
    for label, low, high in ranges:
        count = await db.project_matches.count_documents({
            "user_id": user_id,
            "match_score": {"$gte": low, "$lte": high}
        })
        match_distribution.append(MatchScoreDistribution(range=label, count=count))
        
    # 4. Proposal / Bids Status Distribution (Submitted, Approved, Rejected, Delivered, etc.)
    proposal_status_distribution = []
    statuses = ["draft", "submitted", "approved", "rejected", "delivered"]
    for status in statuses:
        count = await db.proposals.count_documents({
            "user_id": user_id,
            "status": status
        })
        proposal_status_distribution.append(ProposalStatusDistribution(status=status, count=count))
        
    return DashboardAnalyticsResponse(
        projects_found_total=projects_found_total,
        relevant_projects_total=relevant_projects_total,
        average_match_score=average_match_score,
        proposals_count=proposals_count,
        bids_used_today=bids_used_today,
        daily_limit=daily_limit,
        daily_activity=daily_activity,
        match_distribution=match_distribution,
        proposal_status_distribution=proposal_status_distribution
    )

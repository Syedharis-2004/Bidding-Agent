import asyncio
import logging
from datetime import datetime, timedelta
from celery import shared_task
from bson import ObjectId

from app.core.database import get_db, connect_to_mongo, close_mongo_connection
from app.agents.discovery import DiscoveryAgent
from app.agents.matching import MatchingAgent
from app.agents.proposal import ProposalAgent
from app.agents.notification import NotificationAgent

logger = logging.getLogger(__name__)

# Async wrapper helper to manage Mongo connection pool within worker threads
async def run_async_with_mongo(coro):
    await connect_to_mongo()
    try:
        return await coro
    finally:
        await close_mongo_connection()

def execute_async_task(coro):
    return asyncio.run(run_async_with_mongo(coro))


@shared_task(name="app.workers.tasks.discover_projects")
def discover_projects():
    """Celery task running periodically to discover, save and trigger matching for projects."""
    logger.info("Executing Celery job discovery task...")
    return execute_async_task(async_discover_projects())

async def async_discover_projects():
    db = get_db()
    discovery_agent = DiscoveryAgent()
    new_jobs = await discovery_agent.run()
    
    if not new_jobs:
        logger.info("No new freelance projects discovered.")
        return 0
        
    # Get all active users to match them with newly found jobs
    users = await db.users.find({"is_active": True}).to_list(None)
    
    for user in users:
        user_id = user["_id"]
        # Retrieve user settings
        settings = await db.agent_settings.find_one({"user_id": user_id})
        limit = settings.get("daily_bid_limit", 10) if settings else 10
        
        # Check if user has hit their daily limit of active bids
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        submitted_bids_count = await db.proposals.count_documents({
            "user_id": user_id,
            "status": {"$in": ["submitted", "approved", "rejected", "delivered"]},
            "created_at": {"$gte": today_start}
        })
        
        if submitted_bids_count >= limit:
            logger.info(f"User {user_id} has reached their daily limit ({submitted_bids_count}/{limit}). Skipping matches.")
            await NotificationAgent().notify_daily_limit_reached(user_id, limit)
            continue
            
        for job in new_jobs:
            # Trigger match calculations for each project-user pair asynchronously
            match_and_recommend.delay(str(user_id), str(job["_id"]))
            
    return len(new_jobs)


@shared_task(name="app.workers.tasks.match_and_recommend")
def match_and_recommend(user_id_str: str, project_id_str: str):
    """Calculates project match score and starts proposal workflow if matching score is high."""
    logger.info(f"Calculating matching relevance for user {user_id_str} and project {project_id_str}...")
    return execute_async_task(async_match_and_recommend(user_id_str, project_id_str))

async def async_match_and_recommend(user_id_str: str, project_id_str: str):
    db = get_db()
    user_id = ObjectId(user_id_str)
    project_id = ObjectId(project_id_str)
    
    project = await db.projects.find_one({"_id": project_id})
    if not project:
        logger.error(f"Project not found: {project_id_str}")
        return
        
    matching_agent = MatchingAgent()
    match_report = await matching_agent.match_project_for_user(user_id, project)
    
    if not match_report:
        return
        
    score = match_report.get("match_score", 0)
    settings = await db.agent_settings.find_one({"user_id": user_id})
    threshold = settings.get("match_threshold", 70) if settings else 70
    
    # Check if budget range is configured and project budget is in range
    budget = project.get("budget", 0)
    budget_min = settings.get("preferred_budget_min", 0.0) if settings else 0.0
    budget_max = settings.get("preferred_budget_max", 100000.0) if settings else 100000.0
    
    budget_ok = (budget >= budget_min) and (budget <= budget_max)
    
    if score >= threshold and budget_ok:
        # Notify user of high relevance match
        await NotificationAgent().notify_high_match(user_id, project["title"], score, project_id)
        
        # Trigger proposal generation if auto proposal creation is toggled on
        auto_proposal = settings.get("auto_proposal_generation", True) if settings else True
        if auto_proposal:
            generate_proposal.delay(user_id_str, str(match_report["_id"]))


@shared_task(name="app.workers.tasks.generate_proposal")
def generate_proposal(user_id_str: str, match_id_str: str):
    """Generates 4 drafts using Gemini based on match alignment."""
    logger.info(f"Generating proposal variations for match {match_id_str}...")
    return execute_async_task(async_generate_proposal(user_id_str, match_id_str))

async def async_generate_proposal(user_id_str: str, match_id_str: str):
    db = get_db()
    user_id = ObjectId(user_id_str)
    match_id = ObjectId(match_id_str)
    
    match_report = await db.project_matches.find_one({"_id": match_id})
    if not match_report:
        logger.error(f"Match report not found: {match_id_str}")
        return
        
    project = await db.projects.find_one({"_id": match_report["project_id"]})
    if not project:
        logger.error(f"Project not found: {match_report['project_id']}")
        return
        
    proposal_agent = ProposalAgent()
    proposal = await proposal_agent.generate_proposal_for_match(user_id, match_id, project)
    
    # Notify user proposal is generated
    await NotificationAgent().notify_proposal_generated(user_id, project["title"], match_id)
    
    # Handle auto bid option if enabled (DISABLED by default)
    settings = await db.agent_settings.find_one({"user_id": user_id})
    auto_bid = settings.get("auto_bid_mode", False) if settings else False
    
    if auto_bid:
        logger.info(f"Auto Bid Mode enabled for user {user_id}. Automatically submitting proposal {proposal['_id']}.")
        # Update proposal status to 'submitted'
        await db.proposals.update_one(
            {"_id": proposal["_id"]},
            {"$set": {"status": "submitted", "updated_at": datetime.utcnow()}}
        )

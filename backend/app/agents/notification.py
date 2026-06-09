from datetime import datetime, timedelta
import logging
from app.core.database import get_db
from bson import ObjectId

logger = logging.getLogger(__name__)

class NotificationAgent:
    async def notify_high_match(self, user_id: ObjectId, project_title: str, match_score: int, project_id: ObjectId):
        db = get_db()
        notification = {
            "user_id": user_id,
            "type": "high_match",
            "message": f"New high match found: '{project_title}' with a score of {match_score}%!",
            "is_read": False,
            "metadata": {
                "project_id": str(project_id),
                "match_score": match_score
            },
            "created_at": datetime.utcnow()
        }
        await db.notifications.insert_one(notification)
        logger.info(f"Dispatched high-match notification to user {user_id}")

    async def notify_proposal_generated(self, user_id: ObjectId, project_title: str, match_id: ObjectId):
        db = get_db()
        notification = {
            "user_id": user_id,
            "type": "proposal_generated",
            "message": f"AI proposal draft generated for project: '{project_title}'. View it now.",
            "is_read": False,
            "metadata": {
                "match_id": str(match_id)
            },
            "created_at": datetime.utcnow()
        }
        await db.notifications.insert_one(notification)
        logger.info(f"Dispatched proposal notification to user {user_id}")

    async def notify_daily_limit_reached(self, user_id: ObjectId, limit: int):
        db = get_db()
        # Ensure we don't spam daily limit notifications: check if we sent one in the last 12 hours
        twelve_hours_ago = datetime.utcnow() - timedelta(hours=12)
        existing = await db.notifications.find_one({
            "user_id": user_id,
            "type": "limit_reached",
            "created_at": {"$gte": twelve_hours_ago}
        })
        if existing:
            return

        notification = {
            "user_id": user_id,
            "type": "limit_reached",
            "message": f"Daily bid limit of {limit} projects has been reached. Freelance discovery paused until tomorrow.",
            "is_read": False,
            "metadata": {"limit": limit},
            "created_at": datetime.utcnow()
        }
        await db.notifications.insert_one(notification)
        logger.info(f"Dispatched daily limit notification to user {user_id}")

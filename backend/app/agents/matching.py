from datetime import datetime
import logging
from typing import Dict, Any
from app.core.database import get_db
from app.utils.gemini import analyze_match_with_gemini
from bson import ObjectId

logger = logging.getLogger(__name__)

class MatchingAgent:
    def __init__(self):
        pass

    async def match_project_for_user(self, user_id: ObjectId, project: Dict[str, Any]) -> Dict[str, Any]:
        """Calculates relevance score and explanation between a project and a user profile."""
        db = get_db()
        
        # Load user profile
        profile = await db.profiles.find_one({"user_id": user_id})
        if not profile:
            logger.warning(f"No profile found for user {user_id}. Skipping matching.")
            return {}
            
        # Invoke matching engine
        report = await analyze_match_with_gemini(profile, project)
        
        # Save or update match
        match_doc = {
            "user_id": user_id,
            "project_id": project["_id"],
            "match_score": report["match_score"],
            "strengths": report["strengths"],
            "missing_skills": report["missing_skills"],
            "explanation": report["explanation"],
            "status": "pending",
            "created_at": datetime.utcnow()
        }
        
        # Insert/Update in collection
        await db.project_matches.update_one(
            {"user_id": user_id, "project_id": project["_id"]},
            {"$set": match_doc},
            upsert=True
        )
        logger.info(f"Match score computed for user {user_id} on project {project['_id']}: {report['match_score']}%")
        
        return match_doc

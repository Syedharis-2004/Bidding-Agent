from datetime import datetime
import logging
from typing import Dict, Any
from app.core.database import get_db
from app.utils.gemini import generate_proposals_with_gemini
from app.agents.feedback import FeedbackAgent
from bson import ObjectId

logger = logging.getLogger(__name__)

class ProposalAgent:
    def __init__(self):
        self.feedback_agent = FeedbackAgent()

    async def generate_proposal_for_match(
        self,
        user_id: ObjectId,
        match_id: ObjectId,
        project: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generates 4 customized proposals (short, detailed, professional, friendly) for a matched project."""
        db = get_db()
        
        # Load user profile
        profile = await db.profiles.find_one({"user_id": user_id})
        if not profile:
            logger.warning(f"No profile found for user {user_id}. Cannot generate proposal.")
            return {}
            
        # Get learning rules based on historical user feedback
        feedback_context = await self.feedback_agent.get_feedback_context_for_user(user_id)
        
        # Generate proposal texts using Gemini
        proposals_data = await generate_proposals_with_gemini(profile, project, feedback_context)
        
        # Create proposal document
        proposal_doc = {
            "match_id": match_id,
            "project_id": project["_id"],
            "user_id": user_id,
            "short_proposal": proposals_data["short_proposal"],
            "detailed_proposal": proposals_data["detailed_proposal"],
            "professional_proposal": proposals_data["professional_proposal"],
            "friendly_proposal": proposals_data["friendly_proposal"],
            "selected_tone": "professional",
            "status": "draft",  # draft, submitted, approved, rejected, delivered
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        # Update or insert into proposals collection
        await db.proposals.update_one(
            {"match_id": match_id},
            {"$set": proposal_doc},
            upsert=True
        )
        logger.info(f"Generated proposals for match {match_id} under user {user_id}.")
        
        return proposal_doc

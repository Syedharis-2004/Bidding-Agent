from app.core.database import get_db
from bson import ObjectId

class FeedbackAgent:
    async def get_feedback_context_for_user(self, user_id: ObjectId) -> str:
        db = get_db()
        # Load recent feedback comments to compile system rules dynamically
        feedbacks = await db.feedback.find({"user_id": user_id}).sort("created_at", -1).to_list(15)
        if not feedbacks:
            return ""
            
        rules = []
        for fb in feedbacks:
            relevance = fb.get("relevance")
            quality = fb.get("proposal_quality")
            comments = fb.get("comments")
            
            if comments:
                if quality == "bad" or relevance == "not_relevant":
                    rules.append(f"- User Feedback (Negative constraint to avoid): '{comments}'")
                elif quality == "good" or relevance == "relevant":
                    rules.append(f"- User Feedback (Positive constraint to follow): '{comments}'")
                    
        if not rules:
            return ""
            
        return "Apply these rules compiled from user's historical preferences:\n" + "\n".join(rules)

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from app.core.database import get_db
from app.schemas.feedback import FeedbackResponse, FeedbackCreate
from app.api.deps import get_current_user
from bson import ObjectId

router = APIRouter()

@router.post("", response_model=FeedbackResponse)
async def submit_feedback(
    payload: FeedbackCreate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    match_id_str = payload.match_id
    if not ObjectId.is_valid(match_id_str):
        raise HTTPException(status_code=400, detail="Invalid match ID format")
        
    match_id = ObjectId(match_id_str)
    match_report = await db.project_matches.find_one({
        "_id": match_id,
        "user_id": current_user["_id"]
    })
    if not match_report:
        raise HTTPException(status_code=404, detail="Project match report not found")
        
    feedback_doc = {
        "user_id": current_user["_id"],
        "match_id": match_id,
        "relevance": payload.relevance,
        "proposal_quality": payload.proposal_quality,
        "comments": payload.comments,
        "created_at": datetime.utcnow()
    }
    
    # Save feedback
    res = await db.feedback.insert_one(feedback_doc)
    feedback_doc["id"] = res.inserted_id
    
    # Update matched report if user explicitly marks as relevant/not_relevant
    if payload.relevance == "not_relevant":
        await db.project_matches.update_one(
            {"_id": match_id},
            {"$set": {"status": "archived"}}
        )
    elif payload.relevance == "relevant":
        await db.project_matches.update_one(
            {"_id": match_id},
            {"$set": {"status": "approved"}}
        )
        
    return feedback_doc

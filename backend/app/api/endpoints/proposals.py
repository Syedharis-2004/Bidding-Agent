from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from app.core.database import get_db
from app.schemas.proposal import ProposalResponse, ProposalCreate, ProposalStatusUpdate
from app.api.deps import get_current_user
from app.agents.proposal import ProposalAgent
from bson import ObjectId

router = APIRouter()

@router.get("", response_model=List[ProposalResponse])
async def list_proposals(
    status: Optional[str] = Query(None, description="draft, submitted, approved, rejected, delivered"),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    query_filter = {"user_id": current_user["_id"]}
    if status:
        query_filter["status"] = status
        
    proposals = await db.proposals.find(query_filter).sort("created_at", -1).to_list(None)
    for p in proposals:
        p["id"] = p["_id"]
    return proposals

@router.get("/{proposal_id}", response_model=ProposalResponse)
async def get_proposal(
    proposal_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    if not ObjectId.is_valid(proposal_id):
        raise HTTPException(status_code=400, detail="Invalid proposal ID format")
        
    proposal = await db.proposals.find_one({
        "_id": ObjectId(proposal_id),
        "user_id": current_user["_id"]
    })
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
        
    proposal["id"] = proposal["_id"]
    return proposal

@router.post("", response_model=ProposalResponse)
async def create_proposal_manually(
    payload: ProposalCreate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    match_id_str = payload.match_id
    if not ObjectId.is_valid(match_id_str):
        raise HTTPException(status_code=400, detail="Invalid match ID format")
        
    match_report = await db.project_matches.find_one({
        "_id": ObjectId(match_id_str),
        "user_id": current_user["_id"]
    })
    if not match_report:
        raise HTTPException(status_code=404, detail="Project match report not found")
        
    project = await db.projects.find_one({"_id": match_report["project_id"]})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    # Generate proposal using ProposalAgent
    agent = ProposalAgent()
    proposal = await agent.generate_proposal_for_match(
        current_user["_id"],
        ObjectId(match_id_str),
        project
    )
    
    # Update selected tone if specified in the payload
    if payload.tone and payload.tone in ["short", "detailed", "professional", "friendly"]:
        await db.proposals.update_one(
            {"_id": proposal["_id"]},
            {"$set": {"selected_tone": payload.tone}}
        )
        proposal["selected_tone"] = payload.tone
        
    proposal["id"] = proposal["_id"]
    return proposal

@router.put("/{proposal_id}/status", response_model=ProposalResponse)
async def update_proposal_status(
    proposal_id: str,
    payload: ProposalStatusUpdate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    if not ObjectId.is_valid(proposal_id):
        raise HTTPException(status_code=400, detail="Invalid proposal ID format")
        
    # Validate status transitions
    valid_statuses = ["draft", "submitted", "approved", "rejected", "delivered"]
    if payload.status not in valid_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of: {', '.join(valid_statuses)}"
        )
        
    proposal = await db.proposals.find_one({
        "_id": ObjectId(proposal_id),
        "user_id": current_user["_id"]
    })
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
        
    update_data = {
        "status": payload.status,
        "updated_at": datetime.utcnow()
    }
    
    if payload.selected_tone:
        if payload.selected_tone in ["short", "detailed", "professional", "friendly"]:
            update_data["selected_tone"] = payload.selected_tone
            
    # Update proposal
    result = await db.proposals.find_one_and_update(
        {"_id": ObjectId(proposal_id), "user_id": current_user["_id"]},
        {"$set": update_data},
        return_document=True
    )
    
    # Log this change inside activity logs
    log_doc = {
        "user_id": current_user["_id"],
        "action": f"proposal_status_{payload.status}",
        "details": {
            "proposal_id": proposal_id,
            "match_id": str(proposal.get("match_id")),
            "tone": payload.selected_tone or proposal.get("selected_tone")
        },
        "created_at": datetime.utcnow()
    }
    await db.activity_logs.insert_one(log_doc)
    
    result["id"] = result["_id"]
    return result

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from app.core.database import get_db
from app.schemas.project import ProjectMatchResponse
from app.api.deps import get_current_user
from app.workers.tasks import discover_projects
from bson import ObjectId

router = APIRouter()

@router.get("", response_model=List[ProjectMatchResponse])
async def list_project_matches(
    status: Optional[str] = Query(None, description="pending, approved, archived"),
    min_score: Optional[int] = Query(None, ge=0, le=100),
    min_budget: Optional[float] = Query(None, ge=0),
    category: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    
    # Base filter for current user
    query_filter = {"user_id": current_user["_id"]}
    
    if status:
        query_filter["status"] = status
    else:
        # Exclude archived by default if status is not specified
        query_filter["status"] = {"$ne": "archived"}
        
    if min_score is not None:
        query_filter["match_score"] = {"$gte": min_score}
        
    # We join projects collection using aggregation pipeline to support nested filters
    pipeline = [
        {"$match": query_filter},
        {
            "$lookup": {
                "from": "projects",
                "localField": "project_id",
                "foreignField": "_id",
                "as": "project_details"
            }
        },
        {"$unwind": "$project_details"}
    ]
    
    # Perform filtering on budget & category if specified
    post_filter = {}
    if min_budget is not None:
        post_filter["project_details.budget"] = {"$gte": min_budget}
    if category:
        post_filter["project_details.category"] = {"$regex": category, "$options": "i"}
        
    if post_filter:
        pipeline.append({"$match": post_filter})
        
    # Sort by created_at descending
    pipeline.append({"$sort": {"created_at": -1}})
    
    results = await db.project_matches.aggregate(pipeline).to_list(None)
    
    # Format BSON ObjectId fields for Pydantic parsing
    for r in results:
        r["id"] = r["_id"]
        if r.get("project_details"):
            r["project_details"]["id"] = r["project_details"]["_id"]
            
    return results

@router.get("/{match_id}", response_model=ProjectMatchResponse)
async def get_project_match(
    match_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    if not ObjectId.is_valid(match_id):
        raise HTTPException(status_code=400, detail="Invalid match ID format")
        
    pipeline = [
        {"$match": {"_id": ObjectId(match_id), "user_id": current_user["_id"]}},
        {
            "$lookup": {
                "from": "projects",
                "localField": "project_id",
                "foreignField": "_id",
                "as": "project_details"
            }
        },
        {"$unwind": "$project_details"},
        {"$limit": 1}
    ]
    
    results = await db.project_matches.aggregate(pipeline).to_list(1)
    if not results:
        raise HTTPException(status_code=404, detail="Project match not found")
        
    match_doc = results[0]
    match_doc["id"] = match_doc["_id"]
    match_doc["project_details"]["id"] = match_doc["project_details"]["_id"]
    return match_doc

@router.put("/{match_id}/status", response_model=ProjectMatchResponse)
async def update_match_status(
    match_id: str,
    status: str = Query(..., description="pending, approved, archived"),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    if not ObjectId.is_valid(match_id):
        raise HTTPException(status_code=400, detail="Invalid match ID format")
        
    if status not in ["pending", "approved", "archived"]:
        raise HTTPException(status_code=400, detail="Status must be pending, approved or archived")
        
    result = await db.project_matches.find_one_and_update(
        {"_id": ObjectId(match_id), "user_id": current_user["_id"]},
        {"$set": {"status": status}},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Project match not found")
        
    # Join project details for the response schema
    project = await db.projects.find_one({"_id": result["project_id"]})
    result["id"] = result["_id"]
    if project:
        project["id"] = project["_id"]
        result["project_details"] = project
        
    return result

@router.post("/trigger-discovery")
async def trigger_discovery(
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user)
):
    """Manually triggers job discovery scraping tasks in the background."""
    # We can trigger it asynchronously using Celery
    discover_projects.delay()
    return {"message": "Job discovery task triggered successfully."}

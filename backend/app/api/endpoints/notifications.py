from typing import List
from fastapi import APIRouter, Depends, HTTPException
from app.core.database import get_db
from app.schemas.notification import NotificationResponse
from app.api.deps import get_current_user
from bson import ObjectId

router = APIRouter()

@router.get("", response_model=List[NotificationResponse])
async def list_notifications(
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    notifications = await db.notifications.find(
        {"user_id": current_user["_id"]}
    ).sort("created_at", -1).to_list(100)
    
    for n in notifications:
        n["id"] = n["_id"]
    return notifications

@router.put("/read-all")
async def mark_all_read(
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    result = await db.notifications.update_many(
        {"user_id": current_user["_id"], "is_read": False},
        {"$set": {"is_read": True}}
    )
    return {"message": f"Successfully marked {result.modified_count} notifications as read."}

@router.put("/{notification_id}/read", response_model=NotificationResponse)
async def mark_single_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
        
    result = await db.notifications.find_one_and_update(
        {"_id": ObjectId(notification_id), "user_id": current_user["_id"]},
        {"$set": {"is_read": True}},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Notification not found")
        
    result["id"] = result["_id"]
    return result

import os
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from app.core.database import get_db
from app.schemas.profile import ProfileResponse, ProfileUpdate
from app.api.deps import get_current_user
from bson import ObjectId

router = APIRouter()

@router.get("", response_model=ProfileResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    db = get_db()
    profile = await db.profiles.find_one({"user_id": current_user["_id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@router.put("", response_model=ProfileResponse)
async def update_profile(
    profile_in: ProfileUpdate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    update_data = {k: v for k, v in profile_in.model_dump(exclude_unset=True).items()}
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.profiles.find_one_and_update(
        {"user_id": current_user["_id"]},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Profile not found")
    return result

@router.post("/resume", response_model=ProfileResponse)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    # Verify extension
    ext = file.filename.split(".")[-1].lower()
    if ext not in ["pdf", "doc", "docx"]:
        raise HTTPException(status_code=400, detail="Only PDF and Word documents are supported.")
        
    db = get_db()
    
    # Create directory for uploads if not exists
    upload_dir = "uploads/resumes"
    os.makedirs(upload_dir, exist_ok=True)
    
    # Save the file
    filename = f"{current_user['_id']}_{datetime.utcnow().timestamp()}.{ext}"
    file_path = os.path.join(upload_dir, filename)
    
    try:
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")
        
    # Update profile
    result = await db.profiles.find_one_and_update(
        {"user_id": current_user["_id"]},
        {"$set": {"resume_path": file_path, "updated_at": datetime.utcnow()}},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Profile not found")
    return result

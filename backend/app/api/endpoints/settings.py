from fastapi import APIRouter, Depends, HTTPException
from app.core.database import get_db
from app.schemas.settings import AgentSettingsResponse, AgentSettingsUpdate
from app.api.deps import get_current_user

router = APIRouter()

@router.get("", response_model=AgentSettingsResponse)
async def get_settings(current_user: dict = Depends(get_current_user)):
    db = get_db()
    settings = await db.agent_settings.find_one({"user_id": current_user["_id"]})
    if not settings:
        raise HTTPException(status_code=404, detail="Agent settings not found")
    return settings

@router.put("", response_model=AgentSettingsResponse)
async def update_settings(
    settings_in: AgentSettingsUpdate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    update_data = {k: v for k, v in settings_in.model_dump(exclude_unset=True).items()}
    
    result = await db.agent_settings.find_one_and_update(
        {"user_id": current_user["_id"]},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Agent settings not found")
    return result

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from app.core.database import get_db
from app.core.security import get_password_hash, verify_password, create_access_token
from app.schemas.user import UserRegister, UserLogin, UserResponse, TokenResponse
from app.api.deps import get_current_user

router = APIRouter()

@router.post("/register", response_model=UserResponse)
async def register(user_in: UserRegister):
    db = get_db()
    existing_user = await db.users.find_one({"email": user_in.email})
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="A user with this email already exists."
        )
    
    user_dict = {
        "email": user_in.email,
        "password_hash": get_password_hash(user_in.password),
        "is_active": True,
        "created_at": datetime.utcnow()
    }
    
    result = await db.users.insert_one(user_dict)
    user_id = result.inserted_id
    
    # Pre-populate empty profile for the user
    profile_dict = {
        "user_id": user_id,
        "full_name": "",
        "bio": "",
        "skills": [],
        "experience": "",
        "hourly_rate": 0.0,
        "preferred_categories": [],
        "portfolio_links": [],
        "github_url": "",
        "linkedin_url": "",
        "resume_path": "",
        "updated_at": datetime.utcnow()
    }
    await db.profiles.insert_one(profile_dict)
    
    # Pre-populate agent settings for the user
    settings_dict = {
        "user_id": user_id,
        "daily_bid_limit": 10,
        "match_threshold": 70,
        "preferred_budget_min": 0.0,
        "preferred_budget_max": 100000.0,
        "preferred_categories": [],
        "auto_proposal_generation": True,
        "auto_bid_mode": False
    }
    await db.agent_settings.insert_one(settings_dict)
    
    # Create registration notification
    notification_dict = {
        "user_id": user_id,
        "type": "high_match",
        "message": "Welcome to Bidde! Setup your profile and AI settings to start discovery.",
        "is_read": False,
        "metadata": {},
        "created_at": datetime.utcnow()
    }
    await db.notifications.insert_one(notification_dict)
    
    user_dict["_id"] = user_id
    return user_dict

@router.post("/login", response_model=TokenResponse)
async def login(user_in: UserLogin):
    db = get_db()
    user = await db.users.find_one({"email": user_in.email})
    if not user or not verify_password(user_in.password, user.get("password_hash")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password"
        )
    
    access_token = create_access_token(subject=user["_id"])
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return current_user

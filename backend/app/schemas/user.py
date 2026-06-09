from typing import Optional
from pydantic import BaseModel, EmailStr, Field
from app.schemas.base import MongoBaseModel, PyObjectId

class UserBase(BaseModel):
    email: EmailStr

class UserRegister(UserBase):
    password: str = Field(..., min_length=6)

class UserLogin(UserBase):
    password: str

class UserResponse(MongoBaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    email: EmailStr
    is_active: bool

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

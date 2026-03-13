import json
from typing import Any, Dict, Optional

from pydantic import BaseModel, EmailStr, Field, model_validator
from sqlmodel import SQLModel


class UserBase(SQLModel):
    """
    Base schema for User, defining common fields.
    """

    username: str
    email: EmailStr
    display_name: Optional[str] = Field(default=None, alias="displayName")
    first_name: Optional[str] = Field(default=None, alias="firstName")
    last_name: Optional[str] = Field(default=None, alias="lastName")
    gender: Optional[str] = None
    date_of_birth: Optional[str] = Field(default=None, alias="dateOfBirth")
    city: Optional[str] = None
    institution: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = Field(default=None, alias="avatarUrl")
    is_active: Optional[bool] = Field(default=True, alias="isActive")
    role: Optional[str] = "user"


class UserCreate(UserBase):
    """
    Schema for creating a new user (includes password fields).
    """

    password: str = Field(min_length=6)
    confirm_password: str = Field(alias="confirmPassword")


class UserProfileUpdate(SQLModel):
    """
    Schema for updating a user's profile.
    """

    first_name: Optional[str] = Field(default=None, alias="firstName")
    last_name: Optional[str] = Field(default=None, alias="lastName")
    gender: Optional[str] = None
    date_of_birth: Optional[str] = Field(default=None, alias="dateOfBirth")
    city: Optional[str] = None
    institution: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = Field(default=None, alias="avatarUrl")


class UserChangePassword(SQLModel):
    """
    Schema for changing a user's password.
    """

    current_password: str = Field(alias="currentPassword")
    new_password: str = Field(min_length=6, alias="newPassword")
    confirm_new_password: str = Field(alias="confirmNewPassword")


class UserStats(SQLModel):
    """
    Schema for user statistics.
    """

    projects: int = 0
    experiments: int = 0
    stars: int = 0


class UserResponse(UserBase):
    """
    Schema for returning user data (excludes password).
    """

    id: str
    created_at: str = Field(alias="createdAt")
    last_login_at: Optional[str] = Field(default=None, alias="lastLoginAt")
    stats: UserStats

    model_config = {"populate_by_name": True}

    @model_validator(mode="before")
    @classmethod
    def parse_stats(cls, data: Any) -> Any:
        """
        Parses stats from JSON string to dictionary for response.
        """
        if isinstance(data, dict) and "stats" in data and isinstance(data["stats"], str):
            try:
                data["stats"] = json.loads(data["stats"])
            except json.JSONDecodeError:
                data["stats"] = {}  # Fallback to empty dict if invalid JSON
        elif hasattr(data, "stats") and isinstance(data.stats, str):
            try:
                data.stats = json.loads(data.stats)
            except json.JSONDecodeError:
                data.stats = {}
        return data


class UserLoginResponse(BaseModel):
    """
    Schema for login response, including user data and token.
    """

    success: bool
    user: UserResponse
    access_token: str
    token_type: str


class TokenData(BaseModel):
    """
    Schema for data stored in JWT token.
    """

    user_id: str
    role: Optional[str] = None

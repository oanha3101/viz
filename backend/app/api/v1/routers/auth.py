from datetime import datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, select

from app.core.config import settings
from app.core.dependencies import get_current_active_user, get_db
from app.core.security import create_access_token, get_password_hash, verify_password
from app.models.user import User
from app.schemas.user import (
    UserChangePassword,
    UserCreate,
    UserLoginResponse,
    UserProfileUpdate,
    UserResponse,
)

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(user_in: UserCreate, db: Annotated[Session, Depends(get_db)]) -> User:
    """
    Registers a new user.
    """
    if user_in.password != user_in.confirm_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Passwords do not match")

    existing_user = db.exec(
        select(User).where((User.username == user_in.username) | (User.email == user_in.email))
    ).first()
    if existing_user:
        if existing_user.username == user_in.username:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already registered")
        if existing_user.email == user_in.email:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    hashed_password = get_password_hash(user_in.password)
    user_data = user_in.model_dump(exclude={"password", "confirm_password"})
    user = User(**user_data, password=hashed_password)
    user.created_at = datetime.now().isoformat()
    user.display_name = user.username  # Default display name

    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=UserLoginResponse)
async def login_for_access_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[Session, Depends(get_db)],
) -> UserLoginResponse:
    """
    Authenticates a user and returns an access token.
    Uses OAuth2PasswordRequestForm for username/password.
    """
    user = db.exec(
        select(User).where((User.username == form_data.username) | (User.email == form_data.username))
    ).first()

    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id, "role": user.role}, expires_delta=access_token_expires
    )

    user.last_login_at = datetime.now().isoformat()
    db.add(user)
    db.commit()
    db.refresh(user)

    return UserLoginResponse(
        success=True,
        user=UserResponse.model_validate(user),
        access_token=access_token,
        token_type="bearer",
    )


@router.post("/logout", response_model=dict[str, bool])
async def logout_user() -> dict[str, bool]:
    """
    Logs out the current user.
    (Client-side token invalidation is typically handled by removing the token).
    """
    return {"success": True}


@router.get("/current-user", response_model=UserResponse)
async def read_current_user(current_user: Annotated[User, Depends(get_current_active_user)]) -> User:
    """
    Retrieves information about the currently logged-in user.
    """
    return current_user


@router.get("/is-authenticated", response_model=dict[str, bool])
async def is_authenticated(current_user: Annotated[User, Depends(get_current_active_user)]) -> dict[str, bool]:
    """
    Checks if a user is authenticated.
    """
    return {"isAuthenticated": True}


@router.get("/is-admin", response_model=dict[str, bool])
async def is_admin(current_user: Annotated[User, Depends(get_current_active_user)]) -> dict[str, bool]:
    """
    Checks if the current user has admin privileges.
    """
    return {"isAdmin": current_user.role == "admin"}


@router.put("/profile", response_model=UserResponse)
async def update_user_profile(
    user_in: UserProfileUpdate,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    """
    Updates the current user's profile.
    """
    for field, value in user_in.model_dump(exclude_unset=True).items():
        setattr(current_user, field, value)

    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.put("/change-password", response_model=dict[str, bool])
async def change_password(
    password_data: UserChangePassword,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
) -> dict[str, bool]:
    """
    Changes the current user's password.
    """
    if not verify_password(password_data.current_password, current_user.password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid current password")

    if password_data.new_password != password_data.confirm_new_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New passwords do not match")

    current_user.password = get_password_hash(password_data.new_password)
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return {"success": True}

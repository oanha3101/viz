from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.core.dependencies import get_current_active_user, get_db
from app.models.notification import Notification
from app.models.user import User
from app.schemas.notification import NotificationCreate, NotificationResponse

router = APIRouter()


@router.get("/user/{user_id}", response_model=list[NotificationResponse])
async def read_user_notifications(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: str,
) -> list[Notification]:
    """
    Retrieves all notifications for a specific user, sorted by creation date (descending).
    """
    # Access control: Users can only view their own notifications, unless admin
    if user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access other users' notifications")

    notifications = db.exec(
        select(Notification).where(Notification.user_id == user_id).order_by(Notification.created_at.desc())
    ).all()
    return notifications


@router.get("/user/{user_id}/unread", response_model=list[NotificationResponse])
async def read_user_unread_notifications(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: str,
) -> list[Notification]:
    """
    Retrieves unread notifications for a specific user.
    """
    # Access control: Users can only view their own notifications, unless admin
    if user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access other users' notifications")

    notifications = db.exec(
        select(Notification)
        .where(Notification.user_id == user_id, not Notification.is_read)
        .order_by(Notification.created_at.desc())
    ).all()
    return notifications


@router.get("/{notification_id}", response_model=NotificationResponse)
async def read_notification(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    notification_id: str,
) -> Notification:
    """
    Retrieves a single notification by ID.
    """
    notification = db.get(Notification, notification_id)
    if not notification:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")

    # Access control: Only owner or admin can view
    if notification.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this notification")

    return notification


@router.post("/", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
async def create_notification(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    notification_in: NotificationCreate,
) -> Notification:
    """
    Creates a new notification.
    """
    # Ensure the notification is for the current user or an admin is creating it for another user
    if notification_in.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to create notifications for other users")

    notification = Notification.model_validate(notification_in)
    notification.created_at = datetime.now().isoformat()

    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification


@router.put("/{notification_id}/read", response_model=NotificationResponse)
async def mark_notification_as_read(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    notification_id: str,
) -> Notification:
    """
    Marks a specific notification as read.
    """
    notification = db.get(Notification, notification_id)
    if not notification:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")

    # Access control: Only owner or admin can mark as read
    if notification.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this notification")

    notification.is_read = True
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification


@router.put("/user/{user_id}/read-all", response_model=dict[str, bool])
async def mark_all_notifications_as_read(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: str,
) -> dict[str, bool]:
    """
    Marks all notifications for a user as read.
    """
    # Access control: Users can only update their own notifications, unless admin
    if user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update other users' notifications")

    notifications_to_update = db.exec(
        select(Notification).where(Notification.user_id == user_id, not Notification.is_read)
    ).all()

    for notification in notifications_to_update:
        notification.is_read = True
        db.add(notification)

    db.commit()
    return {"success": True}

from typing import Optional

from pydantic import Field
from sqlmodel import SQLModel


class NotificationCreate(SQLModel):
    """
    Schema for creating a new notification.
    """

    user_id: str = Field(alias="userId")
    type: str
    title: str
    message: str
    full_content: Optional[str] = Field(default=None, alias="fullContent")
    related_project_id: Optional[str] = Field(default=None, alias="relatedProjectId")
    related_experiment_id: Optional[str] = Field(default=None, alias="relatedExperimentId")


class NotificationResponse(SQLModel):
    """
    Schema for returning notification data.
    """

    id: str
    user_id: str = Field(alias="userId")
    type: str
    title: str
    message: str
    full_content: Optional[str] = Field(default=None, alias="fullContent")
    related_project_id: Optional[str] = Field(default=None, alias="relatedProjectId")
    related_experiment_id: Optional[str] = Field(default=None, alias="relatedExperimentId")
    is_read: bool = Field(alias="isRead")
    created_at: str = Field(alias="createdAt")

    model_config = {"populate_by_name": True}

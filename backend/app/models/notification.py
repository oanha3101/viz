from typing import TYPE_CHECKING, Optional
from uuid import uuid4

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.models.experiment import Experiment
    from app.models.project import Project
    from app.models.user import User


class NotificationBase(SQLModel):
    """
    Base model for Notification, defining common fields.
    """

    user_id: str = Field(index=True, foreign_key="user.id")
    type: str  # e.g., 'success', 'info', 'warning', 'error'
    title: str
    message: str
    full_content: Optional[str] = Field(default=None, alias="fullContent")
    related_project_id: Optional[str] = Field(default=None, index=True, foreign_key="project.id", alias="relatedProjectId")
    related_experiment_id: Optional[str] = Field(default=None, index=True, foreign_key="experiment.id", alias="relatedExperimentId")
    is_read: bool = Field(default=False, alias="isRead")
    created_at: str


class Notification(NotificationBase, table=True):
    """
    Database model for a Notification.
    """

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, index=True)

    # Relationships
    user: "User" = Relationship(back_populates="notifications")
    related_project: Optional["Project"] = Relationship(back_populates="notifications")
    related_experiment: Optional["Experiment"] = Relationship(back_populates="notifications")

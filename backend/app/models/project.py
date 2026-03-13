from typing import TYPE_CHECKING, List, Optional
from uuid import uuid4

from sqlalchemy import JSON, Column
from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.models.experiment import Experiment
    from app.models.notification import Notification
    from app.models.user import User


class ProjectBase(SQLModel):
    """
    Base model for Project, defining common fields.
    """

    user_id: str = Field(index=True, foreign_key="user.id")
    name: str
    description: Optional[str] = None
    task_id: Optional[str] = Field(default=None, alias="taskId")
    model_id: Optional[str] = Field(default=None, alias="modelId")
    status: str = Field(default="Bản nháp")  # e.g., 'Bản nháp', 'Đang huấn luyện', 'Hoàn thành', 'Thất bại', 'Tạm dừng'
    is_public: bool = Field(default=False, alias="isPublic")
    nodes: Optional[int] = None
    edges: Optional[int] = None
    features: Optional[int] = None
    classes: Optional[int] = None
    accuracy: Optional[float] = None
    loss: Optional[float] = None
    f1_score: Optional[float] = Field(default=None, alias="f1Score")
    training_time: Optional[str] = Field(default=None, alias="trainingTime")
    epochs: Optional[int] = None
    learning_rate: Optional[float] = Field(default=None, alias="learningRate")
    hidden_dim: Optional[int] = Field(default=None, alias="hiddenDim")
    created_at: str
    updated_at: str
    completed_at: Optional[str] = None
    tags: List[str] = Field(default_factory=list, sa_column=Column(JSON))  # Stored as JSON list
    stars: int = Field(default=0)
    downloads: int = Field(default=0)


class Project(ProjectBase, table=True):
    """
    Database model for a Project.
    """

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, index=True)

    # Relationships
    user: "User" = Relationship(back_populates="projects")
    experiments: List["Experiment"] = Relationship(back_populates="project", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    notifications: List["Notification"] = Relationship(back_populates="related_project", sa_relationship_kwargs={"cascade": "all, delete-orphan"})

import json
from typing import TYPE_CHECKING, Any, Dict, Optional
from uuid import uuid4

from sqlalchemy import JSON, Column
from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.models.notification import Notification
    from app.models.project import Project
    from app.models.user import User


class ExperimentBase(SQLModel):
    """
    Base model for Experiment, defining common fields.
    """

    project_id: str = Field(index=True, foreign_key="project.id")
    user_id: str = Field(index=True, foreign_key="user.id")
    name: str
    description: Optional[str] = None
    model_id: str
    task_id: str
    hyperparameters: Optional[Dict[str, Any]] = Field(default=None, sa_column=Column(JSON))  # Stored as JSON object
    accuracy: Optional[float] = None
    loss: Optional[float] = None
    f1_score: Optional[float] = Field(default=None, alias="f1Score")
    precision: Optional[float] = None
    recall: Optional[float] = None
    epochs: Optional[int] = None
    training_time: Optional[str] = Field(default=None, alias="trainingTime")
    status: str = Field(default="pending")  # e.g., 'pending', 'running', 'completed', 'failed'
    created_at: str
    completed_at: Optional[str] = None


class Experiment(ExperimentBase, table=True):
    """
    Database model for an Experiment.
    """

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, index=True)

    # Relationships
    user: "User" = Relationship(back_populates="experiments")
    project: "Project" = Relationship(back_populates="experiments")
    notifications: list["Notification"] = Relationship(back_populates="related_experiment")

    @property
    def hyperparameters_dict(self) -> Dict[str, Any]:
        """
        Returns hyperparameters as a dictionary, parsing the JSON string.
        """
        if self.hyperparameters:
            return json.loads(self.hyperparameters)
        return {}

    @hyperparameters_dict.setter
    def hyperparameters_dict(self, value: Dict[str, Any]) -> None:
        """
        Sets hyperparameters from a dictionary, converting to JSON string.
        """
        self.hyperparameters = json.dumps(value)

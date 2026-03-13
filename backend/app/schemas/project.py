import json
from typing import Any, Dict, List, Optional

from pydantic import Field, model_validator
from sqlmodel import SQLModel


class ProjectCreate(SQLModel):
    """
    Schema for creating a new project.
    """

    user_id: str = Field(alias="userId")
    name: str
    description: Optional[str] = None
    task_id: Optional[str] = Field(default=None, alias="taskId")
    model_id: Optional[str] = Field(default=None, alias="modelId")
    is_public: bool = Field(default=False, alias="isPublic")
    nodes: Optional[int] = None
    edges: Optional[int] = None
    features: Optional[int] = None
    classes: Optional[int] = None
    tags: List[str] = Field(default_factory=list)


class ProjectUpdate(SQLModel):
    """
    Schema for updating an existing project.
    """

    name: Optional[str] = None
    description: Optional[str] = None
    task_id: Optional[str] = Field(default=None, alias="taskId")
    model_id: Optional[str] = Field(default=None, alias="modelId")
    status: Optional[str] = None
    is_public: Optional[bool] = Field(default=None, alias="isPublic")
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
    completed_at: Optional[str] = Field(default=None, alias="completedAt")
    tags: Optional[List[str]] = None
    stars: Optional[int] = None
    downloads: Optional[int] = None


class ProjectResponse(SQLModel):
    """
    Schema for returning project data.
    """

    id: str
    user_id: str = Field(alias="userId")
    name: str
    description: Optional[str] = None
    task_id: Optional[str] = Field(default=None, alias="taskId")
    model_id: Optional[str] = Field(default=None, alias="modelId")
    status: str
    is_public: bool = Field(alias="isPublic")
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
    created_at: str = Field(alias="createdAt")
    updated_at: str = Field(alias="updatedAt")
    completed_at: Optional[str] = Field(default=None, alias="completedAt")
    tags: List[str]
    stars: int
    downloads: int

    model_config = {"populate_by_name": True}

    @model_validator(mode="before")
    @classmethod
    def parse_tags(cls, data: Any) -> Any:
        """
        Parses tags from JSON string to list for response.
        """
        if isinstance(data, dict) and "tags" in data and isinstance(data["tags"], str):
            try:
                data["tags"] = json.loads(data["tags"])
            except json.JSONDecodeError:
                data["tags"] = []  # Fallback to empty list if invalid JSON
        elif hasattr(data, "tags") and isinstance(data.tags, str):
            try:
                data.tags = json.loads(data.tags)
            except json.JSONDecodeError:
                data.tags = []
        return data

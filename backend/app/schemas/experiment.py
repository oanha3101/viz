import json
from typing import Any, Dict, Optional

from pydantic import Field, model_validator
from sqlmodel import SQLModel


class ExperimentCreate(SQLModel):
    """
    Schema for creating a new experiment.
    """

    project_id: str = Field(alias="projectId")
    user_id: str = Field(alias="userId")
    name: str
    description: Optional[str] = None
    model_id: str = Field(alias="modelId")
    task_id: str = Field(alias="taskId")
    hyperparameters: Optional[Dict[str, Any]] = None
    epochs: Optional[int] = None

    @model_validator(mode="before")
    @classmethod
    def validate_hyperparameters(cls, values: Dict[str, Any]) -> Dict[str, Any]:
        """
        Ensures hyperparameters are a dictionary.
        """
        if "hyperparameters" in values and isinstance(values["hyperparameters"], str):
            try:
                values["hyperparameters"] = json.loads(values["hyperparameters"])
            except json.JSONDecodeError:
                raise ValueError("Hyperparameters must be a valid JSON string or dictionary")
        return values


class ExperimentUpdate(SQLModel):
    """
    Schema for updating an existing experiment.
    """

    name: Optional[str] = None
    description: Optional[str] = None
    hyperparameters: Optional[Dict[str, Any]] = None
    accuracy: Optional[float] = None
    loss: Optional[float] = None
    f1_score: Optional[float] = Field(default=None, alias="f1Score")
    precision: Optional[float] = None
    recall: Optional[float] = None
    epochs: Optional[int] = None
    training_time: Optional[str] = Field(default=None, alias="trainingTime")
    status: Optional[str] = None
    completed_at: Optional[str] = Field(default=None, alias="completedAt")

    @model_validator(mode="before")
    @classmethod
    def validate_hyperparameters(cls, values: Dict[str, Any]) -> Dict[str, Any]:
        """
        Ensures hyperparameters are a dictionary.
        """
        if "hyperparameters" in values and isinstance(values["hyperparameters"], str):
            try:
                values["hyperparameters"] = json.loads(values["hyperparameters"])
            except json.JSONDecodeError:
                raise ValueError("Hyperparameters must be a valid JSON string or dictionary")
        return values


class ExperimentResponse(SQLModel):
    """
    Schema for returning experiment data.
    """

    id: str
    project_id: str = Field(alias="projectId")
    user_id: str = Field(alias="userId")
    name: str
    description: Optional[str] = None
    model_id: str = Field(alias="modelId")
    task_id: str = Field(alias="taskId")
    hyperparameters: Optional[Dict[str, Any]] = None
    accuracy: Optional[float] = None
    loss: Optional[float] = None
    f1_score: Optional[float] = Field(default=None, alias="f1Score")
    precision: Optional[float] = None
    recall: Optional[float] = None
    epochs: Optional[int] = None
    training_time: Optional[str] = Field(default=None, alias="trainingTime")
    status: str
    created_at: str = Field(alias="createdAt")
    completed_at: Optional[str] = Field(default=None, alias="completedAt")

    model_config = {"populate_by_name": True}

    @model_validator(mode="before")
    @classmethod
    def parse_hyperparameters(cls, data: Any) -> Any:
        """
        Parses hyperparameters from JSON string to dictionary for response.
        """
        if isinstance(data, dict) and "hyperparameters" in data and isinstance(data["hyperparameters"], str):
            try:
                data["hyperparameters"] = json.loads(data["hyperparameters"])
            except json.JSONDecodeError:
                data["hyperparameters"] = {}  # Fallback to empty dict if invalid JSON
        elif hasattr(data, "hyperparameters") and isinstance(data.hyperparameters, str):
            try:
                data.hyperparameters = json.loads(data.hyperparameters)
            except json.JSONDecodeError:
                data.hyperparameters = {}
        return data

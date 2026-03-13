import json
from typing import TYPE_CHECKING, Any, Dict, List, Optional
from uuid import uuid4

from sqlalchemy import JSON, Column
from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.models.experiment import Experiment
    from app.models.notification import Notification
    from app.models.project import Project


class UserBase(SQLModel):
    """
    Base model for User, defining common fields.
    """

    username: str = Field(unique=True, index=True)
    email: str = Field(unique=True, index=True)
    password: str  # Hashed password
    role: str = Field(default="user")  # 'admin', 'user'
    display_name: Optional[str] = Field(default=None, alias="displayName")
    first_name: Optional[str] = Field(default=None, alias="firstName")
    last_name: Optional[str] = Field(default=None, alias="lastName")
    gender: Optional[str] = None
    date_of_birth: Optional[str] = Field(default=None, alias="dateOfBirth")  # ISO string
    city: Optional[str] = None
    institution: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = Field(default=None, alias="avatarUrl")
    created_at: str  # ISO string
    last_login_at: Optional[str] = Field(default=None, alias="lastLoginAt")  # ISO string
    is_active: bool = Field(default=True, alias="isActive")
    stats: Dict[str, Any] = Field(default_factory=lambda: {"projects": 0, "experiments": 0, "stars": 0}, sa_column=Column(JSON))


class User(UserBase, table=True):
    """
    Database model for a User.
    """

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, index=True)

    # Relationships
    projects: List["Project"] = Relationship(back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    experiments: List["Experiment"] = Relationship(back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    notifications: List["Notification"] = Relationship(back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"})

    @property
    def full_name(self) -> str:
        """
        Returns the full name of the user.
        """
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.display_name or self.username

    @property
    def stats_dict(self) -> Dict[str, Any]:
        """
        Returns stats as a dictionary, parsing the JSON string.
        """
        if self.stats:
            # SQLModel handles JSON directly, so it might already be a dict
            if isinstance(self.stats, str):
                return json.loads(self.stats)
            return self.stats
        return {"projects": 0, "experiments": 0, "stars": 0}

    @stats_dict.setter
    def stats_dict(self, value: Dict[str, Any]) -> None:
        """
        Sets stats from a dictionary, converting to JSON string.
        """
        self.stats = value # SQLModel handles direct dict assignment for JSON columns

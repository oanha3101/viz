from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session

from app.core.dependencies import get_current_active_user, get_db
from app.models.experiment import Experiment
from app.models.project import Project
from app.models.user import User

router = APIRouter()


@router.get("/can-access", response_model=dict[str, bool])
async def can_access_resource(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    resource_type: Annotated[str, Query(description="Type of resource (e.g., 'project', 'experiment')")],
    resource_id: Annotated[str, Query(description="ID of the resource")],
    action: Annotated[str | None, Query(description="Action to perform (e.g., 'read', 'write')", alias="action")] = None,
) -> dict[str, bool]:
    """
    Checks if the current user has permission to access a specific resource.

    This is a simplified access control check. In a real-world application,
    this would involve more complex role-based or attribute-based access control logic.
    """
    can_access = False

    if resource_type == "project":
        project = db.get(Project, resource_id)
        if not project:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

        # Owner or Admin can access
        if project.user_id == current_user.id or current_user.role == "admin":
            can_access = True
        # Public projects can be read by anyone
        elif project.is_public and action in [None, "read"]:
            can_access = True
        # For write actions, only owner/admin
        elif action in ["write", "update", "delete"] and project.user_id != current_user.id and current_user.role != "admin":
            can_access = False # Explicitly deny if not owner/admin for write actions

    elif resource_type == "experiment":
        experiment = db.get(Experiment, resource_id)
        if not experiment:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment not found")

        # Access control for experiments:
        # 1. Admin can access any experiment.
        # 2. Experiment owner can access their own experiment.
        # 3. Project owner can access experiments within their project (assuming project ownership implies experiment access).
        if current_user.role == "admin":
            can_access = True
        elif experiment.user_id == current_user.id:
            can_access = True
        else:
            # Check if current user owns the parent project
            project = db.get(Project, experiment.project_id)
            if project and project.user_id == current_user.id:
                can_access = True
            # For write actions, only owner/admin/project owner
            elif action in ["write", "update", "delete"] and not can_access:
                can_access = False # Explicitly deny if not owner/admin/project owner for write actions

    else:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid resource type")

    return {"canAccess": can_access}

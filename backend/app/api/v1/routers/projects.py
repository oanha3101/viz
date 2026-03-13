from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select

from app.core.dependencies import get_current_active_user, get_db
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectResponse, ProjectUpdate

router = APIRouter()


@router.get("/", response_model=list[ProjectResponse])
async def read_projects(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: Annotated[str | None, Query(alias="userId")] = None,
    is_public: Annotated[bool | None, Query(alias="isPublic")] = None,
    status: Annotated[str | None, Query()] = None,
    task_id: Annotated[str | None, Query(alias="taskId")] = None,
    model_id: Annotated[str | None, Query(alias="modelId")] = None,
) -> list[Project]:
    """
    Retrieves a list of projects, with optional filters.
    Non-admin users can only see their own projects and public projects.
    Admins can see all projects.
    """
    query = select(Project)

    if current_user.role != "admin":
        # Non-admin users can only see their own projects OR public projects
        query = query.where((Project.user_id == current_user.id) | Project.is_public)
        if user_id and user_id != current_user.id:
            # If a specific user_id is requested by a non-admin, they can only see public projects of that user.
            query = query.where(Project.user_id == user_id, Project.is_public)
        elif user_id: # user_id matches current_user.id
            query = query.where(Project.user_id == user_id)
        if is_public is not None:
            query = query.where(Project.is_public == is_public)
    else:  # Admin can filter by any user_id or public status
        if user_id:
            query = query.where(Project.user_id == user_id)
        if is_public is not None:
            query = query.where(Project.is_public == is_public)

    if status:
        query = query.where(Project.status == status)
    if task_id:
        query = query.where(Project.task_id == task_id)
    if model_id:
        query = query.where(Project.model_id == model_id)

    projects = db.exec(query).all()
    return projects


@router.get("/public", response_model=list[ProjectResponse])
async def read_public_projects(
    db: Annotated[Session, Depends(get_db)],
) -> list[Project]:
    """
    Retrieves all public projects.
    """
    projects = db.exec(select(Project).where(Project.is_public)).all()
    return projects


@router.get("/{project_id}", response_model=ProjectResponse)
async def read_project(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    project_id: str,
) -> Project:
    """
    Retrieves a single project by ID.
    """
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Access control: Only owner, admin, or public projects can be viewed
    if project.user_id != current_user.id and not project.is_public and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this project")

    return project


@router.get("/user/{user_id}", response_model=list[ProjectResponse])
async def read_projects_by_user(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: str,
) -> list[Project]:
    """
    Retrieves all projects belonging to a specific user.
    Non-admin users can only see their own projects or public projects of other users.
    """
    if user_id == current_user.id or current_user.role == "admin":
        # User is requesting their own projects or admin is requesting any user's projects
        projects = db.exec(select(Project).where(Project.user_id == user_id)).all()
    else:
        # User is requesting another user's projects, only show public ones
        projects = db.exec(select(Project).where(Project.user_id == user_id, Project.is_public)).all()

    return projects


@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    project_in: ProjectCreate,
) -> Project:
    """
    Creates a new project.
    """
    # Ensure the userId in the request matches the current user
    if project_in.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Project must be created by the current user")

    project = Project.model_validate(project_in)
    project.created_at = datetime.now().isoformat()
    project.updated_at = datetime.now().isoformat()

    db.add(project)
    db.commit()
    db.refresh(project)

    # Update user stats
    current_user.stats["projects"] = current_user.stats.get("projects", 0) + 1
    db.add(current_user)
    db.commit()
    db.refresh(current_user)

    return project


@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    project_id: str,
    project_in: ProjectUpdate,
) -> Project:
    """
    Updates an existing project.
    """
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Access control: Only owner or admin can update
    if project.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this project")

    update_data = project_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(project, field, value)

    project.updated_at = datetime.now().isoformat()
    if project_in.status == "Hoàn thành" and not project.completed_at:
        project.completed_at = datetime.now().isoformat()

    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.delete("/{project_id}", response_model=dict[str, bool])
async def delete_project(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    project_id: str,
) -> dict[str, bool]:
    """
    Deletes a project and its associated experiments and notifications.
    Cascading deletes are handled by SQLModel relationships.
    """
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Access control: Only owner or admin can delete
    if project.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this project")

    # Associated experiments and notifications will be deleted automatically due to sa_delete_cascade=True
    # on the relationships in the Project model.
    db.delete(project)
    db.commit()

    # Update user stats
    current_user.stats["projects"] = max(0, current_user.stats.get("projects", 0) - 1)
    db.add(current_user)
    db.commit()
    db.refresh(current_user)

    return {"success": True}


@router.post("/{project_id}/star", response_model=ProjectResponse)
async def star_project(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    project_id: str,
) -> Project:
    """
    Stars a project.
    """
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Only public projects can be starred by others, or owner can star their own
    if not project.is_public and project.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot star a private project you don't own")

    project.stars = (project.stars or 0) + 1
    db.add(project)
    db.commit()
    db.refresh(project)

    # Update owner's total stars stat
    owner = db.get(User, project.user_id)
    if owner:
        owner.stats["stars"] = (owner.stats.get("stars", 0) or 0) + 1
        db.add(owner)
        db.commit()
        db.refresh(owner)

    return project


@router.post("/{project_id}/download", response_model=ProjectResponse)
async def download_project(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    project_id: str,
) -> Project:
    """
    Increments the download count for a project.
    """
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Only public projects can be downloaded by others, or owner can download their own
    if not project.is_public and project.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot download a private project you don't own")

    project.downloads = (project.downloads or 0) + 1
    db.add(project)
    db.commit()
    db.refresh(project)
    return project

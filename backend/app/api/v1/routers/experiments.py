from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select

from app.core.dependencies import get_current_active_user, get_db
from app.models.experiment import Experiment
from app.models.project import Project
from app.models.user import User
from app.schemas.experiment import ExperimentCreate, ExperimentResponse, ExperimentUpdate

router = APIRouter()


@router.get("/", response_model=list[ExperimentResponse])
async def read_experiments(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    project_id: Annotated[str | None, Query(alias="projectId")] = None,
    user_id: Annotated[str | None, Query(alias="userId")] = None,
    status: Annotated[str | None, Query()] = None,
) -> list[Experiment]:
    """
    Retrieves a list of experiments, with optional filters.
    Users can only see their own experiments or experiments from projects they own.
    Admins can see all experiments.
    """
    query = select(Experiment)

    if current_user.role != "admin":
        # Non-admin users can only see their own experiments
        query = query.where(Experiment.user_id == current_user.id)
        # If project_id is provided, ensure it belongs to the user
        if project_id:
            project = db.get(Project, project_id)
            if not project or project.user_id != current_user.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Not authorized to access experiments for this project",
                )
            query = query.where(Experiment.project_id == project_id)
        # If user_id is provided, it must match the current user's ID
        if user_id and user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to access experiments for other users",
            )
        elif user_id:
            query = query.where(Experiment.user_id == user_id)
    else:  # Admin can filter by any user_id or project_id
        if project_id:
            query = query.where(Experiment.project_id == project_id)
        if user_id:
            query = query.where(Experiment.user_id == user_id)

    if status:
        query = query.where(Experiment.status == status)

    experiments = db.exec(query).all()
    return experiments


@router.get("/{experiment_id}", response_model=ExperimentResponse)
async def read_experiment(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    experiment_id: str,
) -> Experiment:
    """
    Retrieves a single experiment by ID.
    """
    experiment = db.get(Experiment, experiment_id)
    if not experiment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment not found")

    # Access control: Only owner, project owner, or admin can view
    if experiment.user_id != current_user.id and current_user.role != "admin":
        project = db.get(Project, experiment.project_id)
        if not project or project.user_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this experiment")

    return experiment


@router.get("/project/{project_id}", response_model=list[ExperimentResponse])
async def read_experiments_by_project(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    project_id: str,
) -> list[Experiment]:
    """
    Retrieves all experiments belonging to a specific project.
    """
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Access control: Only project owner or admin can view experiments for a project
    if project.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access experiments for this project"
        )

    experiments = db.exec(select(Experiment).where(Experiment.project_id == project_id)).all()
    return experiments


@router.get("/user/{user_id}", response_model=list[ExperimentResponse])
async def read_experiments_by_user(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: str,
) -> list[Experiment]:
    """
    Retrieves all experiments belonging to a specific user.
    """
    # Access control: Users can only view their own experiments, unless admin
    if user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access other users' experiments")

    experiments = db.exec(select(Experiment).where(Experiment.user_id == user_id)).all()
    return experiments


@router.post("/", response_model=ExperimentResponse, status_code=status.HTTP_201_CREATED)
async def create_experiment(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    experiment_in: ExperimentCreate,
) -> Experiment:
    """
    Creates a new experiment.
    """
    project = db.get(Project, experiment_in.project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Ensure the current user is the owner of the project
    if project.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to create experiments for this project")

    # Ensure the userId in the request matches the current user
    if experiment_in.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Experiment must be created by the current user")

    experiment = Experiment.model_validate(experiment_in)
    experiment.created_at = datetime.now().isoformat()

    db.add(experiment)
    db.commit()
    db.refresh(experiment)

    # Update project stats (e.g., status, last updated)
    project.status = "Đang huấn luyện"  # Example status update
    project.updated_at = datetime.now().isoformat()
    db.add(project)
    db.commit()
    db.refresh(project)

    # Update user stats
    current_user.stats["experiments"] = current_user.stats.get("experiments", 0) + 1
    db.add(current_user)
    db.commit()
    db.refresh(current_user)

    return experiment


@router.put("/{experiment_id}", response_model=ExperimentResponse)
async def update_experiment(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    experiment_id: str,
    experiment_in: ExperimentUpdate,
) -> Experiment:
    """
    Updates an existing experiment.
    """
    experiment = db.get(Experiment, experiment_id)
    if not experiment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment not found")

    # Access control: Only owner or admin can update
    if experiment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this experiment")

    update_data = experiment_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(experiment, field, value)

    if experiment_in.status == "completed" and not experiment.completed_at:
        experiment.completed_at = datetime.now().isoformat()

    db.add(experiment)
    db.commit()
    db.refresh(experiment)
    return experiment

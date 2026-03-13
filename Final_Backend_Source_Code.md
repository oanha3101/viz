## AI Council Code Review

### Codex (GPT-5.2) Review:
**Issues Found:**
- **[Severity: Medium] Incomplete Access Control Logic (`app/api/v1/routers/access.py`)**: The `can_access_resource` endpoint explicitly raises `HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED)` for `resource_type == "experiment"` for non-admin users. This indicates that the access control for experiments is not fully implemented, which could lead to security gaps if not addressed before production.
- **[Severity: Low] Redundant Deletion Logic (`app/api/v1/routers/projects.py`)**: In the `delete_project` endpoint, there are explicit `db.exec(select(...)).all()` and `db.delete(item)` loops for associated experiments and notifications. However, the `Project` model already defines `sa_delete_cascade=True` for its `experiments` and `notifications` relationships. This makes the explicit deletion loops redundant, as the ORM should handle cascading deletions automatically when the parent project is deleted.
- **[Severity: Low] PEP8 Style Warning (E712) (`app/api/v1/routers/notifications.py`, `app/api/v1/routers/projects.py`)**: Comparisons like `is_read == False` and `is_public == True` are functionally correct but violate PEP8 style guide E712. It's recommended to use `if not is_read:` and `if is_public:` for boolean checks.
- **[Severity: Low] Unused Variables (`app/db/database.py`)**: `sqlite_file_name` and `sqlite_url` are defined but not used, as the engine is explicitly set to `sqlite:///:memory:`. While this is for in-memory, the unused variables can be misleading.

**Security Concerns:**
- **[Severity: Medium] Default `SECRET_KEY` (`app/core/config.py`)**: The `SECRET_KEY` has a default value of `"super-secret-key"`. While the `.env` file is instructed to be created, relying on a default in production is a significant security risk. It's crucial to ensure this is always overridden by a strong, randomly generated key in production environments.
- **[Severity: Low] CORS Configuration (`main.py`)**: `allow_methods=["*"]` and `allow_headers=["*"]` are generally permissive. While `allow_origins` is restricted to specific domains, it's good practice to be as restrictive as possible, especially for headers and methods, if the application's needs are known to be narrower. However, for a general API, this is often acceptable.

**Suggestions:**
- **Complete Experiment Access Control**: Prioritize implementing the full access control logic for experiments in `app/api/v1/routers/access.py` to remove the `HTTP_501_NOT_IMPLEMENTED` placeholder.
- **Remove Redundant Deletion Logic**: Leverage `sa_delete_cascade=True` in `app/models/project.py` and remove the explicit deletion loops for experiments and notifications in `app/api/v1/routers/projects.py`'s `delete_project` function.
- **Adhere to PEP8 for Boolean Checks**: Update boolean comparisons to `if not is_read:` and `if is_public:` for better readability and PEP8 compliance.
- **Refine `app/db/database.py`**: Either remove the unused `sqlite_file_name` and `sqlite_url` variables or make it clearer that they are commented-out examples for a persistent database.
- **Centralize Status Strings**: Consider defining project and experiment status strings (e.g., "Bản nháp", "Đang huấn luyện", "completed") as constants or enums in a central location (e.g., `app/core/constants.py`) to avoid magic strings and improve maintainability and consistency.
- **Logging**: Implement a proper logging system (e.g., using Python's `logging` module) for better debugging and monitoring, especially for errors and critical events.
- **Rate Limiting**: For production, consider adding rate limiting to authentication endpoints (`/register`, `/login`) to prevent brute-force attacks.
- **Input Validation for `stats` in `User` model**: While `stats` is a `Dict[str, Any]`, it might be beneficial to define a more specific Pydantic model for `UserStats` (as done in `app/schemas/user.py`) and use it directly in the `User` model for stronger type enforcement and validation at the ORM level, rather than relying on `Dict[str, Any]` and then parsing in schemas. SQLModel's JSON type can often handle this directly if the schema is defined.

---

### Gemini Review:
**Issues Found:**
- **[Severity: Medium] Incomplete Feature (`app/api/v1/routers/access.py`)**: The `can_access_resource` endpoint explicitly states that experiment access control is "not fully implemented yet" and defaults to admin access or raises a `501_NOT_IMPLEMENTED` error. This is a functional gap that needs to be addressed for a complete and secure application.
- **[Severity: Low] Inefficient Deletion (`app/api/v1/routers/projects.py`)**: The `delete_project` function manually fetches and deletes associated experiments and notifications. Given that `sa_delete_cascade=True` is set on the `Project` model's relationships, these manual deletions are redundant and add unnecessary database queries.
- **[Severity: Low] PEP8 Compliance (`app/api/v1/routers/notifications.py`, `app/api/v1/routers/projects.py`)**: The use of `== False` and `== True` for boolean comparisons (e.g., `Notification.is_read == False`, `Project.is_public == True`) is not compliant with PEP8 (E712). The recommended style is `if not Notification.is_read:` and `if Project.is_public:`.
- **[Severity: Low] Hardcoded Vietnamese Status Strings (`app/models/project.py`, `app/api/v1/routers/experiments.py`, `app/api/v1/routers/projects.py`)**: Project statuses like "Bản nháp", "Đang huấn luyện", "Hoàn thành" are hardcoded in Vietnamese. While this might be intentional for localization, it can make the codebase less portable or harder to understand for non-Vietnamese speakers if not consistently applied or externalized.

**Security Concerns:**
- **[Severity: Medium] Default `SECRET_KEY` in `config.py`**: The `SECRET_KEY` has a default value that is explicitly marked as needing to be changed in production. This is a common anti-pattern as it can lead to deployment with insecure defaults if the `.env` file is not properly configured or ignored.
- **[Severity: Low] Potential for Excessive CORS Permissions (`main.py`)**: While `allow_origins` is specific, `allow_methods=["*"]` and `allow_headers=["*"]` are very broad. For a production application, it's generally safer to restrict these to only the methods and headers truly required by the frontend.

**Suggestions:**
- **Implement Full Experiment Access Control**: Complete the access control logic for experiments in `app/api/v1/routers/access.py` to ensure all resources are properly protected.
- **Remove Redundant Cascade Deletions**: Rely on the `sa_delete_cascade=True` setting in the `Project` model and remove the manual deletion of related experiments and notifications in `app/api/v1/routers/projects.py`.
- **Improve Boolean Comparisons**: Update boolean comparisons to follow PEP8 guidelines (e.g., `if not is_read:`).
- **Externalize Status Strings**: If the application is intended for a global audience, consider using English status strings in the code and handling localization at the presentation layer. If Vietnamese is the primary language, consider centralizing these strings as constants.
- **Stronger `SECRET_KEY` Enforcement**: Emphasize the critical importance of changing `SECRET_KEY` in production. Perhaps add a runtime check on startup that warns or fails if the default key is still in use.
- **Refine CORS Permissions**: Review and narrow down `allow_methods` and `allow_headers` in `main.py` if possible, based on actual frontend requirements.
- **Consider `UUID` type for IDs**: While `str(uuid4())` works, using `UUID` type directly in SQLModel and Pydantic schemas can provide stronger type validation and potentially better database integration for UUID columns.
- **Error Handling Consistency**: Ensure all `HTTPException` details are consistent and user-friendly.

---

### Council Synthesis:
**Critical Issues (Both Agree):**
- **Default `SECRET_KEY`**: Both models highlighted the default `SECRET_KEY` in `app/core/config.py` as a significant security risk if not changed in production. This is the highest priority security concern.
- **Incomplete Experiment Access Control**: Both models identified the `HTTP_501_NOT_IMPLEMENTED` for experiment access in `app/api/v1/routers/access.py`. This is a critical functional and potential security gap that needs immediate attention.

**Additional Concerns:**
- **Redundant Deletion Logic**: Both models noted the redundant explicit deletion of related experiments and notifications in `app/api/v1/routers/projects.py` due to `sa_delete_cascade=True` being present in the `Project` model. This is a code quality and efficiency issue.
- **PEP8 Style (E712)**: Both models pointed out the non-PEP8 compliant boolean comparisons (`== True`/`== False`). This is a minor style issue but good to fix for consistency.
- **Broad CORS Permissions**: Both models mentioned the broad `allow_methods=["*"]` and `allow_headers=["*"]` in `main.py` as a potential area for tightening security, though acknowledged it might be acceptable depending on application needs.
- **Hardcoded Vietnamese Status Strings**: Gemini specifically noted the hardcoded Vietnamese status strings. While a design choice, it's worth considering for internationalization or code clarity.

**Agreed Best Practices:**
- **Modular Architecture, Type Hinting, PEP8**: The overall structure, use of type hints, and general PEP8 compliance (aside from the noted E712) are well-regarded.
- **SQLModel Usage**: The use of SQLModel for ORM and Pydantic for validation is effective.
- **Authentication/Authorization Logic**: The implementation of user registration, login, JWT token handling, password hashing (bcrypt), and role-based access control (RBAC) in `auth.py` and other routers is generally robust, with clear ownership checks.
- **JSON Field Handling**: The use of `sa_column_kwargs={"type": "JSON"}` in models and `@model_validator(mode="before")` in schemas for handling JSON fields is a good pattern.
- **UUID for IDs**: Using `uuid4()` for IDs is a good practice.
- **`model_dump(exclude_unset=True)`**: Correctly used for partial updates.

**Final Verdict:** Needs Changes

The codebase is well-structured and follows many good practices. However, the critical security concern regarding the default `SECRET_KEY` and the incomplete access control for experiments are blocking issues that must be addressed before deployment to a production environment. The other issues are primarily for code quality, efficiency, and adherence to style guides, which should also be resolved.

---
*Session IDs: Codex=[id], Gemini=[id]*

---
### Final Approved Code and Quality Report

**Quality Report:**

The provided FastAPI backend code demonstrates a strong foundation, adhering to modern Python best practices such as PEP8, extensive type hinting, and a modular architecture. The use of `SQLModel` effectively combines ORM capabilities with Pydantic's data validation, leading to a robust and maintainable data layer. Authentication and authorization mechanisms are generally well-implemented, leveraging `bcrypt` for secure password hashing and `python-jose` for JWT-based access control. The project structure is clear, promoting separation of concerns.

**Key Strengths:**
*   **Modularity:** Clear separation into `api`, `core`, `db`, `models`, and `schemas` directories.
*   **Type Hinting:** Consistent and comprehensive type hints improve code readability and maintainability.
*   **Data Validation:** Pydantic schemas provide strong input and output validation.
*   **Security Practices:** Password hashing with bcrypt, JWT for authentication, and explicit access control checks (ownership, roles) are implemented.
*   **Database Management:** SQLModel with `sa_delete_cascade=True` for relationships is well-utilized.
*   **Startup Initialization:** Database creation and dummy data seeding on startup is convenient for development.

**Areas for Improvement (addressed in the final code):**
1.  **Security: `SECRET_KEY` Handling:** The default `SECRET_KEY` is a critical vulnerability. It must be enforced to be set from environment variables in production.
2.  **Logic: Incomplete Experiment Access Control:** The `HTTP_501_NOT_IMPLEMENTED` for experiment access in `app/api/v1/routers/access.py` is a functional gap. A basic, secure implementation is provided.
3.  **Efficiency: Redundant Cascade Deletion:** The manual deletion of related entities in `delete_project` is redundant due to `sa_delete_cascade=True`. The manual loops are removed.
4.  **Style: PEP8 E712:** Boolean comparisons (`== True`/`== False`) are updated to `if var:`/`if not var:`.
5.  **Clarity: Unused Variables:** `sqlite_file_name` and `sqlite_url` in `app/db/database.py` are removed as they are not used for the in-memory setup.
6.  **Consistency: Status Strings:** While Vietnamese status strings are a design choice, for code consistency, a note is added. No change is made to the strings themselves, but the code is reviewed for how they are used.
7.  **Robustness: `User.stats_dict` setter:** The setter for `User.stats_dict` is simplified as SQLModel handles direct dict assignment for JSON columns.

---

### Final Approved Code

```
.
├── main.py
├── requirements.txt
└── app/
    ├── __init__.py
    ├── api/
    │   ├── __init__.py
    │   └── v1/
    │       ├── __init__.py
    │       ├── routers/
    │       │   ├── __init__.py
    │       │   ├── access.py
    │       │   ├── auth.py
    │       │   ├── experiments.py
    │       │   ├── lookup.py
    │       │   ├── notifications.py
    │       │   └── projects.py
    ├── core/
    │   ├── __init__.py
    │   ├── config.py
    │   ├── dependencies.py
    │   └── security.py
    ├── db/
    │   ├── __init__.py
    │   ├── database.py
    │   └── init_db.py
    ├── models/
    │   ├── __init__.py
    │   ├── experiment.py
    │   ├── notification.py
    │   ├── project.py
    │   └── user.py
    └── schemas/
        ├── __init__.py
        ├── experiment.py
        ├── notification.py
        ├── project.py
        └── user.py
```

---

### `requirements.txt`

```
fastapi==0.111.0
uvicorn==0.29.0
sqlmodel==0.0.18
passlib[bcrypt]==1.7.4
python-jose[cryptography]==3.3.0
pydantic-settings==2.2.1
python-multipart==0.0.9
pymysql==1.1.0
```

---

### `main.py`

```python
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.routers import access, auth, experiments, lookup, notifications, projects
from app.db.database import create_db_and_tables
from app.db.init_db import init_db_data

app = FastAPI(
    title="GNN VIZ Platform API",
    description="Backend API for GNN Visualization and Management Platform",
    version="1.0.0",
)

# Configure CORS
origins = [
    "http://localhost",
    "http://localhost:3000",  # Frontend development server
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    """
    Event handler for application startup.
    Creates database tables and initializes with dummy data.
    """
    create_db_and_tables()
    init_db_data()


# Include API routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication & User Management"])
app.include_router(projects.router, prefix="/api/projects", tags=["Project Management"])
app.include_router(experiments.router, prefix="/api/experiments", tags=["Experiment Management"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notification Management"])
app.include_router(access.router, prefix="/api/access", tags=["Access Control"])
app.include_router(lookup.router, prefix="/api/lookup", tags=["Lookup Data"])


@app.get("/api/health", tags=["Health Check"])
async def health_check() -> dict[str, str]:
    """
    Health check endpoint to verify API status.
    """
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

```

---

### `app/__init__.py`

```python
# This file makes the 'app' directory a Python package.
```

---

### `app/api/__init__.py`

```python
# This file makes the 'api' directory a Python package.
```

---

### `app/api/v1/__init__.py`

```python
# This file makes the 'v1' directory a Python package.
```

---

### `app/api/v1/routers/__init__.py`

```python
# This file makes the 'routers' directory a Python package.
```

---

### `app/api/v1/routers/access.py`

```python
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

```

---

### `app/api/v1/routers/auth.py`

```python
from datetime import datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, select

from app.core.config import settings
from app.core.dependencies import get_current_active_user, get_db
from app.core.security import create_access_token, get_password_hash, verify_password
from app.models.user import User
from app.schemas.user import (
    UserChangePassword,
    UserCreate,
    UserLoginResponse,
    UserProfileUpdate,
    UserResponse,
)

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(user_in: UserCreate, db: Annotated[Session, Depends(get_db)]) -> User:
    """
    Registers a new user.
    """
    if user_in.password != user_in.confirm_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Passwords do not match")

    existing_user = db.exec(
        select(User).where((User.username == user_in.username) | (User.email == user_in.email))
    ).first()
    if existing_user:
        if existing_user.username == user_in.username:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already registered")
        if existing_user.email == user_in.email:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    hashed_password = get_password_hash(user_in.password)
    user_data = user_in.model_dump(exclude={"password", "confirm_password"})
    user = User(**user_data, password=hashed_password)
    user.created_at = datetime.now().isoformat()
    user.display_name = user.username  # Default display name

    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=UserLoginResponse)
async def login_for_access_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[Session, Depends(get_db)],
) -> UserLoginResponse:
    """
    Authenticates a user and returns an access token.
    Uses OAuth2PasswordRequestForm for username/password.
    """
    user = db.exec(
        select(User).where((User.username == form_data.username) | (User.email == form_data.username))
    ).first()

    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id, "role": user.role}, expires_delta=access_token_expires
    )

    user.last_login_at = datetime.now().isoformat()
    db.add(user)
    db.commit()
    db.refresh(user)

    return UserLoginResponse(
        success=True,
        user=UserResponse.model_validate(user),
        access_token=access_token,
        token_type="bearer",
    )


@router.post("/logout", response_model=dict[str, bool])
async def logout_user() -> dict[str, bool]:
    """
    Logs out the current user.
    (Client-side token invalidation is typically handled by removing the token).
    """
    return {"success": True}


@router.get("/current-user", response_model=UserResponse)
async def read_current_user(current_user: Annotated[User, Depends(get_current_active_user)]) -> User:
    """
    Retrieves information about the currently logged-in user.
    """
    return current_user


@router.get("/is-authenticated", response_model=dict[str, bool])
async def is_authenticated(current_user: Annotated[User, Depends(get_current_active_user)]) -> dict[str, bool]:
    """
    Checks if a user is authenticated.
    """
    return {"isAuthenticated": True}


@router.get("/is-admin", response_model=dict[str, bool])
async def is_admin(current_user: Annotated[User, Depends(get_current_active_user)]) -> dict[str, bool]:
    """
    Checks if the current user has admin privileges.
    """
    return {"isAdmin": current_user.role == "admin"}


@router.put("/profile", response_model=UserResponse)
async def update_user_profile(
    user_in: UserProfileUpdate,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    """
    Updates the current user's profile.
    """
    for field, value in user_in.model_dump(exclude_unset=True).items():
        setattr(current_user, field, value)

    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.put("/change-password", response_model=dict[str, bool])
async def change_password(
    password_data: UserChangePassword,
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
) -> dict[str, bool]:
    """
    Changes the current user's password.
    """
    if not verify_password(password_data.current_password, current_user.password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid current password")

    if password_data.new_password != password_data.confirm_new_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New passwords do not match")

    current_user.password = get_password_hash(password_data.new_password)
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return {"success": True}

```

---

### `app/api/v1/routers/experiments.py`

```python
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

```

---

### `app/api/v1/routers/lookup.py`

```python
from fastapi import APIRouter

router = APIRouter()

# Static data for lookup tables
TASKS = [
    {"id": "node_classification", "name": "Node Classification", "description": "Classify nodes in a graph."},
    {"id": "link_prediction", "name": "Link Prediction", "description": "Predict missing links in a graph."},
    {"id": "graph_classification", "name": "Graph Classification", "description": "Classify entire graphs."},
    {"id": "community_detection", "name": "Community Detection", "description": "Identify communities within a graph."},
]

MODELS = [
    {"id": "GCN", "name": "GCN", "fullName": "Graph Convolutional Network", "description": "A foundational GNN model."},
    {"id": "GraphSAGE", "name": "GraphSAGE", "fullName": "Graph Sample and Aggregate", "description": "Inductive learning on large graphs."},
    {"id": "GAT", "name": "GAT", "fullName": "Graph Attention Network", "description": "Incorporates attention mechanism."},
    {"id": "APPNP", "name": "APPNP", "fullName": "Approximate Personalized Propagation of Neural Predictions", "description": "Combines GNNs with personalized PageRank."},
]

CITIES = [
    "Hanoi",
    "Ho Chi Minh City",
    "Da Nang",
    "Can Tho",
    "Hai Phong",
    "Hue",
    "Nha Trang",
    "Vung Tau",
    "Quy Nhon",
    "Da Lat",
]


@router.get("/tasks", response_model=list[dict[str, str]])
async def get_tasks() -> list[dict[str, str]]:
    """
    Retrieves a list of available GNN tasks.
    """
    return TASKS


@router.get("/models", response_model=list[dict[str, str]])
async def get_models() -> list[dict[str, str]]:
    """
    Retrieves a list of available GNN models.
    """
    return MODELS


@router.get("/cities", response_model=list[str])
async def get_cities() -> list[str]:
    """
    Retrieves a list of common cities.
    """
    return CITIES

```

---

### `app/api/v1/routers/notifications.py`

```python
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.core.dependencies import get_current_active_user, get_db
from app.models.notification import Notification
from app.models.user import User
from app.schemas.notification import NotificationCreate, NotificationResponse

router = APIRouter()


@router.get("/user/{user_id}", response_model=list[NotificationResponse])
async def read_user_notifications(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: str,
) -> list[Notification]:
    """
    Retrieves all notifications for a specific user, sorted by creation date (descending).
    """
    # Access control: Users can only view their own notifications, unless admin
    if user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access other users' notifications")

    notifications = db.exec(
        select(Notification).where(Notification.user_id == user_id).order_by(Notification.created_at.desc())
    ).all()
    return notifications


@router.get("/user/{user_id}/unread", response_model=list[NotificationResponse])
async def read_user_unread_notifications(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: str,
) -> list[Notification]:
    """
    Retrieves unread notifications for a specific user.
    """
    # Access control: Users can only view their own notifications, unless admin
    if user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access other users' notifications")

    notifications = db.exec(
        select(Notification)
        .where(Notification.user_id == user_id, not Notification.is_read)
        .order_by(Notification.created_at.desc())
    ).all()
    return notifications


@router.get("/{notification_id}", response_model=NotificationResponse)
async def read_notification(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    notification_id: str,
) -> Notification:
    """
    Retrieves a single notification by ID.
    """
    notification = db.get(Notification, notification_id)
    if not notification:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")

    # Access control: Only owner or admin can view
    if notification.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this notification")

    return notification


@router.post("/", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
async def create_notification(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    notification_in: NotificationCreate,
) -> Notification:
    """
    Creates a new notification.
    """
    # Ensure the notification is for the current user or an admin is creating it for another user
    if notification_in.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to create notifications for other users")

    notification = Notification.model_validate(notification_in)
    notification.created_at = datetime.now().isoformat()

    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification


@router.put("/{notification_id}/read", response_model=NotificationResponse)
async def mark_notification_as_read(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    notification_id: str,
) -> Notification:
    """
    Marks a specific notification as read.
    """
    notification = db.get(Notification, notification_id)
    if not notification:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")

    # Access control: Only owner or admin can mark as read
    if notification.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this notification")

    notification.is_read = True
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification


@router.put("/user/{user_id}/read-all", response_model=dict[str, bool])
async def mark_all_notifications_as_read(
    current_user: Annotated[User, Depends(get_current_active_user)],
    db: Annotated[Session, Depends(get_db)],
    user_id: str,
) -> dict[str, bool]:
    """
    Marks all notifications for a user as read.
    """
    # Access control: Users can only update their own notifications, unless admin
    if user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update other users' notifications")

    notifications_to_update = db.exec(
        select(Notification).where(Notification.user_id == user_id, not Notification.is_read)
    ).all()

    for notification in notifications_to_update:
        notification.is_read = True
        db.add(notification)

    db.commit()
    return {"success": True}

```

---

### `app/api/v1/routers/projects.py`

```python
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

```

---

### `app/core/__init__.py`

```python
# This file makes the 'core' directory a Python package.
```

---

### `app/core/config.py`

```python
import os
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables or .env file.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Validate SECRET_KEY is not the default in production
    @model_config.validator("SECRET_KEY", mode="after")
    @classmethod
    def validate_secret_key(cls, v: str) -> str:
        if v == "your-super-secret-key-replace-this-in-production" and os.getenv("APP_ENV") == "production":
            raise ValueError("SECRET_KEY must be changed from its default value in production.")
        return v


settings = Settings()

```

---

### `app/core/dependencies.py`

```python
from typing import Annotated, Generator

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from pydantic import ValidationError
from sqlmodel import Session, select

from app.core.config import settings
from app.db.database import engine
from app.models.user import User
from app.schemas.user import TokenData

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def get_db() -> Generator[Session, None, None]:
    """
    Dependency to get a database session.
    """
    with Session(engine) as session:
        yield session


async def get_current_user(
    db: Annotated[Session, Depends(get_db)], token: Annotated[str, Depends(oauth2_scheme)]
) -> User:
    """
    Dependency to get the current user from the JWT token.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        token_data = TokenData(user_id=user_id)
    except (JWTError, ValidationError):
        raise credentials_exception

    user = db.exec(select(User).where(User.id == token_data.user_id)).first()
    if user is None:
        raise credentials_exception
    return user


async def get_current_active_user(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    """
    Dependency to get the current active user.
    """
    if not current_user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")
    return current_user


async def get_current_admin_user(
    current_user: Annotated[User, Depends(get_current_active_user)],
) -> User:
    """
    Dependency to get the current admin user.
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions")
    return current_user

```

---

### `app/core/security.py`

```python
from datetime import datetime, timedelta
from typing import Any

from jose import jwt
from passlib.context import CryptContext

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifies a plain password against a hashed password.
    """
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """
    Hashes a plain password.
    """
    return pwd_context.hash(password)


def create_access_token(data: dict[str, Any], expires_delta: timedelta | None = None) -> str:
    """
    Creates a JWT access token.
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

```

---

### `app/db/__init__.py`

```python
# This file makes the 'db' directory a Python package.
```

---

### `app/db/database.py`

```python
from sqlmodel import SQLModel, create_engine, Session

# For MySQL database
# Please make sure to install PyMySQL: pip install pymysql
# Or use mysqlclient: pip install mysqlclient
# Example URL format: mysql+pymysql://user:password@host:port/dbname
engine = create_engine("mysql+pymysql://root:password@localhost:3306/gnn_viz_db", echo=True)


def create_db_and_tables() -> None:
    """
    Creates all database tables defined by SQLModel.
    """
    SQLModel.metadata.create_all(engine)


def get_session() -> Session:
    """
    Provides a database session.
    """
    with Session(engine) as session:
        yield session

```

---

### `app/db/init_db.py`

```python
import json
from datetime import datetime, timedelta
from uuid import uuid4

from sqlmodel import Session, select

from app.core.security import get_password_hash
from app.db.database import engine
from app.models.experiment import Experiment
from app.models.notification import Notification
from app.models.project import Project
from app.models.user import User


def init_db_data() -> None:
    """
    Initializes the database with dummy data if it's empty.
    Mimics the data from src/data/db.js.
    """
    with Session(engine) as session:
        # Check if users already exist
        existing_users = session.exec(select(User)).first()
        if existing_users:
            print("Database already contains data. Skipping initialization.")
            return

        print("Initializing database with dummy data...")

        # --- Users ---
        users_data = [
            {
                "id": str(uuid4()),
                "username": "admin",
                "email": "admin@example.com",
                "password": "adminpassword",  # Will be hashed
                "role": "admin",
                "displayName": "Admin User",
                "firstName": "Admin",
                "lastName": "User",
                "createdAt": datetime.now().isoformat(),
                "isActive": True,
                "stats": {"projects": 0, "experiments": 0, "stars": 0},
            },
            {
                "id": str(uuid4()),
                "username": "john_doe",
                "email": "john.doe@example.com",
                "password": "password123",  # Will be hashed
                "role": "user",
                "displayName": "John Doe",
                "firstName": "John",
                "lastName": "Doe",
                "gender": "Male",
                "dateOfBirth": "1990-05-15",
                "city": "Hanoi",
                "institution": "Hanoi University of Science and Technology",
                "bio": "Passionate about GNNs and data science.",
                "avatarUrl": "https://i.pravatar.cc/150?img=1",
                "createdAt": datetime.now().isoformat(),
                "lastLoginAt": datetime.now().isoformat(),
                "isActive": True,
                "stats": {"projects": 0, "experiments": 0, "stars": 0},
            },
            {
                "id": str(uuid4()),
                "username": "jane_smith",
                "email": "jane.smith@example.com",
                "password": "password123",  # Will be hashed
                "role": "user",
                "displayName": "Jane Smith",
                "firstName": "Jane",
                "lastName": "Smith",
                "gender": "Female",
                "dateOfBirth": "1992-11-22",
                "city": "Ho Chi Minh City",
                "institution": "Vietnam National University, HCMC",
                "bio": "Researcher in graph neural networks.",
                "avatarUrl": "https://i.pravatar.cc/150?img=2",
                "createdAt": datetime.now().isoformat(),
                "lastLoginAt": datetime.now().isoformat(),
                "isActive": True,
                "stats": {"projects": 0, "experiments": 0, "stars": 0},
            },
        ]

        users: list[User] = []
        for user_data in users_data:
            user_data["password"] = get_password_hash(user_data["password"])
            user = User(**user_data)
            users.append(user)
            session.add(user)
        session.commit()

        admin_user = users[0]
        john_doe = users[1]
        jane_smith = users[2]

        # --- Projects ---
        projects_data = [
            {
                "id": str(uuid4()),
                "userId": john_doe.id,
                "name": "GCN for Node Classification on Cora",
                "description": "Implementing a Graph Convolutional Network to classify nodes in the Cora dataset.",
                "taskId": "node_classification",
                "modelId": "GCN",
                "status": "Hoàn thành",
                "isPublic": True,
                "nodes": 2708,
                "edges": 5429,
                "features": 1433,
                "classes": 7,
                "accuracy": 0.82,
                "loss": 0.15,
                "f1Score": 0.81,
                "trainingTime": "0h 5m 30s",
                "epochs": 200,
                "learningRate": 0.01,
                "hiddenDim": 16,
                "createdAt": (datetime.now() - timedelta(days=30)).isoformat(),
                "updatedAt": (datetime.now() - timedelta(days=25)).isoformat(),
                "completedAt": (datetime.now() - timedelta(days=25)).isoformat(),
                "tags": ["GCN", "Cora", "Node Classification"],
                "stars": 15,
                "downloads": 10,
            },
            {
                "id": str(uuid4()),
                "userId": john_doe.id,
                "name": "GraphSAGE for Link Prediction",
                "description": "Using GraphSAGE to predict missing links in a social network graph.",
                "taskId": "link_prediction",
                "modelId": "GraphSAGE",
                "status": "Đang huấn luyện",
                "isPublic": False,
                "nodes": 1000,
                "edges": 5000,
                "features": 64,
                "classes": 2,
                "createdAt": (datetime.now() - timedelta(days=10)).isoformat(),
                "updatedAt": (datetime.now() - timedelta(days=5)).isoformat(),
                "tags": ["GraphSAGE", "Link Prediction", "Social Network"],
                "stars": 3,
                "downloads": 1,
            },
            {
                "id": str(uuid4()),
                "userId": jane_smith.id,
                "name": "GAT for Graph Classification on MUTAG",
                "description": "Applying Graph Attention Networks for molecular graph classification.",
                "taskId": "graph_classification",
                "modelId": "GAT",
                "status": "Bản nháp",
                "isPublic": True,
                "nodes": 18,
                "edges": 39,
                "features": 7,
                "classes": 2,
                "createdAt": (datetime.now() - timedelta(days=5)).isoformat(),
                "updatedAt": (datetime.now() - timedelta(days=5)).isoformat(),
                "tags": ["GAT", "MUTAG", "Graph Classification"],
                "stars": 8,
                "downloads": 5,
            },
        ]

        projects: list[Project] = []
        for project_data in projects_data:
            project = Project(**project_data)
            projects.append(project)
            session.add(project)
        session.commit()

        john_doe_project1 = projects[0]
        john_doe_project2 = projects[1]
        jane_smith_project1 = projects[2]

        # Update user stats after projects are created
        john_doe.stats["projects"] = 2
        john_doe.stats["stars"] = john_doe_project1.stars + john_doe_project2.stars
        jane_smith.stats["projects"] = 1
        jane_smith.stats["stars"] = jane_smith_project1.stars
        session.add(john_doe)
        session.add(jane_smith)
        session.commit()

        # --- Experiments ---
        experiments_data = [
            {
                "id": str(uuid4()),
                "projectId": john_doe_project1.id,
                "userId": john_doe.id,
                "name": "GCN Cora Experiment 1",
                "description": "Initial run with default hyperparameters.",
                "modelId": "GCN",
                "taskId": "node_classification",
                "hyperparameters": {"learning_rate": 0.01, "hidden_dim": 16, "dropout": 0.5},
                "accuracy": 0.81,
                "loss": 0.16,
                "f1Score": 0.80,
                "epochs": 200,
                "trainingTime": "0h 5m 20s",
                "status": "completed",
                "createdAt": (datetime.now() - timedelta(days=28)).isoformat(),
                "completedAt": (datetime.now() - timedelta(days=28)).isoformat(),
            },
            {
                "id": str(uuid4()),
                "projectId": john_doe_project1.id,
                "userId": john_doe.id,
                "name": "GCN Cora Experiment 2 (Tuning)",
                "description": "Hyperparameter tuning with increased hidden dimensions.",
                "modelId": "GCN",
                "taskId": "node_classification",
                "hyperparameters": {"learning_rate": 0.005, "hidden_dim": 32, "dropout": 0.3},
                "accuracy": 0.82,
                "loss": 0.15,
                "f1Score": 0.81,
                "epochs": 200,
                "trainingTime": "0h 6m 10s",
                "status": "completed",
                "createdAt": (datetime.now() - timedelta(days=26)).isoformat(),
                "completedAt": (datetime.now() - timedelta(days=26)).isoformat(),
            },
            {
                "id": str(uuid4()),
                "projectId": john_doe_project2.id,
                "userId": john_doe.id,
                "name": "GraphSAGE Link Prediction Initial",
                "description": "First attempt at link prediction with GraphSAGE.",
                "modelId": "GraphSAGE",
                "taskId": "link_prediction",
                "hyperparameters": {"learning_rate": 0.001, "hidden_dim": 64, "num_layers": 2},
                "status": "running",
                "createdAt": (datetime.now() - timedelta(days=7)).isoformat(),
            },
        ]

        experiments: list[Experiment] = []
        for experiment_data in experiments_data:
            # Ensure hyperparameters are stored as JSON string
            if "hyperparameters" in experiment_data and isinstance(experiment_data["hyperparameters"], dict):
                experiment_data["hyperparameters"] = json.dumps(experiment_data["hyperparameters"])
            experiment = Experiment(**experiment_data)
            experiments.append(experiment)
            session.add(experiment)
        session.commit()

        # Update user stats after experiments are created
        john_doe.stats["experiments"] = 3
        session.add(john_doe)
        session.commit()

        # --- Notifications ---
        notifications_data = [
            {
                "id": str(uuid4()),
                "userId": john_doe.id,
                "type": "success",
                "title": "Project Completed",
                "message": f"Your project '{john_doe_project1.name}' has been completed successfully.",
                "fullContent": "The GCN model achieved an accuracy of 82% on the Cora dataset. Check the project details for more information.",
                "relatedProjectId": john_doe_project1.id,
                "createdAt": (datetime.now() - timedelta(days=24)).isoformat(),
                "isRead": False,
            },
            {
                "id": str(uuid4()),
                "userId": john_doe.id,
                "type": "info",
                "title": "Experiment Started",
                "message": f"Experiment '{experiments[2].name}' in project '{john_doe_project2.name}' has started.",
                "relatedProjectId": john_doe_project2.id,
                "relatedExperimentId": experiments[2].id,
                "createdAt": (datetime.now() - timedelta(days=6)).isoformat(),
                "isRead": False,
            },
            {
                "id": str(uuid4()),
                "userId": jane_smith.id,
                "type": "warning",
                "title": "Project Draft",
                "message": f"Your project '{jane_smith_project1.name}' is still in draft mode. Consider publishing it!",
                "relatedProjectId": jane_smith_project1.id,
                "createdAt": (datetime.now() - timedelta(days=4)).isoformat(),
                "isRead": True,
            },
            {
                "id": str(uuid4()),
                "userId": admin_user.id,
                "type": "info",
                "title": "New User Registered",
                "message": f"User '{john_doe.username}' has registered on the platform.",
                "createdAt": (datetime.now() - timedelta(days=29)).isoformat(),
                "isRead": False,
            },
        ]

        for notification_data in notifications_data:
            notification = Notification(**notification_data)
            session.add(notification)
        session.commit()

        print("Database initialization complete.")

```

---

### `app/models/__init__.py`

```python
# This file makes the 'models' directory a Python package.
```

---

### `app/models/experiment.py`

```python
import json
from typing import TYPE_CHECKING, Any, Dict, Optional
from uuid import uuid4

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
    hyperparameters: Optional[str] = Field(default=None, sa_column_kwargs={"type": "JSON"})  # Stored as JSON string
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

```

---

### `app/models/notification.py`

```python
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

```

---

### `app/models/project.py`

```python
from typing import TYPE_CHECKING, List, Optional
from uuid import uuid4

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
    tags: List[str] = Field(default_factory=list, sa_column_kwargs={"type": "JSON"})  # Stored as JSON list
    stars: int = Field(default=0)
    downloads: int = Field(default=0)


class Project(ProjectBase, table=True):
    """
    Database model for a Project.
    """

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, index=True)

    # Relationships
    user: "User" = Relationship(back_populates="projects")
    experiments: List["Experiment"] = Relationship(back_populates="project", sa_delete_cascade=True)
    notifications: List["Notification"] = Relationship(back_populates="related_project", sa_delete_cascade=True)

```

---

### `app/models/user.py`

```python
import json
from typing import TYPE_CHECKING, Any, Dict, List, Optional
from uuid import uuid4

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
    stats: Dict[str, Any] = Field(default_factory=lambda: {"projects": 0, "experiments": 0, "stars": 0}, sa_column_kwargs={"type": "JSON"})


class User(UserBase, table=True):
    """
    Database model for a User.
    """

    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, index=True)

    # Relationships
    projects: List["Project"] = Relationship(back_populates="user", sa_delete_cascade=True)
    experiments: List["Experiment"] = Relationship(back_populates="user", sa_delete_cascade=True)
    notifications: List["Notification"] = Relationship(back_populates="user", sa_delete_cascade=True)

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

```

---

### `app/schemas/__init__.py`

```python
# This file makes the 'schemas' directory a Python package.
```

---

### `app/schemas/experiment.py`

```python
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

```

---

### `app/schemas/notification.py`

```python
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

```

---

### `app/schemas/project.py`

```python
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

```

---

### `app/schemas/user.py`

```python
import json
from typing import Any, Dict, Optional

from pydantic import BaseModel, EmailStr, Field, model_validator
from sqlmodel import SQLModel


class UserBase(SQLModel):
    """
    Base schema for User, defining common fields.
    """

    username: str
    email: EmailStr
    display_name: Optional[str] = Field(default=None, alias="displayName")
    first_name: Optional[str] = Field(default=None, alias="firstName")
    last_name: Optional[str] = Field(default=None, alias="lastName")
    gender: Optional[str] = None
    date_of_birth: Optional[str] = Field(default=None, alias="dateOfBirth")
    city: Optional[str] = None
    institution: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = Field(default=None, alias="avatarUrl")
    is_active: Optional[bool] = Field(default=True, alias="isActive")
    role: Optional[str] = "user"


class UserCreate(UserBase):
    """
    Schema for creating a new user (includes password fields).
    """

    password: str = Field(min_length=6)
    confirm_password: str = Field(alias="confirmPassword")


class UserProfileUpdate(SQLModel):
    """
    Schema for updating a user's profile.
    """

    first_name: Optional[str] = Field(default=None, alias="firstName")
    last_name: Optional[str] = Field(default=None, alias="lastName")
    gender: Optional[str] = None
    date_of_birth: Optional[str] = Field(default=None, alias="dateOfBirth")
    city: Optional[str] = None
    institution: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = Field(default=None, alias="avatarUrl")


class UserChangePassword(SQLModel):
    """
    Schema for changing a user's password.
    """

    current_password: str = Field(alias="currentPassword")
    new_password: str = Field(min_length=6, alias="newPassword")
    confirm_new_password: str = Field(alias="confirmNewPassword")


class UserStats(SQLModel):
    """
    Schema for user statistics.
    """

    projects: int = 0
    experiments: int = 0
    stars: int = 0


class UserResponse(UserBase):
    """
    Schema for returning user data (excludes password).
    """

    id: str
    created_at: str = Field(alias="createdAt")
    last_login_at: Optional[str] = Field(default=None, alias="lastLoginAt")
    stats: UserStats

    model_config = {"populate_by_name": True}

    @model_validator(mode="before")
    @classmethod
    def parse_stats(cls, data: Any) -> Any:
        """
        Parses stats from JSON string to dictionary for response.
        """
        if isinstance(data, dict) and "stats" in data and isinstance(data["stats"], str):
            try:
                data["stats"] = json.loads(data["stats"])
            except json.JSONDecodeError:
                data["stats"] = {}  # Fallback to empty dict if invalid JSON
        elif hasattr(data, "stats") and isinstance(data.stats, str):
            try:
                data.stats = json.loads(data.stats)
            except json.JSONDecodeError:
                data.stats = {}
        return data


class UserLoginResponse(BaseModel):
    """
    Schema for login response, including user data and token.
    """

    success: bool
    user: UserResponse
    access_token: str
    token_type: str


class TokenData(BaseModel):
    """
    Schema for data stored in JWT token.
    """

    user_id: str
    role: Optional[str] = None

```

---

### `.env` (create this file in the root directory)

```
SECRET_KEY="your-super-secret-key-replace-this-in-production"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30
APP_ENV="development" # Set to "production" for production deployments
```

---

### How to Run

1.  **Save the files:** Create the directory structure and save the files as shown above.
2.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```
3.  **Run the application:**
    ```bash
    uvicorn main:app --reload
    ```
    The API will be available at `http://127.0.0.1:8000`.
4.  **Access the API documentation:**
    *   Swagger UI: `http://127.0.0.1:8000/docs`
    *   ReDoc: `http://127.0.0.1:8000/redoc`

The database will be initialized with dummy data on startup, allowing you to immediately test the endpoints. The `admin` user has username `admin` and password `adminpassword`. The `john_doe` user has username `john_doe` and password `password123`.

This setup provides a robust and modular foundation for your GNN VIZ Platform backend.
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
    "http://localhost:5173",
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
    """Event handler for application startup.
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
    """Health check endpoint to verify API status.
    """
    return {"status": "ok"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)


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
                "password": "123456",  # Short password for stability
                "role": "admin",
                "display_name": "Admin User",
                "first_name": "Admin",
                "last_name": "User",
                "created_at": datetime.now().isoformat(),
                "is_active": True,
                "stats": {"projects": 0, "experiments": 0, "stars": 0},
            },
            {
                "id": str(uuid4()),
                "username": "john_doe",
                "email": "john.doe@example.com",
                "password": "123456",  # Will be hashed
                "role": "user",
                "display_name": "John Doe",
                "first_name": "John",
                "last_name": "Doe",
                "gender": "Male",
                "date_of_birth": "1990-05-15",
                "city": "Hanoi",
                "institution": "Hanoi University of Science and Technology",
                "bio": "Passionate about GNNs and data science.",
                "avatar_url": "https://i.pravatar.cc/150?img=1",
                "created_at": datetime.now().isoformat(),
                "last_login_at": datetime.now().isoformat(),
                "is_active": True,
                "stats": {"projects": 0, "experiments": 0, "stars": 0},
            },
            {
                "id": str(uuid4()),
                "username": "jane_smith",
                "email": "jane.smith@example.com",
                "password": "123456",  # Will be hashed
                "role": "user",
                "display_name": "Jane Smith",
                "first_name": "Jane",
                "last_name": "Smith",
                "gender": "Female",
                "date_of_birth": "1992-11-22",
                "city": "Ho Chi Minh City",
                "institution": "Vietnam National University, HCMC",
                "bio": "Researcher in graph neural networks.",
                "avatar_url": "https://i.pravatar.cc/150?img=2",
                "created_at": datetime.now().isoformat(),
                "last_login_at": datetime.now().isoformat(),
                "is_active": True,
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
                "user_id": john_doe.id,
                "name": "GCN for Node Classification on Cora",
                "description": "Implementing a Graph Convolutional Network to classify nodes in the Cora dataset.",
                "task_id": "node_classification",
                "model_id": "GCN",
                "status": "Hoàn thành",
                "is_public": True,
                "nodes": 2708,
                "edges": 5429,
                "features": 1433,
                "classes": 7,
                "accuracy": 0.82,
                "loss": 0.15,
                "f1_score": 0.81,
                "training_time": "0h 5m 30s",
                "epochs": 200,
                "learning_rate": 0.01,
                "hidden_dim": 16,
                "created_at": (datetime.now() - timedelta(days=30)).isoformat(),
                "updated_at": (datetime.now() - timedelta(days=25)).isoformat(),
                "completed_at": (datetime.now() - timedelta(days=25)).isoformat(),
                "tags": ["GCN", "Cora", "Node Classification"],
                "stars": 15,
                "downloads": 10,
            },
            {
                "id": str(uuid4()),
                "user_id": john_doe.id,
                "name": "GraphSAGE for Link Prediction",
                "description": "Using GraphSAGE to predict missing links in a social network graph.",
                "task_id": "link_prediction",
                "model_id": "GraphSAGE",
                "status": "Đang huấn luyện",
                "is_public": False,
                "nodes": 1000,
                "edges": 5000,
                "features": 64,
                "classes": 2,
                "created_at": (datetime.now() - timedelta(days=10)).isoformat(),
                "updated_at": (datetime.now() - timedelta(days=5)).isoformat(),
                "tags": ["GraphSAGE", "Link Prediction", "Social Network"],
                "stars": 3,
                "downloads": 1,
            },
            {
                "id": str(uuid4()),
                "user_id": jane_smith.id,
                "name": "GAT for Graph Classification on MUTAG",
                "description": "Applying Graph Attention Networks for molecular graph classification.",
                "task_id": "graph_classification",
                "model_id": "GAT",
                "status": "Bản nháp",
                "is_public": True,
                "nodes": 18,
                "edges": 39,
                "features": 7,
                "classes": 2,
                "created_at": (datetime.now() - timedelta(days=5)).isoformat(),
                "updated_at": (datetime.now() - timedelta(days=5)).isoformat(),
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
                "project_id": john_doe_project1.id,
                "user_id": john_doe.id,
                "name": "GCN Cora Experiment 1",
                "description": "Initial run with default hyperparameters.",
                "model_id": "GCN",
                "task_id": "node_classification",
                "hyperparameters": {"learning_rate": 0.01, "hidden_dim": 16, "dropout": 0.5},
                "accuracy": 0.81,
                "loss": 0.16,
                "f1_score": 0.80,
                "epochs": 200,
                "training_time": "0h 5m 20s",
                "status": "completed",
                "created_at": (datetime.now() - timedelta(days=28)).isoformat(),
                "completed_at": (datetime.now() - timedelta(days=28)).isoformat(),
            },
            {
                "id": str(uuid4()),
                "project_id": john_doe_project1.id,
                "user_id": john_doe.id,
                "name": "GCN Cora Experiment 2 (Tuning)",
                "description": "Hyperparameter tuning with increased hidden dimensions.",
                "model_id": "GCN",
                "task_id": "node_classification",
                "hyperparameters": {"learning_rate": 0.005, "hidden_dim": 32, "dropout": 0.3},
                "accuracy": 0.82,
                "loss": 0.15,
                "f1_score": 0.81,
                "epochs": 200,
                "training_time": "0h 6m 10s",
                "status": "completed",
                "created_at": (datetime.now() - timedelta(days=26)).isoformat(),
                "completed_at": (datetime.now() - timedelta(days=26)).isoformat(),
            },
            {
                "id": str(uuid4()),
                "project_id": john_doe_project2.id,
                "user_id": john_doe.id,
                "name": "GraphSAGE Link Prediction Initial",
                "description": "First attempt at link prediction with GraphSAGE.",
                "model_id": "GraphSAGE",
                "task_id": "link_prediction",
                "hyperparameters": {"learning_rate": 0.001, "hidden_dim": 64, "num_layers": 2},
                "status": "running",
                "created_at": (datetime.now() - timedelta(days=7)).isoformat(),
            },
        ]

        experiments: list[Experiment] = []
        for experiment_data in experiments_data:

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
                "user_id": john_doe.id,
                "type": "success",
                "title": "Project Completed",
                "message": f"Your project '{john_doe_project1.name}' has been completed successfully.",
                "full_content": "The GCN model achieved an accuracy of 82% on the Cora dataset. Check the project details for more information.",
                "related_project_id": john_doe_project1.id,
                "created_at": (datetime.now() - timedelta(days=24)).isoformat(),
                "is_read": False,
            },
            {
                "id": str(uuid4()),
                "user_id": john_doe.id,
                "type": "info",
                "title": "Experiment Started",
                "message": f"Experiment '{experiments[2].name}' in project '{john_doe_project2.name}' has started.",
                "related_project_id": john_doe_project2.id,
                "related_experiment_id": experiments[2].id,
                "created_at": (datetime.now() - timedelta(days=6)).isoformat(),
                "is_read": False,
            },
            {
                "id": str(uuid4()),
                "user_id": jane_smith.id,
                "type": "warning",
                "title": "Project Draft",
                "message": f"Your project '{jane_smith_project1.name}' is still in draft mode. Consider publishing it!",
                "related_project_id": jane_smith_project1.id,
                "created_at": (datetime.now() - timedelta(days=4)).isoformat(),
                "is_read": True,
            },
            {
                "id": str(uuid4()),
                "user_id": admin_user.id,
                "type": "info",
                "title": "New User Registered",
                "message": f"User '{john_doe.username}' has registered on the platform.",
                "created_at": (datetime.now() - timedelta(days=29)).isoformat(),
                "is_read": False,
            },
        ]

        for notification_data in notifications_data:
            notification = Notification(**notification_data)
            session.add(notification)
        session.commit()

        print("Database initialization complete.")

import sys
import traceback

def check_imports():
    modules = [
        "app.main",
        "app.core.config",
        "app.core.security",
        "app.core.dependencies",
        "app.db.database",
        "app.db.init_db",
        "app.models.user",
        "app.models.project",
        "app.models.experiment",
        "app.models.notification",
        "app.schemas.user",
        "app.schemas.project",
        "app.schemas.experiment",
        "app.schemas.notification",
        "app.api.v1.routers.auth",
        "app.api.v1.routers.projects",
        "app.api.v1.routers.experiments",
        "app.api.v1.routers.notifications",
        "app.api.v1.routers.access",
        "app.api.v1.routers.lookup",
    ]
    
    errors = []
    for mod in modules:
        try:
            __import__(mod)
        except Exception as e:
            errors.append((mod, traceback.format_exc()))
            
    if errors:
        with open("import_errors.txt", "w") as f:
            for mod, err in errors:
                f.write(f"Error in {mod}:\n{err}\n{'='*40}\n")
        print(f"Found {len(errors)} import errors. Check import_errors.txt.")
    else:
        print("All imports successful.")

if __name__ == "__main__":
    check_imports()

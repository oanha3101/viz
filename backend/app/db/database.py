from typing import Generator
from sqlmodel import SQLModel, create_engine, Session

# For MySQL database
# Please make sure to install PyMySQL: pip install pymysql
# Or use mysqlclient: pip install mysqlclient
from app.core.config import settings

engine = create_engine(settings.DATABASE_URL, echo=True)


def create_db_and_tables() -> None:
    """
    Creates all database tables defined by SQLModel.
    """
    SQLModel.metadata.create_all(engine)


def get_session() -> Generator[Session, None, None]:
    """
    Provides a database session.
    """
    with Session(engine) as session:
        yield session

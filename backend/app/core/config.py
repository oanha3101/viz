import os

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables or .env file.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    SECRET_KEY: str = "your-super-secret-key-replace-this-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    APP_ENV: str = "development"
    DATABASE_URL: str = "mysql+pymysql://root:password@localhost:3306/gnn_viz_db"

    @field_validator("SECRET_KEY", mode="after")
    @classmethod
    def validate_secret_key(cls, v: str) -> str:
        if v == "your-super-secret-key-replace-this-in-production" and os.getenv("APP_ENV") == "production":
            raise ValueError("SECRET_KEY must be changed from its default value in production.")
        return v


settings = Settings()

"""
Application configuration using pydantic-settings.
Loads environment variables from .env file.
"""

from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # MongoDB
    MONGODB_URI: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "consultation_manager"

    # OpenAI
    OPENAI_API_KEY: str = ""

    # File storage
    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE_MB: int = 50

    # CORS
    FRONTEND_URL: str = "http://localhost:5173"

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
    }

    @property
    def max_file_size_bytes(self) -> int:
        """Maximum file size in bytes."""
        return self.MAX_FILE_SIZE_MB * 1024 * 1024

    @property
    def has_openai_key(self) -> bool:
        """Check if OpenAI API key is configured."""
        return bool(self.OPENAI_API_KEY and self.OPENAI_API_KEY.startswith("sk-"))


@lru_cache()
def get_settings() -> Settings:
    """Get cached application settings."""
    return Settings()

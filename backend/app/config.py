from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    app_env: str = "development"
    use_fake_external_services: bool = False
    database_url: str = "postgresql+psycopg://rfp_user:rfp_password@postgres:5432/rfp_db"
    session_secret: str = "dev-insecure-secret-change-in-env"
    session_max_age_seconds: int = 604800
    admin_name: str = "Admin User"
    admin_email: str = "admin@sedin.example"
    admin_password: str = "admin123"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()

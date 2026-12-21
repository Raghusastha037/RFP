from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    app_env: str = "development"
    use_fake_external_services: bool = False
    database_url: str
    session_secret: str
    session_max_age_seconds: int = 604800
    admin_name: str
    admin_email: str
    admin_password: str

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()

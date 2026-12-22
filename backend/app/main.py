from fastapi import FastAPI

from app.config import get_settings


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()
    application = FastAPI(
        title="Signal78 RFP API",
        debug=settings.app_env == "development",
    )

    @application.get("/health")
    def health() -> dict[str, str]:
        """Liveness check endpoint."""
        return {"status": "ok"}

    return application


app = create_app()

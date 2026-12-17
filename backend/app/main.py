from fastapi import FastAPI


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    application = FastAPI(title="Signal78 RFP API")

    @application.get("/health")
    def health() -> dict[str, str]:
        """Liveness check endpoint."""
        return {"status": "ok"}

    return application


app = create_app()

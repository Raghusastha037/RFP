from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from app.auth_deps import find_authenticated_user
from app.config import get_settings
from app.db import get_db
from app.routes.auth import router as auth_router

PUBLIC_PATHS = {"/health", "/auth/login", "/auth/logout"}


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()
    application = FastAPI(
        title="Signal78 RFP API",
        debug=settings.app_env == "development",
    )

    @application.middleware("http")
    async def require_auth_middleware(request: Request, call_next):
        """Reject unauthenticated API requests on all non-public endpoints with 401."""
        if request.method != "OPTIONS" and request.url.path not in PUBLIC_PATHS:
            db_provider = application.dependency_overrides.get(get_db, get_db)
            db_gen = db_provider()
            db = next(db_gen)
            try:
                user = find_authenticated_user(request, db)
            finally:
                try:
                    next(db_gen)
                except StopIteration:
                    pass

            if user is None:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    content={"detail": "Not authenticated"},
                    headers={"Cache-Control": "no-store"},
                )

        response = await call_next(request)
        if request.url.path != "/health":
            response.headers["Cache-Control"] = "no-store"
        return response

    @application.get("/health")
    def health() -> dict[str, str]:
        """Liveness check endpoint."""
        return {"status": "ok"}

    application.include_router(auth_router)
    return application


app = create_app()

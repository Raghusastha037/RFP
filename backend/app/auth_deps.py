from fastapi import Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.config import get_settings
from app.db import get_db
from app.models.user import User
from app.security import parse_session_token

SESSION_COOKIE_NAME = "session"


def find_authenticated_user(request: Request, db: Session) -> User | None:
    """Resolve the current user from the signed session cookie, or return None."""
    token = request.cookies.get(SESSION_COOKIE_NAME)
    if not token:
        return None
    settings = get_settings()
    user_id = parse_session_token(token, settings.session_secret, settings.session_max_age_seconds)
    if user_id is None:
        return None
    return db.scalar(select(User).options(joinedload(User.role)).where(User.id == user_id))


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    """FastAPI dependency returning the authenticated user or raising 401."""
    user = find_authenticated_user(request, db)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return user

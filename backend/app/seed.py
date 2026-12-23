from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.db import get_session_factory
from app.models.user import Role, User
from app.security import hash_password


def ensure_role(db: Session, role_name: str) -> Role:
    """Fetch an existing role by name or create it if missing."""
    role = db.scalar(select(Role).where(Role.name == role_name))
    if role is None:
        role = Role(name=role_name)
        db.add(role)
        db.flush()
    return role


def seed_admin(db: Session, settings: Settings | None = None) -> User:
    """Create or update the admin user from environment settings."""
    cfg = settings or get_settings()
    admin_role = ensure_role(db, "admin")
    normalized_email = cfg.admin_email.strip().lower()

    user = db.scalar(select(User).where(User.email == normalized_email))
    password_hash = hash_password(cfg.admin_password)

    if user is None:
        user = User(
            name=cfg.admin_name.strip(),
            email=normalized_email,
            password_hash=password_hash,
            role_id=admin_role.id,
        )
        db.add(user)
    else:
        user.name = cfg.admin_name.strip()
        user.password_hash = password_hash
        user.role_id = admin_role.id

    db.commit()
    db.refresh(user)
    return user


def main() -> None:
    session = get_session_factory()()
    try:
        user = seed_admin(session)
        print(f"Seeded admin user: {user.email}")
    finally:
        session.close()


if __name__ == "__main__":
    main()

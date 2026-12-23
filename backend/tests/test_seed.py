from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings
from app.models.user import User
from app.seed import seed_admin
from app.security import verify_password


def test_seed_admin_is_idempotent(db_session: Session) -> None:
    first_settings = Settings(
        database_url="sqlite+pysqlite:///:memory:",
        session_secret="test-secret",
        admin_name="First Admin",
        admin_email="admin@sedin.example",
        admin_password="pass1",
    )
    user1 = seed_admin(db_session, first_settings)
    assert user1.name == "First Admin"
    assert verify_password("pass1", user1.password_hash)

    second_settings = Settings(
        database_url="sqlite+pysqlite:///:memory:",
        session_secret="test-secret",
        admin_name="Updated Admin",
        admin_email="admin@sedin.example",
        admin_password="pass2",
    )
    user2 = seed_admin(db_session, second_settings)
    all_users = db_session.scalars(select(User)).all()

    assert len(all_users) == 1
    assert user2.id == user1.id
    assert user2.name == "Updated Admin"
    assert verify_password("pass2", user2.password_hash)

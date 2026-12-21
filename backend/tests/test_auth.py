from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings
from app.models.user import Role, User
from app.seed import ensure_role, seed_admin
from app.security import verify_password


def _seed_test_admin(db_session: Session) -> User:
    settings = Settings(
        database_url="sqlite+pysqlite:///:memory:",
        admin_name="Admin User",
        admin_email="admin@sedin.example",
        admin_password="secret-password",
        session_secret="test-secret",
    )
    return seed_admin(db_session, settings)


def test_unauthenticated_requests_return_401(client: TestClient) -> None:
    assert client.get("/auth/me").status_code == 401
    assert client.get("/rfps").status_code == 401
    assert client.post("/files").status_code == 401
    assert client.get("/unknown-route").status_code == 401


def test_login_success_me_and_logout(client: TestClient, db_session: Session) -> None:
    _seed_test_admin(db_session)

    login_res = client.post(
        "/auth/login",
        json={"email": "  ADMIN@sedin.example ", "password": "secret-password"},
    )
    assert login_res.status_code == 200
    assert login_res.json()["email"] == "admin@sedin.example"
    assert login_res.json()["role"] == "admin"
    assert "session" in login_res.cookies

    me_res = client.get("/auth/me")
    assert me_res.status_code == 200
    assert me_res.json()["name"] == "Admin User"

    # Authenticated request to an unbuilt route passes auth middleware and returns 404
    assert client.get("/unknown-route").status_code == 404

    logout_res = client.post("/auth/logout")
    assert logout_res.status_code == 200
    assert client.get("/auth/me").status_code == 401


def test_login_wrong_credentials_returns_401_with_message(
    client: TestClient, db_session: Session
) -> None:
    _seed_test_admin(db_session)

    wrong_pw = client.post(
        "/auth/login",
        json={"email": "admin@sedin.example", "password": "wrong"},
    )
    assert wrong_pw.status_code == 401
    assert wrong_pw.json() == {"detail": "Invalid email or password."}

    wrong_email = client.post(
        "/auth/login",
        json={"email": "nobody@sedin.example", "password": "secret-password"},
    )
    assert wrong_email.status_code == 401
    assert wrong_email.json() == {"detail": "Invalid email or password."}

    empty_pw = client.post(
        "/auth/login",
        json={"email": "admin@sedin.example", "password": ""},
    )
    assert empty_pw.status_code == 401
    assert empty_pw.json() == {"detail": "Invalid email or password."}


def test_tampered_cookie_returns_401(client: TestClient, db_session: Session) -> None:
    _seed_test_admin(db_session)
    client.cookies.set("session", "tampered.invalid.token")

    res = client.get("/auth/me")
    assert res.status_code == 401


def test_password_stored_hashed_and_roles_extensible(db_session: Session) -> None:
    admin = _seed_test_admin(db_session)
    assert admin.password_hash != "secret-password"
    assert admin.password_hash.startswith("$2")
    assert verify_password("secret-password", admin.password_hash)

    viewer_role = ensure_role(db_session, "viewer")
    viewer = User(
        name="Viewer",
        email="viewer@sedin.example",
        password_hash=admin.password_hash,
        role_id=viewer_role.id,
    )
    db_session.add(viewer)
    db_session.commit()

    roles = db_session.scalars(select(Role)).all()
    assert {r.name for r in roles} == {"admin", "viewer"}

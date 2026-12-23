import bcrypt
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

SESSION_SALT = "signal78-auth-session"


def hash_password(plain_password: str) -> str:
    """Hash a plain-text password using bcrypt."""
    hashed = bcrypt.hashpw(plain_password.encode("utf-8"), bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a plain-text password against its stored bcrypt hash."""
    return bcrypt.checkpw(plain_password.encode("utf-8"), password_hash.encode("utf-8"))


def create_session_token(user_id: int, secret: str) -> str:
    """Sign a session token containing the authenticated user ID."""
    serializer = URLSafeTimedSerializer(secret, salt=SESSION_SALT)
    return serializer.dumps({"uid": user_id})


def parse_session_token(token: str, secret: str, max_age_seconds: int) -> int | None:
    """Validate a signed session token and return the user ID, or None if invalid."""
    serializer = URLSafeTimedSerializer(secret, salt=SESSION_SALT)
    try:
        payload = serializer.loads(token, max_age=max_age_seconds)
    except (BadSignature, SignatureExpired):
        return None
    uid = payload.get("uid") if isinstance(payload, dict) else None
    return uid if isinstance(uid, int) else None

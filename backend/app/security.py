import hashlib
import hmac
import os
import secrets

from fastapi import HTTPException
from jose import jwt

SECRET_KEY = os.getenv("SECRET_KEY", "dev-cricket-project-secret-key-change-in-prod")
ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
    ).hex()
    return f"scrypt${salt}${digest}"


def verify_password(password: str, stored_password: str) -> bool:
    if stored_password.startswith("scrypt$"):
        parts = stored_password.split("$")
        if len(parts) != 3:
            return False
        _, salt, expected_hex = parts
        digest = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt.encode("utf-8"),
            n=16384,
            r=8,
            p=1,
        ).hex()
        return hmac.compare_digest(digest, expected_hex)
    # Backwards compatibility for legacy plaintext accounts (upgraded on login)
    return hmac.compare_digest(password, stored_password)


def create_access_token(user_id: int, name: str) -> str:
    return jwt.encode({"user_id": user_id, "name": name}, SECRET_KEY, algorithm=ALGORITHM)


def verify_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except Exception:
        return None


def require_auth(token: str):
    user = verify_token(token)
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return user

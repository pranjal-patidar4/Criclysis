from fastapi import APIRouter, HTTPException

from backend.app.database import get_connection, init_users_table
from backend.app.models import (
    LoginRequest,
    LoginResponse,
    MessageResponse,
    SignupRequest,
)
from backend.app.security import create_access_token, hash_password, verify_password

router = APIRouter(tags=["Auth"])


@router.post("/signup", response_model=MessageResponse, status_code=201)
def signup(user: SignupRequest):
    init_users_table()
    connection = get_connection()
    try:
        existing = connection.execute(
            "SELECT id FROM users WHERE email = ?",
            (user.email,),
        ).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Email already registered")

        connection.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            (user.name, user.email, hash_password(user.password)),
        )
        connection.commit()
    finally:
        connection.close()

    return {"message": "Signup successful"}


@router.post("/login", response_model=LoginResponse)
def login(user: LoginRequest):
    init_users_table()
    connection = get_connection()
    try:
        result = connection.execute(
            "SELECT id, name, password FROM users WHERE email = ?",
            (user.email,),
        ).fetchone()

        if result is None or not verify_password(user.password, result["password"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        # Upgrade legacy plaintext passwords to scrypt hashes on successful login
        if not result["password"].startswith("scrypt$"):
            connection.execute(
                "UPDATE users SET password = ? WHERE id = ?",
                (hash_password(user.password), result["id"]),
            )
            connection.commit()

        user_id = result["id"]
        name = result["name"]
    finally:
        connection.close()

    token = create_access_token(user_id, name)
    return {
        "message": "Login successful",
        "access_token": token,
        "user_id": user_id,
        "name": name,
    }

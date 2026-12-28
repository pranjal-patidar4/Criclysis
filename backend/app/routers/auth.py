from fastapi import APIRouter, HTTPException, Query

from backend.app.database import get_connection, init_users_table
from backend.app.models import (
    ChangePasswordRequest,
    LoginRequest,
    LoginResponse,
    MessageResponse,
    SignupRequest,
    UpdateProfileRequest,
)
from backend.app.security import (
    create_access_token,
    hash_password,
    require_auth,
    resolve_user_role,
    verify_password,
)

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
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
            (user.name, user.email, hash_password(user.password), "user"),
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
            "SELECT id, name, email, password, role FROM users WHERE email = ?",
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
        email = result["email"]
        role = resolve_user_role(email, result["role"])
    finally:
        connection.close()

    token = create_access_token(user_id, name, role=role)
    return {
        "message": "Login successful",
        "access_token": token,
        "user_id": user_id,
        "name": name,
        "email": email,
        "role": role,
    }


@router.patch("/auth/me", response_model=MessageResponse)
def update_profile(payload: UpdateProfileRequest, token: str = Query(...)):
    user = require_auth(token)
    clean_name = payload.name.strip()
    if not clean_name:
        raise HTTPException(status_code=422, detail="Name cannot be empty")

    init_users_table()
    connection = get_connection()
    try:
        connection.execute(
            "UPDATE users SET name = ? WHERE id = ?",
            (clean_name, user["user_id"]),
        )
        connection.commit()
    finally:
        connection.close()

    return {"message": "Profile updated successfully"}


@router.post("/auth/change-password", response_model=MessageResponse)
def change_password(payload: ChangePasswordRequest, token: str = Query(...)):
    user = require_auth(token)
    if len(payload.new_password) < 6:
        raise HTTPException(
            status_code=422,
            detail="New password must be at least 6 characters long",
        )

    init_users_table()
    connection = get_connection()
    try:
        row = connection.execute(
            "SELECT password FROM users WHERE id = ?",
            (user["user_id"],),
        ).fetchone()
        if row is None or not verify_password(payload.current_password, row["password"]):
            raise HTTPException(status_code=401, detail="Current password is incorrect")

        connection.execute(
            "UPDATE users SET password = ? WHERE id = ?",
            (hash_password(payload.new_password), user["user_id"]),
        )
        connection.commit()
    finally:
        connection.close()

    return {"message": "Password changed successfully"}

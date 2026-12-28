from fastapi import APIRouter, HTTPException, Query

from backend.app.database import get_connection, init_users_table
from backend.app.models import AdminUsersResponse
from backend.app.security import require_auth, resolve_user_role

router = APIRouter(prefix="/admin", tags=["Admin"])


def _require_super_admin(token: str):
    payload = require_auth(token)
    init_users_table()
    connection = get_connection()
    try:
        row = connection.execute(
            "SELECT id, email, role FROM users WHERE id = ?",
            (payload.get("user_id"),),
        ).fetchone()
    finally:
        connection.close()

    if row is None:
        raise HTTPException(status_code=403, detail="Super admin access required")

    effective_role = resolve_user_role(row["email"], row["role"])
    if effective_role != "super_admin":
        raise HTTPException(status_code=403, detail="Super admin access required")

    return payload


@router.get("/users", response_model=AdminUsersResponse)
def list_registered_users(token: str = Query(...)):
    _require_super_admin(token)

    connection = get_connection()
    try:
        rows = connection.execute(
            "SELECT id, name, email, role FROM users ORDER BY id ASC"
        ).fetchall()
    finally:
        connection.close()

    users = [
        {
            "id": r["id"],
            "name": r["name"],
            "email": r["email"],
            "role": resolve_user_role(r["email"], r["role"]),
        }
        for r in rows
    ]

    return {
        "total_users": len(users),
        "users": users,
    }

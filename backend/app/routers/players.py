from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from backend.app.database import get_connection
from backend.app.models import (
    PlayerBattingResponse,
    PlayerBowlingResponse,
    PlayerListResponse,
)
from backend.app.queries.players import (
    get_player_batting_stats,
    get_player_bowling_stats,
    list_players,
)
from backend.app.security import require_auth

router = APIRouter(prefix="/players", tags=["Players"])


@router.get("", response_model=PlayerListResponse)
def get_players(
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(24, ge=1, le=100),
    token: str = Query(...),
):
    require_auth(token)

    connection = get_connection()
    try:
        return list_players(connection, search=search, page=page, limit=limit)
    finally:
        connection.close()


@router.get("/{player_id}/batting", response_model=PlayerBattingResponse)
def get_player_batting(player_id: str, token: str = Query(...)):
    require_auth(token)

    connection = get_connection()
    try:
        stats = get_player_batting_stats(connection, player_id)
    finally:
        connection.close()

    if stats is None:
        raise HTTPException(status_code=404, detail="Player not found")

    return stats


@router.get("/{player_id}/bowling", response_model=PlayerBowlingResponse)
def get_player_bowling(player_id: str, token: str = Query(...)):
    require_auth(token)

    connection = get_connection()
    try:
        stats = get_player_bowling_stats(connection, player_id)
    finally:
        connection.close()

    if stats is None:
        raise HTTPException(status_code=404, detail="Player not found")

    return stats

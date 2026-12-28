from typing import Literal, Optional

from fastapi import APIRouter, Query

from backend.app.database import get_connection
from backend.app.models import LeaderboardResponse, OverviewResponse
from backend.app.queries.stats import get_leaderboard, get_overview
from backend.app.routers.matches import MatchFormat
from backend.app.security import require_auth

router = APIRouter(prefix="/stats", tags=["Stats"])


@router.get("/overview", response_model=OverviewResponse)
def get_stats_overview(
    match_type: Optional[MatchFormat] = None,
    token: str = Query(...),
):
    require_auth(token)

    connection = get_connection()
    try:
        return get_overview(connection, match_type=match_type)
    finally:
        connection.close()


@router.get("/leaderboard", response_model=LeaderboardResponse)
def get_stats_leaderboard(
    metric: Literal["runs", "wickets"] = Query("runs"),
    match_type: Optional[MatchFormat] = None,
    season: Optional[str] = None,
    min_matches: int = Query(1, ge=1),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    token: str = Query(...),
):
    require_auth(token)

    connection = get_connection()
    try:
        return get_leaderboard(
            connection,
            metric=metric,
            match_type=match_type,
            season=season,
            min_matches=min_matches,
            page=page,
            limit=limit,
        )
    finally:
        connection.close()

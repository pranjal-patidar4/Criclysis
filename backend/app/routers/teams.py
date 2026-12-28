from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from backend.app.database import get_connection
from backend.app.models import HeadToHeadResponse, TeamListResponse, TeamMatchItem
from backend.app.queries.teams import get_head_to_head, get_team_matches, list_teams
from backend.app.routers.matches import MatchFormat
from backend.app.security import require_auth

router = APIRouter(prefix="/teams", tags=["Teams"])


@router.get("", response_model=TeamListResponse)
def get_teams(
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=200),
    token: str = Query(...),
):
    require_auth(token)

    connection = get_connection()
    try:
        return list_teams(connection, search=search, page=page, limit=limit)
    finally:
        connection.close()


@router.get("/{team}/vs/{team2}", response_model=HeadToHeadResponse)
def get_team_head_to_head(
    team: str,
    team2: str,
    match_type: Optional[MatchFormat] = None,
    recent_limit: int = Query(10, ge=1, le=50),
    token: str = Query(...),
):
    require_auth(token)

    connection = get_connection()
    try:
        result = get_head_to_head(
            connection,
            team1=team,
            team2=team2,
            match_type=match_type,
            recent_limit=recent_limit,
        )
    finally:
        connection.close()

    if result is None:
        raise HTTPException(
            status_code=404,
            detail=f"No head-to-head matches found between {team} and {team2}",
        )

    return result


@router.get("/{team}", response_model=list[TeamMatchItem])
def get_matches_for_team(
    team: str,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    token: str = Query(...),
):
    require_auth(token)

    connection = get_connection()
    try:
        matches = get_team_matches(connection, team=team, page=page, limit=limit)
    finally:
        connection.close()

    if not matches:
        raise HTTPException(status_code=404, detail="Team not found")

    return matches

from datetime import datetime
from typing import Literal, Optional

from fastapi import APIRouter, HTTPException, Query

from backend.app.database import get_connection
from backend.app.models import MatchDetailResponse, MatchListResponse
from backend.app.queries.matches import get_match_detail, list_matches
from backend.app.security import require_auth

router = APIRouter(prefix="/matches", tags=["Matches"])

MatchFormat = Literal["Test", "ODI", "T20", "IT20", "ODM", "MDM"]


def _validate_iso_date(value: Optional[str], field_name: str) -> None:
    if value is None:
        return
    try:
        datetime.strptime(value, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid {field_name}; expected YYYY-MM-DD format",
        )


@router.get("", response_model=MatchListResponse)
def get_matches(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    team: Optional[str] = None,
    venue: Optional[str] = None,
    match_type: Optional[MatchFormat] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    season: Optional[str] = None,
    token: str = Query(...),
):
    require_auth(token)
    _validate_iso_date(start_date, "start_date")
    _validate_iso_date(end_date, "end_date")

    connection = get_connection()
    try:
        return list_matches(
            connection,
            page=page,
            limit=limit,
            team=team,
            venue=venue,
            match_type=match_type,
            start_date=start_date,
            end_date=end_date,
            season=season,
        )
    finally:
        connection.close()


@router.get("/{match_id}", response_model=MatchDetailResponse)
def get_match(match_id: int, token: str = Query(...)):
    require_auth(token)

    connection = get_connection()
    try:
        detail = get_match_detail(connection, match_id)
    finally:
        connection.close()

    if detail is None:
        raise HTTPException(status_code=404, detail="Match not found")

    return detail

import sqlite3
from typing import Optional


def list_teams(
    conn: sqlite3.Connection,
    search: Optional[str] = None,
    page: int = 1,
    limit: int = 12,
) -> dict:
    rows = conn.execute(
        """
        SELECT team, COUNT(*) AS matches, SUM(is_win) AS wins
        FROM (
            SELECT team1 AS team, CASE WHEN winner = team1 THEN 1 ELSE 0 END AS is_win
            FROM matches WHERE team1 IS NOT NULL
            UNION ALL
            SELECT team2 AS team, CASE WHEN winner = team2 THEN 1 ELSE 0 END AS is_win
            FROM matches WHERE team2 IS NOT NULL
        )
        GROUP BY team
        ORDER BY matches DESC
        """
    ).fetchall()

    items = []
    search_lower = search.strip().lower() if search else None
    for r in rows:
        name = r["team"]
        if search_lower and search_lower not in name.lower():
            continue
        matches = r["matches"]
        wins = r["wins"] or 0
        items.append(
            {
                "name": name,
                "matches": matches,
                "wins": wins,
                "win_rate": round((wins * 100.0 / matches), 1) if matches else 0.0,
            }
        )

    total_teams = len(items)
    total_pages = (total_teams + limit - 1) // limit if total_teams else 0
    offset = (page - 1) * limit

    return {
        "page": page,
        "limit": limit,
        "total_teams": total_teams,
        "total_pages": total_pages,
        "teams": items[offset : offset + limit],
    }


def get_team_matches(
    conn: sqlite3.Connection,
    team: str,
    page: int,
    limit: int,
) -> list[dict]:
    offset = (page - 1) * limit
    rows = conn.execute(
        """
        SELECT match_id, start_date, city, match_type, season, venue, team1, team2, winner
        FROM matches
        WHERE team1 = ? OR team2 = ?
        ORDER BY start_date DESC, match_id DESC
        LIMIT ? OFFSET ?
        """,
        (team, team, limit, offset),
    ).fetchall()

    return [
        {
            "match_id": r["match_id"],
            "date": r["start_date"],
            "city": r["city"],
            "match_type": r["match_type"],
            "season": r["season"],
            "venue": r["venue"],
            "team1": r["team1"],
            "team2": r["team2"],
            "winner": r["winner"],
        }
        for r in rows
    ]


def get_head_to_head(
    conn: sqlite3.Connection,
    team1: str,
    team2: str,
    match_type: Optional[str] = None,
    recent_limit: int = 10,
) -> Optional[dict]:
    conditions = ["((team1 = ? AND team2 = ?) OR (team1 = ? AND team2 = ?))"]
    params: list = [team1, team2, team2, team1]

    if match_type:
        conditions.append("match_type = ?")
        params.append(match_type)

    where_clause = "WHERE " + " AND ".join(conditions)

    rows = conn.execute(
        f"""
        SELECT match_id, start_date, city, match_type, season, venue, team1, team2, winner
        FROM matches
        {where_clause}
        ORDER BY start_date DESC, match_id DESC
        """,
        params,
    ).fetchall()

    if not rows:
        return None

    team1_wins = 0
    team2_wins = 0
    ties_or_no_results = 0
    breakdown_map: dict[str, dict] = {}

    for r in rows:
        fmt = r["match_type"] or "Unknown"
        bucket = breakdown_map.setdefault(
            fmt,
            {
                "match_type": fmt,
                "total_matches": 0,
                "team1_wins": 0,
                "team2_wins": 0,
                "ties_or_no_results": 0,
            },
        )
        bucket["total_matches"] += 1

        if r["winner"] == team1:
            team1_wins += 1
            bucket["team1_wins"] += 1
        elif r["winner"] == team2:
            team2_wins += 1
            bucket["team2_wins"] += 1
        else:
            ties_or_no_results += 1
            bucket["ties_or_no_results"] += 1

    recent_matches = [
        {
            "match_id": r["match_id"],
            "date": r["start_date"],
            "city": r["city"],
            "match_type": r["match_type"],
            "season": r["season"],
            "venue": r["venue"],
            "team1": r["team1"],
            "team2": r["team2"],
            "winner": r["winner"],
        }
        for r in rows[:recent_limit]
    ]

    return {
        "team1": team1,
        "team2": team2,
        "total_matches": len(rows),
        "team1_wins": team1_wins,
        "team2_wins": team2_wins,
        "ties_or_no_results": ties_or_no_results,
        "by_format": [breakdown_map[k] for k in sorted(breakdown_map.keys())],
        "recent_matches": recent_matches,
    }

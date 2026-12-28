import sqlite3
from typing import Literal, Optional

from backend.app.queries.matches import NON_BOWLER_WICKETS


def get_leaderboard(
    conn: sqlite3.Connection,
    metric: Literal["runs", "wickets"] = "runs",
    match_type: Optional[str] = None,
    season: Optional[str] = None,
    min_matches: int = 1,
    page: int = 1,
    limit: int = 10,
) -> dict:
    conditions = []
    params: list = []

    if match_type:
        conditions.append("m.match_type = ?")
        params.append(match_type)

    if season:
        conditions.append("m.season = ?")
        params.append(season)

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    join_clause = "JOIN matches m ON m.match_id = d.match_id" if conditions else ""
    offset = (page - 1) * limit

    if metric == "runs":
        rows = conn.execute(
            f"""
            SELECT
                d.batter_id AS player_id,
                MAX(d.batter) AS player_name,
                COUNT(DISTINCT d.match_id) AS matches,
                SUM(CASE WHEN d.extras_wides = 0 THEN 1 ELSE 0 END) AS balls,
                SUM(d.batter_runs) AS runs
            FROM deliveries d
            {join_clause}
            {where_clause}
            GROUP BY d.batter_id
            HAVING d.batter_id IS NOT NULL AND COUNT(DISTINCT d.match_id) >= ?
            ORDER BY runs DESC
            LIMIT ? OFFSET ?
            """,
            params + [min_matches, limit, offset],
        ).fetchall()

        results = [
            {
                "player_id": r["player_id"],
                "player_name": r["player_name"],
                "matches": r["matches"],
                "balls": r["balls"],
                "runs": r["runs"],
                "wickets": None,
                "strike_rate": round((r["runs"] * 100.0 / r["balls"]), 2) if r["balls"] else 0.0,
                "economy": None,
            }
            for r in rows
        ]
    else:
        placeholders = ",".join("?" for _ in NON_BOWLER_WICKETS)
        rows = conn.execute(
            f"""
            SELECT
                d.bowler_id AS player_id,
                MAX(d.bowler) AS player_name,
                COUNT(DISTINCT d.match_id) AS matches,
                SUM(CASE WHEN d.extras_wides = 0 AND d.extras_noballs = 0 THEN 1 ELSE 0 END) AS legal_balls,
                SUM(d.batter_runs + d.extras_wides + d.extras_noballs) AS runs_conceded,
                SUM(
                    CASE WHEN d.is_wicket = 1 AND d.wicket_kind NOT IN ({placeholders})
                    THEN 1 ELSE 0 END
                ) AS wickets
            FROM deliveries d
            {join_clause}
            {where_clause}
            GROUP BY d.bowler_id
            HAVING d.bowler_id IS NOT NULL AND COUNT(DISTINCT d.match_id) >= ?
            ORDER BY wickets DESC, runs_conceded ASC
            LIMIT ? OFFSET ?
            """,
            (*NON_BOWLER_WICKETS, *params, min_matches, limit, offset),
        ).fetchall()

        results = [
            {
                "player_id": r["player_id"],
                "player_name": r["player_name"],
                "matches": r["matches"],
                "balls": r["legal_balls"],
                "runs": None,
                "wickets": r["wickets"],
                "strike_rate": None,
                "economy": (
                    round((r["runs_conceded"] * 6.0 / r["legal_balls"]), 2)
                    if r["legal_balls"]
                    else 0.0
                ),
            }
            for r in rows
        ]

    return {
        "metric": metric,
        "match_type": match_type,
        "season": season,
        "min_matches": min_matches,
        "page": page,
        "limit": limit,
        "results": results,
    }

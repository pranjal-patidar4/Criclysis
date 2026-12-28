import sqlite3
from typing import Optional

from backend.app.queries.matches import NON_BOWLER_WICKETS, format_overs


def get_player_name(conn: sqlite3.Connection, player_id: str) -> Optional[str]:
    row = conn.execute(
        "SELECT player_name FROM players WHERE player_id = ?",
        (player_id,),
    ).fetchone()
    return row["player_name"] if row else None


def list_players(
    conn: sqlite3.Connection,
    search: Optional[str] = None,
    page: int = 1,
    limit: int = 24,
) -> dict:
    conditions = []
    params: list = []
    if search:
        conditions.append("player_name LIKE ?")
        params.append(f"%{search}%")

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    total_players = conn.execute(
        f"SELECT COUNT(*) FROM players {where_clause}",
        params,
    ).fetchone()[0]

    offset = (page - 1) * limit
    rows = conn.execute(
        f"""
        SELECT player_id, player_name
        FROM players
        {where_clause}
        ORDER BY player_name ASC
        LIMIT ? OFFSET ?
        """,
        params + [limit, offset],
    ).fetchall()

    return {
        "page": page,
        "limit": limit,
        "total_players": total_players,
        "total_pages": (total_players + limit - 1) // limit if total_players else 0,
        "players": [
            {"player_id": r["player_id"], "player_name": r["player_name"]}
            for r in rows
        ],
    }


def _build_batting_stats(label: str, inn_rows: list[dict], dismissals: int) -> dict:
    matches = len({r["match_id"] for r in inn_rows})
    innings = len(inn_rows)
    runs = sum(r["runs"] for r in inn_rows)
    balls = sum(r["balls"] for r in inn_rows)
    fours = sum(r["fours"] for r in inn_rows)
    sixes = sum(r["sixes"] for r in inn_rows)
    hundreds = sum(1 for r in inn_rows if r["runs"] >= 100)
    fifties = sum(1 for r in inn_rows if 50 <= r["runs"] < 100)
    highest_score = max((r["runs"] for r in inn_rows), default=0)

    return {
        "match_type": label,
        "matches": matches,
        "innings": innings,
        "runs": runs,
        "balls": balls,
        "dismissals": dismissals,
        "average": round(runs / dismissals, 2) if dismissals else None,
        "strike_rate": round((runs * 100.0 / balls), 2) if balls else 0.0,
        "hundreds": hundreds,
        "fifties": fifties,
        "fours": fours,
        "sixes": sixes,
        "highest_score": highest_score,
    }


def get_player_batting_stats(conn: sqlite3.Connection, player_id: str) -> Optional[dict]:
    player_name = get_player_name(conn, player_id)
    if player_name is None:
        return None

    inn_rows = [
        dict(r)
        for r in conn.execute(
            """
            SELECT
                m.match_type,
                d.match_id,
                d.innings_id,
                COALESCE(SUM(d.batter_runs), 0) AS runs,
                COALESCE(SUM(CASE WHEN d.extras_wides = 0 THEN 1 ELSE 0 END), 0) AS balls,
                COALESCE(SUM(CASE WHEN d.batter_runs = 4 THEN 1 ELSE 0 END), 0) AS fours,
                COALESCE(SUM(CASE WHEN d.batter_runs = 6 THEN 1 ELSE 0 END), 0) AS sixes
            FROM deliveries d
            JOIN matches m ON m.match_id = d.match_id
            WHERE d.batter_id = ?
            GROUP BY d.innings_id
            """,
            (player_id,),
        ).fetchall()
    ]

    dismissal_rows = conn.execute(
        """
        SELECT m.match_type, COUNT(*) AS dismissals
        FROM deliveries d
        JOIN matches m ON m.match_id = d.match_id
        WHERE d.player_out_id = ? AND d.is_wicket = 1
        GROUP BY m.match_type
        """,
        (player_id,),
    ).fetchall()
    dismissals_by_fmt = {r["match_type"]: r["dismissals"] for r in dismissal_rows}
    total_dismissals = sum(dismissals_by_fmt.values())

    grouped: dict[str, list[dict]] = {}
    for row in inn_rows:
        fmt = row["match_type"] or "Unknown"
        grouped.setdefault(fmt, []).append(row)

    by_format = [
        _build_batting_stats(fmt, rows, dismissals_by_fmt.get(fmt, 0))
        for fmt, rows in sorted(grouped.items())
    ]

    overall = _build_batting_stats("ALL", inn_rows, total_dismissals)

    return {
        "player_id": player_id,
        "player_name": player_name,
        "overall": overall,
        "by_format": by_format,
    }


def _build_bowling_stats(label: str, inn_rows: list[dict]) -> dict:
    matches = len({r["match_id"] for r in inn_rows})
    balls = sum(r["legal_balls"] for r in inn_rows)
    runs_conceded = sum(r["runs_conceded"] for r in inn_rows)
    wickets = sum(r["wickets"] for r in inn_rows)

    best_row = max(
        inn_rows,
        key=lambda r: (r["wickets"], -r["runs_conceded"]),
        default=None,
    )
    best_figures = (
        f"{best_row['wickets']}/{best_row['runs_conceded']}"
        if best_row is not None
        else None
    )

    return {
        "match_type": label,
        "matches": matches,
        "balls_bowled": balls,
        "overs": format_overs(balls),
        "runs_conceded": runs_conceded,
        "wickets": wickets,
        "average": round(runs_conceded / wickets, 2) if wickets else None,
        "economy": round((runs_conceded * 6.0 / balls), 2) if balls else 0.0,
        "strike_rate": round(balls / wickets, 2) if wickets else None,
        "best_figures": best_figures,
    }


def get_player_bowling_stats(conn: sqlite3.Connection, player_id: str) -> Optional[dict]:
    player_name = get_player_name(conn, player_id)
    if player_name is None:
        return None

    placeholders = ",".join("?" for _ in NON_BOWLER_WICKETS)
    inn_rows = [
        dict(r)
        for r in conn.execute(
            f"""
            SELECT
                m.match_type,
                d.match_id,
                d.innings_id,
                COALESCE(SUM(CASE WHEN d.extras_wides = 0 AND d.extras_noballs = 0 THEN 1 ELSE 0 END), 0) AS legal_balls,
                COALESCE(SUM(d.batter_runs + d.extras_wides + d.extras_noballs), 0) AS runs_conceded,
                COALESCE(SUM(
                    CASE WHEN d.is_wicket = 1 AND d.wicket_kind NOT IN ({placeholders})
                    THEN 1 ELSE 0 END
                ), 0) AS wickets
            FROM deliveries d
            JOIN matches m ON m.match_id = d.match_id
            WHERE d.bowler_id = ?
            GROUP BY d.innings_id
            """,
            (*NON_BOWLER_WICKETS, player_id),
        ).fetchall()
    ]

    grouped: dict[str, list[dict]] = {}
    for row in inn_rows:
        fmt = row["match_type"] or "Unknown"
        grouped.setdefault(fmt, []).append(row)

    by_format = [
        _build_bowling_stats(fmt, rows)
        for fmt, rows in sorted(grouped.items())
    ]

    overall = _build_bowling_stats("ALL", inn_rows)

    return {
        "player_id": player_id,
        "player_name": player_name,
        "overall": overall,
        "by_format": by_format,
    }

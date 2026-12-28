import sqlite3
from typing import Optional

NON_BOWLER_WICKETS = ("run out", "retired hurt", "retired out", "obstructing the field")


def format_overs(legal_balls: int) -> str:
    return f"{legal_balls // 6}.{legal_balls % 6}"


def list_matches(
    conn: sqlite3.Connection,
    page: int,
    limit: int,
    team: Optional[str] = None,
    venue: Optional[str] = None,
    match_type: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    season: Optional[str] = None,
) -> dict:
    conditions = []
    params: list = []

    if team:
        conditions.append("(team1 LIKE ? OR team2 LIKE ?)")
        params.extend([f"%{team}%", f"%{team}%"])

    if venue:
        conditions.append("venue LIKE ?")
        params.append(f"%{venue}%")

    if match_type:
        conditions.append("match_type = ?")
        params.append(match_type)

    if start_date:
        conditions.append("start_date >= ?")
        params.append(start_date)

    if end_date:
        conditions.append("start_date <= ?")
        params.append(end_date)

    if season:
        conditions.append("season = ?")
        params.append(season)

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    total_matches = conn.execute(
        f"SELECT COUNT(*) FROM matches {where_clause}",
        params,
    ).fetchone()[0]

    offset = (page - 1) * limit
    rows = conn.execute(
        f"""
        SELECT match_id, start_date, match_type, venue, season, winner, team1, team2
        FROM matches
        {where_clause}
        ORDER BY start_date DESC, match_id DESC
        LIMIT ? OFFSET ?
        """,
        params + [limit, offset],
    ).fetchall()

    matches = [
        {
            "match_id": row["match_id"],
            "date": row["start_date"],
            "format": row["match_type"],
            "venue": row["venue"],
            "season": row["season"],
            "winner": row["winner"],
            "teams": (
                f"{row['team1']} vs {row['team2']}"
                if row["team1"] and row["team2"]
                else (row["team1"] or row["team2"] or "Unknown")
            ),
        }
        for row in rows
    ]

    return {
        "page": page,
        "limit": limit,
        "total_matches": total_matches,
        "total_pages": (total_matches + limit - 1) // limit if total_matches else 0,
        "matches": matches,
    }


def get_match_detail(conn: sqlite3.Connection, match_id: int) -> Optional[dict]:
    match = conn.execute(
        """
        SELECT match_id, city, start_date, end_date, gender,
               match_type, season, team_type, venue,
               team1, team2, toss_winner, toss_decision,
               winner, outcome_by_runs, outcome_by_wickets,
               outcome_result, player_of_match
        FROM matches
        WHERE match_id = ?
        """,
        (match_id,),
    ).fetchone()

    if match is None:
        return None

    innings_rows = conn.execute(
        """
        SELECT innings_id, innings_number, batting_team, declared
        FROM innings
        WHERE match_id = ?
        ORDER BY innings_number
        """,
        (match_id,),
    ).fetchall()

    innings_list = []
    for inn in innings_rows:
        innings_id = inn["innings_id"]

        totals = conn.execute(
            """
            SELECT
                COALESCE(SUM(total_runs), 0) AS total_runs,
                COALESCE(SUM(extras_runs), 0) AS extras,
                COALESCE(SUM(is_wicket), 0) AS wickets,
                COALESCE(SUM(CASE WHEN extras_wides = 0 AND extras_noballs = 0 THEN 1 ELSE 0 END), 0) AS legal_balls
            FROM deliveries
            WHERE innings_id = ?
            """,
            (innings_id,),
        ).fetchone()

        # Dismissals lookup keyed by player_out
        dismissals: dict[str, str] = {}
        wicket_rows = conn.execute(
            """
            SELECT player_out, wicket_kind, bowler
            FROM deliveries
            WHERE innings_id = ? AND is_wicket = 1 AND player_out IS NOT NULL
            ORDER BY over_number, ball_number
            """,
            (innings_id,),
        ).fetchall()
        for w in wicket_rows:
            kind = w["wicket_kind"] or "out"
            if kind in ("run out", "retired hurt", "retired out", "obstructing the field"):
                dismissals[w["player_out"]] = kind
            else:
                dismissals[w["player_out"]] = f"{kind} b {w['bowler']}"

        batting_rows = conn.execute(
            """
            SELECT
                MAX(batter_id) AS player_id,
                batter,
                COALESCE(SUM(batter_runs), 0) AS runs,
                COALESCE(SUM(CASE WHEN extras_wides = 0 THEN 1 ELSE 0 END), 0) AS balls,
                COALESCE(SUM(CASE WHEN batter_runs = 4 THEN 1 ELSE 0 END), 0) AS fours,
                COALESCE(SUM(CASE WHEN batter_runs = 6 THEN 1 ELSE 0 END), 0) AS sixes,
                MIN(delivery_id) AS first_ball
            FROM deliveries
            WHERE innings_id = ?
            GROUP BY batter
            ORDER BY first_ball
            """,
            (innings_id,),
        ).fetchall()

        batting_card = [
            {
                "player_id": r["player_id"],
                "batter": r["batter"],
                "runs": r["runs"],
                "balls": r["balls"],
                "fours": r["fours"],
                "sixes": r["sixes"],
                "strike_rate": round((r["runs"] * 100.0 / r["balls"]), 2) if r["balls"] else 0.0,
                "dismissal": dismissals.get(r["batter"], "not out"),
            }
            for r in batting_rows
        ]

        placeholders = ",".join("?" for _ in NON_BOWLER_WICKETS)
        bowling_rows = conn.execute(
            f"""
            SELECT
                MAX(bowler_id) AS player_id,
                bowler,
                COALESCE(SUM(CASE WHEN extras_wides = 0 AND extras_noballs = 0 THEN 1 ELSE 0 END), 0) AS legal_balls,
                COALESCE(SUM(batter_runs + extras_wides + extras_noballs), 0) AS runs_conceded,
                COALESCE(SUM(
                    CASE WHEN is_wicket = 1 AND wicket_kind NOT IN ({placeholders})
                    THEN 1 ELSE 0 END
                ), 0) AS wickets,
                MIN(delivery_id) AS first_ball
            FROM deliveries
            WHERE innings_id = ?
            GROUP BY bowler
            ORDER BY first_ball
            """,
            (*NON_BOWLER_WICKETS, innings_id),
        ).fetchall()

        bowling_card = [
            {
                "player_id": r["player_id"],
                "bowler": r["bowler"],
                "overs": format_overs(r["legal_balls"]),
                "balls": r["legal_balls"],
                "runs_conceded": r["runs_conceded"],
                "wickets": r["wickets"],
                "economy": (
                    round((r["runs_conceded"] * 6.0 / r["legal_balls"]), 2)
                    if r["legal_balls"]
                    else 0.0
                ),
            }
            for r in bowling_rows
        ]

        innings_list.append(
            {
                "innings_number": inn["innings_number"],
                "batting_team": inn["batting_team"],
                "declared": bool(inn["declared"]),
                "total_runs": totals["total_runs"],
                "wickets": totals["wickets"],
                "overs": format_overs(totals["legal_balls"]),
                "extras": totals["extras"],
                "batting": batting_card,
                "bowling": bowling_card,
            }
        )

    return {
        "match_id": match["match_id"],
        "city": match["city"],
        "start_date": match["start_date"],
        "end_date": match["end_date"],
        "gender": match["gender"],
        "match_type": match["match_type"],
        "season": match["season"],
        "team_type": match["team_type"],
        "venue": match["venue"],
        "team1": match["team1"],
        "team2": match["team2"],
        "toss_winner": match["toss_winner"],
        "toss_decision": match["toss_decision"],
        "winner": match["winner"],
        "outcome_by_runs": match["outcome_by_runs"],
        "outcome_by_wickets": match["outcome_by_wickets"],
        "outcome_result": match["outcome_result"],
        "player_of_match": match["player_of_match"],
        "innings": innings_list,
    }

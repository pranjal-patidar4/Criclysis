"""Build the full Phase 1 Criclysis SQLite database from Cricsheet JSON files.

By default, builds into a fresh temp DB (cricket_full_test.new.db), preserves
any existing rows from the `users` table in cricket_full_test.db, creates
indexes after bulk loading, and prints row counts and timing stats.
"""

import argparse
import json
import os
from pathlib import Path
import sqlite3
import time

REPO_ROOT = Path(__file__).resolve().parents[2]
SCHEMA_PATH = Path(__file__).resolve().parent / "schema.sql"
DEFAULT_DATA_DIR = REPO_ROOT / "all_json_full"
DEFAULT_OLD_DB = REPO_ROOT / "cricket_full_test.db"
DEFAULT_OUT_DB = REPO_ROOT / "cricket_full_test.new.db"

INDEX_STATEMENTS = [
    ("idx_matches_start_date", "CREATE INDEX IF NOT EXISTS idx_matches_start_date ON matches(start_date)"),
    ("idx_matches_match_type", "CREATE INDEX IF NOT EXISTS idx_matches_match_type ON matches(match_type)"),
    ("idx_matches_season", "CREATE INDEX IF NOT EXISTS idx_matches_season ON matches(season)"),
    ("idx_matches_team1_team2", "CREATE INDEX IF NOT EXISTS idx_matches_team1_team2 ON matches(team1, team2)"),
    ("idx_matches_winner", "CREATE INDEX IF NOT EXISTS idx_matches_winner ON matches(winner)"),
    ("idx_players_name", "CREATE INDEX IF NOT EXISTS idx_players_name ON players(player_name)"),
    ("idx_innings_match_id", "CREATE INDEX IF NOT EXISTS idx_innings_match_id ON innings(match_id)"),
    ("idx_innings_batting_team", "CREATE INDEX IF NOT EXISTS idx_innings_batting_team ON innings(batting_team)"),
    ("idx_deliveries_match_id", "CREATE INDEX IF NOT EXISTS idx_deliveries_match_id ON deliveries(match_id)"),
    ("idx_deliveries_innings_id", "CREATE INDEX IF NOT EXISTS idx_deliveries_innings_id ON deliveries(innings_id)"),
    ("idx_deliveries_batter_id", "CREATE INDEX IF NOT EXISTS idx_deliveries_batter_id ON deliveries(batter_id)"),
    ("idx_deliveries_bowler_id", "CREATE INDEX IF NOT EXISTS idx_deliveries_bowler_id ON deliveries(bowler_id)"),
    ("idx_deliveries_player_out_id", "CREATE INDEX IF NOT EXISTS idx_deliveries_player_out_id ON deliveries(player_out_id)"),
]


def load_schema_without_indexes(connection: sqlite3.Connection) -> None:
    sql_text = SCHEMA_PATH.read_text(encoding="utf-8")
    table_lines = [
        line for line in sql_text.splitlines()
        if not line.strip().upper().startswith("CREATE INDEX")
    ]
    connection.executescript("\n".join(table_lines))


def copy_existing_users(old_db_path: Path, target_conn: sqlite3.Connection) -> int:
    if not old_db_path.exists():
        return 0
    old_conn = sqlite3.connect(str(old_db_path))
    try:
        tables = {
            row[0]
            for row in old_conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table'"
            ).fetchall()
        }
        if "users" not in tables:
            return 0
        rows = old_conn.execute("SELECT id, name, email, password FROM users").fetchall()
        if rows:
            target_conn.executemany(
                "INSERT OR IGNORE INTO users (id, name, email, password) VALUES (?, ?, ?, ?)",
                rows,
            )
            target_conn.commit()
        return len(rows)
    finally:
        old_conn.close()


def build_database(data_dir: Path, out_db: Path, old_db: Path, progress_every: int = 1000) -> None:
    start_time = time.perf_counter()

    if out_db.exists():
        out_db.unlink()

    connection = sqlite3.connect(str(out_db))
    connection.execute("PRAGMA journal_mode = OFF")
    connection.execute("PRAGMA synchronous = OFF")
    connection.execute("PRAGMA cache_size = -128000")  # ~128 MB cache
    connection.execute("PRAGMA temp_store = MEMORY")
    connection.execute("PRAGMA foreign_keys = OFF")  # enforced by schema; faster bulk load

    load_schema_without_indexes(connection)
    users_copied = copy_existing_users(old_db, connection)
    print(f"Copied {users_copied} existing users from {old_db.name}", flush=True)

    cursor = connection.cursor()

    filenames = sorted(f for f in os.listdir(data_dir) if f.endswith(".json"))
    print(f"Found {len(filenames)} JSON files in {data_dir}", flush=True)

    seen_players: set[str] = set()
    player_batch: list[tuple[str, str]] = []
    match_batch: list[tuple] = []
    delivery_batch: list[tuple] = []

    processed = 0
    skipped_non_numeric = 0
    failed = 0
    multi_wicket_balls = 0

    def flush_batches() -> None:
        if player_batch:
            cursor.executemany(
                "INSERT OR IGNORE INTO players (player_id, player_name) VALUES (?, ?)",
                player_batch,
            )
            player_batch.clear()
        if match_batch:
            cursor.executemany(
                """
                INSERT OR IGNORE INTO matches (
                    match_id, city, start_date, end_date, gender,
                    match_type, season, team_type, venue,
                    team1, team2, toss_winner, toss_decision,
                    winner, outcome_by_runs, outcome_by_wickets,
                    outcome_result, player_of_match
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                match_batch,
            )
            match_batch.clear()
        if delivery_batch:
            cursor.executemany(
                """
                INSERT OR IGNORE INTO deliveries (
                    innings_id, match_id, over_number, ball_number, actual_delivery,
                    batter_id, bowler_id, non_striker_id,
                    batter, bowler, non_striker,
                    batter_runs, extras_runs, total_runs,
                    extras_type, extras_wides, extras_noballs,
                    extras_byes, extras_legbyes, extras_penalty,
                    is_wicket, wicket_kind, player_out_id, player_out
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                delivery_batch,
            )
            delivery_batch.clear()
        connection.commit()

    for filename in filenames:
        match_id_text = os.path.splitext(filename)[0]
        if not match_id_text.isdigit():
            skipped_non_numeric += 1
            continue

        file_path = data_dir / filename
        try:
            with open(file_path, "r", encoding="utf-8") as fh:
                data = json.load(fh)
        except (json.JSONDecodeError, OSError) as err:
            print(f"skipped {filename}: {err}", flush=True)
            failed += 1
            continue

        try:
            match_id = int(match_id_text)
            info = data.get("info", {})

            dates = info.get("dates") or []
            start_date = str(dates[0]) if dates else None
            end_date = str(dates[-1]) if dates else None

            teams = info.get("teams") or []
            team1 = teams[0] if len(teams) >= 1 else None
            team2 = teams[1] if len(teams) >= 2 else None

            toss = info.get("toss") or {}
            outcome = info.get("outcome") or {}
            outcome_by = outcome.get("by") or {}

            winner = outcome.get("winner")
            outcome_by_runs = outcome_by.get("runs")
            outcome_by_wickets = outcome_by.get("wickets")
            outcome_result = outcome.get("result")

            pom_list = info.get("player_of_match") or []
            player_of_match = ", ".join(pom_list) if pom_list else None

            season_val = info.get("season")
            season = str(season_val) if season_val is not None else None

            people = (info.get("registry") or {}).get("people") or {}
            for player_name, player_id in people.items():
                if player_id and player_id not in seen_players:
                    seen_players.add(player_id)
                    player_batch.append((player_id, player_name))

            match_batch.append(
                (
                    match_id,
                    info.get("city"),
                    start_date,
                    end_date,
                    info.get("gender"),
                    info.get("match_type"),
                    season,
                    info.get("team_type"),
                    info.get("venue"),
                    team1,
                    team2,
                    toss.get("winner"),
                    toss.get("decision"),
                    winner,
                    outcome_by_runs,
                    outcome_by_wickets,
                    outcome_result,
                    player_of_match,
                )
            )

            for innings_number, innings_data in enumerate(data.get("innings") or [], start=1):
                batting_team = innings_data.get("team") or "Unknown"
                declared = 1 if innings_data.get("declared", False) else 0

                cursor.execute(
                    """
                    INSERT OR IGNORE INTO innings (match_id, innings_number, batting_team, declared)
                    VALUES (?, ?, ?, ?)
                    """,
                    (match_id, innings_number, batting_team, declared),
                )
                innings_id = cursor.lastrowid
                if not innings_id:
                    row = cursor.execute(
                        "SELECT innings_id FROM innings WHERE match_id = ? AND innings_number = ?",
                        (match_id, innings_number),
                    ).fetchone()
                    innings_id = row[0]

                for over in innings_data.get("overs") or []:
                    over_number = over.get("over")
                    for ball_number, delivery in enumerate(over.get("deliveries") or [], start=1):
                        batter = delivery.get("batter") or ""
                        bowler = delivery.get("bowler") or ""
                        non_striker = delivery.get("non_striker") or ""

                        runs = delivery.get("runs") or {}
                        extras = delivery.get("extras") or {}
                        extras_type = ",".join(sorted(extras.keys())) if extras else None

                        wickets = delivery.get("wickets") or []
                        if len(wickets) > 1:
                            multi_wicket_balls += 1
                        if wickets:
                            w0 = wickets[0]
                            is_wicket = 1
                            wicket_kind = w0.get("kind")
                            player_out = w0.get("player_out")
                            player_out_id = people.get(player_out) if player_out else None
                        else:
                            is_wicket = 0
                            wicket_kind = None
                            player_out = None
                            player_out_id = None

                        delivery_batch.append(
                            (
                                innings_id,
                                match_id,
                                over_number,
                                ball_number,
                                delivery.get("actual_delivery"),
                                people.get(batter),
                                people.get(bowler),
                                people.get(non_striker),
                                batter,
                                bowler,
                                non_striker,
                                runs.get("batter", 0),
                                runs.get("extras", 0),
                                runs.get("total", 0),
                                extras_type,
                                extras.get("wides", 0),
                                extras.get("noballs", 0),
                                extras.get("byes", 0),
                                extras.get("legbyes", 0),
                                extras.get("penalty", 0),
                                is_wicket,
                                wicket_kind,
                                player_out_id,
                                player_out,
                            )
                        )

            processed += 1
            if processed % 250 == 0:
                flush_batches()
            if processed % progress_every == 0:
                elapsed = time.perf_counter() - start_time
                print(f"Processed {processed} matches ({elapsed:.1f}s elapsed)", flush=True)

        except Exception as err:
            print(f"failed processing {filename}: {err}", flush=True)
            failed += 1
            continue

    flush_batches()

    load_elapsed = time.perf_counter() - start_time
    print(
        f"\nData load finished in {load_elapsed:.1f}s "
        f"(processed={processed}, skipped_non_numeric={skipped_non_numeric}, "
        f"failed={failed}, multi_wicket_balls={multi_wicket_balls})",
        flush=True,
    )

    print("Creating indexes...", flush=True)
    for name, sql in INDEX_STATEMENTS:
        t0 = time.perf_counter()
        connection.execute(sql)
        connection.commit()
        print(f"  {name}: {time.perf_counter() - t0:.2f}s", flush=True)

    # Restore safe defaults before closing
    connection.execute("PRAGMA journal_mode = DELETE")
    connection.execute("PRAGMA synchronous = FULL")
    connection.execute("ANALYZE")
    connection.commit()

    print("\nFinal row counts:", flush=True)
    for table in ("matches", "players", "innings", "deliveries", "users"):
        cnt = connection.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
        print(f"  {table}: {cnt:,}", flush=True)

    connection.close()
    total_elapsed = time.perf_counter() - start_time
    print(f"\nETL complete in {total_elapsed:.1f}s -> {out_db}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Criclysis SQLite DB from Cricsheet JSON files.")
    parser.add_argument("--data-dir", type=Path, default=DEFAULT_DATA_DIR)
    parser.add_argument("--out-db", type=Path, default=DEFAULT_OUT_DB)
    parser.add_argument("--old-db", type=Path, default=DEFAULT_OLD_DB)
    args = parser.parse_args()
    build_database(args.data_dir, args.out_db, args.old_db)


if __name__ == "__main__":
    main()

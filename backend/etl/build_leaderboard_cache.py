"""Build the pre-computed `leaderboard_cache` summary table in SQLite.

Makes Dashboard and /stats/leaderboard queries run in milliseconds instead
of scanning all 11.5M+ deliveries on every request.
"""

import sqlite3
import time
from backend.app.database import DB_PATH
from backend.app.queries.matches import NON_BOWLER_WICKETS


def build_leaderboard_cache() -> None:
    t0 = time.perf_counter()
    conn = sqlite3.connect(str(DB_PATH))
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA synchronous = NORMAL")
    cur = conn.cursor()

    cur.execute("DROP TABLE IF EXISTS leaderboard_cache_new")
    cur.execute("""
        CREATE TABLE leaderboard_cache_new (
            metric TEXT NOT NULL,
            match_type TEXT NOT NULL,
            player_id TEXT NOT NULL,
            player_name TEXT NOT NULL,
            matches INTEGER NOT NULL,
            balls INTEGER NOT NULL,
            runs INTEGER NOT NULL,
            wickets INTEGER NOT NULL
        )
    """)

    print("Building batting cache by format...", flush=True)
    cur.execute("""
        INSERT INTO leaderboard_cache_new (metric, match_type, player_id, player_name, matches, balls, runs, wickets)
        SELECT
            'runs',
            COALESCE(m.match_type, 'Unknown'),
            d.batter_id,
            MAX(d.batter),
            COUNT(DISTINCT d.match_id),
            SUM(CASE WHEN d.extras_wides = 0 THEN 1 ELSE 0 END),
            SUM(d.batter_runs),
            0
        FROM deliveries d
        JOIN matches m ON m.match_id = d.match_id
        WHERE d.batter_id IS NOT NULL
        GROUP BY COALESCE(m.match_type, 'Unknown'), d.batter_id
    """)
    print(f"  batting by format done ({time.perf_counter()-t0:.1f}s)", flush=True)

    print("Building batting cache ALL...", flush=True)
    cur.execute("""
        INSERT INTO leaderboard_cache_new (metric, match_type, player_id, player_name, matches, balls, runs, wickets)
        SELECT
            'runs',
            'ALL',
            d.batter_id,
            MAX(d.batter),
            COUNT(DISTINCT d.match_id),
            SUM(CASE WHEN d.extras_wides = 0 THEN 1 ELSE 0 END),
            SUM(d.batter_runs),
            0
        FROM deliveries d
        WHERE d.batter_id IS NOT NULL
        GROUP BY d.batter_id
    """)
    print(f"  batting ALL done ({time.perf_counter()-t0:.1f}s)", flush=True)

    placeholders = ",".join("?" for _ in NON_BOWLER_WICKETS)
    print("Building bowling cache by format...", flush=True)
    cur.execute(f"""
        INSERT INTO leaderboard_cache_new (metric, match_type, player_id, player_name, matches, balls, runs, wickets)
        SELECT
            'wickets',
            COALESCE(m.match_type, 'Unknown'),
            d.bowler_id,
            MAX(d.bowler),
            COUNT(DISTINCT d.match_id),
            SUM(CASE WHEN d.extras_wides = 0 AND d.extras_noballs = 0 THEN 1 ELSE 0 END),
            SUM(d.batter_runs + d.extras_wides + d.extras_noballs),
            SUM(CASE WHEN d.is_wicket = 1 AND d.wicket_kind NOT IN ({placeholders}) THEN 1 ELSE 0 END)
        FROM deliveries d
        JOIN matches m ON m.match_id = d.match_id
        WHERE d.bowler_id IS NOT NULL
        GROUP BY COALESCE(m.match_type, 'Unknown'), d.bowler_id
    """, NON_BOWLER_WICKETS)
    print(f"  bowling by format done ({time.perf_counter()-t0:.1f}s)", flush=True)

    print("Building bowling cache ALL...", flush=True)
    cur.execute(f"""
        INSERT INTO leaderboard_cache_new (metric, match_type, player_id, player_name, matches, balls, runs, wickets)
        SELECT
            'wickets',
            'ALL',
            d.bowler_id,
            MAX(d.bowler),
            COUNT(DISTINCT d.match_id),
            SUM(CASE WHEN d.extras_wides = 0 AND d.extras_noballs = 0 THEN 1 ELSE 0 END),
            SUM(d.batter_runs + d.extras_wides + d.extras_noballs),
            SUM(CASE WHEN d.is_wicket = 1 AND d.wicket_kind NOT IN ({placeholders}) THEN 1 ELSE 0 END)
        FROM deliveries d
        WHERE d.bowler_id IS NOT NULL
        GROUP BY d.bowler_id
    """, NON_BOWLER_WICKETS)
    print(f"  bowling ALL done ({time.perf_counter()-t0:.1f}s)", flush=True)

    cur.execute("DROP TABLE IF EXISTS leaderboard_cache")
    cur.execute("ALTER TABLE leaderboard_cache_new RENAME TO leaderboard_cache")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_lb_runs ON leaderboard_cache(metric, match_type, runs DESC)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_lb_wkts ON leaderboard_cache(metric, match_type, wickets DESC, runs ASC)")
    conn.commit()
    rows = cur.execute("SELECT COUNT(*) FROM leaderboard_cache").fetchone()[0]
    conn.close()
    print(f"leaderboard_cache ready with {rows:,} rows in {time.perf_counter()-t0:.1f}s", flush=True)


if __name__ == "__main__":
    build_leaderboard_cache()

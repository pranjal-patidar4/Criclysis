CREATE TABLE IF NOT EXISTS matches (
    match_id INTEGER PRIMARY KEY,
    city TEXT,
    start_date TEXT,
    end_date TEXT,
    gender TEXT,
    match_type TEXT,
    season TEXT,
    team_type TEXT,
    venue TEXT,
    team1 TEXT,
    team2 TEXT,
    toss_winner TEXT,
    toss_decision TEXT,
    winner TEXT,
    outcome_by_runs INTEGER,
    outcome_by_wickets INTEGER,
    outcome_result TEXT,
    player_of_match TEXT
);

CREATE TABLE IF NOT EXISTS players (
    player_id TEXT PRIMARY KEY,
    player_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS innings (
    innings_id INTEGER PRIMARY KEY AUTOINCREMENT,
    match_id INTEGER NOT NULL,
    innings_number INTEGER NOT NULL,
    batting_team TEXT NOT NULL,
    declared INTEGER DEFAULT 0,
    FOREIGN KEY (match_id) REFERENCES matches(match_id),
    UNIQUE (match_id, innings_number)
);

CREATE TABLE IF NOT EXISTS deliveries (
    delivery_id INTEGER PRIMARY KEY AUTOINCREMENT,
    innings_id INTEGER NOT NULL,
    match_id INTEGER NOT NULL,
    over_number INTEGER NOT NULL,
    ball_number INTEGER NOT NULL,
    actual_delivery TEXT,
    batter_id TEXT,
    bowler_id TEXT,
    non_striker_id TEXT,
    batter TEXT NOT NULL,
    bowler TEXT NOT NULL,
    non_striker TEXT NOT NULL,
    batter_runs INTEGER DEFAULT 0,
    extras_runs INTEGER DEFAULT 0,
    total_runs INTEGER DEFAULT 0,
    extras_type TEXT,
    extras_wides INTEGER DEFAULT 0,
    extras_noballs INTEGER DEFAULT 0,
    extras_byes INTEGER DEFAULT 0,
    extras_legbyes INTEGER DEFAULT 0,
    extras_penalty INTEGER DEFAULT 0,
    is_wicket INTEGER DEFAULT 0,
    wicket_kind TEXT,
    player_out_id TEXT,
    player_out TEXT,
    FOREIGN KEY (innings_id) REFERENCES innings(innings_id),
    FOREIGN KEY (match_id) REFERENCES matches(match_id),
    FOREIGN KEY (batter_id) REFERENCES players(player_id),
    FOREIGN KEY (bowler_id) REFERENCES players(player_id),
    FOREIGN KEY (non_striker_id) REFERENCES players(player_id),
    FOREIGN KEY (player_out_id) REFERENCES players(player_id),
    UNIQUE (innings_id, over_number, ball_number)
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
);

-- Indexes are created after bulk load by build_db_full_test.py for speed.
CREATE INDEX IF NOT EXISTS idx_matches_start_date ON matches(start_date);
CREATE INDEX IF NOT EXISTS idx_matches_match_type ON matches(match_type);
CREATE INDEX IF NOT EXISTS idx_matches_season ON matches(season);
CREATE INDEX IF NOT EXISTS idx_matches_team1_team2 ON matches(team1, team2);
CREATE INDEX IF NOT EXISTS idx_matches_winner ON matches(winner);
CREATE INDEX IF NOT EXISTS idx_players_name ON players(player_name);
CREATE INDEX IF NOT EXISTS idx_innings_match_id ON innings(match_id);
CREATE INDEX IF NOT EXISTS idx_innings_batting_team ON innings(batting_team);
CREATE INDEX IF NOT EXISTS idx_deliveries_match_id ON deliveries(match_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_innings_id ON deliveries(innings_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_batter_id ON deliveries(batter_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_bowler_id ON deliveries(bowler_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_player_out_id ON deliveries(player_out_id);

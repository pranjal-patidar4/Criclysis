create table if not exists matches (
    match_id int primary key ,
    city text,
    start_date text,
    end_date  text,
    gender  text,
    match_type  text,
    season   text,
    team_type  text,
    venue     text,
    winner  text,
    toss_winner text,
    toss_decision text

 );
 
CREATE TABLE IF NOT EXISTS players (
    player_id TEXT PRIMARY KEY,
    player_name TEXT NOT NULL unique
);


CREATE TABLE IF NOT EXISTS innings (
    innings_id INTEGER PRIMARY KEY AUTOINCREMENT,
    match_id INTEGER NOT NULL,
    innings_number INTEGER NOT NULL,
    batting_team TEXT NOT NULL,
    declared INTEGER DEFAULT 0,
    

    FOREIGN KEY (match_id) REFERENCES matches(match_id)
    unique (match_id, innings_number)
);

CREATE TABLE IF NOT EXISTS deliveries (
    delivery_id INTEGER PRIMARY KEY AUTOINCREMENT,
    innings_id INTEGER NOT NULL,
    over_number INTEGER NOT NULL,
    ball_number INTEGER NOT NULL,
    actual_delivery text not null,
    batter TEXT NOT NULL,
    bowler TEXT NOT NULL,
    non_striker TEXT NOT NULL,
    batter_runs INTEGER DEFAULT 0,
    extras_runs INTEGER DEFAULT 0,
    total_runs INTEGER DEFAULT 0,

    FOREIGN KEY (innings_id) REFERENCES innings(innings_id)
    unique (innings_id ,over_number, ball_number)
);
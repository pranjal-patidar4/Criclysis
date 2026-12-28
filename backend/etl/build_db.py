import json
import sqlite3
import os

db_path = "cricket.db"
data_folder = "all_json"

connection = sqlite3.connect(db_path)
connection.execute("PRAGMA foreign_keys = ON")
cursor = connection.cursor()

print("Connected to database successfully")
file_count = 0

for filename in os.listdir(data_folder):
    if not filename.endswith(".json"):
        continue

    match_id_text = os.path.splitext(filename)[0]
    if not match_id_text.isdigit():
        print(f"skipped nonnumeric filename: {filename}")
        continue

    file_path = os.path.join(data_folder, filename)

    try:
        with open(file_path, "r", encoding="utf-8") as file:
            data = json.load(file)
    except (json.JSONDecodeError, OSError) as error:
        print(f"skipped {filename}: {error}")
        continue

    info = data.get("info", {})
    match_id = int(match_id_text)

    city = info.get("city")
    dates = info.get("dates", [])
    gender = info.get("gender")
    match_type = info.get("match_type")
    season = info.get("season")
    team_type = info.get("team_type")
    venue = info.get("venue")

    outcome = info.get("outcome", {})
    winner = outcome.get("winner")
    toss = info.get("toss", {})
    toss_winner = toss.get("winner")
    toss_decision = toss.get("decision")

    # Read players from registry.people
    people = info.get("registry", {}).get("people", {})
    for player_name, player_id in people.items():
        cursor.execute(
            """
            INSERT OR IGNORE INTO players (player_id, player_name)
            VALUES (?, ?)
            """,
            (player_id, player_name),
        )

    cursor.execute(
        """
        INSERT OR IGNORE INTO matches (
            match_id, city, start_date, end_date,
            gender, match_type, season, team_type,
            venue, winner, toss_winner, toss_decision
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            match_id,
            city,
            dates[0] if dates else None,
            dates[-1] if dates else None,
            gender,
            match_type,
            season,
            team_type,
            venue,
            winner,
            toss_winner,
            toss_decision,
        ),
    )

    cursor.execute(
        """
        UPDATE matches
        SET winner = ?, toss_winner = ?, toss_decision = ?
        WHERE match_id = ?
        """,
        (winner, toss_winner, toss_decision, match_id),
    )

    # Read innings
    innings_list = data.get("innings", [])
    for innings_number, innings_data in enumerate(innings_list, start=1):
        batting_team = innings_data.get("team")
        declared = 1 if innings_data.get("declared", False) else 0

        cursor.execute(
            """
            INSERT OR IGNORE INTO innings (
                match_id, innings_number, batting_team, declared
            )
            VALUES (?, ?, ?, ?)
            """,
            (match_id, innings_number, batting_team, declared),
        )

        cursor.execute(
            """
            SELECT innings_id
            FROM innings
            WHERE match_id = ? AND innings_number = ?
            """,
            (match_id, innings_number),
        )
        innings_id = cursor.fetchone()[0]

        # Read deliveries
        delivery_rows = []
        for over in innings_data.get("overs", []):
            over_number = over.get("over")
            for ball_number, delivery in enumerate(over.get("deliveries", []), start=1):
                runs = delivery.get("runs", {})
                delivery_rows.append(
                    (
                        innings_id,
                        over_number,
                        ball_number,
                        delivery.get("actual_delivery"),
                        delivery.get("batter"),
                        delivery.get("bowler"),
                        delivery.get("non_striker"),
                        runs.get("batter", 0),
                        runs.get("extras", 0),
                        runs.get("total", 0),
                    )
                )

        if delivery_rows:
            cursor.executemany(
                """
                INSERT OR IGNORE INTO deliveries (
                    innings_id, over_number, ball_number, actual_delivery,
                    batter, bowler, non_striker,
                    batter_runs, extras_runs, total_runs
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                delivery_rows,
            )

    file_count += 1
    if file_count % 100 == 0:
        connection.commit()
        print(f"committed {file_count} files")

connection.commit()
connection.close()

print(f"ETL completed successfully ({file_count} files)")




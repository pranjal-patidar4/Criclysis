import os
import sqlite3
from fastapi.testclient import TestClient

from backend.app.database import DB_PATH, get_connection
from backend.app.main import app
from backend.app.security import create_access_token

client = TestClient(app)
VALID_TOKEN = create_access_token(user_id=1, name="Test User")


def _sample_ids():
    conn = get_connection()
    try:
        match_id = conn.execute(
            "SELECT match_id FROM matches WHERE team1 IS NOT NULL AND team2 IS NOT NULL LIMIT 1"
        ).fetchone()["match_id"]
        batter_id = conn.execute(
            "SELECT batter_id FROM deliveries WHERE batter_id IS NOT NULL LIMIT 1"
        ).fetchone()["batter_id"]
        bowler_id = conn.execute(
            "SELECT bowler_id FROM deliveries WHERE bowler_id IS NOT NULL AND is_wicket = 1 LIMIT 1"
        ).fetchone()["bowler_id"]
        return match_id, batter_id, bowler_id
    finally:
        conn.close()


def test_health_check():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_openapi_schema():
    res = client.get("/openapi.json")
    assert res.status_code == 200
    paths = res.json()["paths"]
    for expected in (
        "/signup",
        "/login",
        "/matches",
        "/matches/{match_id}",
        "/players",
        "/players/{player_id}/batting",
        "/players/{player_id}/bowling",
        "/teams",
        "/teams/{team}",
        "/teams/{team}/vs/{team2}",
        "/stats/overview",
        "/stats/leaderboard",
        "/auth/me",
        "/auth/change-password",
        "/admin/users",
    ):
        assert expected in paths


def test_invalid_token_returns_401():
    endpoints = [
        ("/matches", {"page": 1, "limit": 5, "token": "INVALID"}),
        ("/matches/1", {"token": "INVALID"}),
        ("/players/abc/batting", {"token": "INVALID"}),
        ("/players/abc/bowling", {"token": "INVALID"}),
        ("/teams/India", {"token": "INVALID"}),
        ("/teams/India/vs/Australia", {"token": "INVALID"}),
        ("/stats/leaderboard", {"token": "INVALID"}),
    ]
    for path, params in endpoints:
        res = client.get(path, params=params)
        assert res.status_code == 401, f"{path} returned {res.status_code}"
        assert res.json()["detail"] == "Invalid or expired token"


def test_matches_pagination_and_validation():
    assert client.get("/matches", params={"page": 0, "token": VALID_TOKEN}).status_code == 422
    assert client.get("/matches", params={"limit": 200, "token": VALID_TOKEN}).status_code == 422
    assert client.get("/matches", params={"match_type": "InvalidFormat", "token": VALID_TOKEN}).status_code == 422
    assert client.get("/matches", params={"start_date": "not-a-date", "token": VALID_TOKEN}).status_code == 422

    res = client.get(
        "/matches",
        params={"page": 1, "limit": 5, "match_type": "ODI", "token": VALID_TOKEN},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["page"] == 1
    assert data["limit"] == 5
    assert data["total_matches"] > 0
    assert len(data["matches"]) == 5
    assert all(m["format"] == "ODI" for m in data["matches"])


def test_match_detail_with_scorecard():
    match_id, _, _ = _sample_ids()
    res = client.get(f"/matches/{match_id}", params={"token": VALID_TOKEN})
    assert res.status_code == 200
    data = res.json()
    assert data["match_id"] == match_id
    assert data["team1"]
    assert data["team2"]
    assert isinstance(data["innings"], list)
    assert len(data["innings"]) >= 1

    first_inn = data["innings"][0]
    assert "batting" in first_inn and len(first_inn["batting"]) >= 1
    assert "bowling" in first_inn and len(first_inn["bowling"]) >= 1
    assert first_inn["total_runs"] >= 0
    assert "." in first_inn["overs"]


def test_player_batting_stats():
    _, batter_id, _ = _sample_ids()
    res = client.get(f"/players/{batter_id}/batting", params={"token": VALID_TOKEN})
    assert res.status_code == 200
    data = res.json()
    assert data["player_id"] == batter_id
    assert data["overall"]["runs"] >= 0
    assert data["overall"]["balls"] >= 0
    assert len(data["by_format"]) >= 1


def test_player_bowling_stats():
    _, _, bowler_id = _sample_ids()
    res = client.get(f"/players/{bowler_id}/bowling", params={"token": VALID_TOKEN})
    assert res.status_code == 200
    data = res.json()
    assert data["player_id"] == bowler_id
    assert data["overall"]["balls_bowled"] >= 0
    assert data["overall"]["wickets"] >= 0
    assert len(data["by_format"]) >= 1


def test_team_matches_and_head_to_head():
    team_res = client.get("/teams/India", params={"page": 1, "limit": 5, "token": VALID_TOKEN})
    assert team_res.status_code == 200
    team_matches = team_res.json()
    assert len(team_matches) == 5
    assert all(m["team1"] == "India" or m["team2"] == "India" for m in team_matches)

    h2h_res = client.get(
        "/teams/India/vs/Australia",
        params={"match_type": "ODI", "recent_limit": 5, "token": VALID_TOKEN},
    )
    assert h2h_res.status_code == 200
    h2h = h2h_res.json()
    assert h2h["total_matches"] == h2h["team1_wins"] + h2h["team2_wins"] + h2h["ties_or_no_results"]
    assert h2h["total_matches"] > 0
    assert len(h2h["recent_matches"]) <= 5


def test_leaderboard_runs_and_wickets():
    runs_res = client.get(
        "/stats/leaderboard",
        params={"metric": "runs", "match_type": "ODI", "min_matches": 10, "limit": 5, "token": VALID_TOKEN},
    )
    assert runs_res.status_code == 200
    runs_data = runs_res.json()
    assert runs_data["metric"] == "runs"
    assert len(runs_data["results"]) == 5
    assert runs_data["results"][0]["runs"] >= runs_data["results"][1]["runs"]

    wkts_res = client.get(
        "/stats/leaderboard",
        params={"metric": "wickets", "match_type": "ODI", "min_matches": 10, "limit": 5, "token": VALID_TOKEN},
    )
    assert wkts_res.status_code == 200
    wkts_data = wkts_res.json()
    assert wkts_data["metric"] == "wickets"
    assert len(wkts_data["results"]) == 5
    assert wkts_data["results"][0]["wickets"] >= wkts_data["results"][1]["wickets"]


def test_overview_players_and_teams_lists():
    ov = client.get("/stats/overview", params={"token": VALID_TOKEN})
    assert ov.status_code == 200
    assert ov.json()["total_matches"] > 20000
    assert len(ov.json()["matches_by_year"]) >= 1

    pl = client.get("/players", params={"search": "Kohli", "limit": 5, "token": VALID_TOKEN})
    assert pl.status_code == 200
    assert any("Kohli" in p["player_name"] for p in pl.json()["players"])

    tm = client.get("/teams", params={"limit": 10, "token": VALID_TOKEN})
    assert tm.status_code == 200
    assert len(tm.json()["teams"]) == 10


def test_not_found_errors():
    assert client.get("/matches/999999999", params={"token": VALID_TOKEN}).status_code == 404
    assert client.get("/players/no_such_player/batting", params={"token": VALID_TOKEN}).status_code == 404
    assert client.get("/players/no_such_player/bowling", params={"token": VALID_TOKEN}).status_code == 404
    assert client.get("/teams/NoSuchTeamXYZ", params={"token": VALID_TOKEN}).status_code == 404
    assert client.get("/teams/NoSuchTeamA/vs/NoSuchTeamB", params={"token": VALID_TOKEN}).status_code == 404


def test_auth_signup_and_login_flow():
    test_email = "pytest_phase2_temp@example.com"
    test_password = "StrongTestPassword123"

    conn = get_connection()
    try:
        conn.execute("DELETE FROM users WHERE email = ?", (test_email,))
        conn.commit()
    finally:
        conn.close()

    try:
        r1 = client.post(
            "/signup",
            json={"name": "Pytest User", "email": test_email, "password": test_password},
        )
        assert r1.status_code == 201

        r_dup = client.post(
            "/signup",
            json={"name": "Pytest User", "email": test_email, "password": test_password},
        )
        assert r_dup.status_code == 409

        r_bad = client.post("/login", json={"email": test_email, "password": "wrong"})
        assert r_bad.status_code == 401

        r_ok = client.post("/login", json={"email": test_email, "password": test_password})
        assert r_ok.status_code == 200
        user_token = r_ok.json()["access_token"]
        assert user_token
        assert r_ok.json()["role"] == "user"

        # Normal user cannot access super admin endpoint
        assert client.get("/admin/users", params={"token": user_token}).status_code == 403

        # Profile update and password change work for authenticated user
        assert client.patch("/auth/me", params={"token": user_token}, json={"name": "Updated Pytest"}).status_code == 200
        assert client.post(
            "/auth/change-password",
            params={"token": user_token},
            json={"current_password": test_password, "new_password": "NewPassword456"},
        ).status_code == 200

        # Promote temporarily and verify super admin can list users without password hashes
        conn = sqlite3.connect(str(DB_PATH))
        try:
            conn.execute("UPDATE users SET role = 'super_admin' WHERE email = ?", (test_email,))
            conn.commit()
        finally:
            conn.close()

        admin_res = client.get("/admin/users", params={"token": user_token})
        assert admin_res.status_code == 200
        admin_data = admin_res.json()
        assert admin_data["total_users"] >= 1
        assert all("password" not in u for u in admin_data["users"])
        assert any(u["email"] == test_email for u in admin_data["users"])
    finally:
        # Clean up test user so DB stays pristine
        if DB_PATH.exists():
            conn = sqlite3.connect(str(DB_PATH))
            try:
                conn.execute("DELETE FROM users WHERE email = ?", (test_email,))
                conn.commit()
            finally:
                conn.close()

from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


def test_get_matches():

    response = client.get(
        "/matches",
        params={
            "page": 1,
            "limit": 10,
            "token": "INVALID_TOKEN"
        }
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Invalid or expired token"

def test_get_single_match():

    response = client.get(
        "/matches/2230",
        params={
            "token": "INVALID_TOKEN"
        }
    )

    assert response.status_code == 200

def test_player_batting():

    response = client.get(
        "/players/1/batting",
        params={
            "token": "INVALID_TOKEN"
        }
    )

    assert response.status_code == 200   
def test_player_batting():

    response = client.get(
        "/players/1/batting",
        params={
            "token": "INVALID_TOKEN"
        }
    )

    assert response.status_code == 200

def test_team_matches():

    response = client.get(
        "/teams/India",
        params={
            "page": 1,
            "limit": 10,
            "token": "INVALID_TOKEN"
        }
    )

    assert response.status_code == 200

def test_leaderboard():

    response = client.get(
        "/stats/leaderboard",
        params={
            "page": 1,
            "limit": 10,
            "token": "INVALID_TOKEN"
        }
    )

    assert response.status_code == 200   

def test_matches_invalid_page():

    response = client.get(
        "/matches",
        params={
            "page": 0,
            "limit": 10,
            "token": "INVALID_TOKEN"
        }
    )

    assert response.status_code == 422   
def test_matches_invalid_limit():

    response = client.get(
        "/matches",
        params={
            "page": 1,
            "limit": 200,
            "token": "INVALID_TOKEN"
        }
    )

    assert response.status_code == 422  
if __name__ == "__main__":
    test_get_matches()
    test_get_single_match()
    test_player_batting()
    test_player_batting()
    test_team_matches()
    test_leaderboard()
    test_matches_invalid_page()
    test_matches_invalid_limit()
    print("passes")


    
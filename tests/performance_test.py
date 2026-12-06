
import time
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJuYW1lIjoidGV4dCJ9.CAn71Z1LYmAlYevPYTtcsZkW18oe9AfFLfHpoXmlWLQ"


def test_leaderboard_performance():
    start = time.perf_counter()

    response = client.get(
        "/stats/leaderboard",
        params={
            "page": 1,
            "limit": 10,
            "token": TOKEN
        }
    )

    end = time.perf_counter()

    print("Status:", response.status_code)
    print("Response time:", round(end - start, 3), "seconds")

    try:
        print("Response:", response.json())
    except Exception:
        print("Response:", response.text)
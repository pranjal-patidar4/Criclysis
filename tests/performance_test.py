import time
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.security import create_access_token

client = TestClient(app)


def run_benchmarks():
    token = create_access_token(user_id=1, name="Benchmark")

    cases = [
        ("GET /matches (ODI)", "/matches", {"page": 1, "limit": 20, "match_type": "ODI", "token": token}),
        ("GET /teams/India/vs/Australia", "/teams/India/vs/Australia", {"match_type": "ODI", "token": token}),
        ("GET /stats/leaderboard (runs, ODI)", "/stats/leaderboard", {"metric": "runs", "match_type": "ODI", "limit": 10, "token": token}),
        ("GET /stats/leaderboard (wickets, ODI)", "/stats/leaderboard", {"metric": "wickets", "match_type": "ODI", "limit": 10, "token": token}),
    ]

    for label, path, params in cases:
        t0 = time.perf_counter()
        res = client.get(path, params=params)
        elapsed = time.perf_counter() - t0
        print(f"{label}: {res.status_code} in {elapsed:.3f}s")


if __name__ == "__main__":
    run_benchmarks()

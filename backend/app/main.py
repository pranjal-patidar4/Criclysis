import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.routers import admin, auth, matches, players, stats, teams
from backend.app.security import ALGORITHM, SECRET_KEY  # re-exported for tests/scripts

app = FastAPI(
    title="Criclysis API",
    description="Cricket data analytics API over Cricsheet ball-by-ball SQLite data.",
    version="0.2.0",
)

DEFAULT_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "https://pranjal-patidar4.github.io",
]
extra_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys([*DEFAULT_ORIGINS, *extra_origins])),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "Criclysis API"}


app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(matches.router)
app.include_router(players.router)
app.include_router(teams.router)
app.include_router(stats.router)

__all__ = ["app", "SECRET_KEY", "ALGORITHM"]

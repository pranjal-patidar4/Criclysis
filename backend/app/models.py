from typing import Literal, Optional
from pydantic import BaseModel


# --- Auth ---
class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class MessageResponse(BaseModel):
    message: str


class LoginResponse(BaseModel):
    message: str
    access_token: str
    user_id: int
    name: str
    email: str
    role: str = "user"


class UpdateProfileRequest(BaseModel):
    name: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


class AdminUserItem(BaseModel):
    id: int
    name: str
    email: str
    role: str


class AdminUsersResponse(BaseModel):
    total_users: int
    users: list[AdminUserItem]


# --- Matches ---
class MatchSummary(BaseModel):
    match_id: int
    date: Optional[str] = None
    format: Optional[str] = None
    venue: Optional[str] = None
    season: Optional[str] = None
    winner: Optional[str] = None
    teams: str


class MatchListResponse(BaseModel):
    page: int
    limit: int
    total_matches: int
    total_pages: int
    matches: list[MatchSummary]


class BattingScorecardRow(BaseModel):
    player_id: Optional[str] = None
    batter: str
    runs: int
    balls: int
    fours: int
    sixes: int
    strike_rate: float
    dismissal: str


class BowlingScorecardRow(BaseModel):
    player_id: Optional[str] = None
    bowler: str
    overs: str
    balls: int
    runs_conceded: int
    wickets: int
    economy: float


class InningsScorecard(BaseModel):
    innings_number: int
    batting_team: str
    declared: bool
    total_runs: int
    wickets: int
    overs: str
    extras: int
    batting: list[BattingScorecardRow]
    bowling: list[BowlingScorecardRow]


class MatchDetailResponse(BaseModel):
    match_id: int
    city: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    gender: Optional[str] = None
    match_type: Optional[str] = None
    season: Optional[str] = None
    team_type: Optional[str] = None
    venue: Optional[str] = None
    team1: Optional[str] = None
    team2: Optional[str] = None
    toss_winner: Optional[str] = None
    toss_decision: Optional[str] = None
    winner: Optional[str] = None
    outcome_by_runs: Optional[int] = None
    outcome_by_wickets: Optional[int] = None
    outcome_result: Optional[str] = None
    player_of_match: Optional[str] = None
    innings: list[InningsScorecard]


# --- Players ---
class PlayerSummary(BaseModel):
    player_id: str
    player_name: str


class PlayerListResponse(BaseModel):
    page: int
    limit: int
    total_players: int
    total_pages: int
    players: list[PlayerSummary]


class BattingFormatStats(BaseModel):
    match_type: str
    matches: int
    innings: int
    runs: int
    balls: int
    dismissals: int
    average: Optional[float] = None
    strike_rate: float
    hundreds: int
    fifties: int
    fours: int
    sixes: int
    highest_score: int


class PlayerBattingResponse(BaseModel):
    player_id: str
    player_name: str
    overall: BattingFormatStats
    by_format: list[BattingFormatStats]


class BowlingFormatStats(BaseModel):
    match_type: str
    matches: int
    balls_bowled: int
    overs: str
    runs_conceded: int
    wickets: int
    average: Optional[float] = None
    economy: float
    strike_rate: Optional[float] = None
    best_figures: Optional[str] = None


class PlayerBowlingResponse(BaseModel):
    player_id: str
    player_name: str
    overall: BowlingFormatStats
    by_format: list[BowlingFormatStats]


# --- Teams ---
class TeamSummary(BaseModel):
    name: str
    matches: int
    wins: int
    win_rate: float


class TeamListResponse(BaseModel):
    page: int = 1
    limit: int = 12
    total_teams: int
    total_pages: int = 1
    teams: list[TeamSummary]


class TeamMatchItem(BaseModel):
    match_id: int
    date: Optional[str] = None
    city: Optional[str] = None
    match_type: Optional[str] = None
    season: Optional[str] = None
    venue: Optional[str] = None
    team1: Optional[str] = None
    team2: Optional[str] = None
    winner: Optional[str] = None


class HeadToHeadFormatBreakdown(BaseModel):
    match_type: str
    total_matches: int
    team1_wins: int
    team2_wins: int
    ties_or_no_results: int


class HeadToHeadResponse(BaseModel):
    team1: str
    team2: str
    total_matches: int
    team1_wins: int
    team2_wins: int
    ties_or_no_results: int
    by_format: list[HeadToHeadFormatBreakdown]
    recent_matches: list[TeamMatchItem]


# --- Stats / Leaderboard ---
class LeaderboardEntry(BaseModel):
    player_id: Optional[str] = None
    player_name: str
    matches: int
    balls: int
    runs: Optional[int] = None
    wickets: Optional[int] = None
    strike_rate: Optional[float] = None
    economy: Optional[float] = None


class LeaderboardResponse(BaseModel):
    metric: Literal["runs", "wickets"]
    match_type: Optional[str] = None
    season: Optional[str] = None
    min_matches: int
    page: int
    limit: int
    results: list[LeaderboardEntry]


class MatchesByYearItem(BaseModel):
    year: str
    matches: int


class FormatCountItem(BaseModel):
    match_type: str
    matches: int


class OverviewResponse(BaseModel):
    total_matches: int
    total_players: int
    total_teams: int
    total_seasons: int
    by_format: list[FormatCountItem]
    matches_by_year: list[MatchesByYearItem]

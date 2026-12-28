export type MatchFormat = 'Test' | 'ODI' | 'T20' | 'IT20' | 'ODM' | 'MDM'

export interface LoginResponse {
  message: string
  access_token: string
  user_id: number
  name: string
  email: string
  role: string
}

export interface AdminUserItem {
  id: number
  name: string
  email: string
  role: string
}

export interface AdminUsersResponse {
  total_users: number
  users: AdminUserItem[]
}

export interface MessageResponse {
  message: string
}

export interface MatchSummary {
  match_id: number
  date: string | null
  format: string | null
  venue: string | null
  season: string | null
  winner: string | null
  teams: string
}

export interface MatchListResponse {
  page: number
  limit: number
  total_matches: number
  total_pages: number
  matches: MatchSummary[]
}

export interface BattingScorecardRow {
  player_id: string | null
  batter: string
  runs: number
  balls: number
  fours: number
  sixes: number
  strike_rate: number
  dismissal: string
}

export interface BowlingScorecardRow {
  player_id: string | null
  bowler: string
  overs: string
  balls: number
  runs_conceded: number
  wickets: number
  economy: number
}

export interface InningsScorecard {
  innings_number: number
  batting_team: string
  declared: boolean
  total_runs: number
  wickets: number
  overs: string
  extras: number
  batting: BattingScorecardRow[]
  bowling: BowlingScorecardRow[]
}

export interface MatchDetailResponse {
  match_id: number
  city: string | null
  start_date: string | null
  end_date: string | null
  gender: string | null
  match_type: string | null
  season: string | null
  team_type: string | null
  venue: string | null
  team1: string | null
  team2: string | null
  toss_winner: string | null
  toss_decision: string | null
  winner: string | null
  outcome_by_runs: number | null
  outcome_by_wickets: number | null
  outcome_result: string | null
  player_of_match: string | null
  innings: InningsScorecard[]
}

export interface PlayerSummary {
  player_id: string
  player_name: string
}

export interface PlayerListResponse {
  page: number
  limit: number
  total_players: number
  total_pages: number
  players: PlayerSummary[]
}

export interface BattingFormatStats {
  match_type: string
  matches: number
  innings: number
  runs: number
  balls: number
  dismissals: number
  average: number | null
  strike_rate: number
  hundreds: number
  fifties: number
  fours: number
  sixes: number
  highest_score: number
}

export interface PlayerBattingResponse {
  player_id: string
  player_name: string
  overall: BattingFormatStats
  by_format: BattingFormatStats[]
}

export interface BowlingFormatStats {
  match_type: string
  matches: number
  balls_bowled: number
  overs: string
  runs_conceded: number
  wickets: number
  average: number | null
  economy: number
  strike_rate: number | null
  best_figures: string | null
}

export interface PlayerBowlingResponse {
  player_id: string
  player_name: string
  overall: BowlingFormatStats
  by_format: BowlingFormatStats[]
}

export interface TeamSummary {
  name: string
  matches: number
  wins: number
  win_rate: number
}

export interface TeamListResponse {
  page: number
  limit: number
  total_teams: number
  total_pages: number
  teams: TeamSummary[]
}

export interface TeamMatchItem {
  match_id: number
  date: string | null
  city: string | null
  match_type: string | null
  season: string | null
  venue: string | null
  team1: string | null
  team2: string | null
  winner: string | null
}

export interface HeadToHeadFormatBreakdown {
  match_type: string
  total_matches: number
  team1_wins: number
  team2_wins: number
  ties_or_no_results: number
}

export interface HeadToHeadResponse {
  team1: string
  team2: string
  total_matches: number
  team1_wins: number
  team2_wins: number
  ties_or_no_results: number
  by_format: HeadToHeadFormatBreakdown[]
  recent_matches: TeamMatchItem[]
}

export interface LeaderboardEntry {
  player_id: string | null
  player_name: string
  matches: number
  balls: number
  runs: number | null
  wickets: number | null
  strike_rate: number | null
  economy: number | null
}

export interface LeaderboardResponse {
  metric: 'runs' | 'wickets'
  match_type: string | null
  season: string | null
  min_matches: number
  page: number
  limit: number
  results: LeaderboardEntry[]
}

export interface MatchesByYearItem {
  year: string
  matches: number
}

export interface FormatCountItem {
  match_type: string
  matches: number
}

export interface OverviewResponse {
  total_matches: number
  total_players: number
  total_teams: number
  total_seasons: number
  by_format: FormatCountItem[]
  matches_by_year: MatchesByYearItem[]
}

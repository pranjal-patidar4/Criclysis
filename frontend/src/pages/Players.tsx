import { useState } from 'react'
import { GiCricketBat } from 'react-icons/gi'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  useOverview,
  usePlayerBatting,
  usePlayerBowling,
  usePlayers,
} from '../api/hooks'
import { ApiErrorBanner } from '../components/ApiState'
import './Players.css'

const COLORS = ['#3158BB', '#D97706', '#16866A', '#7656D6', '#D04465', '#287DAD']

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

function Players() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null)

  const overview = useOverview()
  const playersQuery = usePlayers(search, page, 18)
  const batting = usePlayerBatting(selectedPlayerId)
  const bowling = usePlayerBowling(selectedPlayerId)

  const players = playersQuery.data?.players ?? []
  const totalPages = Math.max(1, playersQuery.data?.total_pages ?? 1)

  const formatChartData =
    batting.data?.by_format.map((f) => ({
      format: f.match_type,
      runs: f.runs,
      strike_rate: f.strike_rate,
    })) ?? []

  return (
    <div className="players-page">
      <div className="players-header">
        <div className="players-header-content">
          <span className="players-tag">CRICKET ANALYTICS</span>
          <h1>Player Analysis</h1>
          <p>Search 15,000+ players and inspect live career stats</p>
        </div>

        <div className="players-header-logo">
          <div className="cricket-logo-circle">
            <GiCricketBat />
            <span className="cricket-logo-ball"></span>
          </div>
        </div>
      </div>

      {playersQuery.error && <ApiErrorBanner error={playersQuery.error} />}

      <div className="players-stats">
        <div className="player-stat-card">
          <span>Total Players</span>
          <h2>
            {overview.data ? overview.data.total_players.toLocaleString() : '—'}
          </h2>
          <p>Unique Cricsheet IDs</p>
        </div>

        <div className="player-stat-card">
          <span>Teams</span>
          <h2>
            {overview.data ? overview.data.total_teams.toLocaleString() : '—'}
          </h2>
          <p>International & domestic</p>
        </div>

        <div className="player-stat-card">
          <span>Matching Search</span>
          <h2>
            {playersQuery.data
              ? playersQuery.data.total_players.toLocaleString()
              : '—'}
          </h2>
          <p>Click a player card for stats</p>
        </div>
      </div>

      {selectedPlayerId && (
        <div
          className="players-list-section"
          style={{ marginBottom: '24px' }}
        >
          <div
            className="players-section-heading"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div>
              <h2>
                {batting.data?.player_name ||
                  bowling.data?.player_name ||
                  'Player Profile'}
              </h2>
              <p>ID: {selectedPlayerId} — Career batting & bowling stats</p>
            </div>
            <button
              type="button"
              className="utility-btn"
              onClick={() => setSelectedPlayerId(null)}
              style={{ flexShrink: 0 }}
            >
              Close
            </button>
          </div>

          {(batting.isLoading || bowling.isLoading) && (
            <p>Loading career stats...</p>
          )}
          {(batting.error || bowling.error) && (
            <ApiErrorBanner error={batting.error || bowling.error} />
          )}

          {batting.data && (
            <div style={{ marginTop: '12px' }}>
              <h3>Batting Career</h3>
              <div className="players-stats" style={{ marginTop: '8px' }}>
                <div className="player-stat-card">
                  <span>Runs</span>
                  <h2>{batting.data.overall.runs.toLocaleString()}</h2>
                  <p>
                    {batting.data.overall.matches} matches •{' '}
                    {batting.data.overall.innings} inn
                  </p>
                </div>
                <div className="player-stat-card">
                  <span>Average / SR</span>
                  <h2>
                    {batting.data.overall.average ?? '—'} /{' '}
                    {batting.data.overall.strike_rate}
                  </h2>
                  <p>HS: {batting.data.overall.highest_score}</p>
                </div>
                <div className="player-stat-card">
                  <span>100s / 50s</span>
                  <h2>
                    {batting.data.overall.hundreds} /{' '}
                    {batting.data.overall.fifties}
                  </h2>
                  <p>
                    4s: {batting.data.overall.fours} • 6s:{' '}
                    {batting.data.overall.sixes}
                  </p>
                </div>
              </div>

              {formatChartData.length > 0 && (
                <div style={{ width: '100%', height: 220, marginTop: '12px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formatChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="format" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="runs" fill="#3158BB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {bowling.data && bowling.data.overall.balls_bowled > 0 && (
            <div style={{ marginTop: '20px' }}>
              <h3>Bowling Career</h3>
              <div className="players-stats" style={{ marginTop: '8px' }}>
                <div className="player-stat-card">
                  <span>Wickets</span>
                  <h2>{bowling.data.overall.wickets}</h2>
                  <p>Overs: {bowling.data.overall.overs}</p>
                </div>
                <div className="player-stat-card">
                  <span>Average / Econ</span>
                  <h2>
                    {bowling.data.overall.average ?? '—'} /{' '}
                    {bowling.data.overall.economy}
                  </h2>
                  <p>SR: {bowling.data.overall.strike_rate ?? '—'}</p>
                </div>
                <div className="player-stat-card">
                  <span>Best Figures</span>
                  <h2>{bowling.data.overall.best_figures || '—'}</h2>
                  <p>Runs conceded: {bowling.data.overall.runs_conceded}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="players-list-section">
        <div className="players-section-heading">
          <div>
            <h2>All Players</h2>
            <p>Browse and click any player to view full stats</p>
          </div>
        </div>

        <div className="players-filters">
          <input
            type="text"
            placeholder="Search player name (e.g. V Kohli, RG Sharma)..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>

        {playersQuery.isLoading ? (
          <p>Loading players...</p>
        ) : (
          <div className="players-grid">
            {players.map((player, idx) => (
              <div
                className="player-card"
                key={player.player_id}
                onClick={() => {
                  setSelectedPlayerId(player.player_id)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                style={{
                  cursor: 'pointer',
                  outline:
                    selectedPlayerId === player.player_id
                      ? '2px solid #4f46e5'
                      : undefined,
                }}
              >
                <div className="player-card-top">
                  <div
                    className="player-avatar"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  >
                    {getInitials(player.player_name)}
                  </div>
                </div>

                <h3>{player.player_name}</h3>
                <p className="player-country">ID: {player.player_id}</p>
                <span className="player-role">View Career Stats →</span>
              </div>
            ))}
          </div>
        )}

        {!playersQuery.isLoading && players.length === 0 && (
          <p className="no-players">No players found.</p>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '20px',
          }}
        >
          <span>
            Page {page} of {totalPages}
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Players

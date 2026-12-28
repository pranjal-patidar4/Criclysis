import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useLeaderboard, useOverview } from '../api/hooks'
import { ApiErrorBanner } from '../components/ApiState'
import './Dashboard.css'

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

function Dashboard() {
  const navigate = useNavigate()
  const [selectedFormat, setSelectedFormat] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const userName = localStorage.getItem('user_name') || 'User'
  const overview = useOverview(selectedFormat)
  const leaderboard = useLeaderboard({
    metric: 'runs',
    matchType: selectedFormat,
    limit: 5,
  })

  const stats = [
    {
      title: 'Total Matches',
      value: overview.data ? overview.data.total_matches.toLocaleString() : '—',
      change: 'From Cricsheet DB',
      icon: 'M',
      color: 'blue',
    },
    {
      title: 'Total Players',
      value: overview.data ? overview.data.total_players.toLocaleString() : '—',
      change: 'Unique player IDs',
      icon: 'P',
      color: 'purple',
    },
    {
      title: 'Total Teams',
      value: overview.data ? overview.data.total_teams.toLocaleString() : '—',
      change: 'Clubs & countries',
      icon: 'T',
      color: 'green',
    },
    {
      title: 'Total Seasons',
      value: overview.data ? overview.data.total_seasons.toLocaleString() : '—',
      change: 'Indexed seasons',
      icon: 'S',
      color: 'pink',
    },
  ]

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/matches?team=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <div className="dashboard-content">
      <header className="topbar">
        <form onSubmit={handleSearchSubmit} style={{ flex: 1 }}>
          <input
            type="text"
            placeholder="Search team matches (press Enter)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="topbar-actions">
          <button
            className="icon-button"
            aria-label="Notifications"
            type="button"
            onClick={() => navigate('/notifications')}
            title="Notifications"
          >
            🔔
          </button>
          <div
            className="profile-avatar"
            title={`${userName} — Settings`}
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('/settings')}
          >
            {getInitials(userName) || 'U'}
          </div>
        </div>
      </header>

      {(overview.error || leaderboard.error) && (
        <ApiErrorBanner error={overview.error || leaderboard.error} />
      )}

      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-tag">CRICKET DATA ANALYTICS</span>
          <h1>Criclysis Dashboard</h1>
          <p>Welcome back, {userName}</p>
          <span className="hero-description">
            Explore • Analyze • Predict • Enjoy
          </span>
        </div>

        <div className="hero-art">
          <div className="cricket-ball"></div>
          <div className="hero-circle"></div>
          <span className="hero-number">01</span>
        </div>
      </section>

      <section className="stats-grid">
        {stats.map((item) => (
          <div className="stat-card" key={item.title}>
            <div className={`stat-icon ${item.color}`}>{item.icon}</div>
            <div>
              <p>{item.title}</p>
              <h2>{overview.isLoading ? '...' : item.value}</h2>
              <span className="stat-change">{item.change}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Match Statistics</h3>
              <p>Matches played over recent years</p>
            </div>

            <select
              aria-label="Match format"
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
            >
              <option value="All">All Formats</option>
              <option value="ODI">ODI</option>
              <option value="T20">T20</option>
              <option value="Test">Test</option>
              <option value="IT20">IT20</option>
              <option value="ODM">ODM</option>
              <option value="MDM">MDM</option>
            </select>
          </div>

          <div style={{ width: '100%', height: 260, marginTop: '12px' }}>
            {overview.isLoading ? (
              <p style={{ padding: '40px', textAlign: 'center' }}>Loading chart...</p>
            ) : overview.data?.matches_by_year?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.data.matches_by_year}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="matches" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
                No chart data available.
              </p>
            )}
          </div>
        </div>

        <div className="panel players-panel">
          <div className="panel-heading">
            <div>
              <h3>Top Players</h3>
              <p>
                Leading run scorers ({selectedFormat === 'All' ? 'All Formats' : selectedFormat})
              </p>
            </div>

            <NavLink to="/players">View All</NavLink>
          </div>

          <div className="players-list">
            {leaderboard.isLoading && <p>Loading leaderboard...</p>}
            {leaderboard.data?.results.map((player) => (
              <div className="player-row" key={player.player_id || player.player_name}>
                <div className="player-initials">
                  {getInitials(player.player_name)}
                </div>

                <div className="player-info">
                  <strong>{player.player_name}</strong>
                  <span>
                    {player.matches} matches • SR {player.strike_rate ?? 0}
                  </span>
                </div>

                <div className="player-runs">
                  <strong>{(player.runs ?? 0).toLocaleString()}</strong>
                  <span>Runs</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel quick-panel">
        <div className="panel-heading">
          <div>
            <h3>Quick Access</h3>
            <p>Explore cricket data</p>
          </div>
        </div>

        <div className="quick-links">
          <NavLink to="/matches" className="quick-link">
            <span className="quick-icon">M</span>
            <div>
              <strong>View Matches</strong>
              <small>Explore all matches</small>
            </div>
            <span className="arrow">→</span>
          </NavLink>

          <NavLink to="/players" className="quick-link">
            <span className="quick-icon">P</span>
            <div>
              <strong>Browse Players</strong>
              <small>Explore player profiles</small>
            </div>
            <span className="arrow">→</span>
          </NavLink>

          <NavLink to="/teams" className="quick-link">
            <span className="quick-icon">T</span>
            <div>
              <strong>Explore Teams</strong>
              <small>Compare cricket teams</small>
            </div>
            <span className="arrow">→</span>
          </NavLink>
        </div>
      </section>
    </div>
  )
}

export default Dashboard

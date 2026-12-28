import { useState } from 'react'
import { Link } from 'react-router-dom'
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
import { useHeadToHead, useTeams } from '../api/hooks'
import { ApiErrorBanner } from '../components/ApiState'
import './Teams.css'

const COLORS = ['#2563eb', '#eab308', '#dc2626', '#16a34a', '#475569', '#15803d', '#0891b2', '#7c3aed']

function getShortName(name: string): string {
  const words = name.split(/\s+/).filter(Boolean)
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase()
  return words.slice(0, 3).map((w) => w[0].toUpperCase()).join('')
}

function Teams() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [team1, setTeam1] = useState('India')
  const [team2, setTeam2] = useState('Australia')
  const [h2hFormat, setH2hFormat] = useState('All')

  const teamsQuery = useTeams(search, page, 12)
  const allTeamsQuery = useTeams('', 1, 100)
  const h2hQuery = useHeadToHead(team1, team2, h2hFormat)

  const teams = teamsQuery.data?.teams ?? []
  const totalPages = Math.max(1, teamsQuery.data?.total_pages ?? 1)
  const dropdownTeams = allTeamsQuery.data?.teams ?? []
  const topTeamWins = dropdownTeams.reduce((max, t) => Math.max(max, t.wins), 0)
  const bestWinRate = dropdownTeams.reduce((max, t) => Math.max(max, t.win_rate), 0)

  const h2hChartData = h2hQuery.data
    ? [
        { name: h2hQuery.data.team1, wins: h2hQuery.data.team1_wins },
        { name: h2hQuery.data.team2, wins: h2hQuery.data.team2_wins },
        { name: 'Tie / NR', wins: h2hQuery.data.ties_or_no_results },
      ]
    : []

  return (
    <div className="teams-page">
      <div className="teams-header">
        <div>
          <span className="teams-tag">CRICKET ANALYTICS</span>
          <h1>Team Analysis</h1>
          <p>Live team records and head-to-head comparison</p>
        </div>

        <div className="teams-header-icon">
          <GiCricketBat />
          <span className="teams-ball"></span>
        </div>
      </div>

      {teamsQuery.error && <ApiErrorBanner error={teamsQuery.error} />}

      <div className="teams-overview">
        <div className="team-stat-card">
          <div className="team-stat-icon blue">🏏</div>
          <div>
            <p>Total Teams</p>
            <h2>{allTeamsQuery.data?.total_teams ?? '—'}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon purple">🏆</div>
          <div>
            <p>Showing</p>
            <h2>{teams.length}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon green">📊</div>
          <div>
            <p>Highest Wins</p>
            <h2>{topTeamWins || '—'}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon orange">⭐</div>
          <div>
            <p>Best Win Rate</p>
            <h2>{bestWinRate ? `${bestWinRate}%` : '—'}</h2>
          </div>
        </div>
      </div>

      {/* Head-to-Head Comparison */}
      <div className="teams-section" style={{ marginBottom: '24px' }}>
        <div className="teams-section-heading">
          <div>
            <h2>Head-to-Head Comparison</h2>
            <p>Compare any two teams directly from the database</p>
          </div>
        </div>

        <div className="teams-controls">
          <select value={team1} onChange={(e) => setTeam1(e.target.value)}>
            {dropdownTeams.map((t) => (
              <option key={`t1-${t.name}`} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>

          <select value={team2} onChange={(e) => setTeam2(e.target.value)}>
            {dropdownTeams.map((t) => (
              <option key={`t2-${t.name}`} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>

          <select value={h2hFormat} onChange={(e) => setH2hFormat(e.target.value)}>
            <option value="All">All Formats</option>
            <option value="ODI">ODI</option>
            <option value="T20">T20</option>
            <option value="Test">Test</option>
            <option value="IT20">IT20</option>
            <option value="ODM">ODM</option>
            <option value="MDM">MDM</option>
          </select>
        </div>

        {h2hQuery.isLoading && <p>Loading head-to-head...</p>}
        {h2hQuery.error && <ApiErrorBanner error={h2hQuery.error} />}

        {h2hQuery.data && (
          <div>
            <div className="teams-overview" style={{ marginTop: '12px' }}>
              <div className="team-stat-card">
                <div>
                  <p>Total Matches</p>
                  <h2>{h2hQuery.data.total_matches}</h2>
                </div>
              </div>
              <div className="team-stat-card">
                <div>
                  <p>{h2hQuery.data.team1} Wins</p>
                  <h2>{h2hQuery.data.team1_wins}</h2>
                </div>
              </div>
              <div className="team-stat-card">
                <div>
                  <p>{h2hQuery.data.team2} Wins</p>
                  <h2>{h2hQuery.data.team2_wins}</h2>
                </div>
              </div>
              <div className="team-stat-card">
                <div>
                  <p>Tie / No Result</p>
                  <h2>{h2hQuery.data.ties_or_no_results}</h2>
                </div>
              </div>
            </div>

            <div style={{ width: '100%', height: 220, marginTop: '12px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={h2hChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="wins" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {h2hQuery.data.recent_matches.length > 0 && (
              <div style={{ marginTop: '16px', overflowX: 'auto' }}>
                <h3>Recent Meetings</h3>
                <table className="matches-table" style={{ width: '100%', marginTop: '8px' }}>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Format</th>
                      <th>Venue</th>
                      <th>Winner</th>
                      <th>Scorecard</th>
                    </tr>
                  </thead>
                  <tbody>
                    {h2hQuery.data.recent_matches.map((m) => (
                      <tr key={m.match_id}>
                        <td>{m.date || '--'}</td>
                        <td>{m.match_type || '--'}</td>
                        <td>{m.venue || '--'}</td>
                        <td>{m.winner || 'Tie / NR'}</td>
                        <td>
                          <Link to={`/matches/${m.match_id}`}>View →</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Team List */}
      <div className="teams-section">
        <div className="teams-section-heading">
          <div>
            <h2>All Teams</h2>
            <p>Live match records sorted by matches played</p>
          </div>
          <span className="teams-count">{teams.length} Teams</span>
        </div>

        <div className="teams-controls">
          <input
            type="text"
            placeholder="Search team..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>

        {teamsQuery.isLoading ? (
          <p>Loading teams...</p>
        ) : (
          <div className="teams-grid">
            {teams.map((team, idx) => (
              <div className="team-card" key={team.name}>
                <div className="team-card-top">
                  <div
                    className="team-logo"
                    style={{ background: COLORS[idx % COLORS.length] }}
                  >
                    {getShortName(team.name)}
                  </div>

                  <span className="team-win-rate">
                    {team.win_rate}% Win Rate
                  </span>
                </div>

                <h3>{team.name}</h3>

                <div className="team-record">
                  <div>
                    <span>Matches</span>
                    <strong>{team.matches}</strong>
                  </div>
                  <div>
                    <span>Wins</span>
                    <strong className="team-wins">{team.wins}</strong>
                  </div>
                  <div>
                    <span>Other</span>
                    <strong className="team-losses">
                      {team.matches - team.wins}
                    </strong>
                  </div>
                </div>

                <div className="team-progress">
                  <div
                    className="team-progress-fill"
                    style={{ width: `${team.win_rate}%` }}
                  ></div>
                </div>
              </div>
            ))}

            {!teamsQuery.isLoading && teams.length === 0 && (
              <p className="teams-empty">No teams found.</p>
            )}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '22px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <span>
            Page {page} of {totalPages} ({teamsQuery.data?.total_teams ?? 0} teams)
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="utility-btn pagination-btn"
              disabled={page <= 1 || teamsQuery.isFetching}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="utility-btn pagination-btn"
              disabled={page >= totalPages || teamsQuery.isFetching}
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

export default Teams

import { useState } from 'react'
import { GiCricketBat } from 'react-icons/gi'
import './Teams.css'

interface Team {
  name: string
  shortName: string
  country: string
  matches: number
  wins: number
  losses: number
  winRate: number
  color: string
}

const teams: Team[] = [
  { name: 'India', shortName: 'IND', country: 'India', matches: 120, wins: 78, losses: 35, winRate: 65, color: '#2563eb' },
  { name: 'Australia', shortName: 'AUS', country: 'Australia', matches: 115, wins: 76, losses: 32, winRate: 66, color: '#eab308' },
  { name: 'England', shortName: 'ENG', country: 'England', matches: 108, wins: 61, losses: 40, winRate: 56, color: '#dc2626' },
  { name: 'South Africa', shortName: 'SA', country: 'South Africa', matches: 98, wins: 59, losses: 34, winRate: 60, color: '#16a34a' },
  { name: 'New Zealand', shortName: 'NZ', country: 'New Zealand', matches: 95, wins: 55, losses: 35, winRate: 58, color: '#475569' },
  { name: 'Pakistan', shortName: 'PAK', country: 'Pakistan', matches: 100, wins: 56, losses: 39, winRate: 56, color: '#15803d' },
  { name: 'Sri Lanka', shortName: 'SL', country: 'Sri Lanka', matches: 88, wins: 43, losses: 39, winRate: 49, color: '#0891b2' },
  { name: 'West Indies', shortName: 'WI', country: 'West Indies', matches: 85, wins: 40, losses: 40, winRate: 47, color: '#7c3aed' }
]

function Teams() {
  const [search, setSearch] = useState('')
  const [selectedTeam, setSelectedTeam] = useState('All')

  const filteredTeams = teams.filter((team) => {
    const matchesSearch = team.name.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = selectedTeam === 'All' || team.country === selectedTeam

    return matchesSearch && matchesFilter
  })

  return (
    <div className="teams-page">

      {/* Page Header */}
      <div className="teams-header">
        <div>
          <span className="teams-tag">CRICKET ANALYTICS</span>
          <h1>Team Analysis</h1>
          <p>Explore team performance, statistics and winning records.</p>
        </div>

        <div className="teams-header-icon">
          <GiCricketBat />
          <span className="teams-ball"></span>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="teams-overview">

        <div className="team-stat-card">
          <div className="team-stat-icon blue">🏏</div>
          <div>
            <p>Total Teams</p>
            <h2>8</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon purple">🏆</div>
          <div>
            <p>Total Matches</p>
            <h2>789</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon green">📊</div>
          <div>
            <p>Highest Wins</p>
            <h2>78</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon orange">⭐</div>
          <div>
            <p>Best Win Rate</p>
            <h2>66%</h2>
          </div>
        </div>

      </div>

      {/* Team List */}
      <div className="teams-section">

        <div className="teams-section-heading">
          <div>
            <h2>International Teams</h2>
            <p>Compare team performance and records</p>
          </div>
          <span className="teams-count">{filteredTeams.length} Teams</span>
        </div>

        {/* Search and Filter */}
        <div className="teams-controls">
          <input
            type="text"
            placeholder="Search team..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
          >
            <option value="All">All Teams</option>
            {teams.map((team) => (
              <option key={team.shortName} value={team.country}>
                {team.name}
              </option>
            ))}
          </select>
        </div>

        {/* Team Cards */}
        <div className="teams-grid">

          {filteredTeams.map((team) => (
            <div className="team-card" key={team.shortName}>

              <div className="team-card-top">
                <div
                  className="team-logo"
                  style={{ background: team.color }}
                >
                  {team.shortName}
                </div>

                <span className="team-win-rate">
                  {team.winRate}% Win Rate
                </span>
              </div>

              <h3>{team.name}</h3>
              <p className="team-country">{team.country}</p>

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
                  <span>Losses</span>
                  <strong className="team-losses">{team.losses}</strong>
                </div>
              </div>

              <div className="team-progress">
                <div
                  className="team-progress-fill"
                  style={{ width: `${team.winRate}%` }}
                ></div>
              </div>

            </div>
          ))}

          {filteredTeams.length === 0 && (
            <p className="teams-empty">No teams found.</p>
          )}

        </div>
      </div>

    </div>
  )
}

export default Teams
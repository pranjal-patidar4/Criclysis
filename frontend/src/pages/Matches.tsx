import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import MatchFilters from '../components/Matchfilters'
import './Matches.css'

interface Match {
  match_id: number
  teams: string
  date: string
  format: string
  venue: string
  season: string
  winner: string
}

function Matches() {
  const [teamSearch, setTeamSearch] = useState('')
  const [selectedFormat, setSelectedFormat] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [allMatches, setAllMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const limit = 5

  // Load local cricket data
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${import.meta.env.BASE_URL}data/matches.json`
        )

        if (!response.ok) {
          throw new Error('Unable to load match data.')
        }

        const data: Match[] = await response.json()

        setAllMatches(data)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchMatches()
  }, [])

  // Search and format filtering
  const filteredMatches = useMemo(() => {
    return allMatches.filter((match) => {
      const matchesTeam = match.teams
        .toLowerCase()
        .includes(teamSearch.trim().toLowerCase())

      const matchesFormat =
        selectedFormat === 'All' ||
        match.format === selectedFormat

      return matchesTeam && matchesFormat
    })
  }, [allMatches, teamSearch, selectedFormat])

  // Pagination
  const totalMatches = filteredMatches.length
  const totalPages = Math.max(1, Math.ceil(totalMatches / limit))

  const matches = useMemo(() => {
    const startIndex = (currentPage - 1) * limit

    return filteredMatches.slice(
      startIndex,
      startIndex + limit
    )
  }, [filteredMatches, currentPage])

  // Statistics
 const stats = [
  {
    label: 'Total Matches',
    value: totalMatches,
    icon: '🏏'
  },
  {
    label: 'ODI Matches',
    value: filteredMatches.filter(
      m => m.format === 'ODI' || m.format === 'ODM'
    ).length,
    icon: '🌍'
  },
  {
    label: 'T20 Matches',
    value: filteredMatches.filter(
      m => m.format === 'T20' || m.format === 'IT20'
    ).length,
    icon: '⚡'
  },
  {
    label: 'Test Matches',
    value: filteredMatches.filter(
      m => m.format === 'Test'
    ).length,
    icon: '🏆'
  },
  {
    label: 'Other Formats',
    value: filteredMatches.filter(
      m => m.format === 'MDM'
    ).length,
    icon: '📊'
  }
]

  return (
    <div className="matches-page">

      <div className="matches-header">
        <div>
          <span className="matches-eyebrow">CRICKET ANALYTICS</span>
          <h1>Matches</h1>
          <p>Explore and analyze cricket matches</p>
        </div>
        <div className="matches-header-icon">🏏</div>
      </div>

      <div className="matches-stats">
        {stats.map((stat) => (
          <div className="match-stat-card" key={stat.label}>
            <div className="stat-icon">{stat.icon}</div>
            <div>
              <h3>{stat.label}</h3>
              <h2>{stat.value.toLocaleString()}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="matches-content-card">

        <div className="matches-section-heading">
          <div>
            <h2>All Matches</h2>
            <p>Search and filter match records</p>
          </div>
          <span className="match-count">
            {totalMatches.toLocaleString()} matches
          </span>
        </div>

        <div className="matches-filter-area">
          <MatchFilters
            teamSearch={teamSearch}
            setTeamSearch={(value) => {
              setTeamSearch(value)
              setCurrentPage(1)
            }}
            selectedFormat={selectedFormat}
            setSelectedFormat={(value) => {
              setSelectedFormat(value)
              setCurrentPage(1)
            }}
          />
        </div>

        <div className="matches-table-wrapper">
          <table className="matches-table">
            <thead>
              <tr>
                <th>Match ID</th>
                <th>Teams</th>
                <th>Date</th>
                <th>Format</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="no-matches">
                    Loading matches...
                  </td>
                </tr>
              )}

              {error && (
                <tr>
                  <td colSpan={5} className="no-matches">
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && matches.map((match) => (
                <tr key={match.match_id}>
                  <td>#{match.match_id}</td>
                  <td className="match-teams">{match.teams}</td>
                  <td>{match.date}</td>
                  <td>
                    <span className={`format-badge ${match.format.toLowerCase()}`}>
                      {match.format}
                    </span>
                  </td>
                  <td>
                    <Link
                      className="view-match-link"
                      to={`/matches/${match.match_id}`}
                    >
                      View Details →
                    </Link>
                  </td>
                </tr>
              ))}

              {!loading && !error && matches.length === 0 && (
                <tr>
                  <td colSpan={5} className="no-matches">
                    No matches found. Try another search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="matches-pagination">
          <span>Page {currentPage} of {totalPages}</span>

          <div>
            <button
              disabled={currentPage === 1 || loading}
              onClick={() => setCurrentPage(page => page - 1)}
            >
              Previous
            </button>

            <button
              disabled={currentPage === totalPages || loading}
              onClick={() => setCurrentPage(page => page + 1)}
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Matches
import { useState,useEffect } from 'react'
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

interface MatchesResponse {
  page: number
  limit: number
  total_matches: number
  total_pages: number
  matches: Match[]
}

function Matches() {
  const [teamSearch, setTeamSearch] = useState('')
  const [selectedFormat, setSelectedFormat] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [matches, setMatches] = useState<Match[]>([])
  const [totalMatches, setTotalMatches] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')


  useEffect(() => {
  const fetchMatches = async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('access_token')

      if (!token) {
        throw new Error('Please login to view matches.')
      }

      const params = new URLSearchParams({
        page: String(currentPage),
        limit: '5',
        token: token
      })

      if (teamSearch.trim()) {
        params.append('team', teamSearch.trim())
      }

      if (selectedFormat !== 'All') {
        params.append('match_type', selectedFormat)
      }

      const response = await fetch(
        `http://127.0.0.1:8000/matches?${params.toString()}`
      )

      if (!response.ok) {
        throw new Error('Failed to fetch matches.')
      }

      const data: MatchesResponse = await response.json()
     
      

      setMatches(data.matches)
      setTotalMatches(data.total_matches)
      setTotalPages(data.total_pages)

    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  fetchMatches()
}, [currentPage, teamSearch, selectedFormat])

  // Temporary sample data; API integration comes later.
 

  const stats = [
  { label: 'Total Matches', value: totalMatches, icon: '🏏' },
  { label: 'ODI Matches', value: matches.filter(m => m.format === 'ODI').length, icon: '🌍' },
  { label: 'T20 Matches', value: matches.filter(m => m.format === 'T20').length, icon: '⚡' },
  { label: 'Test Matches', value: matches.filter(m => m.format === 'Test').length, icon: '🏆' }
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
              <h2>{stat.value}</h2>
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
            {totalMatches} matches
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
              {matches.map((match) => (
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
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(page => page - 1)}
            >
              Previous
            </button>

            <button
              disabled={currentPage === totalPages}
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
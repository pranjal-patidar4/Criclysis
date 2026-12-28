import { Link, useSearchParams } from 'react-router-dom'
import MatchFilters from '../components/Matchfilters'
import { ApiErrorBanner } from '../components/ApiState'
import { useMatches, useOverview } from '../api/hooks'
import './Matches.css'

function Matches() {
  const [searchParams, setSearchParams] = useSearchParams()
  const teamSearch = searchParams.get('team') || ''
  const selectedFormat = searchParams.get('format') || 'All'
  const currentPage = Math.max(1, Number(searchParams.get('page') || 1))
  const limit = 15

  const updateParams = (updates: Record<string, string | number | null>) => {
    const next = new URLSearchParams(searchParams)
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === '' || (k === 'format' && v === 'All')) {
        next.delete(k)
      } else {
        next.set(k, String(v))
      }
    }
    setSearchParams(next)
  }

  const { data, isLoading, isFetching, error } = useMatches({
    page: currentPage,
    limit,
    team: teamSearch,
    matchType: selectedFormat,
  })
  const overview = useOverview()

  const matches = data?.matches ?? []
  const totalMatches = data?.total_matches ?? 0
  const totalPages = Math.max(1, data?.total_pages ?? 1)

  const formatMap = new Map(
    (overview.data?.by_format ?? []).map((f) => [f.match_type, f.matches]),
  )

  const stats = [
    {
      label: 'Matching Results',
      value: totalMatches,
      icon: '🏏',
    },
    {
      label: 'ODI Matches',
      value: (formatMap.get('ODI') ?? 0) + (formatMap.get('ODM') ?? 0),
      icon: '🌍',
    },
    {
      label: 'T20 Matches',
      value: (formatMap.get('T20') ?? 0) + (formatMap.get('IT20') ?? 0),
      icon: '⚡',
    },
    {
      label: 'Test Matches',
      value: formatMap.get('Test') ?? 0,
      icon: '🏆',
    },
    {
      label: 'MDM Matches',
      value: formatMap.get('MDM') ?? 0,
      icon: '📊',
    },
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

      {error && <ApiErrorBanner error={error} />}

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
            <p>Search and filter live match records</p>
          </div>
          <span className="match-count">
            {totalMatches.toLocaleString()} matches
          </span>
        </div>

        <div className="matches-filter-area">
          <MatchFilters
            teamSearch={teamSearch}
            setTeamSearch={(value) => updateParams({ team: value, page: 1 })}
            selectedFormat={selectedFormat}
            setSelectedFormat={(value) => updateParams({ format: value, page: 1 })}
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
                <th>Winner</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="no-matches">
                    Loading matches...
                  </td>
                </tr>
              )}

              {!isLoading &&
                !error &&
                matches.map((match) => (
                  <tr key={match.match_id}>
                    <td>#{match.match_id}</td>
                    <td className="match-teams">{match.teams}</td>
                    <td>{match.date || '--'}</td>
                    <td>
                      <span
                        className={`format-badge ${(match.format || 'unknown').toLowerCase()}`}
                      >
                        {match.format || 'N/A'}
                      </span>
                    </td>
                    <td>{match.winner || 'Tie / NR'}</td>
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

              {!isLoading && !error && matches.length === 0 && (
                <tr>
                  <td colSpan={6} className="no-matches">
                    No matches found. Try another search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="matches-pagination">
          <span>
            Page {currentPage} of {totalPages}
            {isFetching && !isLoading ? ' (updating...)' : ''}
          </span>

          <div>
            <button
              disabled={currentPage <= 1 || isFetching}
              onClick={() => updateParams({ page: currentPage - 1 })}
            >
              Previous
            </button>

            <button
              disabled={currentPage >= totalPages || isFetching}
              onClick={() => updateParams({ page: currentPage + 1 })}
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

import { useParams, Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMatchDetail } from '../api/hooks'
import { ApiErrorBanner } from '../components/ApiState'
import './MatchDetails.css'

function MatchDetails() {
  const { matchId } = useParams()
  const { data: match, isLoading, error } = useMatchDetail(matchId)

  const totalRuns =
    match?.innings.reduce((acc, inn) => acc + inn.total_runs, 0) ?? 0
  const totalWickets =
    match?.innings.reduce((acc, inn) => acc + inn.wickets, 0) ?? 0
  const totalExtras =
    match?.innings.reduce((acc, inn) => acc + inn.extras, 0) ?? 0

  const resultText = match?.winner
    ? match.outcome_by_runs
      ? `${match.winner} won by ${match.outcome_by_runs} runs`
      : match.outcome_by_wickets
        ? `${match.winner} won by ${match.outcome_by_wickets} wickets`
        : `${match.winner} won`
    : match?.outcome_result || 'No Result / Tie'

  const chartData =
    match?.innings.map((inn) => ({
      name: `Inn ${inn.innings_number}: ${inn.batting_team}`,
      runs: inn.total_runs,
      wickets: inn.wickets,
    })) ?? []

  return (
    <div className="match-detail-page">
      <div className="match-detail-header">
        <div>
          <span className="match-breadcrumb">
            <Link to="/matches">Matches</Link> / Match Details
          </span>
          <h1>Match Details</h1>
          <p>Complete match analysis and scorecard</p>
        </div>

        <Link to="/matches" className="back-match-btn">
          ← Back to Matches
        </Link>
      </div>

      {error && <ApiErrorBanner error={error} />}

      {isLoading && (
        <div className="match-summary-card">
          <p>Loading match scorecard...</p>
        </div>
      )}

      {match && (
        <>
          <div className="match-summary-card">
            <div className="match-summary-top">
              <span className="match-format">
                {match.match_type || 'MATCH'} • {match.season || ''}
              </span>
              <span className="match-status">{resultText}</span>
            </div>

            <div className="match-teams">
              <div className="match-team">
                <h2>{match.team1 || 'Team 1'}</h2>
                <p>Team 1</p>
              </div>

              <div className="match-score">
                <h2>VS</h2>
                <span>Match ID: {match.match_id}</span>
              </div>

              <div className="match-team">
                <h2>{match.team2 || 'Team 2'}</h2>
                <p>Team 2</p>
              </div>
            </div>

            <div className="match-info-strip">
              <div>
                <span>DATE</span>
                <strong>{match.start_date || '--'}</strong>
              </div>
              <div>
                <span>VENUE</span>
                <strong>
                  {match.venue || '--'}
                  {match.city ? `, ${match.city}` : ''}
                </strong>
              </div>
              <div>
                <span>TOSS</span>
                <strong>
                  {match.toss_winner
                    ? `${match.toss_winner} (${match.toss_decision || ''})`
                    : '--'}
                </strong>
              </div>
              <div>
                <span>PLAYER OF MATCH</span>
                <strong>{match.player_of_match || '--'}</strong>
              </div>
            </div>
          </div>

          <div className="match-section-title">
            <h2>Match Statistics</h2>
            <p>Aggregate breakdown across all innings</p>
          </div>

          <div className="match-stats-grid">
            <div className="match-stat-card">
              <span>Total Runs</span>
              <h2>{totalRuns}</h2>
              <p>All innings</p>
            </div>
            <div className="match-stat-card">
              <span>Total Wickets</span>
              <h2>{totalWickets}</h2>
              <p>Match wickets</p>
            </div>
            <div className="match-stat-card">
              <span>Total Extras</span>
              <h2>{totalExtras}</h2>
              <p>Wides, noballs, byes</p>
            </div>
            <div className="match-stat-card">
              <span>Innings Played</span>
              <h2>{match.innings.length}</h2>
              <p>{match.match_type || 'Match'}</p>
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="match-analysis-card">
              <div>
                <h2>Runs by Innings</h2>
                <p>Score comparison across innings</p>
              </div>
              <div style={{ width: '100%', height: 240, marginTop: '16px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="runs" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {match.innings.map((inn) => (
            <div className="match-scorecard-card" key={inn.innings_number}>
              <h2>
                Innings {inn.innings_number}: {inn.batting_team} —{' '}
                {inn.total_runs}/{inn.wickets} ({inn.overs} ov)
                {inn.declared ? ' dec' : ''}
              </h2>
              <p>Extras: {inn.extras}</p>

              <h3 style={{ marginTop: '16px', marginBottom: '8px' }}>Batting</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="matches-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Batter</th>
                      <th>Dismissal</th>
                      <th>R</th>
                      <th>B</th>
                      <th>4s</th>
                      <th>6s</th>
                      <th>SR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inn.batting.map((b) => (
                      <tr key={`${inn.innings_number}-bat-${b.batter}`}>
                        <td><strong>{b.batter}</strong></td>
                        <td>{b.dismissal}</td>
                        <td><strong>{b.runs}</strong></td>
                        <td>{b.balls}</td>
                        <td>{b.fours}</td>
                        <td>{b.sixes}</td>
                        <td>{b.strike_rate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 style={{ marginTop: '20px', marginBottom: '8px' }}>Bowling</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="matches-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Bowler</th>
                      <th>O</th>
                      <th>R</th>
                      <th>W</th>
                      <th>Econ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inn.bowling.map((bw) => (
                      <tr key={`${inn.innings_number}-bowl-${bw.bowler}`}>
                        <td><strong>{bw.bowler}</strong></td>
                        <td>{bw.overs}</td>
                        <td>{bw.runs_conceded}</td>
                        <td><strong>{bw.wickets}</strong></td>
                        <td>{bw.economy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  )
}

export default MatchDetails

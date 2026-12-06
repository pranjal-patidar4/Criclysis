import { Link } from 'react-router-dom'

interface Match {
  id: number
  teams: string
  date: string
  format: string
}

interface MatchTableProps {
  matches: Match[]
}

function MatchTable({ matches }: MatchTableProps) {
  return (
    <table>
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
        {matches.map((match) => (
          <tr key={match.id}>
            <td>{match.id}</td>
            <td>{match.teams}</td>
            <td>{match.date}</td>
            <td>{match.format}</td>
            <td>
              <Link to={`/matches/${match.id}`}>
                View Details
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default MatchTable
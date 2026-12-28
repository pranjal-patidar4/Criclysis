import { useParams, Link } from "react-router-dom";
import "./MatchDetails.css";

function MatchesDetail() {
  const { matchId } = useParams();

  return (
    <div className="match-detail-page">

      {/* Header */}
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

      {/* Match Summary */}
      <div className="match-summary-card">
        <div className="match-summary-top">
          <span className="match-format">INTERNATIONAL MATCH</span>
          <span className="match-status">Match Overview</span>
        </div>

        <div className="match-teams">
          <div className="match-team">
            <span className="fi fi-in team-flag"></span>
            <h2>India</h2>
            <p>Home Team</p>
          </div>

          <div className="match-score">
            <h2>VS</h2>
            <span>Match ID: {matchId}</span>
          </div>

          <div className="match-team">
            <span className="fi fi-au team-flag"></span>
            <h2>Australia</h2>
            <p>Away Team</p>
          </div>
        </div>

        <div className="match-info-strip">
          <div>
            <span>DATE</span>
            <strong>--</strong>
          </div>
          <div>
            <span>VENUE</span>
            <strong>--</strong>
          </div>
          <div>
            <span>FORMAT</span>
            <strong>--</strong>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="match-section-title">
        <h2>Match Statistics</h2>
        <p>Performance breakdown</p>
      </div>

      <div className="match-stats-grid">
        <div className="match-stat-card">
          <span>Total Runs</span>
          <h2>--</h2>
          <p>Both innings</p>
        </div>

        <div className="match-stat-card">
          <span>Total Wickets</span>
          <h2>--</h2>
          <p>Match wickets</p>
        </div>

        <div className="match-stat-card">
          <span>Total Overs</span>
          <h2>--</h2>
          <p>Overs played</p>
        </div>

        <div className="match-stat-card">
          <span>Run Rate</span>
          <h2>--</h2>
          <p>Average run rate</p>
        </div>
      </div>

      {/* Pie Chart */}
      <div className="match-analysis-card">
        <div>
          <h2>Match Analysis</h2>
          <p>Runs distribution between teams</p>
        </div>

        <div className="match-chart-area">
          <div className="match-pie-chart">
            <span>Runs</span>
            <strong>--</strong>
          </div>

          <div className="match-chart-legend">
            <p>
              <span className="legend-dot india-dot"></span>
              India <strong>--</strong>
            </p>
            <p>
              <span className="legend-dot australia-dot"></span>
              Australia <strong>--</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Scorecard */}
      <div className="match-scorecard-card">
        <h2>Innings Scorecard</h2>
        <p>Batting and bowling performance</p>

        <div className="scorecard-placeholder">
          <span>Scorecard data will appear here</span>
        </div>
      </div>

    </div>
  );
}

export default MatchesDetail;
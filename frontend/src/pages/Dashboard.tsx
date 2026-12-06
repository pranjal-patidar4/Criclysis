import { NavLink } from 'react-router-dom'
import './Dashboard.css'

const stats = [
  { title: 'Total Matches', value: '652', change: '+12.5%', icon: 'M', color: 'blue' },
  { title: 'Total Players', value: '1,248', change: '+8.2%', icon: 'P', color: 'purple' },
  { title: 'Total Teams', value: '72', change: '+5.4%', icon: 'T', color: 'green' },
  { title: 'Total Seasons', value: '48', change: '+3.8%', icon: 'S', color: 'pink' },
]

const players = [
  { name: 'Virat Kohli', team: 'India', runs: '12,048', initials: 'VK' },
  { name: 'Sachin Tendulkar', team: 'India', runs: '12,241', initials: 'ST' },
  { name: 'Ricky Ponting', team: 'Australia', runs: '13,704', initials: 'RP' },
]

const matchData = [
  { year: '2019', height: '55%' },
  { year: '2020', height: '72%' },
  { year: '2021', height: '48%' },
  { year: '2022', height: '85%' },
  { year: '2023', height: '65%' },
  { year: '2024', height: '95%' },
]

function Dashboard() {
  return (
    <div className="dashboard-content">

      <header className="topbar">
        <input
          type="text"
          placeholder="Search players, teams, matches..."
        />

        <div className="topbar-actions">
          <button className="icon-button" aria-label="Notifications">
            ♧
          </button>
          <div className="profile-avatar">PP</div>
        </div>
      </header>

      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-tag">CRICKET DATA ANALYTICS</span>
          <h1>Criclysis Dashboard</h1>
          <p>Welcome to Cricket Data Analytics Platform</p>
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
            <div className={`stat-icon ${item.color}`}>
              {item.icon}
            </div>

            <div>
              <p>{item.title}</p>
              <h2>{item.value}</h2>
              <span className="stat-change">
                {item.change} from previous
              </span>
            </div>
          </div>
        ))}
      </section>

      <section className="dashboard-grid">

        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Match Statistics</h3>
              <p>Matches played over the years</p>
            </div>

            <select aria-label="Match format">
              <option>All Formats</option>
              <option>ODI</option>
              <option>T20</option>
              <option>Test</option>
            </select>
          </div>

          <div className="chart">
            <div className="chart-y-labels">
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>

            <div className="chart-bars">
              {matchData.map((item) => (
                <div className="bar-column" key={item.year}>
                  <div className="bar-track">
                    <div
                      className="bar"
                      style={{ height: item.height }}
                    ></div>
                  </div>
                  <span>{item.year}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel players-panel">
          <div className="panel-heading">
            <div>
              <h3>Top Players</h3>
              <p>Leading run scorers</p>
            </div>

            <NavLink to="/players">View All</NavLink>
          </div>

          <div className="players-list">
            {players.map((player) => (
              <div className="player-row" key={player.name}>
                <div className="player-initials">
                  {player.initials}
                </div>

                <div className="player-info">
                  <strong>{player.name}</strong>
                  <span>{player.team}</span>
                </div>

                <div className="player-runs">
                  <strong>{player.runs}</strong>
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
import { useState } from 'react'
import { GiCricketBat } from 'react-icons/gi'
import './Players.css'

const players = [
  { name: 'Virat Kohli', country: 'India', flag: 'in', role: 'Batter', matches: '--', runs: '--', initials: 'VK', color: '#3158BB' },
  { name: 'Rohit Sharma', country: 'India', flag: 'in', role: 'Batter', matches: '--', runs: '--', initials: 'RS', color: '#D97706' },
  { name: 'Sachin Tendulkar', country: 'India', flag: 'in', role: 'Batter', matches: '--', runs: '--', initials: 'ST', color: '#16866A' },
  { name: 'Ricky Ponting', country: 'Australia', flag: 'au', role: 'Batter', matches: '--', runs: '--', initials: 'RP', color: '#7656D6' },
  { name: 'Steve Smith', country: 'Australia', flag: 'au', role: 'Batter', matches: '--', runs: '--', initials: 'SS', color: '#D04465' },
  { name: 'Joe Root', country: 'England', flag: 'gb-eng', role: 'Batter', matches: '--', runs: '--', initials: 'JR', color: '#287DAD' },
]

function Players() {
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('All Countries')

  const filteredPlayers = players.filter((player) => {
    const matchesSearch = player.name.toLowerCase().includes(search.toLowerCase())
    const matchesCountry = country === 'All Countries' || player.country === country

    return matchesSearch && matchesCountry
  })

  return (
    <div className="players-page">

      {/* Blue Header */}
      <div className="players-header">
        <div className="players-header-content">
          <span className="players-tag">CRICKET ANALYTICS</span>
          <h1>Player Analysis</h1>
          <p>Explore cricket players and their performance statistics</p>
        </div>

        <div className="players-header-logo">
  <div className="cricket-logo-circle">
    <GiCricketBat />
    <span className="cricket-logo-ball"></span>
  </div>
</div>
      </div>

      {/* Statistics */}
      <div className="players-stats">
        <div className="player-stat-card">
          <span>Total Players</span>
          <h2>1,248</h2>
          <p>Registered players</p>
        </div>

        <div className="player-stat-card">
          <span>Countries</span>
          <h2>72</h2>
          <p>International teams</p>
        </div>

        <div className="player-stat-card">
          <span>Top Players</span>
          <h2>--</h2>
          <p>Performance leaders</p>
        </div>
      </div>

      {/* Players List */}
      <div className="players-list-section">

        <div className="players-section-heading">
          <div>
            <h2>All Players</h2>
            <p>Browse and explore player profiles</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="players-filters">
          <input
            type="text"
            placeholder="Search player..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            <option>All Countries</option>
            <option>India</option>
            <option>Australia</option>
            <option>England</option>
          </select>
        </div>

        {/* Player Cards */}
        <div className="players-grid">
          {filteredPlayers.map((player) => (
            <div className="player-card" key={player.name}>

              <div className="player-card-top">
                <div
                  className="player-avatar"
                  style={{ backgroundColor: player.color }}
                >
                  {player.initials}
                </div>

                <span className={`fi fi-${player.flag} player-country-flag`}></span>
              </div>

              <h3>{player.name}</h3>
              <p className="player-country">{player.country}</p>

              <span className="player-role">{player.role}</span>

              <div className="player-card-stats">
                <div>
                  <strong>{player.matches}</strong>
                  <span>Matches</span>
                </div>

                <div>
                  <strong>{player.runs}</strong>
                  <span>Runs</span>
                </div>
              </div>

            </div>
          ))}
        </div>

        {filteredPlayers.length === 0 && (
          <p className="no-players">No players found.</p>
        )}

      </div>
    </div>
  )
}

export default Players
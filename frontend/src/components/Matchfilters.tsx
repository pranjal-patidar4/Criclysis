interface MatchFiltersProps {
  teamSearch: string
  setTeamSearch: (value: string) => void
  selectedFormat: string
  setSelectedFormat: (value: string) => void
}

function MatchFilters({
  teamSearch,
  setTeamSearch,
  selectedFormat,
  setSelectedFormat
}: MatchFiltersProps) {
  return (
    <div>
      <input
        type="text"
        placeholder="Search by team name..."
        value={teamSearch}
        onChange={(e) => setTeamSearch(e.target.value)}
      />

      <select
        value={selectedFormat}
        onChange={(e) => setSelectedFormat(e.target.value)}
      >
        <option value="All">All Formats</option>
        <option value="ODI">ODI</option>
        <option value="T20">T20</option>
        <option value="Test">Test</option>
        <option value="IT20">IT20</option>
        <option value="ODM">ODM</option>
        <option value="MDM">MDM</option>
      </select>
    </div>
  )
}

export default MatchFilters
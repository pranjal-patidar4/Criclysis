import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Matches from './pages/Matches'
import MatchDetails from './pages/MatchDetails'
import Players from './pages/Players'
import Teams from './pages/Teams'

import DashboardLayout from './layouts/DashboardLayout'

import './App.css'

function App() {
  return (
    <BrowserRouter basename="/Criclysis">
      <Routes>

        {/* Login and Signup Pages */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Common Sidebar Layout */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/matches/:matchId" element={<MatchDetails />} />
          <Route path="/players" element={<Players />} />
          <Route path="/teams" element={<Teams />} />
        </Route>

      </Routes>
    </BrowserRouter>
  )
}

export default App
import { useState } from 'react'
import { useAdminUsers, useOverview } from '../api/hooks'
import { ApiError } from '../api/client'
import { ApiErrorBanner } from '../components/ApiState'
import './UtilityPages.css'

function Admin() {
  const [search, setSearch] = useState('')
  const adminUsers = useAdminUsers()
  const overview = useOverview()

  const isForbidden =
    adminUsers.error instanceof ApiError && adminUsers.error.status === 403

  const users = adminUsers.data?.users ?? []
  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      u.email.toLowerCase().includes(q) ||
      u.name.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    )
  })

  return (
    <div className="utility-page">
      <div className="utility-header">
        <div>
          <span className="utility-eyebrow">SUPER ADMIN PANEL</span>
          <h1>Admin Dashboard</h1>
          <p>Registered accounts overview and email directory</p>
        </div>
        <span className="role-pill super_admin">Super Admin Only</span>
      </div>

      {adminUsers.isLoading && (
        <div className="utility-card">
          <p className="utility-sub">Verifying super admin access...</p>
        </div>
      )}

      {isForbidden && (
        <div className="utility-card">
          <div className="utility-alert error">
            Access Denied (403): This page is restricted to the Super Admin account.
          </div>
          <p className="utility-sub">
            Sign in with a <code>super_admin</code> account (or configure{' '}
            <code>ADMIN_EMAILS</code> on the backend) to view registered emails.
          </p>
        </div>
      )}

      {adminUsers.error && !isForbidden && (
        <ApiErrorBanner error={adminUsers.error} />
      )}

      {adminUsers.data && (
        <>
          <div className="utility-kpi-grid">
            <div className="utility-kpi">
              <span>Total Registered Emails</span>
              <h2>{adminUsers.data.total_users.toLocaleString()}</h2>
              <small>Unique verified entries in users table</small>
            </div>
            <div className="utility-kpi">
              <span>Super Admins</span>
              <h2>
                {users.filter((u) => u.role === 'super_admin').length}
              </h2>
              <small>Elevated access accounts</small>
            </div>
            <div className="utility-kpi">
              <span>Total Matches</span>
              <h2>
                {overview.data
                  ? overview.data.total_matches.toLocaleString()
                  : '—'}
              </h2>
              <small>Cricsheet dataset</small>
            </div>
            <div className="utility-kpi">
              <span>Total Players</span>
              <h2>
                {overview.data
                  ? overview.data.total_players.toLocaleString()
                  : '—'}
              </h2>
              <small>Unique player IDs</small>
            </div>
          </div>

          <div className="utility-card">
            <div className="utility-toolbar">
              <div>
                <h2>Registered Emails ({filteredUsers.length})</h2>
                <p className="utility-sub" style={{ marginBottom: 0 }}>
                  Passwords are never exposed by the API.
                </p>
              </div>
              <input
                type="text"
                className="utility-input"
                style={{ maxWidth: '280px' }}
                placeholder="Search name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>#{u.id}</td>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-pill ${u.role}`}>{u.role}</span>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={4}>No registered users match your search.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Admin

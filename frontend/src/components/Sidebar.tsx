import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import './Sidebar.css'

function Sidebar() {
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)

  const closeSidebar = () => {
    setIsOpen(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_name')
    localStorage.removeItem('user_email')
    localStorage.removeItem('user_role')
    localStorage.removeItem('user_id')
    localStorage.removeItem('guest_mode')
    setIsOpen(false)
    navigate('/login')
  }

  const isSuperAdmin = localStorage.getItem('user_role') === 'super_admin'

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button
            className="mobile-menu-toggle"
           onClick={() => setIsOpen(true)}
           aria-label="Open menu"
          type="button"
      >
           <span className="hamburger-lines">
           <span></span>
           <span></span>
           <span></span>
        </span>

  <span className="menu-button-label">Menu</span>
</button>

      {/* Mobile Background Overlay */}
      {isOpen && (
        <button
          className="mobile-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close menu"
          type="button"
        />
      )}

      {/* Sidebar */}
      <aside className={`app-sidebar ${isOpen ? 'mobile-open' : ''}`}>

        <div className="sidebar-brand">
          <div className="sidebar-logo">C</div>

          <div>
            <h2>Criclysis</h2>
            <span>Cricket Analytics</span>
          </div>

          {/* Mobile Close Button */}
          <button
            className="mobile-menu-close"
            onClick={closeSidebar}
            aria-label="Close menu"
            type="button"
          >
            ✕
          </button>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-nav">

          <NavLink
            to="/dashboard"
            end
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink
            to="/matches"
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <span>🏏</span> Matches
          </NavLink>

          <NavLink
            to="/players"
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <span>♙</span> Players
          </NavLink>

          <NavLink
            to="/teams"
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <span>♧</span> Teams
          </NavLink>

          <NavLink
            to="/notifications"
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <span>🔔</span> Notifications
          </NavLink>

          <NavLink
            to="/settings"
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <span>⚙</span> Settings
          </NavLink>

          {isSuperAdmin && (
            <NavLink
              to="/admin"
              onClick={closeSidebar}
              className={({ isActive }) =>
                isActive ? 'sidebar-link active' : 'sidebar-link'
              }
            >
              <span>🛡</span> Admin
            </NavLink>
          )}

        </nav>

        <div className="sidebar-bottom">

          <button className="sidebar-logout" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>

          <div className="sidebar-divider"></div>

          <div className="sidebar-footer">
            <strong>Criclysis</strong>
            <p>Analyze. Predict. Enjoy.</p>
          </div>

        </div>

      </aside>
    </>
  )
}

export default Sidebar
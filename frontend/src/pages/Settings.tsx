import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL, apiFetch, getAuthToken } from '../api/client'
import type { MessageResponse } from '../types/api'
import './UtilityPages.css'

const PREFS_KEY = 'criclysis_preferences'

interface Preferences {
  defaultFormat: string
  rowsPerPage: number
}

function loadPrefs(): Preferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (raw) return JSON.parse(raw) as Preferences
  } catch {
    // ignore malformed storage
  }
  return { defaultFormat: 'All', rowsPerPage: 15 }
}

function Settings() {
  const navigate = useNavigate()
  const isSignedIn = Boolean(getAuthToken())
  const storedRole = localStorage.getItem('user_role') || 'guest'
  const storedEmail = localStorage.getItem('user_email') || 'Not signed in'

  const [name, setName] = useState(localStorage.getItem('user_name') || '')
  const [profileMsg, setProfileMsg] = useState('')
  const [profileErr, setProfileErr] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwdMsg, setPwdMsg] = useState('')
  const [pwdErr, setPwdErr] = useState('')
  const [savingPwd, setSavingPwd] = useState(false)

  const [prefs, setPrefs] = useState<Preferences>(loadPrefs)
  const [prefsMsg, setPrefsMsg] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    localStorage.getItem('criclysis_theme') === 'dark' ? 'dark' : 'light',
  )

  const toggleTheme = (next: 'light' | 'dark') => {
    setTheme(next)
    localStorage.setItem('criclysis_theme', next)
    document.documentElement.setAttribute('data-theme', next)
  }

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault()
    setProfileMsg('')
    setProfileErr('')
    try {
      setSavingProfile(true)
      const res = await apiFetch<MessageResponse>('/auth/me', {
        method: 'PATCH',
        body: { name: name.trim() },
      })
      localStorage.setItem('user_name', name.trim())
      setProfileMsg(res.message)
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault()
    setPwdMsg('')
    setPwdErr('')
    try {
      setSavingPwd(true)
      const res = await apiFetch<MessageResponse>('/auth/change-password', {
        method: 'POST',
        body: {
          current_password: currentPassword,
          new_password: newPassword,
        },
      })
      setPwdMsg(res.message)
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      setPwdErr(err instanceof Error ? err.message : 'Password change failed')
    } finally {
      setSavingPwd(false)
    }
  }

  const handlePrefsSave = (e: FormEvent) => {
    e.preventDefault()
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
    setPrefsMsg('Preferences saved locally.')
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_name')
    localStorage.removeItem('user_email')
    localStorage.removeItem('user_role')
    localStorage.removeItem('user_id')
    localStorage.removeItem('guest_mode')
    navigate('/login')
  }

  return (
    <div className="utility-page">
      <div className="utility-header">
        <div>
          <span className="utility-eyebrow">ACCOUNT & SYSTEM</span>
          <h1>Settings</h1>
          <p>Manage your profile, security, and app preferences</p>
        </div>
        <span className={`role-pill ${storedRole}`}>{storedRole}</span>
      </div>

      <div className="settings-grid">
        <div className="utility-card">
          <h2>Profile</h2>
          <p className="utility-sub">Email: {storedEmail}</p>

          {profileMsg && <div className="utility-alert success">{profileMsg}</div>}
          {profileErr && <div className="utility-alert error">{profileErr}</div>}

          <form className="settings-form" onSubmit={handleProfileSave}>
            <label htmlFor="settings-name">Display Name</label>
            <input
              id="settings-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isSignedIn}
              required
            />
            <button
              type="submit"
              className="utility-btn primary"
              disabled={!isSignedIn || savingProfile}
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        <div className="utility-card">
          <h2>Change Password</h2>
          <p className="utility-sub">
            {isSignedIn
              ? 'Update your account password securely.'
              : 'Sign in with a registered account to change password.'}
          </p>

          {pwdMsg && <div className="utility-alert success">{pwdMsg}</div>}
          {pwdErr && <div className="utility-alert error">{pwdErr}</div>}

          <form className="settings-form" onSubmit={handlePasswordChange}>
            <label htmlFor="curr-pwd">Current Password</label>
            <input
              id="curr-pwd"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={!isSignedIn}
              required
            />
            <label htmlFor="new-pwd">New Password (min 6 chars)</label>
            <input
              id="new-pwd"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={!isSignedIn}
              minLength={6}
              required
            />
            <button
              type="submit"
              className="utility-btn primary"
              disabled={!isSignedIn || savingPwd}
            >
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        <div className="utility-card">
          <h2>Preferences</h2>
          <p className="utility-sub">Saved in your browser.</p>

          {prefsMsg && <div className="utility-alert success">{prefsMsg}</div>}

          <form className="settings-form" onSubmit={handlePrefsSave}>
            <label htmlFor="pref-format">Default Match Format</label>
            <select
              id="pref-format"
              value={prefs.defaultFormat}
              onChange={(e) =>
                setPrefs({ ...prefs, defaultFormat: e.target.value })
              }
            >
              <option value="All">All Formats</option>
              <option value="ODI">ODI</option>
              <option value="T20">T20</option>
              <option value="Test">Test</option>
              <option value="IT20">IT20</option>
              <option value="ODM">ODM</option>
              <option value="MDM">MDM</option>
            </select>

            <label htmlFor="pref-rows">Rows Per Page</label>
            <select
              id="pref-rows"
              value={prefs.rowsPerPage}
              onChange={(e) =>
                setPrefs({ ...prefs, rowsPerPage: Number(e.target.value) })
              }
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>

            <button type="submit" className="utility-btn primary">
              Save Preferences
            </button>
          </form>
        </div>

        <div className="utility-card">
          <h2>Appearance (Dark Mode)</h2>
          <p className="utility-sub">
            Switch between Light and Dark theme across Criclysis.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`utility-btn ${theme === 'light' ? 'primary' : ''}`}
              onClick={() => toggleTheme('light')}
            >
              ☀ Light Mode
            </button>
            <button
              type="button"
              className={`utility-btn ${theme === 'dark' ? 'primary' : ''}`}
              onClick={() => toggleTheme('dark')}
            >
              🌙 Dark Mode
            </button>
          </div>
        </div>

        <div className="utility-card">
          <h2>System & Session</h2>
          <p className="utility-sub">Active backend API connection</p>
          <p style={{ fontSize: '14px', wordBreak: 'break-all', marginBottom: '18px' }}>
            <strong>API Base URL:</strong> <code>{API_BASE_URL}</code>
          </p>
          <button
            type="button"
            className="utility-btn danger"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}

export default Settings

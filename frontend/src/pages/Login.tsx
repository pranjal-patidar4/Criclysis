import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiFetch } from '../api/client'
import type { LoginResponse } from '../types/api'
import './Login.css'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)
      const data = await apiFetch<LoginResponse>('/login', {
        method: 'POST',
        body: { email: email.trim(), password },
        requireAuth: false,
      })

      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('user_name', data.name)
      localStorage.setItem('user_email', data.email)
      localStorage.setItem('user_role', data.role || 'user')
      localStorage.setItem('user_id', String(data.user_id))
      localStorage.removeItem('guest_mode')

      navigate('/dashboard')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to login. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleGuestLogin = () => {
    localStorage.setItem('access_token', 'guest-token')
    localStorage.setItem('user_name', 'Guest User')
    localStorage.removeItem('user_email')
    localStorage.setItem('user_role', 'guest')
    localStorage.setItem('user_id', 'guest-user')
    localStorage.setItem('guest_mode', 'true')

    navigate('/dashboard')
  }

  return (
    <div className="login-page">
      <section className="login-visual">
        <div className="login-brand">
          <div className="login-logo">C</div>
          <div>
            <h2>Criclysis</h2>
            <span>Cricket Data Analytics Platform</span>
          </div>
        </div>

        <div className="login-illustration">
          <div className="login-ball"></div>
          <div className="login-stumps">🏏</div>
        </div>

        <h1>Analyze. Predict. Enjoy.</h1>
        <p>Discover the game through data and analytics.</p>
      </section>

      <section className="login-form-section">
        <div className="login-form-box">
          <h1>Welcome Back!</h1>
          <p className="login-subtitle">
            Sign in to your Criclysis account
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p style={{ color: 'red', marginBottom: '12px' }}>{error}</p>}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login →'}
            </button>
          </form>

          <div className="login-divider"><span>OR</span></div>

          <button
            type="button"
            className="guest-login-button"
            onClick={handleGuestLogin}
          >
            Continue as Guest →
          </button>

          <div className="social-login">
            <button type="button" disabled title="Coming soon">Google</button>
            <button type="button" disabled title="Coming soon">GitHub</button>
          </div>

          <p className="signup-text">
            Don't have an account?{' '}
            <Link to="/signup">Sign Up</Link>
          </p>
        </div>
      </section>
    </div>
  )
}

export default Login

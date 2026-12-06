
import { useState } from 'react'
import { useNavigate,Link } from 'react-router-dom'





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
    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.detail || 'Invalid email or password')
        return
      }

      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('user_name', data.name)
      localStorage.setItem('user_id', String(data.user_id))

      navigate('/')
    } catch {
      setError('Server connection failed. Please try again.')
    } finally {
      setLoading(false)
    }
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

            {error && <p style={{ color: 'red' }}>{error}</p>}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login →'}
            </button>
          </form>

          <div className="login-divider"><span>OR</span></div>

          <div className="social-login">
            <button type="button">Google</button>
            <button type="button">GitHub</button>
          </div>

          <p className="signup-text">
            Don't have an account? 
            
            <Link to ="/signup">Sign Up</Link> 
          </p>
        </div>
      </section>
    </div>
  )
}

export default Login
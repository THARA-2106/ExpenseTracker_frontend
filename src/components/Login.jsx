import { useState } from 'react'
import './Auth.css'

function Login({ onLogin, onSwitch }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true);

    // Simple validation
    if (!email || !password) {
      setError('Please fill in all fields')
      setLoading(false);
      return
    }

    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const found = users.find(u => u.email === email && u.password === password)
      if (!found) {
        setError('Invalid email or password')
        return
      }
      const currentUser = { name: found.name, email: found.email }
      localStorage.setItem('user', JSON.stringify(currentUser))
      onLogin(currentUser)
    } catch (error) {
      setError('An error occurred during login')
      console.error('Login error:', error)
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back!</h2>
        <p className="auth-subtitle">Sign in to manage your expenses</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={loading}
            />
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
        <div className="auth-footer">
          <p>Don't have an account?</p>
          <button onClick={onSwitch} className="switch-auth-button" disabled={loading}>
            Create Account
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login
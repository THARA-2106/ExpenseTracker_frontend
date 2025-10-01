import { useState } from 'react'
import './Auth.css'

function Signup({ onSignup, onSwitch }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true);

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields')
      setLoading(false);
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false);
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false);
      return
    }

    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const exists = users.some(u => u.email === email)
      if (exists) {
        setError('An account with this email already exists')
        return
      }
      const newUser = { name, email, password }
      const updated = [...users, newUser]
      localStorage.setItem('users', JSON.stringify(updated))

      const currentUser = { name, email }
      localStorage.setItem('user', JSON.stringify(currentUser))
      onSignup(currentUser)

    } catch (error) {
      setError('An error occurred during registration')
      console.error('Registration error:', error)
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create Account</h2>
        <p className="auth-subtitle">Start managing your expenses today</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              disabled={loading}
            />
          </div>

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
              placeholder="Create a password"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              disabled={loading}
            />
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account?</p>
          <button onClick={onSwitch} className="switch-auth-button" disabled={loading}>
            Sign In
          </button>
        </div>
      </div>
    </div>
  )
}

export default Signup 
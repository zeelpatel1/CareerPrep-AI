import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PasswordField from '../components/PasswordField'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!identifier.trim() || !password) {
      setError('Enter your email or username and password.')
      return
    }

    setSubmitting(true)
    try {
      await login({ identifier, password })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-layout">
      <aside className="auth-brief">
        <div className="brand-mark">
          <span className="brand-dot" aria-hidden="true" />
          <span>Interview Prep</span>
        </div>

        <div className="auth-brief-copy">
          <h1>Turn a job description and resume into a focused study plan.</h1>
          <p>
            Upload your PDF resume, compare it against the role you are targeting, and walk into
            the interview with structured answers and clear gap priorities.
          </p>
          <ul className="brief-points">
            <li>Role-specific technical and behavioral questions with answer strategies</li>
            <li>Prioritized skill gaps ranked by severity</li>
            <li>Day-by-day preparation checklist saved across sessions</li>
          </ul>
        </div>

        <div className="auth-brief-note">
          Your saved dossiers remain private to your account.
        </div>
      </aside>

      <main className="auth-panel">
        <section className="auth-form-card">
          <h2>Sign in</h2>
          <p className="auth-subtitle">Use your email address or username to open your workspace.</p>

          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="login-identifier">Email or username</label>
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="alex@example.com or alex"
                autoComplete="username"
                required
              />
            </div>

            <PasswordField
              id="login-password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />

            <button type="submit" className="primary-btn" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

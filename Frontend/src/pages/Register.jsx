import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PasswordField from '../components/PasswordField'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!username.trim() || !email.trim() || !password) {
      setError('Fill in username, email, and password.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to create account.')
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
          <h1>Build a tailored interview dossier for every application.</h1>
          <p>
            Stop preparing from generic question banks. Generate study guides anchored to your own
            projects, experience, and the exact job requirements.
          </p>
          <ul className="brief-points">
            <li>Parse resume PDFs directly during report generation</li>
            <li>Measure role alignment with an immediate match score</li>
            <li>Keep every target role organized in one workbench</li>
          </ul>
        </div>

        <div className="auth-brief-note">
          Create your account to save and revisit reports anytime.
        </div>
      </aside>

      <main className="auth-panel">
        <section className="auth-form-card">
          <h2>Create account</h2>
          <p className="auth-subtitle">Register with a username and email address to start.</p>

          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="register-username">Username</label>
              <input
                id="register-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="alex_dev"
                autoComplete="username"
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                autoComplete="email"
                required
              />
            </div>

            <PasswordField
              id="register-password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
            />

            <PasswordField
              id="register-confirm-password"
              label="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />

            <button type="submit" className="primary-btn" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

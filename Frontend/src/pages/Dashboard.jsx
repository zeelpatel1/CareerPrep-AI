import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setError('')
    setLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to log out.')
      setLoggingOut(false)
    }
  }

  const initial = user?.username ? user.username.charAt(0).toUpperCase() : 'U'

  return (
    <main className="auth-shell">
      <section className="auth-card dashboard-card">
        <div className="profile-header">
          <div className="avatar" aria-hidden="true">
            {initial}
          </div>
          <div>
            <span className="status-pill">Authenticated</span>
            <h1>Hello, {user?.username}</h1>
          </div>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}

        <dl className="profile-details">
          <div>
            <dt>Username</dt>
            <dd>{user?.username}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user?.email}</dd>
          </div>
          <div>
            <dt>User ID</dt>
            <dd className="mono">{user?.id}</dd>
          </div>
        </dl>

        <button
          type="button"
          className="logout-btn"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? 'Logging out...' : 'Log out'}
        </button>
      </section>
    </main>
  )
}

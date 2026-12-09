import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthRoute({ requireAuth = true, children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main className="auth-shell">
        <div className="auth-card loading-card">
          <div className="spinner" aria-label="Loading" />
          <p className="muted-text">Checking session...</p>
        </div>
      </main>
    )
  }

  if (requireAuth && !user) {
    return <Navigate to="/login" replace />
  }

  if (!requireAuth && user) {
    return <Navigate to="/" replace />
  }

  return children
}

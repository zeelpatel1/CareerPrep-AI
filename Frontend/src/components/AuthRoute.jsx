import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthRoute({ requireAuth = true, children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main className="center-screen">
        <div className="loading-box">
          <div className="spinner" aria-label="Loading" />
          <span>Checking session...</span>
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

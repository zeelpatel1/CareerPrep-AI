import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  deleteInterviewReport,
  fetchInterviewReportById,
  fetchInterviewReports
} from '../api/interview'
import ReportComposer from '../components/ReportComposer'
import ReportViewer from '../components/ReportViewer'

function getScoreTierClass(score = 0) {
  if (score >= 75) return 'score-high'
  if (score >= 50) return 'score-mid'
  return 'score-low'
}

function getExcerpt(jobDescription = '') {
  const firstLine = jobDescription
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean)
  return firstLine || 'Untitled role'
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [reports, setReports] = useState([])
  const [selectedReport, setSelectedReport] = useState(null)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingReport, setLoadingReport] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadReports() {
      setLoadingList(true)
      setError('')
      try {
        const data = await fetchInterviewReports()
        if (!active) return
        const list = data.interviewReports || []
        setReports(list)
        if (list.length > 0) {
          setSelectedReport(list[0])
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load saved interview reports.')
        }
      } finally {
        if (active) {
          setLoadingList(false)
        }
      }
    }

    loadReports()
    return () => {
      active = false
    }
  }, [])

  async function handleSelectReport(reportId) {
    setError('')
    setLoadingReport(true)
    try {
      const data = await fetchInterviewReportById(reportId)
      setSelectedReport(data.interviewReport)
    } catch (err) {
      setError(err.message || 'Could not load interview report.')
    } finally {
      setLoadingReport(false)
    }
  }

  function handleReportCreated(newReport) {
    setReports((prev) => [newReport, ...prev])
    setSelectedReport(newReport)
  }

  async function handleDeleteReport(reportId) {
    setError('')
    setDeleting(true)
    try {
      await deleteInterviewReport(reportId)
      const remaining = reports.filter((item) => item._id !== reportId)
      setReports(remaining)
      setSelectedReport(remaining.length > 0 ? remaining[0] : null)
    } catch (err) {
      setError(err.message || 'Failed to delete interview report.')
    } finally {
      setDeleting(false)
    }
  }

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
    <div className="workspace-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="brand-dot" aria-hidden="true" />
          <span>Interview Prep</span>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              setError('')
              setSelectedReport(null)
            }}
          >
            New report
          </button>

          <div className="user-chip" title={user?.email}>
            <span className="user-avatar" aria-hidden="true">
              {initial}
            </span>
            <span>{user?.username}</span>
          </div>

          <button
            type="button"
            className="secondary-btn"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'Logging out...' : 'Log out'}
          </button>
        </div>
      </header>

      <div className="workspace-grid">
        <aside className="dossier-rail" aria-label="Saved interview reports">
          <div className="rail-header">
            <h2>Saved dossiers</h2>
            <span className="rail-count">{reports.length}</span>
          </div>

          {loadingList ? (
            <div className="loading-box">
              <div className="spinner" aria-label="Loading reports" />
              <span>Loading reports...</span>
            </div>
          ) : reports.length === 0 ? (
            <div className="rail-empty">
              No interview dossiers yet. Fill out the form to generate your first tailored report.
            </div>
          ) : (
            <ul className="dossier-list">
              {reports.map((item) => {
                const isActive = selectedReport?._id === item._id
                const score = Math.round(Number(item.matchScore) || 0)
                const dateLabel = item.createdAt
                  ? new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric'
                    })
                  : ''
                return (
                  <li key={item._id}>
                    <button
                      type="button"
                      className={`dossier-item-btn ${isActive ? 'active' : ''}`}
                      onClick={() => handleSelectReport(item._id)}
                    >
                      <span className="dossier-title">{getExcerpt(item.jobDescription)}</span>
                      <span className="dossier-meta">
                        <span>{dateLabel}</span>
                        <span className={`score-pill ${getScoreTierClass(score)}`}>
                          {score}% match
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>

        <main className="workspace-main">
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          {loadingReport ? (
            <div className="loading-box">
              <div className="spinner" aria-label="Loading report details" />
              <span>Opening dossier...</span>
            </div>
          ) : selectedReport ? (
            <ReportViewer
              report={selectedReport}
              onDelete={handleDeleteReport}
              deleting={deleting}
            />
          ) : (
            <ReportComposer onReportCreated={handleReportCreated} />
          )}
        </main>
      </div>
    </div>
  )
}

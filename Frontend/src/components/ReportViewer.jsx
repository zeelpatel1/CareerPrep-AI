import { useEffect, useState } from 'react'
import MatchScoreRing from './MatchScoreRing'

function getRoleHeadline(jobDescription = '') {
  const firstLine = jobDescription
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean)
  if (!firstLine) return 'Interview preparation dossier'
  return firstLine.length > 84 ? `${firstLine.slice(0, 81)}...` : firstLine
}

function QuestionStudyList({ items, emptyMessage }) {
  const [openIndex, setOpenIndex] = useState(0)

  if (!items || items.length === 0) {
    return <div className="rail-empty">{emptyMessage}</div>
  }

  return (
    <div className="study-list">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx
        return (
          <article key={`${idx}-${item.question}`} className="qa-card">
            <button
              type="button"
              className="qa-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
            >
              <span className="qa-question">{item.question}</span>
              <span className="qa-toggle-label">
                {isOpen ? 'Hide guide' : 'Show answer guide'}
              </span>
            </button>
            {isOpen && (
              <div className="qa-body">
                <div className="qa-block">
                  <h4>Why interviewers ask this</h4>
                  <p className="qa-prose">{item.intention}</p>
                </div>
                <div className="qa-block">
                  <h4>How to answer</h4>
                  <p className="qa-prose">{item.answer}</p>
                </div>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}

export default function ReportViewer({ report, onDelete, deleting }) {
  const [activeTab, setActiveTab] = useState('technical')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [completedTasks, setCompletedTasks] = useState({})

  const storageKey = `prep-tasks-${report._id}`

  useEffect(() => {
    setActiveTab('technical')
    setConfirmDelete(false)
    try {
      const saved = localStorage.getItem(storageKey)
      setCompletedTasks(saved ? JSON.parse(saved) : {})
    } catch {
      setCompletedTasks({})
    }
  }, [report._id, storageKey])

  function toggleTask(taskKey) {
    setCompletedTasks((prev) => {
      const next = { ...prev, [taskKey]: !prev[taskKey] }
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // Ignore storage quota errors
      }
      return next
    })
  }

  const technicalQuestions = report.technicalQuestions || []
  const behavioralQuestions = report.behavioralQuestions || []
  const skillGaps = report.skillGaps || []
  const preparationPlan = [...(report.preparationPlan || [])].sort((a, b) => a.day - b.day)

  const createdLabel = report.createdAt
    ? new Date(report.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recently created'

  return (
    <div className="report-wrap">
      <section className="report-hero">
        <MatchScoreRing score={report.matchScore} />

        <div className="report-hero-body">
          <h1>{getRoleHeadline(report.jobDescription)}</h1>
          <div className="report-summary-row">
            <span>Generated {createdLabel}</span>
            <span>{technicalQuestions.length} technical questions</span>
            <span>{behavioralQuestions.length} behavioral questions</span>
            <span>{skillGaps.length} skill gaps</span>
            <span>{preparationPlan.length} prep days</span>
          </div>

          <div className="report-actions">
            {!confirmDelete ? (
              <button
                type="button"
                className="danger-text-btn"
                onClick={() => setConfirmDelete(true)}
                disabled={deleting}
              >
                Delete report
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="danger-text-btn"
                  onClick={() => onDelete(report._id)}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Confirm delete'}
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="tab-bar" role="tablist" aria-label="Interview report sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'technical'}
          className={`tab-btn ${activeTab === 'technical' ? 'active' : ''}`}
          onClick={() => setActiveTab('technical')}
        >
          Technical questions ({technicalQuestions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'behavioral'}
          className={`tab-btn ${activeTab === 'behavioral' ? 'active' : ''}`}
          onClick={() => setActiveTab('behavioral')}
        >
          Behavioral questions ({behavioralQuestions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'gaps'}
          className={`tab-btn ${activeTab === 'gaps' ? 'active' : ''}`}
          onClick={() => setActiveTab('gaps')}
        >
          Skill gaps ({skillGaps.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'plan'}
          className={`tab-btn ${activeTab === 'plan' ? 'active' : ''}`}
          onClick={() => setActiveTab('plan')}
        >
          Preparation plan ({preparationPlan.length})
        </button>
      </div>

      {activeTab === 'technical' && (
        <QuestionStudyList
          items={technicalQuestions}
          emptyMessage="No technical questions were generated for this report."
        />
      )}

      {activeTab === 'behavioral' && (
        <QuestionStudyList
          items={behavioralQuestions}
          emptyMessage="No behavioral questions were generated for this report."
        />
      )}

      {activeTab === 'gaps' && (
        skillGaps.length === 0 ? (
          <div className="rail-empty">No skill gaps identified for this role.</div>
        ) : (
          <div className="gap-grid">
            {skillGaps.map((gap, idx) => (
              <div key={`${idx}-${gap.skills}`} className="gap-card">
                <span className="gap-name">{gap.skills}</span>
                <span className={`severity-badge severity-${gap.severity || 'medium'}`}>
                  {gap.severity || 'medium'}
                </span>
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === 'plan' && (
        preparationPlan.length === 0 ? (
          <div className="rail-empty">No day-by-day preparation plan available.</div>
        ) : (
          <div className="plan-timeline">
            {preparationPlan.map((dayPlan) => {
              const tasks = dayPlan.tasks || []
              const doneCount = tasks.filter((_, idx) => completedTasks[`${dayPlan.day}-${idx}`]).length
              return (
                <section key={dayPlan.day} className="plan-day-card">
                  <div className="plan-day-header">
                    <div>
                      <span className="plan-day-num">Day {dayPlan.day}</span>
                      <span className="plan-day-focus">{dayPlan.focus}</span>
                    </div>
                    <span className="plan-progress">
                      {doneCount} of {tasks.length} completed
                    </span>
                  </div>
                  <ul className="task-checklist">
                    {tasks.map((task, idx) => {
                      const key = `${dayPlan.day}-${idx}`
                      const checked = Boolean(completedTasks[key])
                      return (
                        <li key={key} className="task-item">
                          <label>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleTask(key)}
                            />
                            <span className={checked ? 'task-done' : ''}>{task}</span>
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )
            })}
          </div>
        )
      )}
    </div>
  )
}

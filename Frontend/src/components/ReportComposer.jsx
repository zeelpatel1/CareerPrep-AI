import { useRef, useState } from 'react'
import { generateInterviewReport } from '../api/interview'

const MAX_FILE_BYTES = 3 * 1024 * 1024

export default function ReportComposer({ onReportCreated }) {
  const fileInputRef = useRef(null)

  const [jobDescription, setJobDescription] = useState('')
  const [resumeMode, setResumeMode] = useState('pdf')
  const [resumeFile, setResumeFile] = useState(null)
  const [resumeText, setResumeText] = useState('')
  const [selfDescription, setSelfDescription] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleSelectedFile(file) {
    if (!file) return
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      setError('Select a PDF file (.pdf) for your resume.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Resume PDF must be 3 MB or smaller.')
      return
    }
    setError('')
    setResumeFile(file)
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragActive(false)
    const dropped = event.dataTransfer.files?.[0]
    handleSelectedFile(dropped)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!jobDescription.trim()) {
      setError('Add the target job description before generating a report.')
      return
    }

    const hasResume = resumeMode === 'pdf' ? Boolean(resumeFile) : Boolean(resumeText.trim())
    if (!hasResume && !selfDescription.trim()) {
      setError('Provide either a resume (PDF or text) or a self description.')
      return
    }

    setSubmitting(true)
    try {
      const data = await generateInterviewReport({
        resumeFile: resumeMode === 'pdf' ? resumeFile : null,
        resumeText: resumeMode === 'text' ? resumeText : '',
        selfDescription,
        jobDescription
      })
      onReportCreated(data.interviewReport)
    } catch (err) {
      setError(err.message || 'Could not generate interview report.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="composer-wrap">
      <div className="page-heading">
        <h1>Prepare an interview dossier</h1>
        <p>
          Pair the role description with your resume or background notes to generate tailored
          technical and behavioral questions, skill gaps, and a day-by-day study plan.
        </p>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="composer-grid">
          <div className="sheet-card">
            <div className="field-group">
              <label htmlFor="job-description">Target job description</label>
              <span className="field-hint">
                Paste responsibilities, required skills, and role expectations.
              </span>
              <textarea
                id="job-description"
                rows={13}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Job Title: Junior Backend Developer&#10;Responsibilities: Build REST APIs with Node.js and Express..."
                required
              />
            </div>
          </div>

          <div className="sheet-card form-stack">
            <div className="field-group">
              <label>Resume</label>
              <div className="mode-toggle" role="group" aria-label="Resume input mode">
                <button
                  type="button"
                  className={resumeMode === 'pdf' ? 'active' : ''}
                  onClick={() => setResumeMode('pdf')}
                >
                  Upload PDF
                </button>
                <button
                  type="button"
                  className={resumeMode === 'text' ? 'active' : ''}
                  onClick={() => setResumeMode('text')}
                >
                  Paste text
                </button>
              </div>

              {resumeMode === 'pdf' ? (
                <>
                  <div
                    className={`dropzone ${dragActive ? 'drag-active' : ''}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragActive(true)
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={handleDrop}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        fileInputRef.current?.click()
                      }
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(e) => handleSelectedFile(e.target.files?.[0])}
                    />
                    <div className="dropzone-title">
                      {resumeFile ? 'Replace resume PDF' : 'Drop your resume PDF here, or browse'}
                    </div>
                    <div className="dropzone-sub">PDF format up to 3 MB</div>
                  </div>

                  {resumeFile && (
                    <div className="file-selected">
                      <span>
                        {resumeFile.name} ({Math.max(1, Math.round(resumeFile.size / 1024))} KB)
                      </span>
                      <button
                        type="button"
                        className="danger-text-btn"
                        onClick={() => {
                          setResumeFile(null)
                          if (fileInputRef.current) fileInputRef.current.value = ''
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <textarea
                  id="resume-text"
                  rows={6}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your experience, projects, skills, and education..."
                />
              )}
            </div>

            <div className="field-group">
              <label htmlFor="self-description">Self description (optional if resume attached)</label>
              <textarea
                id="self-description"
                rows={4}
                value={selfDescription}
                onChange={(e) => setSelfDescription(e.target.value)}
                placeholder="Summarize your strongest projects, target stack, or areas you want extra focus on..."
              />
            </div>
          </div>
        </div>

        <div className="composer-footer">
          <span className="field-hint">
            Reports are saved to your account so you can revisit them across sessions.
          </span>
          <button type="submit" className="primary-btn" disabled={submitting}>
            {submitting ? 'Generating report...' : 'Generate interview report'}
          </button>
        </div>
      </form>
    </div>
  )
}

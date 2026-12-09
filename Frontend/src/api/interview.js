import { getAuthHeaders } from './token'

const INTERVIEW_BASE_URL = `${import.meta.env.VITE_API_URL || ''}/api/interview`

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'Request failed. Please try again.')
  }
  return data
}

export async function generateInterviewReport({ resumeFile, resumeText, selfDescription, jobDescription }) {
  if (resumeFile) {
    const formData = new FormData()
    formData.append('resume', resumeFile)
    formData.append('jobDescription', jobDescription)
    if (selfDescription) {
      formData.append('selfDescription', selfDescription)
    }

    const response = await fetch(INTERVIEW_BASE_URL, {
      method: 'POST',
      credentials: 'include',
      headers: {
        ...getAuthHeaders()
      },
      body: formData
    })

    return parseResponse(response)
  }

  const response = await fetch(INTERVIEW_BASE_URL, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify({
      resume: resumeText || '',
      selfDescription: selfDescription || '',
      jobDescription
    })
  })

  return parseResponse(response)
}

export async function fetchInterviewReports() {
  const response = await fetch(INTERVIEW_BASE_URL, {
    method: 'GET',
    credentials: 'include',
    headers: {
      ...getAuthHeaders()
    }
  })
  return parseResponse(response)
}

export async function fetchInterviewReportById(interviewId) {
  const response = await fetch(`${INTERVIEW_BASE_URL}/${interviewId}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      ...getAuthHeaders()
    }
  })
  return parseResponse(response)
}

export async function deleteInterviewReport(interviewId) {
  const response = await fetch(`${INTERVIEW_BASE_URL}/${interviewId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      ...getAuthHeaders()
    }
  })
  return parseResponse(response)
}

import { clearStoredToken, getAuthHeaders, setStoredToken } from './token'

const API_BASE_URL = `${import.meta.env.VITE_API_URL || ''}/api/auth`

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(options.headers || {})
    },
    ...options
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data
}

export async function registerUser({ username, email, password }) {
  const data = await request('/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password })
  })
  setStoredToken(data.token)
  return data
}

export async function loginUser({ identifier, password }) {
  const trimmed = identifier.trim()
  const payload = trimmed.includes('@')
    ? { email: trimmed, password }
    : { username: trimmed, password }

  const data = await request('/login', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
  setStoredToken(data.token)
  return data
}

export async function logoutUser() {
  try {
    return await request('/logout', {
      method: 'POST'
    })
  } finally {
    clearStoredToken()
  }
}

export async function getCurrentUser() {
  try {
    return await request('/me', {
      method: 'GET'
    })
  } catch (error) {
    clearStoredToken()
    throw error
  }
}

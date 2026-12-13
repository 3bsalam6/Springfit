const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const STORAGE_KEY = 'springfit_user'

function getToken() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))?.token
  } catch {
    return null
  }
}

async function request(
  path,
  { method = 'GET', body, token, redirectOn401 = true } = {}
) {
  const headers = { 'Content-Type': 'application/json' }
  const authToken = token ?? getToken()
  if (authToken) headers.Authorization = `Bearer ${authToken}`

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    })
  } catch {
    throw new Error('Cannot reach the server. Please try again later.')
  }

  if (response.status === 401 && redirectOn401) {
    localStorage.removeItem(STORAGE_KEY)
    window.location.href = '/login'
    throw new Error('Session expired. Please sign in again.')
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
   
    const firstFieldError = data?.errors
      ? Object.values(data.errors)[0]
      : null

    throw new Error(
      firstFieldError || data?.message || `Request failed (${response.status})`
    )
  }

  return data
}

export const api = {
  get: (path, options) => request(path, options),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' })
}
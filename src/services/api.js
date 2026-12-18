const TOKEN_KEY = 'techgrid_auth_token_v1'
const SESSION_FLAG_KEY = 'techgrid_has_session_v1'
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

let refreshPromise = null

export function hasSavedSession() {
  try {
    return Boolean(localStorage.getItem(TOKEN_KEY) || localStorage.getItem(SESSION_FLAG_KEY) === '1')
  } catch {
    return false
  }
}

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(SESSION_FLAG_KEY, '1')
    } else {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(SESSION_FLAG_KEY)
    }
  } catch {}
}

export function clearAuthToken() {
  setAuthToken('')
}

export async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise
  refreshPromise = (async () => {
    try {
      const resp = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })
      if (!resp.ok) {
        clearAuthToken()
        return null
      }
      const data = await resp.json().catch(() => ({}))
      const nextToken = data.accessToken || data.token
      if (nextToken) {
        setAuthToken(nextToken)
        return { token: nextToken, user: data.user || null }
      }
      clearAuthToken()
      return null
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()
  return refreshPromise
}

export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, headers = {}, auth = true, _retried = false } = options
  const token = auth ? getAuthToken() : ''

  const finalHeaders = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  // Automatically rotate expired access token using httpOnly refresh cookie and retry once
  if (response.status === 401 && auth && !_retried && !path.startsWith('/api/auth/')) {
    const refreshed = await refreshAccessToken()
    if (refreshed?.token) {
      return apiFetch(path, { ...options, _retried: true })
    }
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const err = new Error(data?.error || `Request failed (${response.status})`)
    err.status = response.status
    err.code = data?.code || ''
    err.data = data
    throw err
  }

  return data
}

export const api = {
  get: (path, opts) => apiFetch(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => apiFetch(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts) => apiFetch(path, { ...opts, method: 'PUT', body }),
  patch: (path, body, opts) => apiFetch(path, { ...opts, method: 'PATCH', body }),
  delete: (path, opts) => apiFetch(path, { ...opts, method: 'DELETE' }),
}

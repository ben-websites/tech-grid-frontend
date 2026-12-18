import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import {
  api,
  getAuthToken,
  hasSavedSession,
  setAuthToken,
  clearAuthToken,
  refreshAccessToken,
} from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authModalMode, setAuthModalMode] = useState('login')
  const [authModalNotice, setAuthModalNotice] = useState('')
  const pendingActionRef = useRef(null)

  useEffect(() => {
    let active = true
    const restoreSession = async () => {
      if (!hasSavedSession()) {
        if (active) setAuthLoading(false)
        return
      }
      const token = getAuthToken()
      try {
        if (token) {
          const { user: me } = await api.get('/api/auth/me')
          if (active) setUser(me || null)
        } else {
          const refreshed = await refreshAccessToken()
          if (active) setUser(refreshed?.user || null)
        }
      } catch {
        const refreshed = await refreshAccessToken()
        if (active) {
          if (refreshed?.user) {
            setUser(refreshed.user)
          } else {
            clearAuthToken()
            setUser(null)
          }
        }
      } finally {
        if (active) setAuthLoading(false)
      }
    }
    restoreSession()
    return () => {
      active = false
    }
  }, [])

  const openAuthModal = useCallback((mode = 'login', notice = '', pendingAction = null) => {
    setAuthModalMode(mode)
    setAuthModalNotice(notice)
    pendingActionRef.current = pendingAction
    setAuthModalOpen(true)
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false)
    setAuthModalNotice('')
    pendingActionRef.current = null
  }, [])

  const runPendingAction = useCallback((loggedUser) => {
    const fn = pendingActionRef.current
    pendingActionRef.current = null
    setAuthModalOpen(false)
    setAuthModalNotice('')
    if (typeof fn === 'function') {
      setTimeout(() => fn(loggedUser), 80)
    }
  }, [])

  const register = useCallback(
    async ({ name, email, password, phone = '', city = 'Karachi' }) => {
      const data = await api.post(
        '/api/auth/register',
        { name, email, password, phone, city },
        { auth: false }
      )
      setAuthToken(data.accessToken || data.token)
      setUser(data.user)
      window.dispatchEvent(new CustomEvent('techgrid:auth-changed', { detail: data.user }))
      runPendingAction(data.user)
      return data.user
    },
    [runPendingAction]
  )

  const login = useCallback(
    async ({ email, password }) => {
      const data = await api.post(
        '/api/auth/login',
        { email, password },
        { auth: false }
      )
      setAuthToken(data.accessToken || data.token)
      setUser(data.user)
      window.dispatchEvent(new CustomEvent('techgrid:auth-changed', { detail: data.user }))
      runPendingAction(data.user)
      return data.user
    },
    [runPendingAction]
  )

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout', {})
    } catch {}
    clearAuthToken()
    setUser(null)
    window.dispatchEvent(new CustomEvent('techgrid:auth-changed', { detail: null }))
  }, [])

  const updateUserProfile = useCallback(
    async (updates) => {
      if (!user) return
      const { user: updated } = await api.patch('/api/auth/profile', updates)
      setUser(updated)
      return updated
    },
    [user]
  )

  const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
    const data = await api.patch('/api/auth/change-password', {
      currentPassword,
      newPassword,
    })
    if (data.accessToken || data.token) {
      setAuthToken(data.accessToken || data.token)
    }
    if (data.user) setUser(data.user)
    return data
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        authLoading,
        authModalOpen,
        authModalMode,
        authModalNotice,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        logout,
        updateUserProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

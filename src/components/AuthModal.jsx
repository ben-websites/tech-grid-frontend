import { useState, useEffect } from 'react'
import { X, Lock, Mail, User, Phone, MapPin, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { PAKISTAN_CITIES } from '../data/pakistanProducts'
import TGLogo from './TGLogo'

function friendlyAuthError(err) {
  const code = err?.code || ''
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists. Please sign in.'
  if (code === 'auth/invalid-email') return 'Please enter a valid email address.'
  if (code === 'auth/weak-password') return 'Password must be at least 6 characters long.'
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'Incorrect email or password. If you are new to TechGrid, please switch to the Sign Up tab to create your account.'
  }
  return err?.message || 'Authentication failed. Please try again.'
}

export default function AuthModal() {
  const { authModalOpen, authModalMode, authModalNotice, closeAuthModal, login, register } = useAuth()
  const { showToast } = useStore()

  const [mode, setMode] = useState(authModalMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('Karachi')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setMode(authModalMode)
    setError('')
  }, [authModalMode, authModalOpen])

  if (!authModalOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        const logged = await login({ email, password })
        showToast(`Welcome back, ${logged.displayName || 'Customer'}!`, 'success')
      } else {
        const created = await register({ name, email, password, phone, city })
        showToast(`Account created! Welcome to TechGrid, ${created.displayName}!`, 'success')
      }
    } catch (err) {
      setError(friendlyAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="tg-backdrop" onClick={closeAuthModal}>
      <div
        className="tg-modal-card"
        style={{ maxWidth: 460, padding: '34px 32px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="tg-modal-close" onClick={closeAuthModal} aria-label="Close">
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <TGLogo size="sm" />
          <h3 style={{ fontSize: 22, fontWeight: 700, color: '#222', marginTop: 14 }}>
            {mode === 'login' ? 'Sign In to TechGrid' : 'Create Your TechGrid Account'}
          </h3>
          <p style={{ fontSize: 13, color: '#777', marginTop: 4 }}>
            {mode === 'login'
              ? 'Access your cart, track Pakistan & global orders, and unlock Flash Deals.'
              : 'Join TechGrid Pakistan for authentic hardware, COD & worldwide delivery.'}
          </p>
        </div>

        {authModalNotice && (
          <div
            style={{
              background: '#f0f2ff',
              border: '1px solid #d5dbfb',
              color: '#3f4aa8',
              padding: '10px 14px',
              borderRadius: 6,
              fontSize: 12.5,
              marginBottom: 16,
              display: 'flex',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <Lock size={15} style={{ flexShrink: 0 }} />
            <span>{authModalNotice}</span>
          </div>
        )}

        {/* Mode Switcher Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            background: '#f2f2f2',
            borderRadius: 24,
            padding: 4,
            marginBottom: 20,
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            style={{
              padding: '8px 0',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 600,
              background: mode === 'login' ? '#222222' : 'transparent',
              color: mode === 'login' ? '#ffffff' : '#666666',
              transition: 'all 0.25s',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError('')
            }}
            style={{
              padding: '8px 0',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 600,
              background: mode === 'signup' ? '#222222' : 'transparent',
              color: mode === 'signup' ? '#ffffff' : '#666666',
              transition: 'all 0.25s',
            }}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div
            style={{
              background: '#fff3f2',
              border: '1px solid #fecaca',
              color: '#c93624',
              padding: '10px 12px',
              borderRadius: 6,
              fontSize: 12.5,
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          {mode === 'signup' && (
            <div>
              <label className="tg-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User
                  size={16}
                  style={{ position: 'absolute', left: 12, top: 13, color: '#999' }}
                />
                <input
                  className="tg-input"
                  style={{ paddingLeft: 38 }}
                  type="text"
                  placeholder="e.g. Hamza Ahmed"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="tg-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                style={{ position: 'absolute', left: 12, top: 13, color: '#999' }}
              />
              <input
                className="tg-input"
                style={{ paddingLeft: 38 }}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="tg-label">Phone (Pakistan / Intl)</label>
                <div style={{ position: 'relative' }}>
                  <Phone
                    size={15}
                    style={{ position: 'absolute', left: 11, top: 13, color: '#999' }}
                  />
                  <input
                    className="tg-input"
                    style={{ paddingLeft: 34 }}
                    type="tel"
                    placeholder="0300-1234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="tg-label">City</label>
                <div style={{ position: 'relative' }}>
                  <MapPin
                    size={15}
                    style={{ position: 'absolute', left: 11, top: 13, color: '#999', pointerEvents: 'none' }}
                  />
                  <select
                    className="tg-select"
                    style={{ paddingLeft: 34 }}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="Outside Pakistan">Outside Pakistan</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="tg-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{ position: 'absolute', left: 12, top: 13, color: '#999' }}
              />
              <input
                className="tg-input"
                style={{ paddingLeft: 38 }}
                type="password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="tg-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{ position: 'absolute', left: 12, top: 13, color: '#999' }}
                />
                <input
                  className="tg-input"
                  style={{ paddingLeft: 38 }}
                  type="password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="coza-btn coza-btn-primary"
            style={{ width: '100%', marginTop: 6 }}
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}

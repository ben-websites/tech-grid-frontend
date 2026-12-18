import { Component } from 'react'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('[TechGrid ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: '#f8fafc',
          }}
        >
          <div
            style={{
              maxWidth: 480,
              width: '100%',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 36,
              textAlign: 'center',
              boxShadow: '0 16px 40px rgba(15,23,42,0.08)',
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: '#fef2f2',
                color: '#e65540',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <AlertTriangle size={28} />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#222', marginBottom: 8 }}>
              Something Unexpected Happened
            </h2>
            <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
              We encountered a temporary display issue. Reloading the page usually resolves this right away.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="coza-btn coza-btn-primary coza-btn-sm"
                onClick={() => window.location.reload()}
              >
                <RotateCcw size={15} /> Reload Page
              </button>
              <a href="/" className="coza-btn coza-btn-light coza-btn-sm">
                <Home size={15} /> Go Home
              </a>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

import { Link } from 'react-router-dom'
import { Home, ShoppingBag, Cpu } from 'lucide-react'
import { usePageMeta } from '../utils/seo'

export default function NotFoundPage() {
  usePageMeta({ title: '404 — Page Not Found | TechGrid Pakistan' })

  return (
    <div
      className="tg-container"
      style={{ padding: '110px 20px', textAlign: 'center', maxWidth: 620 }}
    >
      <div
        style={{
          fontFamily: 'var(--font-logo)',
          fontSize: 'clamp(72px, 12vw, 118px)',
          fontWeight: 800,
          lineHeight: 1,
          background: 'linear-gradient(135deg, #222222 0%, #717fe0 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: 14,
        }}
      >
        404
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 700, color: '#222', marginBottom: 10 }}>
        Page Not Found
      </h1>
      <p style={{ fontSize: 15, color: '#64748b', marginBottom: 32 }}>
        The tech product or page you&apos;re looking for may have moved or been discontinued.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
        <Link to="/" className="coza-btn coza-btn-primary coza-btn-sm">
          <Home size={15} /> Back to Home
        </Link>
        <Link to="/shop" className="coza-btn coza-btn-dark coza-btn-sm">
          <ShoppingBag size={15} /> Shop All Tech
        </Link>
        <Link to="/pc-builder" className="coza-btn coza-btn-outline coza-btn-sm">
          <Cpu size={15} /> PC Builder
        </Link>
      </div>
    </div>
  )
}

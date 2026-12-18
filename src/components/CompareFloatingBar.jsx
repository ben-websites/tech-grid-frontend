import { Link, useLocation } from 'react-router-dom'
import { Scale, X, ArrowRight } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function CompareFloatingBar() {
  const location = useLocation()
  const { compareIds, products, clearCompare } = useStore()

  if (
    compareIds.length === 0 ||
    location.pathname === '/compare' ||
    location.pathname.startsWith('/admin')
  ) {
    return null
  }

  const selected = compareIds.map((id) => products.find((p) => p.id === id)).filter(Boolean)

  return (
    <div className="tg-compare-bar" role="region" aria-label="Product Comparison">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Scale size={17} color="#717fe0" />
        <span style={{ fontSize: 13, fontWeight: 600 }}>Compare ({selected.length}/4)</span>
      </div>

      <div style={{ display: 'flex', gap: 6 }}>
        {selected.map((p) => (
          <img
            key={p.id}
            src={p.image}
            alt={p.name}
            title={p.name}
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid #717fe0',
            }}
          />
        ))}
      </div>

      <Link
        to="/compare"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          background: '#717fe0',
          color: '#ffffff',
          padding: '6px 14px',
          borderRadius: 20,
          fontSize: 12.5,
          fontWeight: 600,
        }}
      >
        Compare Now <ArrowRight size={13} />
      </Link>

      <button
        type="button"
        onClick={clearCompare}
        style={{ color: '#94a3b8', display: 'flex', alignItems: 'center' }}
        title="Clear comparison"
      >
        <X size={16} />
      </button>
    </div>
  )
}

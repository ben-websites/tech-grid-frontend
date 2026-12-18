import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, ArrowRight, PackageSearch, Tag } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice, getEffectivePrice } from '../utils/format'
import { CATEGORIES } from '../data/pakistanProducts'

export default function SearchModal() {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const { searchModalOpen, setSearchModalOpen, products, orders, currency, settings } = useStore()
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (searchModalOpen) {
      setTimeout(() => inputRef.current?.focus(), 60)
    } else {
      setQuery('')
    }
  }, [searchModalOpen])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSearchModalOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setSearchModalOpen])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { products: products.slice(0, 6), matchedOrders: [], isPopular: true }

    const matchedProducts = products.filter((p) => {
      const specsText = p.specs ? Object.values(p.specs).join(' ') : ''
      const haystack = [
        p.name,
        p.brand,
        p.category,
        p.sku,
        p.description,
        ...(p.tags || []),
        ...(p.colors || []),
        ...(p.variants || []),
        specsText,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })

    const matchedOrders = orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        (o.trackingNumber || '').toLowerCase().includes(q)
    )

    return { products: matchedProducts.slice(0, 8), matchedOrders, isPopular: false, totalCount: matchedProducts.length }
  }, [query, products, orders])

  if (!searchModalOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const q = query.trim()
    setSearchModalOpen(false)
    if (q.toUpperCase().startsWith('TG-')) {
      navigate(`/track-order?id=${encodeURIComponent(q)}`)
      return
    }
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2500,
        background: 'rgba(255, 255, 255, 0.97)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '64px 20px 32px',
        overflowY: 'auto',
      }}
    >
      <div style={{ width: '100%', maxWidth: 880 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#f2f2f2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#222',
            }}
            aria-label="Close search"
          >
            <X size={22} />
          </button>
        </div>

        {/* Coza Search Bar */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            alignItems: 'center',
            border: '2px solid #e6e6e6',
            background: '#fff',
            height: 76,
            padding: '0 22px',
            borderRadius: 4,
            boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
          }}
        >
          <Search size={26} color="#333" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search laptops, iPhone PTA, RTX 4070, 165Hz monitor, SKU, or Order ID..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: 20,
              fontWeight: 300,
              color: '#222',
              padding: '0 18px',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{ color: '#999', marginRight: 12 }}
            >
              <X size={18} />
            </button>
          )}
          <button type="submit" className="coza-btn coza-btn-primary coza-btn-sm">
            Search
          </button>
        </form>

        {/* Quick Category Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
          {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="tg-tag-pill"
              onClick={() => {
                setSearchModalOpen(false)
                navigate(`/shop?category=${cat.id}`)
              }}
            >
              <Tag size={11} style={{ marginRight: 5, display: 'inline' }} />
              {cat.label}
            </button>
          ))}
          <button
            type="button"
            className="tg-tag-pill"
            style={{ borderColor: '#e65540', color: '#e65540' }}
            onClick={() => {
              setSearchModalOpen(false)
              navigate('/shop?sale=1')
            }}
          >
            Flash Deals (Up to 70% OFF)
          </button>
        </div>

        {/* Matched Order ID shortcut */}
        {results.matchedOrders.length > 0 && (
          <div style={{ marginTop: 22 }}>
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#717fe0', marginBottom: 10 }}>
              Matching Orders
            </div>
            {results.matchedOrders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => {
                  setSearchModalOpen(false)
                  navigate(`/track-order?id=${ord.id}`)
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  border: '1px solid #e6e6e6',
                  borderRadius: 6,
                  marginBottom: 8,
                  background: '#f8f9ff',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600, color: '#222' }}>
                  <PackageSearch size={18} color="#717fe0" />
                  Order {ord.id} — {ord.status}
                </span>
                <span style={{ fontSize: 13, color: '#717fe0' }}>Track Order &rarr;</span>
              </button>
            ))}
          </div>
        )}

        {/* Instant Product Results */}
        <div style={{ marginTop: 28 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>
              {results.isPopular
                ? 'Trending Tech in Pakistan'
                : `Found ${results.totalCount} matching product${results.totalCount === 1 ? '' : 's'}`}
            </span>
            {!results.isPopular && results.totalCount > 0 && (
              <button
                type="button"
                onClick={handleSubmit}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#717fe0',
                }}
              >
                View all results <ArrowRight size={15} />
              </button>
            )}
          </div>

          {results.products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: '#888' }}>
              No tech products matched &ldquo;{query}&rdquo;. Try searching for MacBook, Samsung, RTX, Monitor, or SSD.
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: 14,
              }}
            >
              {results.products.map((p) => {
                const eff = getEffectivePrice(p)
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSearchModalOpen(false)
                      navigate(`/product/${p.id}`)
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 10,
                      border: '1px solid #ececec',
                      borderRadius: 6,
                      background: '#ffffff',
                      textAlign: 'left',
                      transition: 'border-color 0.2s',
                    }}
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      style={{ width: 62, height: 62, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase' }}>
                        {p.brand}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: '#222',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {p.name}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: p.onSale ? '#e65540' : '#717fe0', marginTop: 2 }}>
                        {formatPrice(eff, currency, settings.usdRate)}
                        {p.onSale && (
                          <span
                            style={{
                              marginLeft: 6,
                              fontSize: 11,
                              color: '#999',
                              textDecoration: 'line-through',
                              fontWeight: 400,
                            }}
                          >
                            {formatPrice(p.price, currency, settings.usdRate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Scale, X, ShoppingCart, Star, CheckCircle2, Trash2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice, getEffectivePrice } from '../utils/format'
import PageBanner from '../components/PageBanner'
import { swalConfirm } from '../utils/alerts'

export default function ComparePage() {
  const {
    products,
    compareIds,
    toggleCompare,
    clearCompare,
    addToCart,
    currency,
    settings,
  } = useStore()

  const items = useMemo(
    () => compareIds.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [compareIds, products]
  )

  const allSpecKeys = useMemo(() => {
    const set = new Set()
    items.forEach((p) => {
      Object.keys(p.specs || {}).forEach((k) => set.add(k))
    })
    return Array.from(set)
  }, [items])

  const handleClear = async () => {
    const ok = await swalConfirm({
      title: 'Clear Comparison List?',
      text: 'This will remove all products from your side-by-side spec table.',
      confirmText: 'Clear All',
      danger: true,
    })
    if (ok) clearCompare()
  }

  return (
    <div style={{ paddingBottom: 72 }}>
      <PageBanner
        preset="compare"
        badge="Hardware Spec Compare"
        title="Compare Tech Side-by-Side"
        subtitle="Compare processors, displays, PTA status, warranties, and real-time PKR pricing across up to 4 products."
        crumbs={[{ label: 'Compare Products' }]}
      />

      <div className="tg-container" style={{ paddingTop: 42 }}>
        {items.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '74px 20px',
              border: '1px solid #e6e6e6',
              borderRadius: 8,
            }}
          >
            <Scale size={48} color="#cbd5e1" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ fontSize: 22, color: '#222', marginBottom: 8 }}>
              No Products Selected for Comparison
            </h3>
            <p style={{ fontSize: 14, color: '#666', marginBottom: 24, maxWidth: 460, marginInline: 'auto' }}>
              Click the scale icon on any laptop, smartphone, monitor, CPU, or accessory card to compare specifications side-by-side.
            </p>
            <Link to="/shop" className="coza-btn coza-btn-primary">
              Browse Tech Catalog
            </Link>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: 14, color: '#555' }}>
                Comparing <strong>{items.length}</strong> of 4 maximum products
              </span>
              <button
                type="button"
                onClick={handleClear}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#e65540',
                }}
              >
                <Trash2 size={15} /> Clear Comparison
              </button>
            </div>

            <div style={{ overflowX: 'auto', border: '1px solid #e5e9f2', borderRadius: 8 }}>
              <table className="tg-admin-table" style={{ minWidth: 680, background: '#fff' }}>
                <thead>
                  <tr>
                    <th style={{ width: 190 }}>Specification</th>
                    {items.map((p) => (
                      <th key={p.id} style={{ minWidth: 220, verticalAlign: 'top', textTransform: 'none' }}>
                        <div style={{ position: 'relative', paddingTop: 6 }}>
                          <button
                            type="button"
                            onClick={() => toggleCompare(p)}
                            title="Remove"
                            style={{
                              position: 'absolute',
                              top: 0,
                              right: 0,
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              background: '#f1f5f9',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <X size={13} />
                          </button>
                          <img
                            src={p.image}
                            alt={p.name}
                            style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 6, marginBottom: 10 }}
                          />
                          <Link
                            to={`/product/${p.id}`}
                            style={{ fontSize: 14, fontWeight: 700, color: '#222', display: 'block', lineHeight: 1.35 }}
                          >
                            {p.name}
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#333' }}>Live Price</td>
                    {items.map((p) => (
                      <td key={p.id}>
                        <div style={{ fontSize: 16, fontWeight: 700, color: p.onSale ? '#e65540' : '#222' }}>
                          {formatPrice(getEffectivePrice(p), currency, settings.usdRate)}
                        </div>
                        {p.onSale && (
                          <div style={{ fontSize: 12, color: '#999', textDecoration: 'line-through' }}>
                            {formatPrice(p.price, currency, settings.usdRate)} (-{p.discountPercent}%)
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#333' }}>Brand &amp; SKU</td>
                    {items.map((p) => (
                      <td key={p.id}>
                        <strong>{p.brand}</strong> &bull; {p.sku}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#333' }}>Rating</td>
                    {items.map((p) => (
                      <td key={p.id}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                          <Star size={14} fill="#f59e0b" color="#f59e0b" />
                          {p.rating || 4.8} ({p.reviewCount || 0})
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#333' }}>Availability</td>
                    {items.map((p) => (
                      <td key={p.id}>
                        <span
                          style={{
                            fontWeight: 600,
                            color: p.stock <= 0 ? '#e65540' : '#00ad5f',
                          }}
                        >
                          {p.stock <= 0 ? 'Out of Stock' : `In Stock (${p.stock} units)`}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#333' }}>PTA Status</td>
                    {items.map((p) => (
                      <td key={p.id}>
                        {p.ptaApproved ? (
                          <span style={{ color: '#00ad5f', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <CheckCircle2 size={14} /> Official PTA Approved
                          </span>
                        ) : (
                          <span style={{ color: '#888' }}>N/A (Non-SIM Device)</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: '#333' }}>Warranty</td>
                    {items.map((p) => (
                      <td key={p.id}>{p.warranty || '1 Year Official Warranty'}</td>
                    ))}
                  </tr>

                  {allSpecKeys.map((key) => (
                    <tr key={key}>
                      <td style={{ fontWeight: 600, color: '#333' }}>{key}</td>
                      {items.map((p) => (
                        <td key={p.id}>{p.specs?.[key] || '—'}</td>
                      ))}
                    </tr>
                  ))}

                  <tr>
                    <td style={{ fontWeight: 600, color: '#333' }}>Action</td>
                    {items.map((p) => (
                      <td key={p.id}>
                        <button
                          type="button"
                          disabled={p.stock <= 0}
                          onClick={() => addToCart(p, { quantity: 1 })}
                          className="coza-btn coza-btn-primary coza-btn-sm"
                          style={{ width: '100%' }}
                        >
                          <ShoppingCart size={14} /> {p.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

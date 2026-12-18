import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { X, Plus, Minus, Heart, ShieldCheck, Truck, Globe, ExternalLink } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice, getEffectivePrice } from '../utils/format'

export default function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    wishlist,
    toggleWishlist,
    currency,
    settings,
  } = useStore()

  const [activeImg, setActiveImg] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedVariant, setSelectedVariant] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    if (quickViewProduct) {
      setActiveImg(quickViewProduct.image)
      setSelectedColor(quickViewProduct.colors?.[0] || 'Standard')
      setSelectedVariant(quickViewProduct.variants?.[0] || 'Standard')
      setQty(1)
    }
  }, [quickViewProduct])

  if (!quickViewProduct) return null

  const gallery =
    quickViewProduct.images && quickViewProduct.images.length > 0
      ? quickViewProduct.images
      : [quickViewProduct.image]
  const effectivePrice = getEffectivePrice(quickViewProduct)
  const isWished = wishlist.includes(quickViewProduct.id)

  return (
    <div className="tg-backdrop" onClick={() => setQuickViewProduct(null)}>
      <div className="tg-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="tg-modal-close"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close Quick View"
        >
          <X size={20} />
        </button>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 34,
            alignItems: 'start',
          }}
        >
          {/* Left Gallery */}
          <div>
            <div
              style={{
                position: 'relative',
                aspectRatio: '4 / 3.8',
                background: '#f6f7f9',
                borderRadius: 4,
                overflow: 'hidden',
                marginBottom: 12,
              }}
            >
              <img
                src={activeImg || quickViewProduct.image}
                alt={quickViewProduct.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {quickViewProduct.onSale && (
                <span
                  className="tg-badge tg-badge-sale"
                  style={{ position: 'absolute', top: 14, left: 14, fontSize: 12, padding: '4px 12px' }}
                >
                  FLASH SALE -{quickViewProduct.discountPercent}%
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div style={{ display: 'flex', gap: 10 }}>
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImg(imgUrl)}
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 4,
                      overflow: 'hidden',
                      border: activeImg === imgUrl ? '2px solid #717fe0' : '1px solid #e6e6e6',
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`View ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Product Controls */}
          <div>
            <div style={{ fontSize: 12, color: '#717fe0', fontWeight: 600, textTransform: 'uppercase' }}>
              {quickViewProduct.brand} &bull; SKU: {quickViewProduct.sku}
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 600, color: '#222', margin: '6px 0 10px' }}>
              {quickViewProduct.name}
            </h3>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 14 }}>
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: quickViewProduct.onSale ? '#e65540' : '#222',
                }}
              >
                {formatPrice(effectivePrice, currency, settings.usdRate)}
              </span>
              {quickViewProduct.onSale && (
                <span style={{ fontSize: 15, color: '#999', textDecoration: 'line-through' }}>
                  {formatPrice(quickViewProduct.price, currency, settings.usdRate)}
                </span>
              )}
            </div>

            <p style={{ fontSize: 13.5, color: '#666', marginBottom: 20 }}>
              {quickViewProduct.description}
            </p>

            {/* Variant & Color Selects */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 22 }}>
              {quickViewProduct.variants?.length > 0 && (
                <div>
                  <label className="tg-label">Configuration / Variant</label>
                  <select
                    className="tg-select"
                    value={selectedVariant}
                    onChange={(e) => setSelectedVariant(e.target.value)}
                  >
                    {quickViewProduct.variants.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {quickViewProduct.colors?.length > 0 && (
                <div>
                  <label className="tg-label">Color / Finish</label>
                  <select
                    className="tg-select"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                  >
                    {quickViewProduct.colors.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Qty + Add to Cart */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 20 }}>
              <div className="tg-qty-stepper">
                <button
                  type="button"
                  className="tg-qty-btn"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={14} />
                </button>
                <span className="tg-qty-val">{qty}</span>
                <button
                  type="button"
                  className="tg-qty-btn"
                  onClick={() => setQty((q) => Math.min(quickViewProduct.stock || 99, q + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                disabled={(quickViewProduct.stock ?? 0) <= 0}
                className="coza-btn coza-btn-primary"
                onClick={() => {
                  const ok = addToCart(quickViewProduct, {
                    quantity: qty,
                    color: selectedColor,
                    variant: selectedVariant,
                  })
                  if (ok) setQuickViewProduct(null)
                }}
              >
                {(quickViewProduct.stock ?? 0) <= 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct)}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  border: '1px solid #e6e6e6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isWished ? '#e65540' : '#666',
                }}
                title="Add to Wishlist"
              >
                <Heart size={18} fill={isWished ? '#e65540' : 'none'} />
              </button>
            </div>

            {/* Trust badges */}
            <div
              style={{
                borderTop: '1px solid #f0f0f0',
                paddingTop: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
                fontSize: 12.5,
                color: '#555',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Truck size={15} color="#00ad5f" />
                <span>In-Stock Pakistan (1–3 Day TCS/Leopards COD)</span>
              </div>
              {quickViewProduct.internationalShipping && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Globe size={15} color="#717fe0" />
                  <span>International Worldwide Shipping Available (DHL Express)</span>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={15} color="#717fe0" />
                <span>{quickViewProduct.warranty || 'Official TechGrid Warranty'}</span>
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              <Link
                to={`/product/${quickViewProduct.id}`}
                onClick={() => setQuickViewProduct(null)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#717fe0',
                }}
              >
                View Full Technical Specifications &amp; Reviews <ExternalLink size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

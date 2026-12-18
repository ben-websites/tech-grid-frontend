import { Link } from 'react-router-dom'
import { Heart, Globe, ShoppingCart, AlertTriangle, Scale } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice, getEffectivePrice } from '../utils/format'

export default function ProductCard({ product }) {
  const {
    currency,
    settings,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    setQuickViewProduct,
    addToCart,
  } = useStore()

  const isWished = wishlist.includes(product.id)
  const isCompared = compareIds.includes(product.id)
  const effectivePrice = getEffectivePrice(product)
  const lowThreshold = settings.lowStockThreshold ?? 5
  const isOutOfStock = (product.stock ?? 0) <= 0
  const isLowStock = !isOutOfStock && (product.stock ?? 0) <= lowThreshold

  return (
    <article className="tg-product-card">
      <div className={`tg-product-pic ${isOutOfStock ? 'is-oos' : ''}`}>
        <div className="tg-product-badges">
          {isOutOfStock && <span className="tg-badge tg-badge-oos">Out of Stock</span>}
          {!isOutOfStock && product.onSale && product.discountPercent > 0 && (
            <span className="tg-badge tg-badge-sale">-{product.discountPercent}% OFF</span>
          )}
          {isLowStock && (
            <span className="tg-badge tg-badge-low">
              <AlertTriangle size={10} /> Only {product.stock} left
            </span>
          )}
          {product.ptaApproved && <span className="tg-badge tg-badge-pta">PTA Approved</span>}
          {!product.onSale && !isOutOfStock && !isLowStock && product.isNew && (
            <span className="tg-badge tg-badge-new">NEW</span>
          )}
          {product.internationalShipping && (
            <span className="tg-badge tg-badge-intl">
              <Globe size={10} /> PK &amp; Intl
            </span>
          )}
        </div>

        {/* Compare Specs corner toggle */}
        <button
          type="button"
          onClick={() => toggleCompare(product)}
          title={isCompared ? 'Remove from Compare' : 'Compare Specs'}
          aria-label="Compare specs"
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 4,
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: isCompared ? '#717fe0' : 'rgba(255,255,255,0.92)',
            color: isCompared ? '#ffffff' : '#333333',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            transition: 'all 0.25s ease',
          }}
        >
          <Scale size={14} />
        </button>

        <Link to={`/product/${product.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'
            }}
          />
        </Link>

        <button
          type="button"
          className="tg-quickview-btn"
          onClick={() => setQuickViewProduct(product)}
        >
          Quick View
        </button>
      </div>

      <div className="tg-product-info">
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="tg-product-brand">
            {product.brand} &bull;{' '}
            {isOutOfStock ? (
              <span style={{ color: '#e65540', fontWeight: 600 }}>Out of Stock</span>
            ) : isLowStock ? (
              <span style={{ color: '#d97706', fontWeight: 600 }}>Low Stock ({product.stock})</span>
            ) : (
              <span>In Stock PK</span>
            )}
          </div>
          <Link to={`/product/${product.id}`} className="tg-product-name">
            {product.name}
          </Link>
          <div className="tg-price-row">
            <span className={`tg-price-now ${product.onSale ? 'is-sale' : ''}`}>
              {formatPrice(effectivePrice, currency, settings.usdRate)}
            </span>
            {product.onSale && product.discountPercent > 0 && (
              <span className="tg-price-old">
                {formatPrice(product.price, currency, settings.usdRate)}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
          <button
            type="button"
            className={`tg-wish-btn ${isWished ? 'active' : ''}`}
            onClick={() => toggleWishlist(product)}
            title={isWished ? 'Remove from Wishlist' : 'Add to Wishlist'}
            aria-label="Toggle wishlist"
          >
            <Heart size={18} fill={isWished ? '#e65540' : 'none'} />
          </button>
          <button
            type="button"
            className="tg-card-cart-btn"
            disabled={isOutOfStock}
            onClick={() => addToCart(product, { quantity: 1 })}
            title={isOutOfStock ? 'Currently Out of Stock' : 'Add to Cart'}
            aria-label="Add to Cart"
          >
            <ShoppingCart size={14} />
          </button>
        </div>
      </div>
    </article>
  )
}

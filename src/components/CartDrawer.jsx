import { Link, useNavigate } from 'react-router-dom'
import { X, Trash2, Lock, ShoppingBag, Plus, Minus, Truck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/format'
import { swalConfirm } from '../utils/alerts'

export default function CartDrawer() {
  const navigate = useNavigate()
  const { user, openAuthModal } = useAuth()
  const {
    cart,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    currency,
    settings,
  } = useStore()

  if (!cartDrawerOpen) return null

  const threshold = Number(settings.freeShippingThreshold) || 15000
  const remaining = Math.max(0, threshold - cartSubtotal)
  const pct = Math.min(100, Math.round((cartSubtotal / threshold) * 100))

  const handleRemove = async (item) => {
    const ok = await swalConfirm({
      title: 'Remove Item?',
      text: `Remove "${item.name}" from your shopping cart?`,
      confirmText: 'Remove',
      icon: 'warning',
      danger: true,
    })
    if (ok) removeFromCart(item.key)
  }

  return (
    <div className="tg-drawer-backdrop" onClick={() => setCartDrawerOpen(false)}>
      <aside className="tg-cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 18,
            borderBottom: '1px solid #ececec',
            marginBottom: 16,
          }}
        >
          <span style={{ fontSize: 18, fontWeight: 700, textTransform: 'uppercase', color: '#222' }}>
            Your Cart
          </span>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            style={{ color: '#333', padding: 4 }}
            aria-label="Close cart"
          >
            <X size={24} />
          </button>
        </div>

        {!user ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: 14,
              padding: '0 12px',
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#f0f2ff',
                color: '#717fe0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lock size={28} />
            </div>
            <h4 style={{ fontSize: 17, fontWeight: 600, color: '#222' }}>Sign In Required</h4>
            <p style={{ fontSize: 13, color: '#777' }}>
              Please sign in or create a TechGrid account to add tech products to your cart and place orders.
            </p>
            <button
              type="button"
              className="coza-btn coza-btn-primary coza-btn-sm"
              onClick={() => {
                setCartDrawerOpen(false)
                openAuthModal('login', 'Sign in to access your shopping cart.')
              }}
            >
              Sign In / Get Started
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: 14,
            }}
          >
            <ShoppingBag size={46} color="#cccccc" />
            <p style={{ fontSize: 14, color: '#777' }}>Your TechGrid cart is currently empty.</p>
            <button
              type="button"
              className="coza-btn coza-btn-dark coza-btn-sm"
              onClick={() => {
                setCartDrawerOpen(false)
                navigate('/shop')
              }}
            >
              Browse Tech Store
            </button>
          </div>
        ) : (
          <>
            {/* Free Shipping Progress Meter */}
            <div
              style={{
                background: remaining === 0 ? '#f0fdf4' : '#f8f9ff',
                border: `1px solid ${remaining === 0 ? '#bbf7d0' : '#e0e4ff'}`,
                borderRadius: 8,
                padding: '10px 12px',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 600, color: remaining === 0 ? '#15803d' : '#334155', marginBottom: 6 }}>
                <Truck size={14} color={remaining === 0 ? '#15803d' : '#717fe0'} />
                {remaining === 0
                  ? 'You unlocked FREE Pakistan Shipping!'
                  : `Add ${formatPrice(remaining, currency, settings.usdRate)} more for FREE PK Shipping`}
              </div>
              <div style={{ height: 6, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: remaining === 0 ? '#00ad5f' : '#717fe0',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
              {cart.map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    gap: 14,
                    marginBottom: 18,
                    paddingBottom: 16,
                    borderBottom: '1px solid #f2f2f2',
                  }}
                >
                  <Link
                    to={`/product/${item.productId}`}
                    onClick={() => setCartDrawerOpen(false)}
                    style={{
                      width: 66,
                      height: 76,
                      borderRadius: 4,
                      overflow: 'hidden',
                      flexShrink: 0,
                      background: '#f6f7f9',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Link>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link
                      to={`/product/${item.productId}`}
                      onClick={() => setCartDrawerOpen(false)}
                      style={{
                        fontSize: 13.5,
                        fontWeight: 500,
                        color: '#333',
                        display: 'block',
                        marginBottom: 3,
                        lineHeight: 1.35,
                      }}
                    >
                      {item.name}
                    </Link>
                    <div style={{ fontSize: 11.5, color: '#888', marginBottom: 6 }}>
                      {item.variant} &bull; {item.color}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#222' }}>
                        {item.quantity} &times; {formatPrice(item.price, currency, settings.usdRate)}
                      </span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          style={{
                            width: 24,
                            height: 24,
                            border: '1px solid #e0e0e0',
                            borderRadius: 3,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Minus size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          style={{
                            width: 24,
                            height: 24,
                            border: '1px solid #e0e0e0',
                            borderRadius: 3,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          style={{ color: '#e65540', marginLeft: 4 }}
                          title="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid #ececec', paddingTop: 18 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 17,
                  fontWeight: 600,
                  color: '#222',
                  marginBottom: 18,
                }}
              >
                <span>Subtotal:</span>
                <span>{formatPrice(cartSubtotal, currency, settings.usdRate)}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  className="coza-btn coza-btn-dark coza-btn-sm"
                  style={{ padding: '0 10px' }}
                  onClick={() => {
                    setCartDrawerOpen(false)
                    navigate('/cart')
                  }}
                >
                  View Cart
                </button>
                <button
                  type="button"
                  className="coza-btn coza-btn-primary coza-btn-sm"
                  style={{ padding: '0 10px' }}
                  onClick={() => {
                    setCartDrawerOpen(false)
                    navigate('/checkout')
                  }}
                >
                  Check Out
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

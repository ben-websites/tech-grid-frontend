import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Minus, Trash2, Lock, ShoppingBag, Tag, ArrowRight, Truck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/format'
import { SHIPPING_COUNTRIES } from '../data/pakistanProducts'
import PageBanner from '../components/PageBanner'
import { swalConfirm } from '../utils/alerts'

export default function CartPage() {
  const navigate = useNavigate()
  const { user, openAuthModal } = useAuth()
  const {
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    validateCoupon,
    coupons,
    currency,
    settings,
    showToast,
  } = useStore()

  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [estCountry, setEstCountry] = useState('Pakistan')

  const countryObj =
    SHIPPING_COUNTRIES.find((c) => c.name === estCountry) || SHIPPING_COUNTRIES[0]
  const threshold = Number(settings.freeShippingThreshold) || 15000
  const estShipping =
    countryObj.domestic && cartSubtotal >= threshold ? 0 : countryObj.shippingPKR

  const discount = appliedCoupon
    ? appliedCoupon.type === 'percent'
      ? Math.round((cartSubtotal * appliedCoupon.value) / 100)
      : Math.min(cartSubtotal, appliedCoupon.value)
    : 0

  const total = Math.max(0, cartSubtotal - discount + (cart.length > 0 ? estShipping : 0))
  const freeShipRemaining = Math.max(0, threshold - cartSubtotal)
  const freeShipPct = Math.min(100, Math.round((cartSubtotal / threshold) * 100))

  const handleApplyCoupon = (e) => {
    e.preventDefault()
    const check = validateCoupon(couponInput, cartSubtotal)
    if (!check.valid) {
      showToast(check.message, 'warning')
      return
    }
    setAppliedCoupon(check.coupon)
    showToast(`Promo code ${check.coupon.code} applied!`, 'success')
  }

  const handleRemoveItem = async (item) => {
    const ok = await swalConfirm({
      title: 'Remove Product?',
      text: `Remove "${item.name}" from your cart?`,
      confirmText: 'Yes, Remove',
      icon: 'warning',
      danger: true,
    })
    if (ok) removeFromCart(item.key)
  }

  const handleClearCart = async () => {
    const ok = await swalConfirm({
      title: 'Clear Entire Cart?',
      text: 'All items in your shopping cart will be removed.',
      confirmText: 'Clear Cart',
      icon: 'warning',
      danger: true,
    })
    if (ok) {
      clearCart()
      showToast('Shopping cart cleared', 'info')
    }
  }

  if (!user) {
    return (
      <div>
        <PageBanner
          preset="cart"
          badge="Shopping Bag"
          title="Shopping Cart"
          subtitle="Sign in to sync your TechGrid cart, apply promo codes, and complete checkout."
          crumbs={[{ label: 'Shopping Cart' }]}
        />
        <div className="tg-container" style={{ padding: '72px 20px', textAlign: 'center', maxWidth: 540 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: '#f0f2ff',
              color: '#717fe0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
            }}
          >
            <Lock size={32} />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#222', marginBottom: 10 }}>
            Sign In to Access Your Shopping Cart
          </h2>
          <p style={{ fontSize: 14, color: '#666', marginBottom: 26 }}>
            Please sign in or create an account before adding items to your cart or checking out.
          </p>
          <button
            type="button"
            className="coza-btn coza-btn-primary"
            onClick={() => openAuthModal('login', 'Sign in to view your shopping cart.')}
          >
            Sign In / Get Started
          </button>
        </div>
      </div>
    )
  }

  const activePromoHint = coupons.filter((c) => c.active).slice(0, 3).map((c) => c.code).join(', ')

  return (
    <div style={{ paddingBottom: 60 }}>
      <PageBanner
        preset="cart"
        badge="Shopping Bag"
        title="Your Shopping Cart"
        subtitle="Review items, apply live promo codes, and calculate Pakistan or International shipping."
        crumbs={[{ label: 'Shopping Cart' }]}
      />

      <div className="tg-container" style={{ paddingTop: 42 }}>
        {cart.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '80px 20px',
              border: '1px solid #e6e6e6',
              borderRadius: 8,
            }}
          >
            <ShoppingBag size={52} color="#ccc" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ fontSize: 22, color: '#222', marginBottom: 8 }}>Your Cart is Empty</h3>
            <p style={{ fontSize: 14, color: '#777', marginBottom: 24 }}>
              Explore laptops, PTA-approved smartphones, monitors, CPUs &amp; accessories.
            </p>
            <Link to="/shop" className="coza-btn coza-btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Free Shipping Progress Bar */}
            <div
              style={{
                background: freeShipRemaining === 0 ? '#f0fdf4' : '#f8f9ff',
                border: `1px solid ${freeShipRemaining === 0 ? '#bbf7d0' : '#dde3ff'}`,
                borderRadius: 8,
                padding: '14px 20px',
                marginBottom: 26,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600, color: freeShipRemaining === 0 ? '#15803d' : '#1e293b' }}>
                  <Truck size={17} color={freeShipRemaining === 0 ? '#15803d' : '#717fe0'} />
                  {freeShipRemaining === 0
                    ? 'Congratulations! You unlocked FREE Standard Shipping across Pakistan.'
                    : `Add ${formatPrice(freeShipRemaining, currency, settings.usdRate)} more to unlock FREE Pakistan Shipping!`}
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#717fe0' }}>{freeShipPct}%</span>
              </div>
              <div style={{ height: 7, background: '#e2e8f0', borderRadius: 6, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${freeShipPct}%`,
                    height: '100%',
                    background: freeShipRemaining === 0 ? '#00ad5f' : '#717fe0',
                    transition: 'width 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </div>
            </div>

            <div className="tg-cart-layout">
              <div style={{ minWidth: 0 }}>
                <div style={{ border: '1px solid #e6e6e6', borderRadius: 6, overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                  <table className="tg-admin-table" style={{ minWidth: 560 }}>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {cart.map((item) => (
                        <tr key={item.key}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                              <img
                                src={item.image}
                                alt={item.name}
                                style={{
                                  width: 64,
                                  height: 70,
                                  objectFit: 'cover',
                                  borderRadius: 4,
                                  flexShrink: 0,
                                }}
                              />
                              <div>
                                <Link
                                  to={`/product/${item.productId}`}
                                  style={{ fontWeight: 600, color: '#222', fontSize: 13.5 }}
                                >
                                  {item.name}
                                </Link>
                                <div style={{ fontSize: 12, color: '#888' }}>
                                  {item.variant} &bull; {item.color}
                                </div>
                                {item.onSale && (
                                  <span style={{ fontSize: 11, color: '#e65540', fontWeight: 600 }}>
                                    Flash Sale -{item.discountPercent}% applied
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', fontWeight: 500 }}>
                            {formatPrice(item.price, currency, settings.usdRate)}
                          </td>
                          <td>
                            <div className="tg-qty-stepper" style={{ height: 36 }}>
                              <button
                                type="button"
                                className="tg-qty-btn"
                                style={{ width: 32 }}
                                onClick={() => updateCartQty(item.key, item.quantity - 1)}
                              >
                                <Minus size={13} />
                              </button>
                              <span className="tg-qty-val" style={{ width: 38 }}>
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                className="tg-qty-btn"
                                style={{ width: 32 }}
                                onClick={() => updateCartQty(item.key, item.quantity + 1)}
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', fontWeight: 600, color: '#222' }}>
                            {formatPrice(item.price * item.quantity, currency, settings.usdRate)}
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item)}
                              style={{ color: '#e65540' }}
                              title="Remove"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <form
                    onSubmit={handleApplyCoupon}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 10,
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '18px 20px',
                      borderTop: '1px solid #e6e6e6',
                      background: '#fafafa',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, flex: 1 }}>
                      <input
                        className="tg-input"
                        style={{ maxWidth: 240, borderRadius: 22 }}
                        placeholder={activePromoHint ? `Promo (${activePromoHint})` : 'Enter Promo Code'}
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                      />
                      <button type="submit" className="coza-btn coza-btn-light coza-btn-sm">
                        <Tag size={14} /> Apply Coupon
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearCart}
                      style={{ fontSize: 12.5, fontWeight: 600, color: '#e65540' }}
                    >
                      Clear Cart
                    </button>
                  </form>
                </div>
              </div>

              {/* Cart Totals Box */}
              <div
                style={{
                  border: '1px solid #e6e6e6',
                  padding: '30px 32px',
                  borderRadius: 6,
                  maxWidth: 440,
                  width: '100%',
                  marginLeft: 'auto',
                }}
              >
                <h3
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#222',
                    marginBottom: 22,
                  }}
                >
                  Cart Totals
                </h3>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingBottom: 14,
                    borderBottom: '1px dashed #d9d9d9',
                    marginBottom: 16,
                    fontSize: 15,
                  }}
                >
                  <span style={{ color: '#333', fontWeight: 500 }}>Subtotal:</span>
                  <span style={{ fontWeight: 600, color: '#222' }}>
                    {formatPrice(cartSubtotal, currency, settings.usdRate)}
                  </span>
                </div>

                {appliedCoupon && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      paddingBottom: 12,
                      marginBottom: 14,
                      fontSize: 14,
                      color: '#00ad5f',
                    }}
                  >
                    <span>Coupon ({appliedCoupon.code}):</span>
                    <strong>-{formatPrice(discount, currency, settings.usdRate)}</strong>
                  </div>
                )}

                <div
                  style={{
                    paddingBottom: 18,
                    borderBottom: '1px dashed #d9d9d9',
                    marginBottom: 18,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#333', marginBottom: 8 }}>
                    Shipping Estimate
                  </div>
                  <select
                    className="tg-select"
                    value={estCountry}
                    onChange={(e) => setEstCountry(e.target.value)}
                    style={{ marginBottom: 8 }}
                  >
                    {SHIPPING_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.name} {c.domestic ? '(Domestic COD)' : '(International DHL)'}
                      </option>
                    ))}
                  </select>
                  <div style={{ fontSize: 12.5, color: '#777', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{countryObj.eta}</span>
                    <strong style={{ color: estShipping === 0 ? '#00ad5f' : '#222' }}>
                      {estShipping === 0 ? 'FREE' : formatPrice(estShipping, currency, settings.usdRate)}
                    </strong>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#222',
                    marginBottom: 24,
                  }}
                >
                  <span>Total:</span>
                  <span>{formatPrice(total, currency, settings.usdRate)}</span>
                </div>

                <button
                  type="button"
                  className="coza-btn coza-btn-dark"
                  style={{ width: '100%' }}
                  onClick={() =>
                    navigate('/checkout', {
                      state: {
                        couponCode: appliedCoupon?.code || '',
                        discountAmount: discount,
                        country: estCountry,
                      },
                    })
                  }
                >
                  Proceed to Checkout <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

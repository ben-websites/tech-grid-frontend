import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Lock,
  CreditCard,
  Banknote,
  Truck,
  Globe,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { PAKISTAN_CITIES, SHIPPING_COUNTRIES } from '../data/pakistanProducts'
import { formatPrice } from '../utils/format'
import PageBanner from '../components/PageBanner'
import { swalConfirm, swalSuccess } from '../utils/alerts'

function formatCardNumber(val) {
  return val
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(val) {
  const digits = val.replace(/\D/g, '').slice(0, 4)
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return digits
}

function detectCardBrand(num) {
  const clean = num.replace(/\s/g, '')
  if (clean.startsWith('4')) return 'VISA'
  if (/^5[1-5]/.test(clean)) return 'MASTERCARD'
  if (clean.startsWith('3')) return 'AMEX'
  return 'CARD'
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, openAuthModal } = useAuth()
  const { cart, cartSubtotal, currency, settings, placeOrder, showToast } = useStore()

  const preCouponCode = location.state?.couponCode || ''
  const preDiscount = location.state?.discountAmount || 0
  const preCountry = location.state?.country || 'Pakistan'

  const [fullName, setFullName] = useState(user?.displayName || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [country, setCountry] = useState(preCountry)
  const [city, setCity] = useState(user?.city && PAKISTAN_CITIES.includes(user.city) ? user.city : 'Karachi')
  const [customCity, setCustomCity] = useState('')
  const [address, setAddress] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [notes, setNotes] = useState('')

  const [shippingSpeed, setShippingSpeed] = useState('standard')
  const [paymentMethod, setPaymentMethod] = useState(preCountry === 'Pakistan' ? 'cod' : 'card')
  const [extendedWarranty, setExtendedWarranty] = useState(false)

  // Demo Card fields
  const [cardHolder, setCardHolder] = useState(user?.displayName || '')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')

  const [errors, setErrors] = useState({})
  const [processing, setProcessing] = useState(false)

  const countryObj = useMemo(
    () => SHIPPING_COUNTRIES.find((c) => c.name === country) || SHIPPING_COUNTRIES[0],
    [country]
  )

  const isPakistan = countryObj.domestic

  // Enforce card payment for international orders
  const effectivePaymentMethod = isPakistan ? paymentMethod : 'card'

  const shippingCost = useMemo(() => {
    if (isPakistan) {
      if (shippingSpeed === 'express') return countryObj.expressPKR
      return cartSubtotal >= settings.freeShippingThreshold ? 0 : countryObj.shippingPKR
    }
    return shippingSpeed === 'express' ? countryObj.expressPKR : countryObj.shippingPKR
  }, [isPakistan, shippingSpeed, countryObj, cartSubtotal, settings.freeShippingThreshold])

  const warrantyCost = extendedWarranty ? 3500 : 0
  const finalTotal = Math.max(0, cartSubtotal - preDiscount + shippingCost + warrantyCost)

  if (!user) {
    return (
      <div className="tg-container" style={{ padding: '90px 20px', textAlign: 'center', maxWidth: 520 }}>
        <Lock size={44} color="#717fe0" style={{ margin: '0 auto 14px' }} />
        <h2 style={{ fontSize: 25, fontWeight: 700, color: '#222', marginBottom: 10 }}>
          Sign In Required for Checkout
        </h2>
        <p style={{ fontSize: 14, color: '#666', marginBottom: 24 }}>
          Please sign in to your TechGrid account to complete your purchase and track your order.
        </p>
        <button
          type="button"
          className="coza-btn coza-btn-primary"
          onClick={() => openAuthModal('login', 'Sign in to proceed with checkout.')}
        >
          Sign In / Sign Up
        </button>
      </div>
    )
  }

  if (cart.length === 0) {
    return (
      <div className="tg-container" style={{ padding: '90px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 24, color: '#222', marginBottom: 10 }}>Your Cart is Empty</h2>
        <p style={{ color: '#777', marginBottom: 24 }}>Add tech products before checking out.</p>
        <Link to="/shop" className="coza-btn coza-btn-primary">
          Browse Products
        </Link>
      </div>
    )
  }

  const validate = () => {
    const e = {}
    if (fullName.trim().length < 3) e.fullName = 'Please enter your full name (min 3 characters).'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Please enter a valid email address.'
    const phoneDigits = phone.replace(/\D/g, '')
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      e.phone = 'Enter a valid Pakistan (03xx-xxxxxxx) or international phone number.'
    }
    const finalCity = isPakistan ? city : customCity.trim()
    if (!finalCity || finalCity.length < 2) e.city = 'Please enter your destination city.'
    if (address.trim().length < 8) e.address = 'Please enter your complete street / house address.'
    if (postalCode.trim().length < 4) e.postalCode = 'Enter a valid postal / ZIP code.'

    if (effectivePaymentMethod === 'card') {
      const digits = cardNumber.replace(/\s/g, '')
      if (cardHolder.trim().length < 3) e.cardHolder = 'Enter the cardholder name.'
      if (digits.length !== 16) e.cardNumber = 'Card number must be 16 digits.'
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        e.cardExpiry = 'Use MM/YY format (e.g. 08/28).'
      } else {
        const [mm, yy] = cardExpiry.split('/').map(Number)
        const now = new Date()
        const expDate = new Date(2000 + yy, mm, 0)
        if (expDate < now) e.cardExpiry = 'This card has expired.'
      }
      if (!/^\d{3,4}$/.test(cardCvv)) e.cardCvv = 'CVV must be 3 or 4 digits.'
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handlePlaceOrder = async (ev) => {
    ev.preventDefault()
    if (!validate()) {
      showToast('Please fix the highlighted checkout fields.', 'error')
      return
    }

    const confirmed = await swalConfirm({
      title: 'Confirm Your Order?',
      text: `Total payable: ${formatPrice(finalTotal, currency, settings.usdRate)} via ${
        effectivePaymentMethod === 'cod' ? 'Cash on Delivery (Pakistan)' : 'Credit / Debit Card'
      }.`,
      confirmText: effectivePaymentMethod === 'cod' ? 'Place COD Order' : 'Authorize & Pay',
      icon: 'question',
    })
    if (!confirmed) return

    setProcessing(true)
    if (effectivePaymentMethod === 'card') {
      await new Promise((r) => setTimeout(r, 1000))
    }

    const cleanDigits = cardNumber.replace(/\s/g, '')
    const order = await placeOrder({
      shipping: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country,
        city: isPakistan ? city : customCity.trim(),
        address: address.trim(),
        postalCode: postalCode.trim(),
        notes: notes.trim(),
      },
      shippingMethod: isPakistan
        ? shippingSpeed === 'express'
          ? 'Pakistan Express Courier (24h)'
          : 'Pakistan Standard Delivery (1–3 Days)'
        : shippingSpeed === 'express'
        ? 'DHL Priority Worldwide Express'
        : 'DHL Standard International Shipping',
      payment:
        effectivePaymentMethod === 'cod'
          ? {
              method: 'cod',
              status: 'Pending (Cash on Delivery)',
              reference: `COD-${Date.now().toString().slice(-6)}`,
            }
          : {
              method: 'card',
              status: 'Paid (Card Authorized)',
              cardBrand: detectCardBrand(cleanDigits),
              last4: cleanDigits.slice(-4),
              cardHolder: cardHolder.trim(),
              reference: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
            },
      couponCode: preCouponCode,
      discountAmount: preDiscount,
      warrantyAddon: warrantyCost,
      shippingCost,
    })

    setProcessing(false)
    if (order) {
      await swalSuccess({
        title: 'Order Confirmed!',
        html: `<div style="font-size:14px;color:#444;line-height:1.7">
          Thank you <strong>${order.customerName}</strong>!<br/>
          Order ID: <strong style="color:#717fe0">${order.id}</strong><br/>
          Tracking #: <strong>${order.trackingNumber}</strong><br/>
          Total: <strong>${formatPrice(order.total, currency, settings.usdRate)}</strong>
        </div>`,
        confirmText: 'Track My Order',
      })
      navigate(`/orders?placed=${order.id}`)
    }
  }

  const cardBrand = detectCardBrand(cardNumber)

  return (
    <div style={{ paddingBottom: 70 }}>
      <PageBanner
        preset="checkout"
        badge="Encrypted Checkout"
        title="Secure Checkout"
        subtitle="Verified Pakistan Cash on Delivery & Worldwide DHL Express Card Payments"
        crumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]}
      />

      <form onSubmit={handlePlaceOrder} className="tg-container" style={{ paddingTop: 36 }}>
        <div className="tg-checkout-layout">
          {/* Left: Shipping + Payment Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
            {/* Shipping Section */}
            <div className="tg-admin-card tg-pad-responsive">
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#222', marginBottom: 20 }}>
                1. Shipping &amp; Contact Information
              </h3>

              <div className="tg-form-grid-2">
                <div>
                  <label className="tg-label">Full Name *</label>
                  <input
                    className="tg-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Bilal Khan"
                  />
                  {errors.fullName && <div className="tg-field-error">{errors.fullName}</div>}
                </div>

                <div>
                  <label className="tg-label">Email Address *</label>
                  <input
                    className="tg-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="bilal@example.com"
                  />
                  {errors.email && <div className="tg-field-error">{errors.email}</div>}
                </div>

                <div>
                  <label className="tg-label">Phone / WhatsApp *</label>
                  <input
                    className="tg-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-1234567"
                  />
                  {errors.phone && <div className="tg-field-error">{errors.phone}</div>}
                </div>

                <div>
                  <label className="tg-label">Country / Region *</label>
                  <select
                    className="tg-select"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    {SHIPPING_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.name} {c.domestic ? '(Pakistan Domestic)' : '(International Shipping)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="tg-label">City *</label>
                  {isPakistan ? (
                    <select className="tg-select" value={city} onChange={(e) => setCity(e.target.value)}>
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="tg-input"
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder="e.g. Dubai, London, New York"
                    />
                  )}
                  {errors.city && <div className="tg-field-error">{errors.city}</div>}
                </div>

                <div>
                  <label className="tg-label">Postal / ZIP Code *</label>
                  <input
                    className="tg-input"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder={isPakistan ? 'e.g. 54000 / 75500' : 'e.g. SW1A 1AA'}
                  />
                  {errors.postalCode && <div className="tg-field-error">{errors.postalCode}</div>}
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <label className="tg-label">Complete Delivery Address *</label>
                <input
                  className="tg-input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat #, Street, Block / Sector, Landmark"
                />
                {errors.address && <div className="tg-field-error">{errors.address}</div>}
              </div>

              <div style={{ marginTop: 14 }}>
                <label className="tg-label">Order Notes (Optional)</label>
                <input
                  className="tg-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Call before delivery, office hours, etc."
                />
              </div>

              {/* Delivery Speed */}
              <div style={{ marginTop: 20 }}>
                <label className="tg-label">Delivery Option</label>
                <div className="tg-option-grid-2">
                  <button
                    type="button"
                    onClick={() => setShippingSpeed('standard')}
                    style={{
                      padding: 14,
                      borderRadius: 6,
                      border: shippingSpeed === 'standard' ? '2px solid #717fe0' : '1px solid #d9d9d9',
                      background: shippingSpeed === 'standard' ? '#f5f7ff' : '#fff',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: 13.5, color: '#222' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {isPakistan ? <Truck size={15} color="#717fe0" /> : <Globe size={15} color="#717fe0" />}
                        Standard
                      </span>
                      <span style={{ color: isPakistan && cartSubtotal >= settings.freeShippingThreshold ? '#00ad5f' : '#222' }}>
                        {isPakistan && cartSubtotal >= settings.freeShippingThreshold
                          ? 'FREE'
                          : formatPrice(countryObj.shippingPKR, currency, settings.usdRate)}
                      </span>
                    </div>
                    <div style={{ fontSize: 11.5, color: '#777', marginTop: 4 }}>{countryObj.eta}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShippingSpeed('express')}
                    style={{
                      padding: 14,
                      borderRadius: 6,
                      border: shippingSpeed === 'express' ? '2px solid #717fe0' : '1px solid #d9d9d9',
                      background: shippingSpeed === 'express' ? '#f5f7ff' : '#fff',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: 13.5, color: '#222' }}>
                      <span>Express Priority</span>
                      <span>{formatPrice(countryObj.expressPKR, currency, settings.usdRate)}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: '#777', marginTop: 4 }}>
                      {isPakistan ? '24-Hour Priority Courier' : '3–5 Days Priority Air DHL'}
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Payment Method Section */}
            <div className="tg-admin-card tg-pad-responsive">
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#222', marginBottom: 18 }}>
                2. Payment Method
              </h3>

              {!isPakistan && (
                <div
                  style={{
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    color: '#92400e',
                    padding: '10px 14px',
                    borderRadius: 6,
                    fontSize: 12.5,
                    marginBottom: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <AlertCircle size={16} />
                  <span>
                    Cash on Delivery is available within Pakistan only. International orders use Demo
                    Card Payment.
                  </span>
                </div>
              )}

              <div className="tg-option-grid-2" style={{ marginBottom: 20 }}>
                <button
                  type="button"
                  disabled={!isPakistan}
                  onClick={() => setPaymentMethod('cod')}
                  style={{
                    padding: 16,
                    borderRadius: 6,
                    border: effectivePaymentMethod === 'cod' ? '2px solid #717fe0' : '1px solid #d9d9d9',
                    background: effectivePaymentMethod === 'cod' ? '#f5f7ff' : '#fff',
                    opacity: isPakistan ? 1 : 0.45,
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#222' }}>
                    <Banknote size={19} color="#00ad5f" />
                    Cash on Delivery (COD)
                  </div>
                  <div style={{ fontSize: 12, color: '#777', marginTop: 4 }}>
                    Pay cash at your doorstep across Pakistan.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  style={{
                    padding: 16,
                    borderRadius: 6,
                    border: effectivePaymentMethod === 'card' ? '2px solid #717fe0' : '1px solid #d9d9d9',
                    background: effectivePaymentMethod === 'card' ? '#f5f7ff' : '#fff',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#222' }}>
                    <CreditCard size={19} color="#717fe0" />
                    Credit / Debit Card
                  </div>
                  <div style={{ fontSize: 12, color: '#777', marginTop: 4 }}>
                    Visa &amp; Mastercard instant checkout.
                  </div>
                </button>
              </div>

              {effectivePaymentMethod === 'cod' ? (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 6,
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    fontSize: 13,
                    color: '#166534',
                    display: 'flex',
                    gap: 10,
                  }}
                >
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong>Pakistan COD Ready:</strong> Pay{' '}
                    <strong>{formatPrice(finalTotal, currency, settings.usdRate)}</strong> in cash
                    to our TCS / Leopards courier upon delivery. Open-box seal inspection supported!
                  </span>
                </div>
              ) : (
                <div>
                  {/* Interactive Visual Demo Card Preview */}
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #1b1f3a 0%, #313b72 55%, #717fe0 100%)',
                      color: '#ffffff',
                      borderRadius: 12,
                      padding: '22px 24px',
                      marginBottom: 18,
                      boxShadow: '0 14px 28px rgba(49, 59, 114, 0.25)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
                      <span style={{ fontSize: 11, letterSpacing: 1.4, opacity: 0.85 }}>
                        TECHGRID SECURE PAYMENT
                      </span>
                      <span style={{ fontWeight: 800, fontSize: 15, letterSpacing: 1 }}>{cardBrand}</span>
                    </div>
                    <div style={{ fontSize: 20, letterSpacing: 2.5, fontFamily: 'monospace', marginBottom: 20 }}>
                      {cardNumber || '4242 4242 4242 4242'}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <div>
                        <div style={{ opacity: 0.7, fontSize: 10 }}>CARDHOLDER</div>
                        <div style={{ fontWeight: 600, textTransform: 'uppercase' }}>
                          {cardHolder || 'YOUR NAME'}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ opacity: 0.7, fontSize: 10 }}>EXPIRES</div>
                        <div style={{ fontWeight: 600 }}>{cardExpiry || '12/28'}</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontSize: 12, color: '#666' }}>
                      Encrypted card processing — Visa &amp; Mastercard accepted.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCardHolder(fullName || user?.displayName || 'Cardholder')
                        setCardNumber('4242 4242 4242 4242')
                        setCardExpiry('08/29')
                        setCardCvv('424')
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#717fe0',
                      }}
                    >
                      <Sparkles size={13} /> Use Test Card
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
                    <div>
                      <label className="tg-label">Cardholder Name *</label>
                      <input
                        className="tg-input"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Name on card"
                      />
                      {errors.cardHolder && <div className="tg-field-error">{errors.cardHolder}</div>}
                    </div>

                    <div>
                      <label className="tg-label">Card Number *</label>
                      <input
                        className="tg-input"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                        maxLength={19}
                      />
                      {errors.cardNumber && <div className="tg-field-error">{errors.cardNumber}</div>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label className="tg-label">Expiry (MM/YY) *</label>
                        <input
                          className="tg-input"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="08/29"
                          maxLength={5}
                        />
                        {errors.cardExpiry && <div className="tg-field-error">{errors.cardExpiry}</div>}
                      </div>

                      <div>
                        <label className="tg-label">CVV *</label>
                        <input
                          className="tg-input"
                          type="password"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="123"
                          maxLength={4}
                        />
                        {errors.cardCvv && <div className="tg-field-error">{errors.cardCvv}</div>}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="tg-admin-card tg-pad-responsive tg-sticky-desktop">
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#222', marginBottom: 18 }}>
              Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} items)
            </h3>

            <div style={{ maxHeight: 300, overflowY: 'auto', marginBottom: 18 }}>
              {cart.map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'center',
                    marginBottom: 14,
                    paddingBottom: 12,
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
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
                      {item.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#888' }}>
                      Qty {item.quantity} &bull; {item.color}
                    </div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#222', whiteSpace: 'nowrap' }}>
                    {formatPrice(item.price * item.quantity, currency, settings.usdRate)}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, borderTop: '1px solid #e6e6e6', paddingTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666' }}>Subtotal</span>
                <span style={{ fontWeight: 600 }}>{formatPrice(cartSubtotal, currency, settings.usdRate)}</span>
              </div>
              {preDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#00ad5f' }}>
                  <span>Coupon ({preCouponCode})</span>
                  <strong>-{formatPrice(preDiscount, currency, settings.usdRate)}</strong>
                </div>
              )}
              {/* Extended Accidental Protection Upsell */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '12px 14px',
                  borderRadius: 8,
                  background: extendedWarranty ? '#f0f2ff' : '#f8fafc',
                  border: `1px solid ${extendedWarranty ? '#717fe0' : '#e2e8f0'}`,
                  cursor: 'pointer',
                  marginBottom: 14,
                  fontSize: 12.5,
                }}
              >
                <input
                  type="checkbox"
                  checked={extendedWarranty}
                  onChange={(e) => setExtendedWarranty(e.target.checked)}
                  style={{ marginTop: 3 }}
                />
                <div>
                  <strong style={{ color: '#222', display: 'block' }}>
                    + 1-Year TechGrid Care+ Protection ({formatPrice(3500, currency, settings.usdRate)})
                  </strong>
                  <span style={{ color: '#64748b' }}>
                    Priority hardware swap &amp; accidental surge/transit coverage.
                  </span>
                </div>
              </label>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666' }}>Shipping ({country})</span>
                <span style={{ fontWeight: 600, color: shippingCost === 0 ? '#00ad5f' : '#222' }}>
                  {shippingCost === 0 ? 'FREE' : formatPrice(shippingCost, currency, settings.usdRate)}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 19,
                  fontWeight: 700,
                  color: '#222',
                  borderTop: '1px solid #e6e6e6',
                  paddingTop: 14,
                  marginTop: 6,
                }}
              >
                <span>Grand Total</span>
                <span>{formatPrice(finalTotal, currency, settings.usdRate)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="coza-btn coza-btn-primary"
              style={{ width: '100%', marginTop: 22 }}
            >
              <ShieldCheck size={17} />
              {processing
                ? 'Authorizing & Placing Order...'
                : effectivePaymentMethod === 'cod'
                ? 'Confirm COD Order'
                : 'Pay Now (Demo Card)'}
            </button>

            <p style={{ fontSize: 11.5, color: '#888', textAlign: 'center', marginTop: 12 }}>
              Live order tracking ID is generated immediately after confirmation.
            </p>
          </div>
        </div>
      </form>
    </div>
  )
}

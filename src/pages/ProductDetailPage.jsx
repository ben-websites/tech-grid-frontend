import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ChevronRight,
  Star,
  Plus,
  Minus,
  Heart,
  Truck,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Maximize2,
  X,
  ShoppingCart,
  Scale,
  Bell,
  MessageCircle,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'
import { formatPrice, getEffectivePrice, formatDate } from '../utils/format'
import { CATEGORIES } from '../data/pakistanProducts'
import ProductCard from '../components/ProductCard'
import ProductBundleBox from '../components/ProductBundleBox'
import RecentlyViewedStrip from '../components/RecentlyViewedStrip'
import { swalPromptEmail } from '../utils/alerts'
import { usePageMeta } from '../utils/seo'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const {
    products,
    currency,
    settings,
    addToCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    markProductViewed,
    subscribeRestockAlert,
    addProductReview,
    showToast,
  } = useStore()

  const product = useMemo(() => products.find((p) => p.id === id), [products, id])

  const productSchema = useMemo(() => {
    if (!product) return null
    return {
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: product.name,
      image: product.images?.length ? product.images : [product.image],
      description: product.description,
      sku: product.sku,
      brand: { '@type': 'Brand', name: product.brand },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PKR',
        price: getEffectivePrice(product),
        availability:
          (product.stock ?? 0) > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating || 4.8,
        reviewCount: Math.max(1, product.reviewCount || 1),
      },
    }
  }, [product])

  usePageMeta({
    title: product ? `${product.name} Price in Pakistan | TechGrid` : 'Product | TechGrid Pakistan',
    description: product?.description,
    image: product?.image,
    productSchema,
  })

  const [activeImg, setActiveImg] = useState('')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedVariant, setSelectedVariant] = useState('')
  const [qty, setQty] = useState(1)
  const [activeTab, setActiveTab] = useState('description')

  // Review form
  const [revName, setRevName] = useState('')
  const [revRating, setRevRating] = useState(5)
  const [revComment, setRevComment] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
    if (product) {
      setActiveImg(product.image)
      setSelectedColor(product.colors?.[0] || 'Standard')
      setSelectedVariant(product.variants?.[0] || 'Standard')
      setQty(1)
      setActiveTab('description')
      markProductViewed(product.id)
    }
  }, [product, markProductViewed])

  useEffect(() => {
    if (user?.displayName) setRevName(user.displayName)
  }, [user])

  if (!product) {
    return (
      <div className="tg-container" style={{ padding: '100px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 28, color: '#222', marginBottom: 12 }}>Product Not Found</h2>
        <p style={{ color: '#777', marginBottom: 24 }}>
          This product may have been removed or the link is incorrect.
        </p>
        <Link to="/shop" className="coza-btn coza-btn-primary">
          Back to TechGrid Shop
        </Link>
      </div>
    )
  }

  const gallery = product.images?.length ? product.images : [product.image]
  const effectivePrice = getEffectivePrice(product)
  const savings = product.onSale ? product.price - effectivePrice : 0
  const isWished = wishlist.includes(product.id)
  const catLabel = CATEGORIES.find((c) => c.id === product.category)?.label || product.category
  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4)

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!revComment.trim()) {
      showToast('Please write a review comment.', 'warning')
      return
    }
    await addProductReview(product.id, {
      userName: revName.trim() || user?.displayName || 'TechGrid Buyer',
      rating: revRating,
      comment: revComment.trim(),
    })
    setRevComment('')
    setRevRating(5)
  }

  return (
    <div style={{ paddingBottom: 40 }}>
      {/* Coza Breadcrumb */}
      <div className="tg-container" style={{ paddingTop: 26, paddingBottom: 18 }}>
        <nav
          aria-label="Breadcrumb"
          style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, fontSize: 13, color: '#888' }}
        >
          <Link to="/" style={{ color: '#666' }}>
            Home
          </Link>
          <ChevronRight size={14} />
          <Link to={`/shop?category=${product.category}`} style={{ color: '#666' }}>
            {catLabel}
          </Link>
          <ChevronRight size={14} />
          <span style={{ color: '#333', fontWeight: 500 }}>{product.name}</span>
        </nav>
      </div>

      {/* Main Product Section */}
      <section className="tg-container" style={{ paddingTop: 14, paddingBottom: 56 }}>
        <div className="tg-pdp-main-grid">
          {/* Left: Coza Thumbnail Rail + Main Image */}
          <div className={`tg-pdp-gallery ${gallery.length > 1 ? 'has-thumbs' : ''}`}>
            {gallery.length > 1 && (
              <div className="tg-pdp-thumbs">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImg(imgUrl)}
                    style={{
                      width: 78,
                      height: 78,
                      borderRadius: 4,
                      overflow: 'hidden',
                      border: activeImg === imgUrl ? '2px solid #717fe0' : '1px solid #e6e6e6',
                      background: '#f7f7f7',
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </button>
                ))}
              </div>
            )}

            <div
              style={{
                position: 'relative',
                aspectRatio: '1 / 0.92',
                background: '#f6f7f9',
                borderRadius: 4,
                overflow: 'hidden',
                border: '1px solid #efefef',
              }}
            >
              <img
                src={activeImg || product.image}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />

              <div className="tg-product-badges">
                {product.onSale && product.discountPercent > 0 && (
                  <span className="tg-badge tg-badge-sale" style={{ fontSize: 12, padding: '4px 12px' }}>
                    -{product.discountPercent}% FLASH SALE
                  </span>
                )}
                {product.ptaApproved && <span className="tg-badge tg-badge-pta">Official PTA Approved</span>}
              </div>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                title="Expand image"
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: '#ffffff',
                  color: '#333',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                }}
              >
                <Maximize2 size={16} />
              </button>
            </div>
          </div>

          {/* Right: Details & Purchase Controls */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#717fe0', textTransform: 'uppercase' }}>
                {product.brand}
              </span>
              <span style={{ color: '#ccc' }}>|</span>
              <span style={{ fontSize: 12, color: '#888' }}>SKU: {product.sku}</span>
              <span style={{ color: '#ccc' }}>|</span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color:
                    product.stock <= 0
                      ? '#e65540'
                      : product.stock <= (settings.lowStockThreshold ?? 5)
                      ? '#d97706'
                      : '#00ad5f',
                }}
              >
                {product.stock <= 0
                  ? 'Out of Stock'
                  : product.stock <= (settings.lowStockThreshold ?? 5)
                  ? `Low Stock — Only ${product.stock} left!`
                  : `In Stock (${product.stock} units)`}
              </span>
            </div>

            <h1 style={{ fontSize: 26, fontWeight: 600, color: '#222', lineHeight: 1.3, marginBottom: 10 }}>
              {product.name}
            </h1>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 2 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={15}
                    fill={n <= Math.round(product.rating || 4.8) ? '#f59e0b' : 'none'}
                    color="#f59e0b"
                  />
                ))}
              </div>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>
                {product.rating || 4.8}
              </span>
              <span style={{ fontSize: 13, color: '#888' }}>
                ({product.reviewCount || 0} verified reviews)
              </span>
            </div>

            {/* Price Block */}
            <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: product.onSale ? '#e65540' : '#222',
                }}
              >
                {formatPrice(effectivePrice, currency, settings.usdRate)}
              </span>
              {product.onSale && (
                <>
                  <span style={{ fontSize: 17, color: '#999', textDecoration: 'line-through' }}>
                    {formatPrice(product.price, currency, settings.usdRate)}
                  </span>
                  <span
                    style={{
                      background: '#fff1ef',
                      color: '#e65540',
                      fontSize: 12,
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 12,
                    }}
                  >
                    You Save {formatPrice(savings, currency, settings.usdRate)} ({product.discountPercent}%)
                  </span>
                </>
              )}
            </div>

            <p style={{ fontSize: 14, color: '#666', marginBottom: 24 }}>{product.description}</p>

            {/* Variant / Color Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              {product.variants?.length > 0 && (
                <div>
                  <label className="tg-label">Configuration / Storage</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        style={{
                          padding: '8px 16px',
                          borderRadius: 4,
                          fontSize: 13,
                          fontWeight: 500,
                          border: selectedVariant === v ? '2px solid #717fe0' : '1px solid #d9d9d9',
                          background: selectedVariant === v ? '#f4f6ff' : '#ffffff',
                          color: selectedVariant === v ? '#3f4aa8' : '#444',
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.colors?.length > 0 && (
                <div>
                  <label className="tg-label">Finish / Color</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        style={{
                          padding: '8px 16px',
                          borderRadius: 4,
                          fontSize: 13,
                          fontWeight: 500,
                          border: selectedColor === c ? '2px solid #717fe0' : '1px solid #d9d9d9',
                          background: selectedColor === c ? '#f4f6ff' : '#ffffff',
                          color: selectedColor === c ? '#3f4aa8' : '#444',
                        }}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Qty + Add to Cart + Buy Now + Restock Notify */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 24 }}>
              {(product.stock ?? 0) <= 0 ? (
                <button
                  type="button"
                  className="coza-btn coza-btn-dark"
                  onClick={async () => {
                    const email = await swalPromptEmail({
                      title: 'Back-in-Stock Alert',
                      text: `Enter your email to get notified immediately when "${product.name}" is restocked.`,
                      placeholder: user?.email || 'you@example.com',
                    })
                    if (email) subscribeRestockAlert(product, email)
                  }}
                >
                  <Bell size={16} /> Notify Me When Restocked
                </button>
              ) : (
                <>
                  <div className="tg-qty-stepper">
                    <button
                      type="button"
                      className="tg-qty-btn"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                    >
                      <Minus size={15} />
                    </button>
                    <span className="tg-qty-val">{qty}</span>
                    <button
                      type="button"
                      className="tg-qty-btn"
                      onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="coza-btn coza-btn-primary"
                    onClick={() =>
                      addToCart(product, {
                        quantity: qty,
                        color: selectedColor,
                        variant: selectedVariant,
                      })
                    }
                  >
                    <ShoppingCart size={16} />
                    Add to Cart
                  </button>

                  <button
                    type="button"
                    className="coza-btn coza-btn-dark"
                    onClick={() => {
                      const ok = addToCart(product, {
                        quantity: qty,
                        color: selectedColor,
                        variant: selectedVariant,
                        openDrawer: false,
                      })
                      if (ok) navigate('/checkout')
                    }}
                  >
                    Buy Now
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  border: '1px solid #d9d9d9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isWished ? '#e65540' : '#666',
                }}
                title="Save to Wishlist"
              >
                <Heart size={18} fill={isWished ? '#e65540' : 'none'} />
              </button>

              <button
                type="button"
                onClick={() => toggleCompare(product)}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  border: compareIds.includes(product.id) ? '1px solid #717fe0' : '1px solid #d9d9d9',
                  background: compareIds.includes(product.id) ? '#717fe0' : '#ffffff',
                  color: compareIds.includes(product.id) ? '#ffffff' : '#666',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Compare Specs"
              >
                <Scale size={18} />
              </button>
            </div>

            {/* Direct WhatsApp Inquiry / Quick Order */}
            <div style={{ marginBottom: 22 }}>
              <a
                href={`https://wa.me/923008429100?text=${encodeURIComponent(
                  `Assalam-o-Alaikum TechGrid! I'm interested in:\n${product.name} (${selectedVariant}, ${selectedColor})\nSKU: ${product.sku}\nPrice: ${formatPrice(
                    effectivePrice,
                    'PKR'
                  )}\nPlease confirm availability.`
                )}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 18px',
                  borderRadius: 24,
                  background: '#ecfdf5',
                  border: '1px solid #86efac',
                  color: '#15803d',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <MessageCircle size={16} /> Order or Ask via WhatsApp
              </a>
            </div>

            {/* Pakistan & International Shipping Box */}
            <div
              style={{
                background: '#f8f9fc',
                border: '1px solid #e6e8f0',
                borderRadius: 6,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontSize: 13,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Truck size={18} color="#00ad5f" />
                <span>
                  <strong>Pakistan Delivery:</strong> Cash on Delivery available (1–3 days via TCS /
                  Leopards). Free over Rs. {settings.freeShippingThreshold.toLocaleString()}.
                </span>
              </div>
              {product.internationalShipping && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Globe size={18} color="#717fe0" />
                  <span>
                    <strong>International Orders:</strong> Worldwide DHL / FedEx Express to UAE,
                    KSA, UK, USA, Canada &amp; Europe (4–9 business days).
                  </span>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ShieldCheck size={18} color="#717fe0" />
                <span>
                  <strong>Warranty:</strong> {product.warranty || '1 Year Official TechGrid Warranty'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Coza Tabbed Info Box */}
        <div className="tg-pdp-tabs-box">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 32,
              borderBottom: '1px solid #ececec',
              paddingBottom: 14,
              marginBottom: 28,
            }}
          >
            {[
              { id: 'description', label: 'Description' },
              { id: 'specs', label: 'Technical Specifications' },
              { id: 'shipping', label: 'Pakistan & Global Shipping' },
              { id: 'reviews', label: `Reviews (${(product.reviews || []).length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  fontSize: 15,
                  fontWeight: activeTab === tab.id ? 600 : 400,
                  color: activeTab === tab.id ? '#222' : '#888',
                  borderBottom: activeTab === tab.id ? '2px solid #717fe0' : '2px solid transparent',
                  paddingBottom: 8,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div style={{ maxWidth: 820, margin: '0 auto', fontSize: 14.5, color: '#666', lineHeight: 1.85 }}>
              <p style={{ marginBottom: 14 }}>{product.description}</p>
              <p>
                Every hardware unit dispatched by <strong>TechGrid Pakistan</strong> goes through
                serial verification and tamper-evident seal inspection at our Karachi &amp; Lahore
                fulfillment centers. Whether you are upgrading your rig in Pakistan or ordering
                abroad, you receive genuine box-packed tech backed by our dedicated after-sales
                warranty desk.
              </p>
            </div>
          )}

          {activeTab === 'specs' && (
            <div style={{ maxWidth: 740, margin: '0 auto' }}>
              {product.specs && Object.keys(product.specs).length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <tbody>
                    {Object.entries(product.specs).map(([key, val]) => (
                      <tr key={key} style={{ borderBottom: '1px solid #efefef' }}>
                        <td style={{ padding: '12px 10px', fontWeight: 600, color: '#333', width: '38%' }}>
                          {key}
                        </td>
                        <td style={{ padding: '12px 10px', color: '#666' }}>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p style={{ textAlign: 'center', color: '#888' }}>
                  Standard manufacturer specifications apply. Contact support for full datasheet.
                </p>
              )}
            </div>
          )}

          {activeTab === 'shipping' && (
            <div
              style={{
                maxWidth: 820,
                margin: '0 auto',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 24,
              }}
            >
              <div style={{ padding: 18, background: '#fafafa', borderRadius: 6 }}>
                <h4 style={{ fontSize: 15, fontWeight: 600, color: '#222', marginBottom: 8 }}>
                  Domestic Delivery (Pakistan)
                </h4>
                <ul style={{ fontSize: 13.5, color: '#666', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <li>• Karachi, Lahore, Islamabad/Rawalpindi: 24–48 Hours</li>
                  <li>• Faisalabad, Multan, Peshawar, Quetta &amp; nationwide: 2–4 Days</li>
                  <li>• Cash on Delivery (COD) &amp; Card Payments supported</li>
                  <li>• Free shipping on orders over Rs. {settings.freeShippingThreshold.toLocaleString()}</li>
                </ul>
              </div>
              <div style={{ padding: 18, background: '#fafafa', borderRadius: 6 }}>
                <h4 style={{ fontSize: 15, fontWeight: 600, color: '#222', marginBottom: 8 }}>
                  International Shipping (Outside Pakistan)
                </h4>
                <ul style={{ fontSize: 13.5, color: '#666', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <li>• UAE, Saudi Arabia, Qatar, Oman: 4–6 Business Days (DHL)</li>
                  <li>• UK, USA, Canada, Europe, Australia: 5–9 Business Days</li>
                  <li>• Live DHL/FedEx airway bill tracking in your Orders page</li>
                  <li>• Card payment required for international export orders</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{ maxWidth: 740, margin: '0 auto' }}>
              {(product.reviews || []).length === 0 ? (
                <p style={{ textAlign: 'center', color: '#888', marginBottom: 24 }}>
                  No written reviews yet. Be the first to review {product.name}!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 32 }}>
                  {(product.reviews || []).map((r) => (
                    <div
                      key={r.id}
                      style={{
                        paddingBottom: 16,
                        borderBottom: '1px solid #f0f0f0',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 14, color: '#222' }}>{r.userName}</strong>
                        <span style={{ fontSize: 12, color: '#999' }}>{formatDate(r.createdAt)}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 2, margin: '4px 0 6px' }}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={13}
                            fill={n <= r.rating ? '#f59e0b' : 'none'}
                            color="#f59e0b"
                          />
                        ))}
                      </div>
                      <p style={{ fontSize: 13.5, color: '#555' }}>{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleReviewSubmit}
                style={{
                  background: '#f8f9fc',
                  padding: 22,
                  borderRadius: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <h4 style={{ fontSize: 16, fontWeight: 600, color: '#222' }}>Add a Review</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 13, color: '#555' }}>Your Rating:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRevRating(n)}>
                      <Star size={20} fill={n <= revRating ? '#f59e0b' : 'none'} color="#f59e0b" />
                    </button>
                  ))}
                </div>
                <input
                  className="tg-input"
                  placeholder="Your Name"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                />
                <textarea
                  className="tg-textarea"
                  rows={3}
                  placeholder="Share your experience with this product..."
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  required
                />
                <div>
                  <button type="submit" className="coza-btn coza-btn-dark coza-btn-sm">
                    <CheckCircle2 size={15} /> Submit Review
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Frequently Bought Together Bundle */}
      <div className="tg-container">
        <ProductBundleBox product={product} />
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="tg-container" style={{ paddingTop: 10, paddingBottom: 40 }}>
          <h3 className="tg-section-title" style={{ textAlign: 'center', fontSize: 26, marginBottom: 32 }}>
            Related Products
          </h3>
          <div className="tg-products-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Strip */}
      <RecentlyViewedStrip excludeId={product.id} />

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="tg-backdrop" onClick={() => setLightboxOpen(false)}>
          <div style={{ position: 'relative', maxWidth: '88vw', maxHeight: '88vh' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="tg-modal-close"
              onClick={() => setLightboxOpen(false)}
              style={{ top: -18, right: -18 }}
            >
              <X size={20} />
            </button>
            <img
              src={activeImg || product.image}
              alt={product.name}
              style={{ maxWidth: '86vw', maxHeight: '84vh', borderRadius: 6, objectFit: 'contain' }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

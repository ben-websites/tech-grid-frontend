import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Truck, Globe, ShieldCheck, CreditCard, Flame, Clock } from 'lucide-react'
import { HERO_SLIDES, CATEGORY_BANNERS } from '../data/pakistanProducts'
import { useStore } from '../context/StoreContext'
import ProductCatalogSection from '../components/ProductCatalogSection'
import RecentlyViewedStrip from '../components/RecentlyViewedStrip'
import BrandMarquee from '../components/BrandMarquee'
import Reveal from '../components/Reveal'
import { usePageMeta } from '../utils/seo'

function FlashCountdown({ hours = 18 }) {
  const [secsLeft, setSecsLeft] = useState(() => {
    const key = 'techgrid_flash_end'
    let end = Number(localStorage.getItem(key) || 0)
    if (!end || end < Date.now() + 60000) {
      end = Date.now() + (Number(hours) || 18) * 3600 * 1000
      localStorage.setItem(key, String(end))
    }
    return Math.max(0, Math.floor((end - Date.now()) / 1000))
  })

  useEffect(() => {
    const t = setInterval(() => setSecsLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(t)
  }, [])

  const h = String(Math.floor(secsLeft / 3600)).padStart(2, '0')
  const m = String(Math.floor((secsLeft % 3600) / 60)).padStart(2, '0')
  const s = String(secsLeft % 60).padStart(2, '0')

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: 'rgba(255,255,255,0.14)',
        padding: '3px 10px',
        borderRadius: 14,
        fontFamily: 'monospace',
        fontWeight: 700,
        fontSize: 12.5,
      }}
    >
      <Clock size={12} /> {h}h : {m}m : {s}s
    </span>
  )
}

export default function HomePage() {
  usePageMeta({
    title: 'TechGrid Pakistan — Laptops, PTA Mobiles, Monitors, PC Parts & Accessories',
    description:
      'Shop authentic laptops, PTA-approved smartphones, gaming monitors, CPUs, GPUs & accessories across Pakistan with nationwide COD and DHL worldwide shipping.',
  })
  const navigate = useNavigate()
  const { products, settings } = useStore()
  const [slideIdx, setSlideIdx] = useState(0)

  const onSaleProducts = products.filter((p) => p.onSale && p.discountPercent > 0)
  const maxDiscount = onSaleProducts.reduce((m, p) => Math.max(m, p.discountPercent || 0), 0)

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div>
      {/* Coza Hero Slider */}
      <section className="tg-hero" aria-label="Featured Tech Collections">
        {HERO_SLIDES.map((slide, i) => (
          <div
            key={slide.id}
            className={`tg-hero-slide ${i === slideIdx ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="tg-hero-overlay" />
            <div className="tg-container" style={{ height: '100%' }}>
              <div className="tg-hero-content" key={`${slide.id}-${slideIdx}`}>
                <span className="tg-hero-subtitle">{slide.subtitle}</span>
                <h1 className="tg-hero-title">{slide.title}</h1>
                <div className="tg-hero-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <Link
                    to={`/shop?category=${slide.category}`}
                    className="coza-btn coza-btn-primary"
                  >
                    {slide.cta}
                  </Link>
                  {onSaleProducts.length > 0 && (
                    <Link to="/shop?sale=1" className="coza-btn coza-btn-dark">
                      Up to {maxDiscount}% Off Deals
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          className="tg-hero-arrow prev"
          onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          aria-label="Previous slide"
        >
          <ChevronLeft size={22} />
        </button>
        <button
          type="button"
          className="tg-hero-arrow next"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
          aria-label="Next slide"
        >
          <ChevronRight size={22} />
        </button>

        <div className="tg-hero-dots">
          {HERO_SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`tg-hero-dot ${i === slideIdx ? 'active' : ''}`}
              onClick={() => setSlideIdx(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Live Flash Sale Strip (Updates dynamically when Admin drops prices!) */}
      {settings.flashSaleBannerActive && onSaleProducts.length > 0 && (
        <div
          style={{
            background: 'linear-gradient(90deg, #222222 0%, #3a2346 50%, #717fe0 100%)',
            color: '#ffffff',
            padding: '13px 20px',
          }}
        >
          <div
            className="tg-container"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              fontSize: 13.5,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  background: '#e65540',
                  padding: '3px 10px',
                  borderRadius: 12,
                  fontSize: 11,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Flame size={13} /> LIVE SALE
              </span>
              <span>
                <strong>{onSaleProducts.length} tech products</strong> currently discounted up to{' '}
                <strong>{maxDiscount}% OFF</strong> — {settings.flashSaleBannerText}
              </span>
              <FlashCountdown hours={settings.flashSaleHours} />
            </div>
            <Link
              to="/shop?sale=1"
              style={{
                color: '#ffffff',
                fontWeight: 600,
                textDecoration: 'underline',
                fontSize: 13,
              }}
            >
              Shop Flash Deals &rarr;
            </Link>
          </div>
        </div>
      )}

      {/* Coza 3-Column Category Banners */}
      <section className="tg-banners-sec">
        <div className="tg-container">
          <div className="tg-banners-grid">
            {CATEGORY_BANNERS.map((banner, idx) => (
              <Reveal key={banner.id} variant="fade-up" delay={idx * 110}>
                <div
                  className="tg-block1"
                  onClick={() => navigate(`/shop?category=${banner.category}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') navigate(`/shop?category=${banner.category}`)
                  }}
                >
                  <img src={banner.image} alt={banner.title} loading="lazy" />
                  <div className="tg-block1-overlay">
                    <div>
                      <div className="tg-block1-name">{banner.title}</div>
                      <div className="tg-block1-sub">{banner.subtitle}</div>
                    </div>
                    <span className="tg-block1-cta">Shop Now</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Official Brands Showcase Strip */}
      <BrandMarquee />

      {/* Product Overview (Exact Coza Layout + Pakistan Tech Catalog) */}
      <ProductCatalogSection title="Product Overview" initialLimit={12} />

      {/* Recently Viewed Products */}
      <RecentlyViewedStrip />

      {/* Pakistan & Global Trust Strip */}
      <section style={{ background: '#f8f9fc', borderTop: '1px solid #ececec', borderBottom: '1px solid #ececec', padding: '44px 0' }}>
        <div
          className="tg-container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 24,
          }}
        >
          {[
            {
              icon: <Truck size={26} color="#717fe0" />,
              title: 'Pakistan-Wide COD',
              desc: '1–3 day insured delivery across Karachi, Lahore, Islamabad & 100+ cities.',
            },
            {
              icon: <Globe size={26} color="#717fe0" />,
              title: 'International Shipping',
              desc: 'Ordering from UAE, UK, USA, KSA or Europe? Worldwide DHL Express available.',
            },
            {
              icon: <ShieldCheck size={26} color="#717fe0" />,
              title: '100% Authentic & PTA',
              desc: 'Official sealed boxes, PTA-approved smartphones & local distributor warranties.',
            },
            {
              icon: <CreditCard size={26} color="#717fe0" />,
              title: 'Cash & Card Checkout',
              desc: 'Pay Cash on Delivery in Pakistan or instant verified card checkout worldwide.',
            },
          ].map((item, idx) => (
            <Reveal key={item.title} variant="fade-up" delay={idx * 90}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 10,
                    background: '#ffffff',
                    border: '1px solid #e6e8f2',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <h4 style={{ fontSize: 15, fontWeight: 600, color: '#222', marginBottom: 4 }}>
                    {item.title}
                  </h4>
                  <p style={{ fontSize: 12.5, color: '#666', lineHeight: 1.5 }}>{item.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}

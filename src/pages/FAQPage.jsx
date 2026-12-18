import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronDown, MessageCircle, Truck, ShieldCheck, CreditCard, Package } from 'lucide-react'
import PageBanner from '../components/PageBanner'
import Reveal from '../components/Reveal'

const FAQ_CATEGORIES = [
  { id: 'all', label: 'All Topics' },
  { id: 'shipping', label: 'Pakistan & Global Shipping' },
  { id: 'pta', label: 'PTA & Warranty' },
  { id: 'payments', label: 'Payments & COD' },
  { id: 'orders', label: 'Orders, Tracking & Returns' },
]

const FAQ_DATA = [
  {
    id: 'faq-1',
    cat: 'shipping',
    q: 'Which cities in Pakistan does TechGrid deliver to?',
    a: 'We deliver across 100+ cities in Pakistan including Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, Sialkot, Gujranwala, Hyderabad, and Abbottabad via insured TCS, Leopards, and PostEx couriers. Major cities receive orders within 24–48 hours.',
  },
  {
    id: 'faq-2',
    cat: 'shipping',
    q: 'Do you ship tech products outside Pakistan?',
    a: 'Yes! International shipping is available to UAE, Saudi Arabia, UK, USA, Canada, Germany, Australia, and 25+ destinations via DHL & FedEx Worldwide Express (4–9 business days). Select your destination country at checkout to see instant live shipping rates.',
  },
  {
    id: 'faq-3',
    cat: 'shipping',
    q: 'How do I qualify for Free Shipping in Pakistan?',
    a: 'All standard domestic orders across Pakistan above Rs. 15,000 qualify automatically for Free Insured Delivery. You can also track your free-shipping progress bar right inside your shopping cart.',
  },
  {
    id: 'faq-4',
    cat: 'pta',
    q: 'Are smartphones sold on TechGrid officially PTA Approved?',
    a: 'Yes. Every mobile labeled "PTA Approved" comes with lifetime official PTA approval and works seamlessly on all Pakistani SIM networks (Jazz, Zong, Ufone, Telenor, Onic) with official Mercantile, Airlink, or SmartLink warranties.',
  },
  {
    id: 'faq-5',
    cat: 'pta',
    q: 'What warranty is included on laptops, monitors, and PC components?',
    a: 'All hardware is 100% authentic, factory-sealed, and serial-verified. Laptops carry 1 to 2 years official local or international brand warranty; monitors and CPUs carry up to 3 years distributor warranty; Samsung SSDs carry up to 5 years warranty.',
  },
  {
    id: 'faq-6',
    cat: 'payments',
    q: 'Is Cash on Delivery (COD) available across Pakistan?',
    a: 'Yes, Cash on Delivery (COD) is available nationwide inside Pakistan with open-box seal verification before handover. For orders shipped outside Pakistan, card payment is required at checkout.',
  },
  {
    id: 'faq-7',
    cat: 'payments',
    q: 'Why do I need to sign in before adding products to my cart?',
    a: 'Requiring an account keeps your cart synced across devices, reserves inventory accurately during high-demand 50%–70% Flash Sales, and links every purchase directly to your real-time Order Tracking and Warranty dashboard.',
  },
  {
    id: 'faq-8',
    cat: 'payments',
    q: 'How do promo codes and Flash Sale discounts work?',
    a: 'Flash Sale discounts (up to 70% OFF) apply automatically to product prices across the site. You can also enter active promo codes such as TECH10 or PAK500 on the Shopping Cart page for extra savings.',
  },
  {
    id: 'faq-9',
    cat: 'orders',
    q: 'How can I track my order after checkout?',
    a: 'Immediately after placing an order, you receive a unique TechGrid Order ID (e.g. TG-2026-xxxxx) and courier tracking number. Visit the Orders page or Track Order page anytime to view live step-by-step progress from Packed to Delivered.',
  },
  {
    id: 'faq-10',
    cat: 'orders',
    q: 'Can I cancel my order or request a return/warranty replacement?',
    a: 'Orders in "Order Placed" or "Confirmed" status can be cancelled directly from your Orders page with instant confirmation. For delivered items with defects or warranty claims, we offer a 7-day replacement window and full RMA support via our Contact desk.',
  },
]

export default function FAQPage() {
  const [activeCat, setActiveCat] = useState('all')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState('faq-1')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return FAQ_DATA.filter((item) => {
      if (activeCat !== 'all' && item.cat !== activeCat) return false
      if (q && !`${item.q} ${item.a}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [activeCat, query])

  return (
    <div style={{ paddingBottom: 70 }}>
      <PageBanner
        preset="faq"
        badge="Help Center"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about Pakistan Cash on Delivery, Worldwide DHL shipping, PTA approval, warranties, and order tracking."
        crumbs={[{ label: 'Help & FAQs' }]}
      />

      <div className="tg-container" style={{ maxWidth: 920, paddingTop: 48 }}>
        {/* Search Bar */}
        <Reveal variant="fade-up">
          <div className="tg-search-box" style={{ marginBottom: 24, borderRadius: 8 }}>
            <Search size={19} color="#717fe0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search FAQs (e.g. PTA, COD, DHL, warranty, cancel order, promo code)..."
            />
          </div>
        </Reveal>

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 32 }}>
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              style={{
                padding: '8px 18px',
                borderRadius: 24,
                fontSize: 13,
                fontWeight: 600,
                border: activeCat === cat.id ? '1px solid #717fe0' : '1px solid #e2e8f0',
                background: activeCat === cat.id ? '#717fe0' : '#ffffff',
                color: activeCat === cat.id ? '#ffffff' : '#555555',
                transition: 'all 0.25s ease',
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Accordions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 20px', color: '#777' }}>
              No matching questions found for &ldquo;{query}&rdquo;. Reach out to our support team below!
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isOpen = openId === item.id
              return (
                <Reveal key={item.id} variant="fade-up" delay={(idx % 5) * 50}>
                  <div className={`tg-faq-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="tg-faq-trigger"
                      onClick={() => setOpenId(isOpen ? '' : item.id)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        color={isOpen ? '#717fe0' : '#777'}
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.3s ease',
                          flexShrink: 0,
                        }}
                      />
                    </button>
                    <div className="tg-faq-body">
                      <div className="tg-faq-body-inner">
                        <div
                          style={{
                            padding: '0 22px 20px',
                            fontSize: 14,
                            color: '#555555',
                            lineHeight: 1.75,
                            borderTop: '1px solid #f1f5f9',
                            paddingTop: 14,
                          }}
                        >
                          {item.a}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              )
            })
          )}
        </div>

        {/* Quick Trust Highlights */}
        <Reveal variant="fade-up" delay={120}>
          <div
            style={{
              marginTop: 48,
              background: 'linear-gradient(135deg, #171b2d 0%, #2b325c 100%)',
              color: '#ffffff',
              borderRadius: 12,
              padding: '34px 32px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div>
              <h3 style={{ fontSize: 21, fontWeight: 700, marginBottom: 6 }}>
                Still Have Questions About a Product or Build?
              </h3>
              <p style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.8)', maxWidth: 520 }}>
                Our Pakistan hardware specialists can verify stock, PTA status, custom PC
                compatibility, or international DHL quotes in minutes.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 14, fontSize: 12.5, color: '#cbd5e1' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Truck size={14} color="#717fe0" /> 1–3 Day PK COD
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <ShieldCheck size={14} color="#00ad5f" /> Official Warranty
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <CreditCard size={14} color="#717fe0" /> Safe Payments
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Package size={14} color="#f59e0b" /> 7-Day Replacement
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/contact" className="coza-btn coza-btn-primary coza-btn-sm">
                <MessageCircle size={15} /> Contact Support
              </Link>
              <Link to="/track-order" className="coza-btn coza-btn-light coza-btn-sm">
                Track Order
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  )
}

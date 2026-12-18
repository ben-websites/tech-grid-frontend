import { useState } from 'react'
import { Link } from 'react-router-dom'
import TGLogo from './TGLogo'
import { useStore } from '../context/StoreContext'

export default function Footer() {
  const { showToast } = useStore()
  const [email, setEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'warning')
      return
    }
    setEmail('')
    showToast('Subscribed to TechGrid Pakistan Flash Deals!', 'success')
  }

  return (
    <footer className="tg-footer">
      <div className="tg-container">
        <div className="tg-footer-grid">
          <div>
            <h4>Categories</h4>
            <ul>
              <li>
                <Link to="/shop?category=laptops">Laptops &amp; MacBooks</Link>
              </li>
              <li>
                <Link to="/shop?category=mobiles">PTA Approved Mobiles</Link>
              </li>
              <li>
                <Link to="/shop?category=monitors">LCDs &amp; Gaming Monitors</Link>
              </li>
              <li>
                <Link to="/shop?category=components">CPUs, GPUs &amp; PC Parts</Link>
              </li>
              <li>
                <Link to="/shop?category=accessories">Computer Accessories</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Help &amp; Links</h4>
            <ul>
              <li>
                <Link to="/faq">Help &amp; FAQs</Link>
              </li>
              <li>
                <Link to="/track-order">Track Order</Link>
              </li>
              <li>
                <Link to="/pc-builder">Custom PC Builder</Link>
              </li>
              <li>
                <Link to="/compare">Compare Tech Specs</Link>
              </li>
              <li>
                <Link to="/orders">My Orders</Link>
              </li>
              <li>
                <Link to="/shop?sale=1">Flash Sale Deals</Link>
              </li>
              <li>
                <Link to="/contact">Warranty &amp; Support</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Get In Touch</h4>
            <p style={{ fontSize: 13, lineHeight: 1.8, marginBottom: 18 }}>
              TechGrid Flagship Hub — Hafeez Center &amp; Shahrah-e-Faisal, Lahore &amp; Karachi,
              Pakistan. Nationwide COD &amp; Worldwide DHL Express. Call/WhatsApp:{' '}
              <strong style={{ color: '#fff' }}>+92 300 8429100</strong>
            </p>
            <TGLogo light size="sm" />
          </div>

          <div>
            <h4>Newsletter</h4>
            <p style={{ fontSize: 13, marginBottom: 14 }}>
              Get instant alerts when 50%–70% Flash Sales drop on laptops, GPUs &amp; smartphones.
            </p>
            <form onSubmit={handleSubscribe}>
              <input
                type="email"
                className="tg-footer-input"
                placeholder="email@techgrid.pk"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div style={{ marginTop: 18 }}>
                <button type="submit" className="coza-btn coza-btn-primary coza-btn-sm">
                  Subscribe
                </button>
              </div>
            </form>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingTop: 28,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 16,
            }}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <img
                key={n}
                src={`/images/icons/icon-pay-0${n}.png`}
                alt={`Payment method ${n}`}
                style={{ height: 22, width: 'auto', opacity: 0.9 }}
              />
            ))}
            <span
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#fff',
                fontSize: 11,
                fontWeight: 600,
                padding: '3px 10px',
                borderRadius: 4,
              }}
            >
              COD PAKISTAN
            </span>
          </div>

          <p style={{ fontSize: 12, color: '#888888' }}>
            Copyright &copy; {new Date().getFullYear()} <strong>TechGrid Pakistan</strong>. All
            rights reserved. Authentic Tech Hardware &amp; Global Express Shipping.
          </p>
        </div>
      </div>
    </footer>
  )
}

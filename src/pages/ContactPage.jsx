import { useState } from 'react'
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'
import PageBanner from '../components/PageBanner'
import { swalSuccess } from '../utils/alerts'

export default function ContactPage() {
  const { user } = useAuth()
  const { submitContactMessage } = useStore()
  const [name, setName] = useState(user?.displayName || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [subject, setSubject] = useState('Product / Stock Inquiry')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !message.trim()) return
    setSending(true)
    await submitContactMessage({ name: name || 'Customer', email, phone, subject, message })
    setMessage('')
    setSending(false)
    swalSuccess({
      title: 'Message Received!',
      text: 'Thank you for contacting TechGrid Pakistan. Our support specialist will reply to you shortly.',
    })
  }

  return (
    <div>
      <PageBanner
        preset="contact"
        badge="Customer Care"
        title="Contact TechGrid"
        subtitle="Need help choosing a laptop, verifying PTA approval, custom PC quotes, or arranging DHL worldwide shipping?"
        crumbs={[{ label: 'Contact' }]}
      />

      <section className="tg-container" style={{ padding: '48px 20px' }}>
        <div className="tg-contact-grid">
          {/* Left Form (Coza style) */}
          <form onSubmit={handleSubmit} className="tg-contact-form">
            <h3 style={{ fontSize: 22, fontWeight: 600, color: '#222', textAlign: 'center', marginBottom: 26 }}>
              Send Us A Message
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="tg-label">Your Name</label>
                <input
                  className="tg-input"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="tg-form-grid-2">
                <div>
                  <label className="tg-label">Email Address</label>
                  <input
                    className="tg-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="tg-label">Phone / WhatsApp</label>
                  <input
                    className="tg-input"
                    placeholder="+92 300 0000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="tg-label">Topic</label>
                <select
                  className="tg-select"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  <option>Product / Stock Inquiry</option>
                  <option>Order Tracking &amp; Delivery</option>
                  <option>International Shipping Quote</option>
                  <option>Warranty &amp; Technical Support</option>
                  <option>Bulk / Corporate PC Build</option>
                </select>
              </div>
              <div>
                <label className="tg-label">How Can We Help?</label>
                <textarea
                  className="tg-textarea"
                  rows={5}
                  placeholder="Write your question or custom PC specification request..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="coza-btn coza-btn-dark"
                style={{ width: '100%' }}
              >
                <Send size={15} /> {sending ? 'Sending...' : 'Submit Message'}
              </button>
            </div>
          </form>

          {/* Right Store Info */}
          <div className="tg-contact-info">
            <div style={{ display: 'flex', gap: 16 }}>
              <MapPin size={22} color="#717fe0" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ fontSize: 16, fontWeight: 600, color: '#222', marginBottom: 6 }}>
                  TechGrid Pakistan Hubs
                </h4>
                <p style={{ fontSize: 14, color: '#666' }}>
                  <strong>Lahore:</strong> Suite 402, TechGrid Plaza, Main Boulevard Gulberg (near Hafeez Center)<br />
                  <strong>Karachi:</strong> 3rd Floor, Technocity Tower, Shahrah-e-Faisal<br />
                  <strong>Islamabad:</strong> Blue Area Express Pickup Desk
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
              <Phone size={22} color="#717fe0" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ fontSize: 16, fontWeight: 600, color: '#222', marginBottom: 6 }}>
                  Let&apos;s Talk
                </h4>
                <p style={{ fontSize: 14, color: '#717fe0', fontWeight: 500 }}>
                  +92 300 8429100 &nbsp;/&nbsp; +92 42 35761920
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
              <Mail size={22} color="#717fe0" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ fontSize: 16, fontWeight: 600, color: '#222', marginBottom: 6 }}>
                  Sales &amp; International Support
                </h4>
                <p style={{ fontSize: 14, color: '#717fe0', fontWeight: 500 }}>
                  support@techgrid.pk
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
              <Clock size={22} color="#717fe0" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ fontSize: 16, fontWeight: 600, color: '#222', marginBottom: 6 }}>
                  Store Hours
                </h4>
                <p style={{ fontSize: 14, color: '#666' }}>
                  Mon – Sat: 11:00 AM – 9:30 PM PKT (Online Store Open 24/7)
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

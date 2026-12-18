import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Printer } from 'lucide-react'
import TGLogo from './TGLogo'
import { formatPrice, formatDateTime } from '../utils/format'

export default function InvoiceModal({ order, currency = 'PKR', usdRate = 278, onClose }) {
  useEffect(() => {
    if (!order) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [order, onClose])

  if (!order) return null

  return createPortal(
    <div className="tg-backdrop" data-lenis-prevent onClick={onClose}>
      <div
        className="tg-admin-modal-card"
        style={{ maxWidth: 760 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tg-admin-modal-head no-print" style={{ alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>
              Order Invoice — {order.id}
            </h3>
            <p style={{ fontSize: 12, color: '#64748b' }}>
              Official TechGrid Pakistan Tax &amp; Warranty Receipt
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => window.print()}
              className="coza-btn coza-btn-primary coza-btn-sm"
              style={{ borderRadius: 8, textTransform: 'none' }}
            >
              <Printer size={15} /> Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: '#f1f5f9',
                color: '#334155',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Invoice Content */}
        <div className="tg-admin-modal-body" data-lenis-prevent>
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 24, background: '#ffffff' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 16,
              paddingBottom: 20,
              borderBottom: '2px solid #222222',
              marginBottom: 22,
            }}
          >
            <div>
              <TGLogo size="sm" />
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>
                TechGrid Pakistan Pvt. Ltd.<br />
                Gulberg Lahore &amp; Shahrah-e-Faisal Karachi<br />
                support@techgrid.pk &bull; +92 300 8429100
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#222', letterSpacing: 0.8 }}>
                INVOICE
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#717fe0' }}>{order.id}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                Date: {formatDateTime(order.createdAt)}<br />
                Status: <strong>{order.status}</strong><br />
                Tracking: <strong>{order.trackingNumber}</strong>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 18,
              marginBottom: 24,
              fontSize: 13,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#888', marginBottom: 4 }}>
                Billed &amp; Shipped To
              </div>
              <div style={{ fontWeight: 700, color: '#222' }}>{order.shipping?.fullName}</div>
              <div style={{ color: '#555' }}>{order.shipping?.address}</div>
              <div style={{ color: '#555' }}>
                {order.shipping?.city}, {order.shipping?.country} ({order.shipping?.postalCode})
              </div>
              <div style={{ color: '#555' }}>
                {order.customerPhone} &bull; {order.customerEmail}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#888', marginBottom: 4 }}>
                Payment &amp; Shipping Method
              </div>
              <div style={{ fontWeight: 600, color: '#222' }}>{order.payment?.status}</div>
              <div style={{ color: '#555' }}>Ref: {order.payment?.reference}</div>
              <div style={{ color: '#555', marginTop: 4 }}>{order.shippingMethod}</div>
              <div style={{ color: '#555' }}>Courier: {order.courier}</div>
            </div>
          </div>

          <div className="tg-admin-table-wrap" style={{ marginBottom: 20 }}>
          <table className="tg-admin-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item, idx) => (
                <tr key={idx}>
                  <td>
                    <div style={{ fontWeight: 600, color: '#222' }}>{item.name}</div>
                    <div style={{ fontSize: 11.5, color: '#777' }}>
                      {item.variant} &bull; {item.color}
                    </div>
                  </td>
                  <td>{item.quantity}</td>
                  <td>{formatPrice(item.price, currency, usdRate)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>
                    {formatPrice(item.price * item.quantity, currency, usdRate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          <div style={{ maxWidth: 300, marginLeft: 'auto', fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#666' }}>Subtotal</span>
              <span>{formatPrice(order.subtotal, currency, usdRate)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#00ad5f' }}>
                <span>Discount ({order.couponCode})</span>
                <span>-{formatPrice(order.discountAmount, currency, usdRate)}</span>
              </div>
            )}
            {order.warrantyAddon > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666' }}>Extended Protection</span>
                <span>{formatPrice(order.warrantyAddon, currency, usdRate)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#666' }}>Shipping</span>
              <span>
                {order.shippingCost === 0
                  ? 'FREE'
                  : formatPrice(order.shippingCost, currency, usdRate)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 17,
                fontWeight: 800,
                color: '#222',
                borderTop: '2px solid #222',
                paddingTop: 10,
                marginTop: 4,
              }}
            >
              <span>Total</span>
              <span>{formatPrice(order.total, currency, usdRate)}</span>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

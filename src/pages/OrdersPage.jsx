import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Package,
  CheckCircle2,
  Truck,
  MapPin,
  CreditCard,
  Banknote,
  ChevronDown,
  ChevronUp,
  Lock,
  ExternalLink,
  Printer,
  XCircle,
  ShieldAlert,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { formatPrice, formatDateTime } from '../utils/format'
import PageBanner from '../components/PageBanner'
import InvoiceModal from '../components/InvoiceModal'
import { swalConfirm, swalSuccess } from '../utils/alerts'

const TRACK_STEPS = ['Order Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered']

export function OrderTrackingStepper({ status }) {
  if (status === 'Cancelled') {
    return (
      <div
        style={{
          background: '#fef2f2',
          color: '#b91c1c',
          padding: '12px 16px',
          borderRadius: 6,
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        This order has been cancelled. Contact TechGrid support if you need assistance.
      </div>
    )
  }

  const currentIdx = Math.max(0, TRACK_STEPS.indexOf(status))

  return (
    <div style={{ overflowX: 'auto', paddingBottom: 6 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${TRACK_STEPS.length}, minmax(95px, 1fr))`,
          gap: 8,
          position: 'relative',
          minWidth: 580,
        }}
      >
        {TRACK_STEPS.map((step, idx) => {
          const done = idx <= currentIdx
          const current = idx === currentIdx
          return (
            <div key={step} style={{ textAlign: 'center', position: 'relative' }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  margin: '0 auto 8px',
                  background: done ? '#717fe0' : '#e2e8f0',
                  color: done ? '#ffffff' : '#94a3b8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  boxShadow: current ? '0 0 0 5px rgba(113,127,224,0.22)' : 'none',
                }}
              >
                {done ? '✓' : idx + 1}
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: done ? 600 : 400,
                  color: done ? '#222' : '#94a3b8',
                }}
              >
                {step}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function OrdersPage() {
  const [searchParams] = useSearchParams()
  const placedOrderId = searchParams.get('placed')
  const { user, openAuthModal } = useAuth()
  const { orders, currency, settings, updateOrderStatus, submitContactMessage } = useStore()
  const [expandedId, setExpandedId] = useState(placedOrderId || '')
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  const handleCancelOrder = async (order) => {
    const ok = await swalConfirm({
      title: `Cancel Order ${order.id}?`,
      text: 'This will cancel your shipment and immediately release reserved stock.',
      confirmText: 'Yes, Cancel Order',
      icon: 'warning',
      danger: true,
    })
    if (!ok) return
    await updateOrderStatus(order.id, 'Cancelled', 'Order cancelled by customer prior to dispatch.')
  }

  const handleRequestRMA = async (order) => {
    const ok = await swalConfirm({
      title: 'Request Warranty / Return (RMA)?',
      text: `Open a priority warranty or 7-day return request for order ${order.id}?`,
      confirmText: 'Submit RMA Request',
      icon: 'question',
    })
    if (!ok) return
    await submitContactMessage({
      name: order.customerName,
      email: order.customerEmail,
      phone: order.customerPhone,
      subject: `RMA / Warranty Request — ${order.id}`,
      message: `Customer requested warranty/return assistance for order ${order.id} (${order.items
        .map((i) => `${i.quantity}x ${i.name}`)
        .join(', ')}).`,
    })
    swalSuccess({
      title: 'RMA Ticket Created',
      text: `Our warranty desk has logged your request for ${order.id} and will contact you shortly.`,
    })
  }

  const myOrders = useMemo(() => {
    if (!user) return []
    return orders.filter(
      (o) => o.userId === user.uid || o.customerEmail?.toLowerCase() === user.email?.toLowerCase()
    )
  }, [orders, user])

  if (!user) {
    return (
      <div className="tg-container" style={{ padding: '90px 20px', textAlign: 'center', maxWidth: 520 }}>
        <Lock size={44} color="#717fe0" style={{ margin: '0 auto 14px' }} />
        <h2 style={{ fontSize: 25, fontWeight: 700, color: '#222', marginBottom: 10 }}>
          Sign In to View Your Orders
        </h2>
        <p style={{ fontSize: 14, color: '#666', marginBottom: 24 }}>
          View your complete order history, invoices, and real-time Pakistan &amp; DHL shipment tracking.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="coza-btn coza-btn-primary"
            onClick={() => openAuthModal('login', 'Sign in to view your orders.')}
          >
            Sign In
          </button>
          <Link to="/track-order" className="coza-btn coza-btn-outline">
            Track by Order ID
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ paddingBottom: 64 }}>
      <PageBanner
        preset="orders"
        badge="Order History"
        title="My Orders & Live Tracking"
        subtitle="Track every TechGrid shipment, print official invoices, and manage returns or warranty claims."
        crumbs={[{ label: 'My Orders' }]}
      />

      <div className="tg-container" style={{ paddingTop: 38 }}>
        {placedOrderId && (
          <div
            style={{
              background: '#f0fdf4',
              border: '1px solid #86efac',
              borderRadius: 8,
              padding: '18px 22px',
              marginBottom: 28,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#166534' }}>
              <CheckCircle2 size={24} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  Order {placedOrderId} Confirmed Successfully!
                </div>
                <div style={{ fontSize: 13 }}>
                  Your order has been synced with TechGrid Fulfillment. Track live status updates below.
                </div>
              </div>
            </div>
            <Link
              to={`/track-order?id=${placedOrderId}`}
              className="coza-btn coza-btn-dark coza-btn-sm"
            >
              Open Tracking View
            </Link>
          </div>
        )}

        {myOrders.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '74px 20px',
              border: '1px solid #e6e6e6',
              borderRadius: 8,
            }}
          >
            <Package size={48} color="#ccc" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ fontSize: 20, color: '#222', marginBottom: 8 }}>No Orders Yet</h3>
            <p style={{ fontSize: 14, color: '#777', marginBottom: 22 }}>
              When you place an order on TechGrid, you&apos;ll see full tracking &amp; receipts here.
            </p>
            <Link to="/shop" className="coza-btn coza-btn-primary">
              Shop TechGrid
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {myOrders.map((order) => {
              const isOpen = expandedId === order.id || myOrders.length === 1
              return (
                <div key={order.id} className="tg-admin-card" style={{ padding: 24 }}>
                  {/* Header Row */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 14,
                      paddingBottom: 16,
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 17, fontWeight: 700, color: '#222' }}>{order.id}</span>
                        <span
                          style={{
                            padding: '3px 11px',
                            borderRadius: 14,
                            fontSize: 12,
                            fontWeight: 600,
                            background:
                              order.status === 'Delivered'
                                ? '#dcfce7'
                                : order.status === 'Cancelled'
                                ? '#fee2e2'
                                : '#eef2ff',
                            color:
                              order.status === 'Delivered'
                                ? '#15803d'
                                : order.status === 'Cancelled'
                                ? '#b91c1c'
                                : '#4f46e5',
                          }}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 12.5, color: '#777', marginTop: 4 }}>
                        Placed on {formatDateTime(order.createdAt)} &bull; Courier: {order.courier} (
                        <strong>{order.trackingNumber}</strong>)
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: '#888' }}>Total</div>
                        <div style={{ fontSize: 17, fontWeight: 700, color: '#222' }}>
                          {formatPrice(order.total, currency, settings.usdRate)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? '' : order.id)}
                        className="tg-tool-btn"
                        style={{ height: 36 }}
                      >
                        {isOpen ? 'Hide Tracking' : 'Track & Details'}
                        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Inline Live Order Tracking Progress */}
                  <div style={{ padding: '20px 0 12px' }}>
                    <OrderTrackingStepper status={order.status} />
                  </div>

                  {/* Expanded Items + Shipping + Timeline */}
                  {isOpen && (
                    <div
                      style={{
                        borderTop: '1px solid #f1f5f9',
                        paddingTop: 20,
                        marginTop: 10,
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                        gap: 24,
                      }}
                    >
                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#222', marginBottom: 12 }}>
                          Ordered Items
                        </h4>
                        {order.items.map((item, i) => (
                          <div
                            key={i}
                            style={{
                              display: 'flex',
                              gap: 10,
                              alignItems: 'center',
                              marginBottom: 10,
                            }}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 4 }}
                            />
                            <div style={{ flex: 1 }}>
                              <Link
                                to={`/product/${item.productId}`}
                                style={{ fontSize: 13, fontWeight: 600, color: '#222' }}
                              >
                                {item.name}
                              </Link>
                              <div style={{ fontSize: 12, color: '#777' }}>
                                {item.quantity} &times;{' '}
                                {formatPrice(item.price, currency, settings.usdRate)} ({item.color})
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#222', marginBottom: 12 }}>
                          Delivery &amp; Payment
                        </h4>
                        <div style={{ fontSize: 13, color: '#555', display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <MapPin size={15} color="#717fe0" style={{ flexShrink: 0, marginTop: 2 }} />
                            <span>
                              {order.shipping?.fullName} — {order.shipping?.address},{' '}
                              {order.shipping?.city}, {order.shipping?.country} (
                              {order.shipping?.postalCode})
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <Truck size={15} color="#00ad5f" style={{ flexShrink: 0, marginTop: 2 }} />
                            <span>{order.shippingMethod}</span>
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {order.payment?.method === 'cod' ? (
                              <Banknote size={15} color="#00ad5f" />
                            ) : (
                              <CreditCard size={15} color="#717fe0" />
                            )}
                            <span>
                              {order.payment?.status} ({order.payment?.reference})
                            </span>
                          </div>
                        </div>

                        <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                          <Link
                            to={`/track-order?id=${order.id}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: '#717fe0',
                            }}
                          >
                            Live Tracking <ExternalLink size={13} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setInvoiceOrder(order)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: '#222',
                              padding: '4px 10px',
                              borderRadius: 5,
                              background: '#f1f5f9',
                            }}
                          >
                            <Printer size={13} /> Invoice
                          </button>
                          {(order.status === 'Order Placed' || order.status === 'Confirmed') && (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: '#e65540',
                                padding: '4px 10px',
                                borderRadius: 5,
                                background: '#fef2f2',
                              }}
                            >
                              <XCircle size={13} /> Cancel Order
                            </button>
                          )}
                          {order.status === 'Delivered' && (
                            <button
                              type="button"
                              onClick={() => handleRequestRMA(order)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: '#4f46e5',
                                padding: '4px 10px',
                                borderRadius: 5,
                                background: '#eef2ff',
                              }}
                            >
                              <ShieldAlert size={13} /> Warranty / Return
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#222', marginBottom: 12 }}>
                          Tracking Activity Log
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          {(order.timeline || []).map((ev, idx) => (
                            <div
                              key={idx}
                              style={{
                                borderLeft: '2px solid #717fe0',
                                paddingLeft: 12,
                                fontSize: 12.5,
                              }}
                            >
                              <div style={{ fontWeight: 600, color: '#222' }}>{ev.status}</div>
                              <div style={{ color: '#666' }}>{ev.note}</div>
                              <div style={{ fontSize: 11, color: '#999' }}>
                                {formatDateTime(ev.timestamp)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
      <InvoiceModal
        order={invoiceOrder}
        currency={currency}
        usdRate={settings.usdRate}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  )
}

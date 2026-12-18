import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Truck, MapPin, PackageCheck, Clock } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'
import { OrderTrackingStepper } from './OrdersPage'
import { formatDateTime, formatPrice } from '../utils/format'
import PageBanner from '../components/PageBanner'

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const { orders, currency, settings, trackOrderByQuery } = useStore()
  const [query, setQuery] = useState(searchParams.get('id') || '')
  const [searched, setSearched] = useState(Boolean(searchParams.get('id')))
  const [remoteOrder, setRemoteOrder] = useState(null)
  const [searching, setSearching] = useState(false)

  const performTrack = async (q) => {
    const clean = String(q || '').trim()
    if (!clean) return
    setSearched(true)
    setSearching(true)
    const found = await trackOrderByQuery(clean)
    setRemoteOrder(found)
    setSearching(false)
  }

  useEffect(() => {
    const idParam = searchParams.get('id')
    if (idParam) {
      setQuery(idParam)
      performTrack(idParam)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const foundOrder =
    remoteOrder ||
    orders.find(
      (o) =>
        o.id.toLowerCase() === query.trim().toLowerCase() ||
        (o.trackingNumber || '').toLowerCase() === query.trim().toLowerCase()
    )

  const recentUserOrders = user
    ? orders
        .filter((o) => o.userId === user.uid || o.customerEmail === user.email)
        .slice(0, 4)
    : []

  const handleTrack = (e) => {
    e.preventDefault()
    performTrack(query)
  }

  return (
    <div style={{ paddingBottom: 70 }}>
      <PageBanner
        preset="track"
        badge="Real-Time Courier Sync"
        title="Track Your Shipment"
        subtitle="Enter your TechGrid Order ID (TG-2026-xxxxx) or TCS / DHL tracking number for instant delivery updates."
        crumbs={[{ label: 'Track Order' }]}
      />

      <div className="tg-container" style={{ maxWidth: 860, paddingTop: 42 }}>
        <form
          onSubmit={handleTrack}
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          <input
            className="tg-input"
            style={{ flex: 1, minWidth: 240, height: 48 }}
            placeholder="Enter Order ID (TG-2026-...) or Courier Tracking #"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" disabled={searching} className="coza-btn coza-btn-primary">
            <Search size={16} /> {searching ? 'Tracking...' : 'Track Shipment'}
          </button>
        </form>

        {recentUserOrders.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 28 }}>
            <span style={{ fontSize: 12.5, color: '#777' }}>Your recent orders:</span>
            {recentUserOrders.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`tg-tag-pill ${query === o.id ? 'active' : ''}`}
                onClick={() => {
                  setQuery(o.id)
                  performTrack(o.id)
                }}
              >
                {o.id} ({o.status})
              </button>
            ))}
          </div>
        )}

        {searched && !foundOrder && (
          <div
            className="tg-admin-card"
            style={{ textAlign: 'center', padding: '44px 20px', color: '#666' }}
          >
            <PackageCheck size={40} color="#cbd5e1" style={{ margin: '0 auto 10px' }} />
            <h4 style={{ color: '#222', marginBottom: 6 }}>No Order Found for &ldquo;{query}&rdquo;</h4>
            <p style={{ fontSize: 13.5 }}>
              Double-check your Order ID from your Orders page or confirmation receipt.
            </p>
          </div>
        )}

        {foundOrder && (
          <div className="tg-admin-card" style={{ padding: 28 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 14,
                paddingBottom: 18,
                borderBottom: '1px solid #ececec',
                marginBottom: 24,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: '#717fe0', fontWeight: 700, textTransform: 'uppercase' }}>
                  Live Shipment Status
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#222' }}>{foundOrder.id}</h2>
                <div style={{ fontSize: 13, color: '#666' }}>
                  {foundOrder.courier} &bull; Tracking: <strong>{foundOrder.trackingNumber}</strong>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: '#888' }}>Order Total</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#222' }}>
                  {formatPrice(foundOrder.total, currency, settings.usdRate)}
                </div>
                <div style={{ fontSize: 12, color: '#00ad5f', fontWeight: 600 }}>
                  {foundOrder.payment?.status}
                </div>
              </div>
            </div>

            <OrderTrackingStepper status={foundOrder.status} />

            <div
              style={{
                marginTop: 28,
                paddingTop: 22,
                borderTop: '1px solid #f1f5f9',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 24,
              }}
            >
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#222', marginBottom: 12 }}>
                  Shipment Updates
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(foundOrder.timeline || []).map((ev, i) => (
                    <div key={i} style={{ borderLeft: '2px solid #717fe0', paddingLeft: 12 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#222' }}>{ev.status}</div>
                      <div style={{ fontSize: 12.5, color: '#666' }}>{ev.note}</div>
                      <div style={{ fontSize: 11, color: '#999', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Clock size={11} /> {formatDateTime(ev.timestamp)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#222', marginBottom: 12 }}>
                  Destination
                </h4>
                <div style={{ fontSize: 13.5, color: '#555', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <MapPin size={16} color="#717fe0" />
                    <span>
                      {foundOrder.shipping?.fullName}, {foundOrder.shipping?.city},{' '}
                      {foundOrder.shipping?.country}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Truck size={16} color="#00ad5f" />
                    <span>{foundOrder.shippingMethod}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

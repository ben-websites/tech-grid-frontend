import { useState } from 'react'
import { Link } from 'react-router-dom'
import { User, Package, Heart, ShieldCheck, Save, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { PAKISTAN_CITIES } from '../data/pakistanProducts'
import { formatPrice } from '../utils/format'
import PageBanner from '../components/PageBanner'
import { swalConfirm } from '../utils/alerts'

export default function ProfilePage() {
  const { user, isAdmin, openAuthModal, updateUserProfile, logout } = useAuth()
  const { orders, wishlist, currency, settings, showToast } = useStore()

  const [displayName, setDisplayName] = useState(user?.displayName || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [city, setCity] = useState(user?.city || 'Karachi')
  const [saving, setSaving] = useState(false)

  if (!user) {
    return (
      <div className="tg-container" style={{ padding: '90px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 24, color: '#222', marginBottom: 12 }}>Sign In to View Profile</h2>
        <button
          type="button"
          className="coza-btn coza-btn-primary"
          onClick={() => openAuthModal('login')}
        >
          Sign In / Get Started
        </button>
      </div>
    )
  }

  const myOrders = orders.filter(
    (o) => o.userId === user.uid || o.customerEmail?.toLowerCase() === user.email?.toLowerCase()
  )
  const totalSpent = myOrders.reduce((s, o) => s + (o.total || 0), 0)

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    await updateUserProfile({ displayName: displayName.trim(), phone: phone.trim(), city })
    setSaving(false)
    showToast('Profile updated successfully!', 'success')
  }

  return (
    <div style={{ paddingBottom: 70 }}>
      <PageBanner
        preset="profile"
        badge="Account Center"
        title="My TechGrid Profile"
        subtitle={user.email}
        crumbs={[{ label: 'Profile' }]}
      />

      <div className="tg-container" style={{ maxWidth: 920, paddingTop: 38 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 18,
            marginBottom: 28,
          }}
        >
          <div className="tg-admin-card">
            <div style={{ fontSize: 12, color: '#888' }}>Total Orders</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#222' }}>{myOrders.length}</div>
          </div>
          <div className="tg-admin-card">
            <div style={{ fontSize: 12, color: '#888' }}>Total Spent</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#717fe0' }}>
              {formatPrice(totalSpent, currency, settings.usdRate)}
            </div>
          </div>
          <div className="tg-admin-card">
            <div style={{ fontSize: 12, color: '#888' }}>Wishlist Items</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#e65540' }}>{wishlist.length}</div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 24,
          }}
        >
          <form onSubmit={handleSave} className="tg-admin-card" style={{ padding: 26 }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: '#222', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={18} color="#717fe0" /> Account Details
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="tg-label">Display Name</label>
                <input
                  className="tg-input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div>
                <label className="tg-label">Email</label>
                <input className="tg-input" value={user.email} disabled style={{ background: '#f5f5f5' }} />
              </div>
              <div>
                <label className="tg-label">Phone Number</label>
                <input
                  className="tg-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                />
              </div>
              <div>
                <label className="tg-label">Default City</label>
                <select className="tg-select" value={city} onChange={(e) => setCity(e.target.value)}>
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="Outside Pakistan">Outside Pakistan</option>
                </select>
              </div>
              <button type="submit" disabled={saving} className="coza-btn coza-btn-primary coza-btn-sm">
                <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

          <div className="tg-admin-card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: '#222', marginBottom: 6 }}>
              Quick Actions
            </h3>
            <Link to="/orders" className="coza-btn coza-btn-outline coza-btn-sm" style={{ justifyContent: 'flex-start' }}>
              <Package size={16} /> View My Orders &amp; Tracking
            </Link>
            <Link to="/shop?wishlist=1" className="coza-btn coza-btn-outline coza-btn-sm" style={{ justifyContent: 'flex-start' }}>
              <Heart size={16} /> Saved Wishlist ({wishlist.length})
            </Link>
            {isAdmin && (
              <Link to="/admin" className="coza-btn coza-btn-primary coza-btn-sm" style={{ justifyContent: 'flex-start' }}>
                <ShieldCheck size={16} /> Open TechGrid Admin Panel
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                const ok = await swalConfirm({
                  title: 'Sign Out?',
                  text: 'Are you sure you want to sign out of your TechGrid account?',
                  confirmText: 'Sign Out',
                })
                if (ok) logout()
              }}
              className="coza-btn coza-btn-light coza-btn-sm"
              style={{ justifyContent: 'flex-start', marginTop: 'auto', color: '#e65540' }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

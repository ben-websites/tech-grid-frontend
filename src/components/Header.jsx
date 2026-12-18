import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Search,
  ShoppingCart,
  Heart,
  Menu,
  X,
  User,
  Package,
  LogOut,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Globe,
  Truck,
  Sparkles,
  Scale,
  HelpCircle,
  Home,
  Store,
  Cpu,
  Flame,
  Laptop,
  Smartphone,
  Monitor,
  Headphones,
  Info,
  Phone,
  MessageCircle,
} from 'lucide-react'
import TGLogo from './TGLogo'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { swalConfirm } from '../utils/alerts'

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'

  const { user, isAdmin, openAuthModal, logout } = useAuth()
  const {
    cartCount,
    wishlist,
    compareIds,
    currency,
    setCurrency,
    settings,
    setCartDrawerOpen,
    setSearchModalOpen,
    showToast,
  } = useStore()

  const [scrolled, setScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 32)
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setProfileMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  useEffect(() => {
    const onClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const initials = (user?.displayName || user?.email || 'TG')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = async () => {
    const ok = await swalConfirm({
      title: 'Sign Out of TechGrid?',
      text: 'You will need to sign in again to access your cart and orders.',
      confirmText: 'Yes, Sign Out',
      icon: 'question',
    })
    if (!ok) return
    await logout()
    setProfileMenuOpen(false)
    setMobileOpen(false)
    showToast('Signed out successfully', 'info')
    if (location.pathname.startsWith('/admin')) navigate('/')
  }

  return (
    <>
      {/* Desktop Black Top Bar */}
      <div className="tg-topbar">
        <div className="tg-container tg-topbar-inner">
          <div className="tg-topbar-left">
            <span className="tg-topbar-dot" />
            <span>{settings.announcement}</span>
          </div>

          <div className="tg-topbar-right">
            <Link to="/track-order" className="tg-topbar-item">
              <Truck size={13} />
              Track Order
            </Link>

            <Link to="/faq" className="tg-topbar-item">
              <HelpCircle size={13} />
              Help &amp; FAQs
            </Link>

            <button
              type="button"
              className="tg-topbar-item"
              onClick={() => setCurrency(currency === 'PKR' ? 'USD' : 'PKR')}
              title="Switch currency (PKR / USD)"
            >
              <Globe size={13} />
              <span>{currency === 'PKR' ? 'PKR (Rs)' : 'USD ($)'}</span>
            </button>

            {!user ? (
              <button
                type="button"
                className="tg-topbar-item tg-topbar-getstarted"
                onClick={() => openAuthModal('signup')}
              >
                <Sparkles size={13} />
                Get Started
              </button>
            ) : (
              <div className="tg-topbar-profile-wrap" ref={profileRef}>
                <button
                  type="button"
                  className="tg-topbar-profile-btn"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                >
                  <span className="tg-avatar-sm">{initials}</span>
                  <span>{user.displayName || 'My Profile'}</span>
                  <ChevronDown size={13} />
                </button>

                {profileMenuOpen && (
                  <div className="tg-profile-dropdown">
                    <div className="tg-profile-dd-head">
                      <span className="tg-profile-dd-name">{user.displayName}</span>
                      <span className="tg-profile-dd-email">{user.email}</span>
                    </div>

                    <Link to="/profile" className="tg-profile-dd-item">
                      <User size={15} />
                      My Profile
                    </Link>

                    <Link to="/orders" className="tg-profile-dd-item">
                      <Package size={15} />
                      My Orders &amp; Tracking
                    </Link>

                    <Link to="/shop?wishlist=1" className="tg-profile-dd-item">
                      <Heart size={15} />
                      Saved Wishlist ({wishlist.length})
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="tg-profile-dd-item"
                        style={{ color: '#717fe0', fontWeight: 600 }}
                      >
                        <ShieldCheck size={15} />
                        Admin Panel
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="tg-profile-dd-item danger"
                    >
                      <LogOut size={15} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Slim Mobile Top Strip */}
      <div className="tg-mobile-promo-strip">
        <div className="tg-container tg-mobile-promo-inner">
          <span className="tg-mobile-promo-txt">
            <span className="tg-topbar-dot" />
            PK COD &amp; Global DHL Express
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <Link to="/track-order" style={{ color: '#cbd5e1', fontSize: 11, fontWeight: 500 }}>
              Track
            </Link>
            <button
              type="button"
              onClick={() => setCurrency(currency === 'PKR' ? 'USD' : 'PKR')}
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                fontSize: 10.5,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 10,
              }}
            >
              {currency}
            </button>
          </div>
        </div>
      </div>

      {/* Silky Sticky Main Navbar with Scroll Progress */}
      <header
        className={`tg-header-wrap ${isHome && !scrolled ? 'is-home-top' : ''} ${
          scrolled ? 'is-scrolled' : ''
        }`}
      >
        <div className="tg-container tg-nav">
          <div className="tg-nav-left">
            <Link to="/" aria-label="TechGrid Home" className="tg-brand-logo-link">
              <span className="tg-hide-sm">
                <TGLogo />
              </span>
              <span className="tg-show-sm">
                <TGLogo size="sm" />
              </span>
            </Link>

            <nav className="tg-main-menu" aria-label="Primary">
              <NavLink to="/" end className={({ isActive }) => `tg-menu-link ${isActive ? 'active' : ''}`}>
                Home
              </NavLink>

              {/* Interactive Shop Mega-Menu */}
              <div className="tg-mega-trigger">
                <NavLink
                  to="/shop"
                  className={({ isActive }) => `tg-menu-link ${isActive ? 'active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  Shop <ChevronDown size={13} />
                </NavLink>

                <div className="tg-mega-panel">
                  <div className="tg-mega-col">
                    <h6>Categories</h6>
                    <Link to="/shop">All Tech Products</Link>
                    <Link to="/shop?category=laptops">Laptops &amp; MacBooks</Link>
                    <Link to="/shop?category=mobiles">PTA Approved Mobiles</Link>
                    <Link to="/shop?category=monitors">LCDs &amp; Gaming Monitors</Link>
                    <Link to="/shop?category=components">CPUs, GPUs &amp; PC Parts</Link>
                    <Link to="/shop?category=accessories">Computer Accessories</Link>
                  </div>
                  <div className="tg-mega-col">
                    <h6>Top Brands</h6>
                    <Link to="/shop?brand=Apple">Apple</Link>
                    <Link to="/shop?brand=Samsung">Samsung</Link>
                    <Link to="/shop?brand=ASUS">ASUS / ROG</Link>
                    <Link to="/shop?brand=HP">HP &amp; Victus</Link>
                    <Link to="/shop?brand=NVIDIA">NVIDIA GeForce</Link>
                    <Link to="/shop?brand=Logitech">Logitech G</Link>
                  </div>
                  <div className="tg-mega-col">
                    <h6>Power Tools</h6>
                    <Link to="/pc-builder" style={{ color: '#717fe0', fontWeight: 700 }}>
                      Custom PC Builder
                    </Link>
                    <Link to="/shop?sale=1" style={{ color: '#e65540', fontWeight: 700 }}>
                      Flash Sale (Up to 70%)
                    </Link>
                    <Link to="/compare">Compare Tech Specs</Link>
                    <Link to="/track-order">Track Shipment</Link>
                    <Link to="/faq">Help &amp; FAQs</Link>
                  </div>
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #171b2d 0%, #372554 100%)',
                      borderRadius: 8,
                      padding: 16,
                      color: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: 1,
                          background: '#e65540',
                          padding: '2px 8px',
                          borderRadius: 10,
                          textTransform: 'uppercase',
                        }}
                      >
                        Custom Rigs
                      </span>
                      <div style={{ fontSize: 15, fontWeight: 700, marginTop: 10, lineHeight: 1.3 }}>
                        Build Your Dream Gaming PC
                      </div>
                      <p style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 6 }}>
                        Live socket &amp; PSU wattage checker with Pakistan delivery.
                      </p>
                    </div>
                    <Link
                      to="/pc-builder"
                      style={{
                        marginTop: 12,
                        background: '#717fe0',
                        color: '#ffffff',
                        textAlign: 'center',
                        padding: '7px 12px',
                        borderRadius: 18,
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      Open PC Builder &rarr;
                    </Link>
                  </div>
                </div>
              </div>

              <NavLink
                to="/pc-builder"
                className={({ isActive }) => `tg-menu-link ${isActive ? 'active' : ''}`}
              >
                PC Builder
              </NavLink>

              <Link
                to="/shop?sale=1"
                className={`tg-menu-link ${location.search.includes('sale=1') ? 'active' : ''}`}
              >
                Flash Deals
                <span className="tg-menu-badge">SALE</span>
              </Link>
              <NavLink
                to="/orders"
                className={({ isActive }) => `tg-menu-link ${isActive ? 'active' : ''}`}
              >
                Orders
              </NavLink>
              <NavLink
                to="/faq"
                className={({ isActive }) => `tg-menu-link ${isActive ? 'active' : ''}`}
              >
                FAQs
              </NavLink>
              <NavLink
                to="/contact"
                className={({ isActive }) => `tg-menu-link ${isActive ? 'active' : ''}`}
              >
                Contact
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) => `tg-menu-link ${isActive ? 'active' : ''}`}
                  style={{ color: '#717fe0', fontWeight: 600 }}
                >
                  Admin
                </NavLink>
              )}
            </nav>
          </div>

          <div className="tg-icon-group">
            <button
              type="button"
              className="tg-icon-btn"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Global Search"
              title="Search entire store"
            >
              <Search size={20} />
            </button>

            <button
              type="button"
              className="tg-icon-btn tg-hide-xs"
              onClick={() => navigate('/compare')}
              aria-label="Compare Specs"
              title="Compare Tech Specs"
            >
              <Scale size={20} />
              {compareIds.length > 0 && <span className="tg-icon-count">{compareIds.length}</span>}
            </button>

            <button
              type="button"
              className="tg-icon-btn"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open Cart"
              title="Shopping Cart"
            >
              <ShoppingCart size={20} />
              <span className="tg-icon-count">{cartCount}</span>
            </button>

            <button
              type="button"
              className="tg-icon-btn tg-hide-sm"
              onClick={() => navigate('/shop?wishlist=1')}
              aria-label="Wishlist"
              title="Saved Wishlist"
            >
              <Heart size={20} />
              <span className="tg-icon-count">{wishlist.length}</span>
            </button>

            <button
              type="button"
              className="tg-mobile-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>
          </div>
        </div>

        <div className="tg-scroll-progress" style={{ width: `${scrollProgress}%` }} />
      </header>

      {/* App-Grade Slide-Over Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="tg-mobile-drawer-backdrop" onClick={() => setMobileOpen(false)}>
          <aside className="tg-mobile-drawer" onClick={(e) => e.stopPropagation()}>
            {/* Drawer Header */}
            <div className="tg-md-head">
              <TGLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="tg-md-close"
                aria-label="Close navigation"
              >
                <X size={20} />
              </button>
            </div>

            {/* User Auth / Profile Card */}
            <div className="tg-md-user-card">
              {!user ? (
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#222', marginBottom: 4 }}>
                    Welcome to TechGrid Pakistan
                  </div>
                  <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
                    Sign in to sync your cart, track deliveries &amp; unlock deals.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button
                      type="button"
                      className="coza-btn coza-btn-dark coza-btn-sm"
                      style={{ padding: '0 10px', minHeight: 36 }}
                      onClick={() => {
                        setMobileOpen(false)
                        openAuthModal('login')
                      }}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      className="coza-btn coza-btn-primary coza-btn-sm"
                      style={{ padding: '0 10px', minHeight: 36 }}
                      onClick={() => {
                        setMobileOpen(false)
                        openAuthModal('signup')
                      }}
                    >
                      Get Started
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span className="tg-avatar-sm" style={{ width: 38, height: 38, fontSize: 14, flexShrink: 0 }}>
                      {initials}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#222', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user.displayName}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user.email}
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/profile"
                    style={{ fontSize: 12, fontWeight: 600, color: '#717fe0', whiteSpace: 'nowrap' }}
                  >
                    Profile &rarr;
                  </Link>
                </div>
              )}
            </div>

            {/* Scrollable Links */}
            <div className="tg-md-scroll">
              <div className="tg-md-group-label">Shop &amp; Categories</div>
              <Link to="/" className="tg-md-link">
                <span><Home size={16} /> Home</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/shop" className="tg-md-link">
                <span><Store size={16} /> Shop All Tech</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/shop?sale=1" className="tg-md-link" style={{ color: '#e65540', fontWeight: 600 }}>
                <span><Flame size={16} /> Flash Deals (Up to 70% OFF)</span>
                <span className="tg-md-pill">SALE</span>
              </Link>
              <Link to="/pc-builder" className="tg-md-link" style={{ color: '#717fe0', fontWeight: 600 }}>
                <span><Cpu size={16} /> Custom PC Builder</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/shop?category=laptops" className="tg-md-link">
                <span><Laptop size={16} /> Laptops &amp; MacBooks</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/shop?category=mobiles" className="tg-md-link">
                <span><Smartphone size={16} /> PTA Approved Mobiles</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/shop?category=monitors" className="tg-md-link">
                <span><Monitor size={16} /> LCDs &amp; Gaming Monitors</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/shop?category=accessories" className="tg-md-link">
                <span><Headphones size={16} /> Accessories &amp; Audio</span>
                <ChevronRight size={15} />
              </Link>

              <div className="tg-md-group-label" style={{ marginTop: 14 }}>Orders &amp; Support</div>
              <Link to="/orders" className="tg-md-link">
                <span><Package size={16} /> My Orders</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/track-order" className="tg-md-link">
                <span><Truck size={16} /> Track Shipment</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/compare" className="tg-md-link">
                <span><Scale size={16} /> Compare Specs ({compareIds.length})</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/shop?wishlist=1" className="tg-md-link">
                <span><Heart size={16} /> Saved Wishlist ({wishlist.length})</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/faq" className="tg-md-link">
                <span><HelpCircle size={16} /> Help &amp; FAQs</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/about" className="tg-md-link">
                <span><Info size={16} /> About TechGrid</span>
                <ChevronRight size={15} />
              </Link>
              <Link to="/contact" className="tg-md-link">
                <span><Phone size={16} /> Contact Support</span>
                <ChevronRight size={15} />
              </Link>

              {isAdmin && (
                <Link to="/admin" className="tg-md-link" style={{ color: '#717fe0', fontWeight: 700 }}>
                  <span><ShieldCheck size={16} /> Admin Panel</span>
                  <ChevronRight size={15} />
                </Link>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="tg-md-foot">
              <a
                href="https://wa.me/923008429100"
                target="_blank"
                rel="noreferrer"
                style={{
                  flex: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 7,
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: '#16a34a',
                  color: '#ffffff',
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                <MessageCircle size={15} /> WhatsApp Help
              </a>
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: '#fef2f2',
                    color: '#e65540',
                    fontSize: 12.5,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <LogOut size={15} /> Out
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  )
}

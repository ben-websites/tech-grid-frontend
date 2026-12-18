import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Home, Store, Cpu, ShoppingCart, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'

export default function MobileBottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, openAuthModal } = useAuth()
  const { cartCount, setCartDrawerOpen } = useStore()

  if (location.pathname.startsWith('/admin')) return null

  return (
    <nav className="tg-mobile-bottom-nav" aria-label="Mobile navigation">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `tg-mbn-item ${isActive ? 'active' : ''}`}
      >
        <Home size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/shop"
        className={({ isActive }) => `tg-mbn-item ${isActive ? 'active' : ''}`}
      >
        <Store size={20} />
        <span>Shop</span>
      </NavLink>

      <NavLink
        to="/pc-builder"
        className={({ isActive }) => `tg-mbn-item ${isActive ? 'active' : ''}`}
      >
        <Cpu size={20} />
        <span>PC Build</span>
      </NavLink>

      <button
        type="button"
        className={`tg-mbn-item ${location.pathname === '/cart' ? 'active' : ''}`}
        onClick={() => setCartDrawerOpen(true)}
      >
        <span className="tg-mbn-icon-wrap">
          <ShoppingCart size={20} />
          {cartCount > 0 && <span className="tg-mbn-badge">{cartCount}</span>}
        </span>
        <span>Cart</span>
      </button>

      <button
        type="button"
        className={`tg-mbn-item ${location.pathname === '/profile' || location.pathname === '/orders' ? 'active' : ''}`}
        onClick={() => {
          if (user) navigate('/profile')
          else openAuthModal('login')
        }}
      >
        <User size={20} />
        <span>{user ? 'Profile' : 'Account'}</span>
      </button>
    </nav>
  )
}

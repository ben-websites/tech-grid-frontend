import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  AlertTriangle,
  Flame,
  ShoppingBag,
  Users,
  Settings,
  TicketPercent,
  Menu,
  X,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
  ShieldCheck,
  Mail,
  LogOut,
  Search,
  PackageCheck,
  Download,
  Printer,
  Bell,
  TrendingUp,
  History,
} from 'lucide-react'
import TGLogo from '../../components/TGLogo'
import AdminProductModal from './AdminProductModal'
import InvoiceModal from '../../components/InvoiceModal'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'
import { CATEGORIES } from '../../data/pakistanProducts'
import { formatPrice, getEffectivePrice, formatDate, formatDateTime } from '../../utils/format'
import { swalConfirm, swalToast } from '../../utils/alerts'

const ORDER_STATUSES = [
  'Order Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
]

function downloadCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
  swalToast(`Exported ${filename}`, 'success')
}

export default function AdminDashboard() {
  const { user, isAdmin, login, logout } = useAuth()
  const {
    products,
    orders,
    allUsers,
    messages,
    coupons,
    restockAlerts,
    auditLogs,
    emailLogs,
    settings,
    saveProduct,
    deleteProduct,
    updateProductStock,
    applyProductSale,
    applyCategorySale,
    updateOrderStatus,
    updateUserAdmin,
    saveCoupon,
    deleteCoupon,
    markMessageRead,
    updateSettings,
    showToast,
  } = useStore()

  const [tab, setTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [showProductModal, setShowProductModal] = useState(false)
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  const [productSearch, setProductSearch] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')
  const [orderFilter, setOrderFilter] = useState('All')
  const [trackingDrafts, setTrackingDrafts] = useState({})

  // Inventory / Low Stock state
  const [inventoryFilter, setInventoryFilter] = useState('alerts')
  const [stockDrafts, setStockDrafts] = useState({})

  // Bulk Flash Sale state
  const [bulkCat, setBulkCat] = useState('accessories')
  const [bulkPct, setBulkPct] = useState(50)
  const [customDiscounts, setCustomDiscounts] = useState({})

  // New Coupon form state
  const [couponCode, setCouponCode] = useState('')
  const [couponType, setCouponType] = useState('percent')
  const [couponVal, setCouponVal] = useState(10)
  const [couponMin, setCouponMin] = useState(5000)

  // Store Settings state
  const [announcement, setAnnouncement] = useState(settings.announcement)
  const [freeThreshold, setFreeThreshold] = useState(settings.freeShippingThreshold)
  const [lowStockThreshold, setLowStockThreshold] = useState(settings.lowStockThreshold ?? 5)
  const [usdRate, setUsdRate] = useState(settings.usdRate)
  const [flashActive, setFlashActive] = useState(settings.flashSaleBannerActive)
  const [flashText, setFlashText] = useState(settings.flashSaleBannerText)
  const [flashHours, setFlashHours] = useState(settings.flashSaleHours ?? 18)

  // Clean blank Admin Sign-In form
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginErr, setLoginErr] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)

  const threshold = Number(settings.lowStockThreshold ?? 5)

  // Strictly exclude admin accounts from customer list
  const customerAccounts = useMemo(() => {
    const q = customerSearch.trim().toLowerCase()
    return allUsers
      .filter((u) => (u.role || 'customer') !== 'admin')
      .filter((u) => {
        if (!q) return true
        return (
          (u.displayName || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (u.city || '').toLowerCase().includes(q) ||
          (u.phone || '').toLowerCase().includes(q)
        )
      })
  }, [allUsers, customerSearch])

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled')
    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total || 0), 0)
    const avgOrderValue = validOrders.length ? Math.round(totalRevenue / validOrders.length) : 0
    const codOrders = validOrders.filter((o) => o.payment?.method === 'cod').length
    const cardOrders = validOrders.length - codOrders
    const domesticOrders = validOrders.filter((o) => o.shipping?.country === 'Pakistan').length
    const intlOrders = validOrders.length - domesticOrders

    const activeSales = products.filter((p) => p.onSale && p.discountPercent > 0).length
    const outOfStock = products.filter((p) => (p.stock ?? 0) <= 0)
    const lowStock = products.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) <= threshold)
    const alertProducts = [...outOfStock, ...lowStock].sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
    const healthyStock = products.filter((p) => (p.stock ?? 0) > threshold)
    const inventoryValue = products.reduce(
      (sum, p) => sum + getEffectivePrice(p) * Math.max(0, Number(p.stock) || 0),
      0
    )
    const unreadMsgs = messages.filter((m) => !m.read).length
    const totalCustomers = allUsers.filter((u) => (u.role || 'customer') !== 'admin').length

    return {
      totalRevenue,
      avgOrderValue,
      codOrders,
      cardOrders,
      domesticOrders,
      intlOrders,
      validOrdersCount: validOrders.length,
      activeSales,
      outOfStock,
      lowStock,
      alertProducts,
      healthyStock,
      inventoryValue,
      unreadMsgs,
      totalCustomers,
    }
  }, [orders, products, messages, allUsers, threshold])

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  }, [products, productSearch])

  const inventoryList = useMemo(() => {
    let list = products
    if (inventoryFilter === 'alerts') {
      list = products.filter((p) => (p.stock ?? 0) <= threshold)
    } else if (inventoryFilter === 'oos') {
      list = products.filter((p) => (p.stock ?? 0) <= 0)
    } else if (inventoryFilter === 'low') {
      list = products.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) <= threshold)
    }
    return [...list].sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
  }, [products, inventoryFilter, threshold])

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders
    return orders.filter((o) => o.status === orderFilter)
  }, [orders, orderFilter])

  // Admin Login Screen
  if (!user || !isAdmin) {
    const handleAdminSignIn = async (e) => {
      e.preventDefault()
      setLoginErr('')
      setLoginBusy(true)
      try {
        const logged = await login({ email: loginEmail, password: loginPassword })
        if (logged.role !== 'admin') {
          await logout()
          setLoginErr('Access denied. Authorized personnel only.')
        } else {
          showToast('Signed in to TechGrid Management Portal', 'success')
        }
      } catch {
        setLoginErr('Invalid credentials. Please verify your email and password.')
      } finally {
        setLoginBusy(false)
      }
    }

    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #141722 0%, #242a44 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <div
          className="tg-modal-card"
          style={{ width: '100%', maxWidth: 420, borderRadius: 12, padding: 36 }}
        >
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <TGLogo size="sm" />
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginTop: 14 }}>
              Store Management Sign In
            </h2>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Authorized TechGrid staff access only.
            </p>
          </div>

          {loginErr && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                padding: '10px 12px',
                borderRadius: 6,
                fontSize: 12.5,
                marginBottom: 14,
              }}
            >
              {loginErr}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label className="tg-label">Email Address</label>
              <input
                className="tg-input"
                type="email"
                placeholder="Enter staff email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="tg-label">Password</label>
              <input
                className="tg-input"
                type="password"
                placeholder="Enter password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loginBusy} className="coza-btn coza-btn-primary" style={{ width: '100%' }}>
              <ShieldCheck size={16} />
              {loginBusy ? 'Verifying...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13 }}>
            <Link to="/" style={{ color: '#717fe0', fontWeight: 600 }}>
              &larr; Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const navItems = [
    { id: 'overview', label: 'Analytics Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'products', label: `Products (${products.length})`, icon: <Package size={18} /> },
    {
      id: 'inventory',
      label: 'Low Stock & Inventory',
      badge: stats.alertProducts.length,
      icon: <AlertTriangle size={18} />,
    },
    { id: 'sales', label: `Flash Sales (${stats.activeSales})`, icon: <Flame size={18} /> },
    { id: 'coupons', label: `Promo Coupons (${coupons.length})`, icon: <TicketPercent size={18} /> },
    { id: 'orders', label: `Orders (${orders.length})`, icon: <ShoppingBag size={18} /> },
    { id: 'users', label: `Customers (${stats.totalCustomers})`, icon: <Users size={18} /> },
    { id: 'audit', label: `Audit & Emails (${auditLogs.length})`, icon: <History size={18} /> },
    {
      id: 'settings',
      label: 'Inbox & Settings',
      badge: stats.unreadMsgs,
      icon: <Settings size={18} />,
    },
  ]

  const handleAdminLogout = async () => {
    const ok = await swalConfirm({
      title: 'Sign Out of Management Portal?',
      text: 'You will be logged out of the TechGrid Admin Console.',
      confirmText: 'Sign Out',
    })
    if (ok) logout()
  }

  const handleDeleteProduct = async (p) => {
    const ok = await swalConfirm({
      title: 'Delete Product Permanently?',
      text: `"${p.name}" will be permanently removed from the store catalog.`,
      confirmText: 'Yes, Delete',
      icon: 'warning',
      danger: true,
    })
    if (ok) deleteProduct(p.id)
  }

  const handleBulkSale = async (activate) => {
    const catName = CATEGORIES.find((c) => c.id === bulkCat)?.label || bulkCat
    const ok = await swalConfirm({
      title: activate ? `Launch ${bulkPct}% OFF Flash Sale?` : `Clear Sale on ${catName}?`,
      text: activate
        ? `This will immediately drop prices by ${bulkPct}% on all products in "${catName}".`
        : `This will restore original prices for all products in "${catName}".`,
      confirmText: activate ? `Apply ${bulkPct}% OFF` : 'Clear Sale',
      icon: activate ? 'question' : 'warning',
      danger: !activate,
    })
    if (ok) applyCategorySale(bulkCat, activate, activate ? bulkPct : 0)
  }

  const handleOrderStatusChange = async (order, nextStatus) => {
    if (nextStatus === 'Cancelled') {
      const ok = await swalConfirm({
        title: `Cancel Order ${order.id}?`,
        text: 'Cancelling this order will automatically restore all item quantities back into inventory.',
        confirmText: 'Cancel Order & Restore Stock',
        icon: 'warning',
        danger: true,
      })
      if (!ok) return
    }
    updateOrderStatus(
      order.id,
      nextStatus,
      '',
      trackingDrafts[order.id] || order.trackingNumber
    )
  }

  const handleCustomerStatusToggle = async (u) => {
    const blocking = u.status !== 'blocked'
    const ok = await swalConfirm({
      title: blocking ? 'Suspend Customer Account?' : 'Reactivate Customer Account?',
      text: blocking
        ? `${u.displayName || u.email} will be prevented from signing in until reactivated.`
        : `${u.displayName || u.email} will regain full shopping access.`,
      confirmText: blocking ? 'Suspend Account' : 'Activate Account',
      icon: blocking ? 'warning' : 'question',
      danger: blocking,
    })
    if (ok) updateUserAdmin(u.uid, { status: blocking ? 'blocked' : 'active' })
  }

  const handleCreateCoupon = async (e) => {
    e.preventDefault()
    if (!couponCode.trim()) return
    await saveCoupon({
      code: couponCode,
      type: couponType,
      value: couponVal,
      minOrder: couponMin,
      active: true,
    })
    setCouponCode('')
  }

  const exportOrdersCsv = () => {
    downloadCsv(
      `techgrid-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order ID', 'Date', 'Customer', 'Email', 'Phone', 'City', 'Country', 'Payment', 'Status', 'Tracking', 'Total PKR'],
      orders.map((o) => [
        o.id,
        formatDateTime(o.createdAt),
        o.customerName,
        o.customerEmail,
        o.customerPhone,
        o.shipping?.city,
        o.shipping?.country,
        o.payment?.method?.toUpperCase(),
        o.status,
        o.trackingNumber,
        o.total,
      ])
    )
  }

  const exportInventoryCsv = () => {
    downloadCsv(
      `techgrid-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU', 'Product Name', 'Brand', 'Category', 'Original Price PKR', 'Discount %', 'Live Price PKR', 'Stock', 'Status'],
      products.map((p) => [
        p.sku,
        p.name,
        p.brand,
        p.category,
        p.price,
        p.onSale ? p.discountPercent : 0,
        getEffectivePrice(p),
        p.stock,
        (p.stock ?? 0) <= 0 ? 'Out of Stock' : (p.stock ?? 0) <= threshold ? 'Low Stock' : 'In Stock',
      ])
    )
  }

  const codPct = stats.validOrdersCount ? Math.round((stats.codOrders / stats.validOrdersCount) * 100) : 0
  const domPct = stats.validOrdersCount ? Math.round((stats.domesticOrders / stats.validOrdersCount) * 100) : 0

  return (
    <div className="tg-admin-shell">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1150 }}
        />
      )}

      {/* Responsive Dark Sidebar */}
      <aside className={`tg-admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div
          style={{
            padding: '22px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Link to="/">
            <TGLogo light size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="tg-admin-menu-btn"
            style={{ color: '#fff' }}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tg-admin-nav-btn ${tab === item.id ? 'active' : ''}`}
              onClick={() => {
                setTab(item.id)
                setSidebarOpen(false)
              }}
              style={{ justifyContent: 'space-between' }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 11 }}>
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span
                  style={{
                    background: item.id === 'inventory' ? '#e65540' : '#717fe0',
                    color: '#ffffff',
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '1px 7px',
                    borderRadius: 10,
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div style={{ padding: 16, borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link
              to="/"
              style={{
                flex: 1,
                padding: '9px 10px',
                borderRadius: 6,
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                textAlign: 'center',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <ExternalLink size={13} /> View Store
            </Link>
            <button
              type="button"
              onClick={handleAdminLogout}
              style={{
                padding: '9px 12px',
                borderRadius: 6,
                background: 'rgba(230,85,64,0.18)',
                color: '#fca5a5',
              }}
              title="Sign Out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="tg-admin-main">
        <header className="tg-admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <button
              type="button"
              className="tg-admin-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1
                style={{
                  fontSize: 'clamp(15px, 2.2vw, 18px)',
                  fontWeight: 700,
                  color: '#0f172a',
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {navItems.find((n) => n.id === tab)?.label}
              </h1>
              <span className="tg-hide-xs" style={{ fontSize: 12, color: '#64748b' }}>
                TechGrid Pakistan Store Operations
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            {stats.alertProducts.length > 0 && tab !== 'inventory' && (
              <button
                type="button"
                onClick={() => setTab('inventory')}
                className="tg-admin-alert-pill"
              >
                <AlertTriangle size={14} />
                <span className="tg-hide-sm">{stats.alertProducts.length} Low Stock</span>
                <span className="tg-show-sm">{stats.alertProducts.length}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null)
                setShowProductModal(true)
              }}
              className="coza-btn coza-btn-primary coza-btn-sm tg-admin-add-btn"
              style={{ borderRadius: 8, textTransform: 'none' }}
            >
              <Plus size={15} /> <span className="tg-hide-xs">Add Product</span><span className="tg-show-xs">Add</span>
            </button>
          </div>
        </header>

        <main className="tg-admin-content">
          {/* ===================== OVERVIEW ANALYTICS TAB ===================== */}
          {tab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="tg-admin-kpi-grid">
                {[
                  {
                    label: 'Net Revenue (PKR)',
                    value: formatPrice(stats.totalRevenue, 'PKR'),
                    sub: `Avg Order Value: ${formatPrice(stats.avgOrderValue, 'PKR')}`,
                    accent: '#717fe0',
                  },
                  {
                    label: 'Active Tech Products',
                    value: products.length,
                    sub: `Stock Valuation: ${formatPrice(stats.inventoryValue, 'PKR')}`,
                    accent: '#0ea5e9',
                  },
                  {
                    label: 'Low / Out of Stock Alerts',
                    value: stats.alertProducts.length,
                    sub: `${stats.outOfStock.length} out • ${stats.lowStock.length} low (≤${threshold})`,
                    accent: stats.alertProducts.length > 0 ? '#f59e0b' : '#00ad5f',
                  },
                  {
                    label: 'Customers & Promos',
                    value: stats.totalCustomers,
                    sub: `${stats.activeSales} on sale • ${coupons.filter((c) => c.active).length} active coupons`,
                    accent: '#00ad5f',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="tg-admin-card"
                    style={{ borderTop: `3px solid ${kpi.accent}` }}
                  >
                    <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>{kpi.label}</div>
                    <div style={{ fontSize: 25, fontWeight: 700, color: '#0f172a', margin: '6px 0 4px' }}>
                      {kpi.value}
                    </div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>{kpi.sub}</div>
                  </div>
                ))}
              </div>

              {/* Low Stock Quick Restock Widget */}
              {stats.alertProducts.length > 0 && (
                <div
                  className="tg-admin-card"
                  style={{ borderLeft: '4px solid #f59e0b', background: '#fffdf7' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 14,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertTriangle size={18} color="#d97706" />
                      <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                        Immediate Stock Attention Required ({stats.alertProducts.length} SKUs ≤ {threshold} units)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('inventory')}
                      style={{ fontSize: 12.5, fontWeight: 600, color: '#717fe0' }}
                    >
                      Open Inventory Manager &rarr;
                    </button>
                  </div>

                  <div className="tg-admin-alert-grid">
                    {stats.alertProducts.slice(0, 6).map((p) => (
                      <div
                        key={p.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          background: '#ffffff',
                          border: '1px solid #f1e6d2',
                          borderRadius: 8,
                          padding: '10px 12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <img
                            src={p.image}
                            alt={p.name}
                            style={{ width: 38, height: 38, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: '#0f172a',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {p.name}
                            </div>
                            <div
                              style={{
                                fontSize: 11.5,
                                fontWeight: 700,
                                color: p.stock <= 0 ? '#dc2626' : '#d97706',
                              }}
                            >
                              {p.stock <= 0 ? 'OUT OF STOCK (0)' : `Only ${p.stock} left`}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateProductStock(p.id, (p.stock || 0) + 10)}
                          style={{
                            padding: '5px 10px',
                            borderRadius: 5,
                            background: '#717fe0',
                            color: '#ffffff',
                            fontSize: 11.5,
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          +10 Restock
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Analytics Split & Category Breakdown */}
              <div className="tg-admin-analytics-grid">
                <div className="tg-admin-card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <TrendingUp size={16} color="#717fe0" /> Payment &amp; Shipping Channels
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
                        <span>Cash on Delivery ({stats.codOrders})</span>
                        <span>Card Payments ({stats.cardOrders})</span>
                      </div>
                      <div style={{ height: 10, background: '#717fe0', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ width: `${codPct}%`, height: '100%', background: '#00ad5f', transition: 'width 0.4s ease' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 4 }}>
                        <span>{codPct}% COD</span>
                        <span>{stats.validOrdersCount ? 100 - codPct : 0}% Card</span>
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
                        <span>Pakistan Domestic ({stats.domesticOrders})</span>
                        <span>International DHL ({stats.intlOrders})</span>
                      </div>
                      <div style={{ height: 10, background: '#0ea5e9', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ width: `${domPct}%`, height: '100%', background: '#141722', transition: 'width 0.4s ease' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 4 }}>
                        <span>{domPct}% Domestic</span>
                        <span>{stats.validOrdersCount ? 100 - domPct : 0}% International</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="tg-admin-card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
                    Catalog Breakdown by Category
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                      const count = products.filter((p) => p.category === cat.id).length
                      const pct = products.length ? Math.round((count / products.length) * 100) : 0
                      return (
                        <div key={cat.id}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                            <span style={{ fontWeight: 500 }}>{cat.label}</span>
                            <span style={{ color: '#64748b' }}>
                              {count} items ({pct}%)
                            </span>
                          </div>
                          <div style={{ height: 8, background: '#f1f5f9', borderRadius: 6, overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${pct}%`,
                                height: '100%',
                                background: '#717fe0',
                                borderRadius: 6,
                                transition: 'width 0.5s ease',
                              }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="tg-admin-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700 }}>Recent Customer Orders</h3>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      style={{ fontSize: 12.5, color: '#717fe0', fontWeight: 600 }}
                    >
                      View All &rarr;
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p style={{ fontSize: 13, color: '#94a3b8', padding: '24px 0', textAlign: 'center' }}>
                      No orders placed yet. New customer orders appear here live.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {orders.slice(0, 5).map((o) => (
                        <div
                          key={o.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '10px 12px',
                            borderRadius: 6,
                            background: '#f8fafc',
                            fontSize: 13,
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, color: '#0f172a' }}>
                              {o.id} &bull; {o.customerName}
                            </div>
                            <div style={{ fontSize: 11.5, color: '#64748b' }}>
                              {o.shipping?.city}, {o.shipping?.country} &bull; {o.payment?.method?.toUpperCase()}
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 700 }}>{formatPrice(o.total, 'PKR')}</div>
                            <div style={{ fontSize: 11, color: '#717fe0', fontWeight: 600 }}>
                              {o.status}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ===================== PRODUCTS TAB ===================== */}
          {tab === 'products' && (
            <div className="tg-admin-card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <div style={{ position: 'relative', flex: 1, minWidth: 220, maxWidth: 380 }}>
                  <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: '#94a3b8' }} />
                  <input
                    className="tg-input"
                    style={{ paddingLeft: 36 }}
                    placeholder="Search products by name, brand, SKU..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    onClick={exportInventoryCsv}
                    className="tg-tool-btn"
                    style={{ height: 40 }}
                  >
                    <Download size={14} /> Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null)
                      setShowProductModal(true)
                    }}
                    className="coza-btn coza-btn-primary coza-btn-sm"
                    style={{ borderRadius: 6, textTransform: 'none' }}
                  >
                    <Plus size={15} /> New Product
                  </button>
                </div>
              </div>

              <div className="tg-admin-table-wrap">
                <table className="tg-admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price (PKR)</th>
                      <th>Sale Status</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => {
                      const eff = getEffectivePrice(p)
                      const isOos = (p.stock ?? 0) <= 0
                      const isLow = !isOos && (p.stock ?? 0) <= threshold
                      return (
                        <tr key={p.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <img
                                src={p.image}
                                alt={p.name}
                                style={{ width: 46, height: 46, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                              />
                              <div>
                                <div style={{ fontWeight: 600, color: '#0f172a', maxWidth: 260 }}>
                                  {p.name}
                                </div>
                                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                                  {p.brand} &bull; {p.sku}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ textTransform: 'capitalize' }}>{p.category}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ fontWeight: 700, color: p.onSale ? '#e65540' : '#0f172a' }}>
                              {formatPrice(eff, 'PKR')}
                            </div>
                            {p.onSale && (
                              <div style={{ fontSize: 11, color: '#94a3b8', textDecoration: 'line-through' }}>
                                {formatPrice(p.price, 'PKR')}
                              </div>
                            )}
                          </td>
                          <td>
                            {p.onSale ? (
                              <span
                                style={{
                                  background: '#fee2e2',
                                  color: '#dc2626',
                                  padding: '3px 9px',
                                  borderRadius: 12,
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                }}
                              >
                                -{p.discountPercent}% OFF
                              </span>
                            ) : (
                              <span style={{ fontSize: 12, color: '#94a3b8' }}>Regular</span>
                            )}
                          </td>
                          <td>
                            <span
                              style={{
                                padding: '3px 9px',
                                borderRadius: 12,
                                fontSize: 12,
                                fontWeight: 700,
                                background: isOos ? '#fee2e2' : isLow ? '#fef3c7' : '#dcfce7',
                                color: isOos ? '#b91c1c' : isLow ? '#b45309' : '#15803d',
                              }}
                            >
                              {isOos ? 'Out (0)' : isLow ? `Low (${p.stock})` : p.stock}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(p)
                                  setShowProductModal(true)
                                }}
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: 5,
                                  background: '#eef2ff',
                                  color: '#4f46e5',
                                }}
                                title="Edit Product"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: 5,
                                  background: '#fef2f2',
                                  color: '#dc2626',
                                }}
                                title="Delete Product"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== LOW STOCK & INVENTORY TAB ===================== */}
          {tab === 'inventory' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="tg-admin-kpi-grid">
                <div className="tg-admin-card" style={{ borderTop: '3px solid #dc2626' }}>
                  <div style={{ fontSize: 12, color: '#64748b' }}>Out of Stock (0)</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#dc2626' }}>
                    {stats.outOfStock.length}
                  </div>
                </div>
                <div className="tg-admin-card" style={{ borderTop: '3px solid #f59e0b' }}>
                  <div style={{ fontSize: 12, color: '#64748b' }}>Low Stock (1 – {threshold})</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#d97706' }}>
                    {stats.lowStock.length}
                  </div>
                </div>
                <div className="tg-admin-card" style={{ borderTop: '3px solid #00ad5f' }}>
                  <div style={{ fontSize: 12, color: '#64748b' }}>Healthy Stock (&gt; {threshold})</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#15803d' }}>
                    {stats.healthyStock.length}
                  </div>
                </div>
                <div className="tg-admin-card" style={{ borderTop: '3px solid #717fe0' }}>
                  <div style={{ fontSize: 12, color: '#64748b' }}>Restock Waitlist Requests</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#717fe0' }}>
                    {restockAlerts.length}
                  </div>
                </div>
              </div>

              <div className="tg-admin-card">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 18,
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {[
                      { id: 'alerts', label: `Needs Attention (${stats.alertProducts.length})` },
                      { id: 'oos', label: `Out of Stock (${stats.outOfStock.length})` },
                      { id: 'low', label: `Low Stock (${stats.lowStock.length})` },
                      { id: 'all', label: `All Inventory (${products.length})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setInventoryFilter(f.id)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: 6,
                          fontSize: 12.5,
                          fontWeight: 600,
                          background: inventoryFilter === f.id ? '#141722' : '#f1f5f9',
                          color: inventoryFilter === f.id ? '#ffffff' : '#475569',
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={exportInventoryCsv}
                    className="tg-tool-btn"
                    style={{ height: 36 }}
                  >
                    <Download size={14} /> Export Inventory CSV
                  </button>
                </div>

                {inventoryList.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '52px 20px', color: '#64748b' }}>
                    <PackageCheck size={42} color="#00ad5f" style={{ margin: '0 auto 10px' }} />
                    <h4 style={{ color: '#0f172a', marginBottom: 4 }}>All Stock Levels Are Healthy!</h4>
                    <p style={{ fontSize: 13 }}>No products match this low-stock alert filter.</p>
                  </div>
                ) : (
                  <div className="tg-admin-table-wrap">
                    <table className="tg-admin-table">
                      <thead>
                        <tr>
                          <th>Product &amp; SKU</th>
                          <th>Status</th>
                          <th>Current Stock</th>
                          <th>Quick Restock</th>
                          <th>Set Exact Stock</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventoryList.map((p) => {
                          const cur = Number(p.stock) || 0
                          const isOos = cur <= 0
                          const isLow = cur > 0 && cur <= threshold
                          const draft = stockDrafts[p.id] ?? cur
                          const barPct = Math.min(100, Math.round((cur / Math.max(20, threshold * 3)) * 100))
                          const demand = restockAlerts.filter((a) => a.productId === p.id).length

                          return (
                            <tr key={p.id}>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    style={{ width: 42, height: 42, borderRadius: 6, objectFit: 'cover' }}
                                  />
                                  <div>
                                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{p.name}</div>
                                    <div style={{ fontSize: 11.5, color: '#64748b' }}>
                                      {p.brand} &bull; {p.sku}
                                      {demand > 0 && (
                                        <span style={{ marginLeft: 8, color: '#717fe0', fontWeight: 600 }}>
                                          <Bell size={11} style={{ display: 'inline' }} /> {demand} waiting
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span
                                  style={{
                                    padding: '3px 10px',
                                    borderRadius: 12,
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    background: isOos ? '#fee2e2' : isLow ? '#fef3c7' : '#dcfce7',
                                    color: isOos ? '#b91c1c' : isLow ? '#b45309' : '#15803d',
                                  }}
                                >
                                  {isOos ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                                </span>
                              </td>
                              <td style={{ minWidth: 130 }}>
                                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
                                  {cur} units
                                </div>
                                <div style={{ height: 6, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                                  <div
                                    style={{
                                      width: `${barPct}%`,
                                      height: '100%',
                                      background: isOos ? '#dc2626' : isLow ? '#f59e0b' : '#00ad5f',
                                      transition: 'width 0.35s ease',
                                    }}
                                  />
                                </div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                                  {[5, 10, 25].map((add) => (
                                    <button
                                      key={add}
                                      type="button"
                                      onClick={() => updateProductStock(p.id, cur + add)}
                                      style={{
                                        padding: '5px 10px',
                                        borderRadius: 5,
                                        background: '#eef2ff',
                                        color: '#4f46e5',
                                        fontSize: 12,
                                        fontWeight: 700,
                                      }}
                                    >
                                      +{add}
                                    </button>
                                  ))}
                                  {cur > 0 && (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const ok = await swalConfirm({
                                          title: 'Mark Out of Stock?',
                                          text: `Set "${p.name}" stock to 0 units?`,
                                          confirmText: 'Mark Out of Stock',
                                          icon: 'warning',
                                          danger: true,
                                        })
                                        if (ok) updateProductStock(p.id, 0)
                                      }}
                                      style={{
                                        padding: '5px 9px',
                                        borderRadius: 5,
                                        background: '#fef2f2',
                                        color: '#dc2626',
                                        fontSize: 11.5,
                                        fontWeight: 600,
                                      }}
                                    >
                                      Set 0
                                    </button>
                                  )}
                                </div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                  <input
                                    type="number"
                                    min={0}
                                    className="tg-input"
                                    style={{ width: 76, padding: '5px 8px', fontSize: 12.5 }}
                                    value={draft}
                                    onChange={(e) =>
                                      setStockDrafts((prev) => ({
                                        ...prev,
                                        [p.id]: e.target.value,
                                      }))
                                    }
                                  />
                                  <button
                                    type="button"
                                    onClick={() => updateProductStock(p.id, draft)}
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: 5,
                                      background: '#141722',
                                      color: '#fff',
                                      fontSize: 12,
                                      fontWeight: 600,
                                    }}
                                  >
                                    Update
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Customer Back-in-Stock Waitlist */}
              {restockAlerts.length > 0 && (
                <div className="tg-admin-card">
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Bell size={16} color="#717fe0" /> Customer Restock Notification Requests ({restockAlerts.length})
                  </h3>
                  <div className="tg-admin-table-wrap">
                    <table className="tg-admin-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Customer Email</th>
                          <th>Requested On</th>
                        </tr>
                      </thead>
                      <tbody>
                        {restockAlerts.map((a) => (
                          <tr key={a.id}>
                            <td style={{ fontWeight: 600 }}>{a.productName}</td>
                            <td>{a.email}</td>
                            <td>{formatDateTime(a.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===================== FLASH SALES TAB ===================== */}
          {tab === 'sales' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div
                className="tg-admin-card"
                style={{
                  background: 'linear-gradient(120deg, #1b1f3a 0%, #372554 100%)',
                  color: '#ffffff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Flame size={20} color="#ff785a" />
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                    Flash Sale &amp; Campaign Discount Controller
                  </h3>
                </div>
                <p style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 18 }}>
                  Apply instant 50%–70% price drops to individual items or entire categories.
                  Storefront prices, badges, and carts update immediately.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                  <select
                    className="tg-select"
                    style={{ maxWidth: 210 }}
                    value={bulkCat}
                    onChange={(e) => setBulkCat(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  <div style={{ display: 'flex', gap: 6 }}>
                    {[25, 50, 60, 70].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setBulkPct(pct)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: 6,
                          fontSize: 12.5,
                          fontWeight: 700,
                          background: bulkPct === pct ? '#e65540' : 'rgba(255,255,255,0.12)',
                          color: '#ffffff',
                        }}
                      >
                        {pct}% OFF
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBulkSale(true)}
                    style={{
                      padding: '10px 18px',
                      borderRadius: 6,
                      background: '#00ad5f',
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: 13,
                    }}
                  >
                    Launch {bulkPct}% Sale
                  </button>

                  <button
                    type="button"
                    onClick={() => handleBulkSale(false)}
                    style={{
                      padding: '10px 16px',
                      borderRadius: 6,
                      background: 'rgba(255,255,255,0.14)',
                      color: '#fff',
                      fontWeight: 600,
                      fontSize: 13,
                    }}
                  >
                    Clear Category Sale
                  </button>
                </div>
              </div>

              <div className="tg-admin-card">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
                  Per-Product Live Price Drop Controls
                </h3>
                <div className="tg-admin-table-wrap">
                  <table className="tg-admin-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Original Price</th>
                        <th>Live Store Price</th>
                        <th>Quick Sale Drop</th>
                        <th>Custom %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => {
                        const eff = getEffectivePrice(p)
                        const customVal = customDiscounts[p.id] ?? (p.discountPercent || 50)
                        return (
                          <tr key={p.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  style={{ width: 42, height: 42, borderRadius: 6, objectFit: 'cover' }}
                                />
                                <div>
                                  <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                                  <div style={{ fontSize: 11, color: '#64748b' }}>{p.brand}</div>
                                </div>
                              </div>
                            </td>
                            <td style={{ whiteSpace: 'nowrap', color: '#64748b' }}>
                              {formatPrice(p.price, 'PKR')}
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <strong style={{ color: p.onSale ? '#e65540' : '#0f172a', fontSize: 14 }}>
                                {formatPrice(eff, 'PKR')}
                              </strong>
                              {p.onSale && (
                                <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 700, color: '#dc2626' }}>
                                  (-{p.discountPercent}%)
                                </span>
                              )}
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                                {[30, 50, 60, 70].map((pct) => (
                                  <button
                                    key={pct}
                                    type="button"
                                    onClick={() => applyProductSale(p.id, true, pct)}
                                    style={{
                                      padding: '4px 9px',
                                      borderRadius: 4,
                                      fontSize: 11.5,
                                      fontWeight: 700,
                                      border: '1px solid #e65540',
                                      background:
                                        p.onSale && p.discountPercent === pct ? '#e65540' : '#fff',
                                      color:
                                        p.onSale && p.discountPercent === pct ? '#fff' : '#e65540',
                                    }}
                                  >
                                    -{pct}%
                                  </button>
                                ))}
                                {p.onSale && (
                                  <button
                                    type="button"
                                    onClick={() => applyProductSale(p.id, false, 0)}
                                    style={{
                                      padding: '4px 9px',
                                      borderRadius: 4,
                                      fontSize: 11.5,
                                      fontWeight: 600,
                                      background: '#e2e8f0',
                                      color: '#334155',
                                    }}
                                  >
                                    Off
                                  </button>
                                )}
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                                <input
                                  type="number"
                                  min={5}
                                  max={85}
                                  className="tg-input"
                                  style={{ width: 66, padding: '4px 8px', fontSize: 12 }}
                                  value={customVal}
                                  onChange={(e) =>
                                    setCustomDiscounts((prev) => ({
                                      ...prev,
                                      [p.id]: Number(e.target.value),
                                    }))
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() => applyProductSale(p.id, true, customVal)}
                                  style={{
                                    padding: '5px 10px',
                                    borderRadius: 4,
                                    background: '#717fe0',
                                    color: '#fff',
                                    fontSize: 11.5,
                                    fontWeight: 600,
                                  }}
                                >
                                  Apply
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===================== PROMO COUPONS TAB ===================== */}
          {tab === 'coupons' && (
            <div className="tg-admin-coupons-grid">
              <form className="tg-admin-card" onSubmit={handleCreateCoupon}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
                  Create Promo Code
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                  <div>
                    <label className="tg-label">Coupon Code *</label>
                    <input
                      className="tg-input"
                      placeholder="e.g. EID20 or TECH2500"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      required
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label className="tg-label">Discount Type</label>
                      <select
                        className="tg-select"
                        value={couponType}
                        onChange={(e) => setCouponType(e.target.value)}
                      >
                        <option value="percent">Percentage (%)</option>
                        <option value="flat">Flat Amount (PKR)</option>
                      </select>
                    </div>
                    <div>
                      <label className="tg-label">Value ({couponType === 'percent' ? '%' : 'PKR'})</label>
                      <input
                        className="tg-input"
                        type="number"
                        min={1}
                        value={couponVal}
                        onChange={(e) => setCouponVal(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="tg-label">Minimum Order (PKR)</label>
                    <input
                      className="tg-input"
                      type="number"
                      min={0}
                      value={couponMin}
                      onChange={(e) => setCouponMin(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="coza-btn coza-btn-primary coza-btn-sm">
                    <Plus size={15} /> Create Promo Code
                  </button>
                </div>
              </form>

              <div className="tg-admin-card">
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
                  Active &amp; Paused Promo Codes ({coupons.length})
                </h3>
                <div className="tg-admin-table-wrap">
                  <table className="tg-admin-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Discount</th>
                        <th>Min Order</th>
                        <th>Uses</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coupons.map((c) => (
                        <tr key={c.id}>
                          <td style={{ fontWeight: 700, color: '#717fe0' }}>{c.code}</td>
                          <td>
                            {c.type === 'percent'
                              ? `${c.value}% OFF`
                              : formatPrice(c.value, 'PKR')}
                          </td>
                          <td>{formatPrice(c.minOrder || 0, 'PKR')}</td>
                          <td>{c.usageCount || 0}</td>
                          <td>
                            <button
                              type="button"
                              onClick={() => saveCoupon({ ...c, active: !c.active })}
                              style={{
                                padding: '3px 10px',
                                borderRadius: 12,
                                fontSize: 11.5,
                                fontWeight: 700,
                                background: c.active ? '#dcfce7' : '#e2e8f0',
                                color: c.active ? '#15803d' : '#475569',
                              }}
                            >
                              {c.active ? 'Active' : 'Paused'}
                            </button>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={async () => {
                                const ok = await swalConfirm({
                                  title: `Delete Coupon ${c.code}?`,
                                  text: 'Customers will no longer be able to apply this code.',
                                  confirmText: 'Delete Coupon',
                                  icon: 'warning',
                                  danger: true,
                                })
                                if (ok) deleteCoupon(c.id)
                              }}
                              style={{ color: '#dc2626' }}
                              title="Delete Coupon"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===================== ORDERS TAB ===================== */}
          {tab === 'orders' && (
            <div className="tg-admin-card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>
                  Customer Orders &amp; Live Tracking Fulfillment
                </h3>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    className="tg-select"
                    style={{ maxWidth: 190 }}
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                  >
                    <option value="All">All Statuses</option>
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={exportOrdersCsv}
                    className="tg-tool-btn"
                    style={{ height: 42 }}
                  >
                    <Download size={14} /> Export Orders CSV
                  </button>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <p style={{ textAlign: 'center', padding: '48px 16px', color: '#94a3b8' }}>
                  No orders found for this filter.
                </p>
              ) : (
                <div className="tg-admin-table-wrap">
                  <table className="tg-admin-table">
                    <thead>
                      <tr>
                        <th>Order &amp; Tracking</th>
                        <th>Customer &amp; Destination</th>
                        <th>Items</th>
                        <th>Payment &amp; Total</th>
                        <th>Fulfillment Status</th>
                        <th>Invoice</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{o.id}</div>
                            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>
                              {formatDateTime(o.createdAt)}
                            </div>
                            <input
                              className="tg-input"
                              style={{ padding: '4px 8px', fontSize: 11.5, maxWidth: 150 }}
                              value={trackingDrafts[o.id] ?? o.trackingNumber ?? ''}
                              onChange={(e) =>
                                setTrackingDrafts((prev) => ({ ...prev, [o.id]: e.target.value }))
                              }
                              onBlur={() => {
                                if (
                                  trackingDrafts[o.id] &&
                                  trackingDrafts[o.id] !== o.trackingNumber
                                ) {
                                  updateOrderStatus(
                                    o.id,
                                    o.status,
                                    `Courier tracking updated to ${trackingDrafts[o.id]}`,
                                    trackingDrafts[o.id]
                                  )
                                }
                              }}
                              title="Edit courier tracking number"
                            />
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{o.customerName}</div>
                            <div style={{ fontSize: 11.5, color: '#64748b' }}>
                              {o.customerPhone} &bull; {o.customerEmail}
                            </div>
                            <div style={{ fontSize: 11.5, color: '#475569' }}>
                              {o.shipping?.city}, {o.shipping?.country}
                            </div>
                          </td>
                          <td>
                            {o.items?.map((it, idx) => (
                              <div key={idx} style={{ fontSize: 12 }}>
                                {it.quantity}&times; {it.name}
                              </div>
                            ))}
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, whiteSpace: 'nowrap', marginBottom: 4 }}>
                              {formatPrice(o.total, 'PKR')}
                            </div>
                            <span
                              style={{
                                padding: '2px 8px',
                                borderRadius: 10,
                                fontSize: 10.5,
                                fontWeight: 700,
                                background: o.payment?.method === 'cod' ? '#fef3c7' : '#dcfce7',
                                color: o.payment?.method === 'cod' ? '#92400e' : '#166534',
                              }}
                            >
                              {o.payment?.method === 'cod' ? 'COD' : `CARD ••${o.payment?.last4}`}
                            </span>
                          </td>
                          <td>
                            <select
                              className="tg-select"
                              style={{ minWidth: 155, padding: '6px 10px', fontSize: 12.5 }}
                              value={o.status}
                              onChange={(e) => handleOrderStatusChange(o, e.target.value)}
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => setInvoiceOrder(o)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: 5,
                                background: '#eef2ff',
                                color: '#4f46e5',
                                fontSize: 12,
                                fontWeight: 600,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              <Printer size={13} /> Slip
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ===================== CUSTOMERS TAB (Admin Emails Excluded) ===================== */}
          {tab === 'users' && (
            <div className="tg-admin-card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>
                  Registered Customers ({stats.totalCustomers})
                </h3>
                <div style={{ position: 'relative', minWidth: 220, maxWidth: 320, flex: 1 }}>
                  <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: '#94a3b8' }} />
                  <input
                    className="tg-input"
                    style={{ paddingLeft: 34 }}
                    placeholder="Search customer name, email, city..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                  />
                </div>
              </div>

              {customerAccounts.length === 0 ? (
                <p style={{ textAlign: 'center', padding: '44px 16px', color: '#94a3b8', fontSize: 13.5 }}>
                  No customer accounts found yet. Registered shoppers will appear here automatically.
                </p>
              ) : (
                <div className="tg-admin-table-wrap">
                  <table className="tg-admin-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>City / Phone</th>
                        <th>Orders</th>
                        <th>Total Spent</th>
                        <th>Account Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerAccounts.map((u) => {
                        const uOrders = orders.filter(
                          (o) => o.userId === u.uid || o.customerEmail === u.email
                        )
                        const spent = uOrders.reduce((s, o) => s + (o.total || 0), 0)
                        return (
                          <tr key={u.uid}>
                            <td>
                              <div style={{ fontWeight: 600 }}>{u.displayName || 'Customer'}</div>
                              <div style={{ fontSize: 11.5, color: '#64748b' }}>{u.email}</div>
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>
                                Joined {formatDate(u.createdAt)}
                              </div>
                            </td>
                            <td>
                              <div>{u.city || 'Pakistan'}</div>
                              <div style={{ fontSize: 11.5, color: '#64748b' }}>{u.phone || '—'}</div>
                            </td>
                            <td>
                              <strong>{uOrders.length}</strong> orders
                            </td>
                            <td style={{ fontWeight: 600 }}>{formatPrice(spent, 'PKR')}</td>
                            <td>
                              <span
                                style={{
                                  padding: '3px 9px',
                                  borderRadius: 10,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  background: u.status === 'blocked' ? '#fee2e2' : '#dcfce7',
                                  color: u.status === 'blocked' ? '#b91c1c' : '#166534',
                                }}
                              >
                                {u.status || 'active'}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => handleCustomerStatusToggle(u)}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: 5,
                                  background: u.status === 'blocked' ? '#dcfce7' : '#fee2e2',
                                  color: u.status === 'blocked' ? '#166534' : '#dc2626',
                                  fontSize: 12,
                                  fontWeight: 600,
                                }}
                              >
                                {u.status === 'blocked' ? 'Activate' : 'Suspend'}
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ===================== AUDIT LOGS & EMAIL DISPATCHES TAB ===================== */}
          {tab === 'audit' && (
            <div className="tg-admin-two-col">
              <div className="tg-admin-card">
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <History size={17} color="#717fe0" /> Staff Audit Trail ({auditLogs.length})
                </h3>
                {auditLogs.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#94a3b8', textAlign: 'center', padding: '32px 0' }}>
                    Administrative changes to products, stock, orders, and pricing will be recorded here automatically.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 480, overflowY: 'auto' }}>
                    {auditLogs.map((log) => (
                      <div
                        key={log.id}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 6,
                          background: '#f8fafc',
                          borderLeft: '3px solid #717fe0',
                          fontSize: 12.5,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <strong style={{ color: '#0f172a' }}>{log.action.replace(/_/g, ' ')}</strong>
                          <span style={{ fontSize: 11, color: '#94a3b8' }}>
                            {formatDateTime(log.timestamp)}
                          </span>
                        </div>
                        <div style={{ color: '#334155', marginTop: 2 }}>
                          <strong>{log.target}</strong> {log.details ? `— ${log.details}` : ''}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                          By: {log.actor}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="tg-admin-card">
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={17} color="#00ad5f" /> Automated Email Notifications ({emailLogs.length})
                </h3>
                {emailLogs.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#94a3b8', textAlign: 'center', padding: '32px 0' }}>
                    Order confirmations, shipping alerts, and restock notifications appear here as they dispatch.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 480, overflowY: 'auto' }}>
                    {emailLogs.map((em) => (
                      <div
                        key={em.id}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 6,
                          background: '#f0fdf4',
                          border: '1px solid #dcfce7',
                          fontSize: 12.5,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontWeight: 700, color: '#166534' }}>{em.type}</span>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 10,
                              background: '#dcfce7',
                              color: '#15803d',
                            }}
                          >
                            {em.status}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600, color: '#0f172a', marginTop: 3 }}>
                          {em.subject}
                        </div>
                        <div style={{ color: '#475569', fontSize: 12 }}>To: {em.to}</div>
                        <div style={{ color: '#64748b', fontSize: 11.5, marginTop: 2 }}>
                          {em.summary} &bull; {formatDateTime(em.timestamp)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== MESSAGES & SETTINGS TAB ===================== */}
          {tab === 'settings' && (
            <div className="tg-admin-two-col">
              <form
                className="tg-admin-card"
                onSubmit={async (e) => {
                  e.preventDefault()
                  const ok = await swalConfirm({
                    title: 'Save Store Settings?',
                    text: 'These changes will apply immediately across the live storefront.',
                    confirmText: 'Save Changes',
                  })
                  if (!ok) return
                  updateSettings({
                    announcement,
                    freeShippingThreshold: Number(freeThreshold) || 15000,
                    lowStockThreshold: Math.max(1, Number(lowStockThreshold) || 5),
                    usdRate: Number(usdRate) || 278,
                    flashSaleBannerActive: flashActive,
                    flashSaleBannerText: flashText,
                    flashSaleHours: Math.max(1, Number(flashHours) || 18),
                  })
                }}
              >
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
                  Storefront &amp; Inventory Configuration
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label className="tg-label">Top Bar Announcement</label>
                    <input
                      className="tg-input"
                      value={announcement}
                      onChange={(e) => setAnnouncement(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }}>
                    <div>
                      <label className="tg-label">Free PK Ship (PKR)</label>
                      <input
                        className="tg-input"
                        type="number"
                        value={freeThreshold}
                        onChange={(e) => setFreeThreshold(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="tg-label">Low Stock (≤ Qty)</label>
                      <input
                        className="tg-input"
                        type="number"
                        min={1}
                        max={100}
                        value={lowStockThreshold}
                        onChange={(e) => setLowStockThreshold(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="tg-label">1 USD = PKR</label>
                      <input
                        className="tg-input"
                        type="number"
                        value={usdRate}
                        onChange={(e) => setUsdRate(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="tg-label">Sale Timer (Hrs)</label>
                      <input
                        className="tg-input"
                        type="number"
                        min={1}
                        max={72}
                        value={flashHours}
                        onChange={(e) => setFlashHours(e.target.value)}
                      />
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={flashActive}
                      onChange={(e) => setFlashActive(e.target.checked)}
                    />
                    Show Live Flash Sale Banner &amp; Countdown on Homepage
                  </label>
                  <div>
                    <label className="tg-label">Flash Sale Banner Headline</label>
                    <input
                      className="tg-input"
                      value={flashText}
                      onChange={(e) => setFlashText(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="coza-btn coza-btn-primary coza-btn-sm">
                    <CheckCircle2 size={15} /> Save Settings
                  </button>
                </div>
              </form>

              <div className="tg-admin-card">
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={17} color="#717fe0" /> Support &amp; RMA Inbox ({messages.length})
                </h3>
                {messages.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#94a3b8', textAlign: 'center', padding: '32px 0' }}>
                    No customer inquiries or RMA tickets yet.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 440, overflowY: 'auto' }}>
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          padding: 14,
                          borderRadius: 6,
                          background: m.read ? '#f8fafc' : '#eef2ff',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <strong style={{ fontSize: 13.5 }}>{m.name} — {m.subject}</strong>
                          {!m.read && (
                            <button
                              type="button"
                              onClick={() => markMessageRead(m.id)}
                              style={{ fontSize: 11, color: '#4f46e5', fontWeight: 700 }}
                            >
                              Mark Read
                            </button>
                          )}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 6 }}>
                          {m.email} {m.phone ? `• ${m.phone}` : ''} &bull; {formatDateTime(m.createdAt)}
                        </div>
                        <p style={{ fontSize: 13, color: '#334155' }}>{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {showProductModal && (
        <AdminProductModal
          product={editingProduct}
          onClose={() => {
            setShowProductModal(false)
            setEditingProduct(null)
          }}
          onSave={saveProduct}
        />
      )}

      <InvoiceModal
        order={invoiceOrder}
        currency="PKR"
        usdRate={settings.usdRate}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  )
}

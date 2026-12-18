import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { INITIAL_PRODUCTS } from '../data/pakistanProducts'
import { useAuth } from './AuthContext'
import { api } from '../services/api'
import { getEffectivePrice, DEFAULT_USD_RATE } from '../utils/format'
import { swalToast } from '../utils/alerts'

const StoreContext = createContext(null)

const KEYS = {
  currency: 'techgrid_currency_v1',
  wishlist: 'techgrid_wishlist_v1',
  compare: 'techgrid_compare_v1',
  recent: 'techgrid_recent_v1',
}

const DEFAULT_SETTINGS = {
  announcement:
    'Free shipping across Pakistan on orders over Rs. 15,000 | Worldwide DHL Express Available',
  freeShippingThreshold: 15000,
  lowStockThreshold: 5,
  usdRate: DEFAULT_USD_RATE,
  flashSaleBannerActive: true,
  flashSaleBannerText: 'TechGrid Mega Flash Sale — Up to 70% OFF on Selected Tech Gear!',
  flashSaleHours: 18,
}

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export function StoreProvider({ children }) {
  const { user, openAuthModal } = useAuth()

  const [products, setProducts] = useState(INITIAL_PRODUCTS)
  const [orders, setOrders] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [messages, setMessages] = useState([])
  const [coupons, setCoupons] = useState([])
  const [restockAlerts, setRestockAlerts] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [emailLogs, setEmailLogs] = useState([])
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  // UI preferences kept per browser
  const [currency, setCurrency] = useState(() => localStorage.getItem(KEYS.currency) || 'PKR')
  const [wishlist, setWishlist] = useState(() => loadLS(KEYS.wishlist, []))
  const [compareIds, setCompareIds] = useState(() => loadLS(KEYS.compare, []))
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() => loadLS(KEYS.recent, []))
  const [cart, setCart] = useState([])
  const cartRef = useRef(cart)
  useEffect(() => {
    cartRef.current = cart
  }, [cart])

  // UI overlays
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false)
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    const icon = ['success', 'error', 'warning', 'info', 'question'].includes(type) ? type : 'info'
    swalToast(message, icon)
  }, [])

  useEffect(() => {
    localStorage.setItem(KEYS.currency, currency)
  }, [currency])

  useEffect(() => {
    saveLS(KEYS.wishlist, wishlist)
  }, [wishlist])

  useEffect(() => {
    saveLS(KEYS.compare, compareIds)
  }, [compareIds])

  useEffect(() => {
    saveLS(KEYS.recent, recentlyViewedIds)
  }, [recentlyViewedIds])

  // Load public catalog, coupons, and settings from Express backend
  const loadPublicData = useCallback(async () => {
    try {
      const [prodRes, coupRes, setRes] = await Promise.all([
        api.get('/api/products', { auth: false }),
        api.get('/api/coupons', { auth: false }),
        api.get('/api/settings', { auth: false }),
      ])
      if (Array.isArray(prodRes?.products)) setProducts(prodRes.products)
      if (Array.isArray(coupRes?.coupons)) setCoupons(coupRes.coupons)
      if (setRes?.settings) setSettings({ ...DEFAULT_SETTINGS, ...setRes.settings })
    } catch (err) {
      console.warn('[TechGrid] Unable to reach Express backend:', err.message)
    }
  }, [])

  const loadUserData = useCallback(async (activeUser) => {
    if (!activeUser?.uid) {
      setCart([])
      setOrders([])
      setAllUsers([])
      setMessages([])
      setRestockAlerts([])
      setAuditLogs([])
      setEmailLogs([])
      return
    }
    try {
      const [cartRes, ordersRes] = await Promise.all([
        api.get('/api/cart'),
        api.get('/api/orders'),
      ])
      if (Array.isArray(cartRes?.items)) setCart(cartRes.items)
      if (Array.isArray(ordersRes?.orders)) setOrders(ordersRes.orders)
    } catch {}

    if (activeUser.role === 'admin') {
      try {
        const boot = await api.get('/api/admin/bootstrap')
        if (Array.isArray(boot?.users)) setAllUsers(boot.users)
        if (Array.isArray(boot?.orders)) setOrders(boot.orders)
        if (Array.isArray(boot?.messages)) setMessages(boot.messages)
        if (Array.isArray(boot?.restockAlerts)) setRestockAlerts(boot.restockAlerts)
        if (Array.isArray(boot?.auditLogs)) setAuditLogs(boot.auditLogs)
        if (Array.isArray(boot?.emailLogs)) setEmailLogs(boot.emailLogs)
      } catch {}
    }
  }, [])

  const refreshStoreData = useCallback(async () => {
    await loadPublicData()
    await loadUserData(user)
  }, [loadPublicData, loadUserData, user])

  useEffect(() => {
    loadPublicData()
  }, [loadPublicData])

  useEffect(() => {
    loadUserData(user)
  }, [user, loadUserData])

  // Keep Admin Dashboard fresh on tab focus and periodically
  useEffect(() => {
    if (user?.role !== 'admin') return undefined
    const onFocus = () => loadUserData(user)
    window.addEventListener('focus', onFocus)
    const timer = setInterval(() => loadUserData(user), 15000)
    return () => {
      window.removeEventListener('focus', onFocus)
      clearInterval(timer)
    }
  }, [user, loadUserData])

  const persistCart = useCallback(
    async (nextCart) => {
      setCart(nextCart)
      cartRef.current = nextCart
      try {
        await api.put('/api/cart', { items: nextCart })
      } catch {}
    },
    []
  )

  // Keep cart prices & stock synced live against catalog
  const hydratedCart = useMemo(() => {
    return cart.map((item) => {
      const latest = products.find((p) => p.id === item.productId)
      if (!latest) return item
      return {
        ...item,
        name: latest.name,
        image: latest.image,
        originalPrice: latest.price,
        price: getEffectivePrice(latest),
        onSale: latest.onSale,
        discountPercent: latest.discountPercent,
        stock: latest.stock,
      }
    })
  }, [cart, products])

  const cartCount = useMemo(
    () => hydratedCart.reduce((acc, item) => acc + item.quantity, 0),
    [hydratedCart]
  )

  const cartSubtotal = useMemo(
    () => hydratedCart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [hydratedCart]
  )

  const markProductViewed = useCallback((productId) => {
    if (!productId) return
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8))
  }, [])

  const toggleCompare = useCallback(
    (product) => {
      setCompareIds((prev) => {
        if (prev.includes(product.id)) {
          showToast(`Removed ${product.name} from compare`, 'info')
          return prev.filter((id) => id !== product.id)
        }
        if (prev.length >= 4) {
          showToast('You can compare up to 4 tech products at once.', 'warning')
          return prev
        }
        showToast(`${product.name} added to comparison!`, 'success')
        return [...prev, product.id]
      })
    },
    [showToast]
  )

  const clearCompare = useCallback(() => setCompareIds([]), [])

  const subscribeRestockAlert = useCallback(
    async (product, email) => {
      try {
        const { restockAlert } = await api.post(
          '/api/restock-alerts',
          { productId: product.id, productName: product.name, email },
          { auth: false }
        )
        if (restockAlert) {
          setRestockAlerts((prev) => [restockAlert, ...prev])
        }
        showToast(`We'll notify ${email} as soon as ${product.name} is restocked!`, 'success')
      } catch (err) {
        showToast(err.message || 'Could not save restock alert.', 'error')
      }
    },
    [showToast]
  )

  // STRICT AUTH GATE on Cart
  const addToCart = useCallback(
    (product, options = {}) => {
      const { quantity = 1, color = '', variant = '', openDrawer = true } = options
      const chosenColor = color || product.colors?.[0] || 'Standard'
      const chosenVariant = variant || product.variants?.[0] || 'Standard'

      const executeAdd = async (activeUser) => {
        const uid = activeUser?.uid || user?.uid
        if (!uid) return
        let currentCart = cartRef.current
        try {
          const res = await api.get('/api/cart')
          if (Array.isArray(res?.items)) currentCart = res.items
        } catch {}

        const key = `${product.id}__${chosenColor}__${chosenVariant}`
        const existingIdx = currentCart.findIndex((i) => i.key === key)
        let nextCart
        if (existingIdx >= 0) {
          const desired = currentCart[existingIdx].quantity + quantity
          if (desired > (product.stock || 99)) {
            showToast(`Only ${product.stock} unit(s) available in stock.`, 'warning')
          }
          nextCart = currentCart.map((i, idx) =>
            idx === existingIdx
              ? { ...i, quantity: Math.min(product.stock || 99, desired) }
              : i
          )
        } else {
          nextCart = [
            ...currentCart,
            {
              key,
              productId: product.id,
              name: product.name,
              brand: product.brand,
              image: product.image,
              originalPrice: product.price,
              price: getEffectivePrice(product),
              onSale: Boolean(product.onSale),
              discountPercent: product.discountPercent || 0,
              color: chosenColor,
              variant: chosenVariant,
              quantity: Math.min(product.stock || 99, quantity),
            },
          ]
        }
        await persistCart(nextCart)
        showToast(`${product.name} added to your cart!`, 'success')
        if (openDrawer) setCartDrawerOpen(true)
      }

      if (!user) {
        showToast('Please sign in or sign up to add items to your cart.', 'warning')
        openAuthModal(
          'login',
          'Sign in or create a TechGrid account to add items to your cart and place orders.',
          executeAdd
        )
        return false
      }

      if ((product.stock ?? 0) <= 0) {
        showToast('This product is currently out of stock.', 'error')
        return false
      }

      executeAdd(user)
      return true
    },
    [user, openAuthModal, persistCart, showToast]
  )

  const updateCartQty = useCallback(
    (itemKey, nextQty) => {
      if (!user) return
      if (nextQty <= 0) {
        persistCart(cart.filter((i) => i.key !== itemKey))
        return
      }
      const targetItem = cart.find((i) => i.key === itemKey)
      const latestProd = products.find((p) => p.id === targetItem?.productId)
      const maxStock = latestProd?.stock ?? 99
      if (nextQty > maxStock) {
        showToast(`Only ${maxStock} unit${maxStock === 1 ? '' : 's'} currently available in stock.`, 'warning')
        return
      }
      persistCart(cart.map((i) => (i.key === itemKey ? { ...i, quantity: nextQty } : i)))
    },
    [user, cart, products, persistCart, showToast]
  )

  const removeFromCart = useCallback(
    (itemKey) => {
      if (!user) return
      persistCart(cart.filter((i) => i.key !== itemKey))
      showToast('Item removed from cart', 'info')
    },
    [user, cart, persistCart, showToast]
  )

  const clearCart = useCallback(async () => {
    setCart([])
    cartRef.current = []
    try {
      await api.delete('/api/cart')
    } catch {}
  }, [])

  const toggleWishlist = useCallback(
    (product) => {
      setWishlist((prev) => {
        const exists = prev.includes(product.id)
        if (exists) {
          showToast(`Removed ${product.name} from wishlist`, 'info')
          return prev.filter((id) => id !== product.id)
        }
        showToast(`${product.name} added to wishlist!`, 'success')
        return [...prev, product.id]
      })
    },
    [showToast]
  )

  // Coupons validation & Admin CRUD
  const validateCoupon = useCallback(
    (codeInput, subtotal) => {
      const code = (codeInput || '').trim().toUpperCase()
      const found = coupons.find((c) => c.code.toUpperCase() === code && c.active)
      if (!found) return { valid: false, message: 'Invalid or expired promo code.' }
      if (found.minOrder && subtotal < found.minOrder) {
        return {
          valid: false,
          message: `Minimum order of Rs. ${found.minOrder.toLocaleString()} required for ${found.code}.`,
        }
      }
      const discount =
        found.type === 'percent'
          ? Math.round((subtotal * found.value) / 100)
          : Math.min(subtotal, found.value)
      return { valid: true, coupon: found, discount }
    },
    [coupons]
  )

  const saveCoupon = useCallback(
    async (couponData) => {
      try {
        const { coupon, audit } = await api.post('/api/coupons', couponData)
        setCoupons((prev) => {
          const exists = prev.some((c) => c.id === coupon.id)
          return exists ? prev.map((c) => (c.id === coupon.id ? coupon : c)) : [coupon, ...prev]
        })
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast(`Promo code ${coupon.code} saved!`, 'success')
      } catch (err) {
        showToast(err.message || 'Failed to save promo code', 'error')
      }
    },
    [showToast]
  )

  const deleteCoupon = useCallback(
    async (codeId) => {
      try {
        const { audit } = await api.delete(`/api/coupons/${encodeURIComponent(codeId)}`)
        setCoupons((prev) => prev.filter((c) => c.id !== codeId && c.code !== codeId))
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast(`Promo code ${codeId} deleted`, 'info')
      } catch (err) {
        showToast(err.message || 'Failed to delete promo code', 'error')
      }
    },
    [showToast]
  )

  // Products CRUD via Express
  const saveProduct = useCallback(
    async (productData) => {
      try {
        const isEdit = Boolean(productData.id)
        const { product: saved, audit } = isEdit
          ? await api.put(`/api/products/${encodeURIComponent(productData.id)}`, productData)
          : await api.post('/api/products', productData)

        setProducts((prev) => {
          const exists = prev.some((p) => p.id === saved.id)
          return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev]
        })
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast(`Product "${saved.name}" saved!`, 'success')
        return saved
      } catch (err) {
        showToast(err.message || 'Failed to save product', 'error')
        throw err
      }
    },
    [showToast]
  )

  const deleteProduct = useCallback(
    async (productId) => {
      try {
        const { audit } = await api.delete(`/api/products/${encodeURIComponent(productId)}`)
        setProducts((prev) => prev.filter((p) => p.id !== productId))
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast('Product deleted', 'info')
      } catch (err) {
        showToast(err.message || 'Failed to delete product', 'error')
      }
    },
    [showToast]
  )

  const updateProductStock = useCallback(
    async (productId, nextStock) => {
      try {
        const { product: saved, audit, dispatchedEmails } = await api.patch(
          `/api/products/${encodeURIComponent(productId)}/stock`,
          { stock: nextStock }
        )
        setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)))
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        if (dispatchedEmails?.length) {
          setEmailLogs((prev) => [...dispatchedEmails, ...prev])
        }
        showToast(
          saved.stock === 0
            ? 'Product marked Out of Stock'
            : `Inventory updated to ${saved.stock} units`,
          'success'
        )
      } catch (err) {
        showToast(err.message || 'Failed to update stock', 'error')
      }
    },
    [showToast]
  )

  const applyProductSale = useCallback(
    async (productId, onSale, discountPercent) => {
      try {
        const { product: saved, audit } = await api.patch(
          `/api/products/${encodeURIComponent(productId)}/sale`,
          { onSale, discountPercent }
        )
        setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)))
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast(
          saved.onSale
            ? `Flash Sale (${saved.discountPercent}% OFF) activated live on store!`
            : 'Sale removed from product',
          'success'
        )
      } catch (err) {
        showToast(err.message || 'Failed to update flash sale', 'error')
      }
    },
    [showToast]
  )

  const applyCategorySale = useCallback(
    async (category, onSale, discountPercent) => {
      try {
        const { updatedCount, products: freshProducts, audit } = await api.post(
          '/api/products/bulk-sale',
          { category, onSale, discountPercent }
        )
        if (Array.isArray(freshProducts)) setProducts(freshProducts)
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast(
          onSale
            ? `Applied ${discountPercent}% OFF sale to ${updatedCount} products!`
            : `Cleared sale on ${updatedCount} products`,
          'success'
        )
      } catch (err) {
        showToast(err.message || 'Failed to apply bulk sale', 'error')
      }
    },
    [showToast]
  )

  const addProductReview = useCallback(
    async (productId, review) => {
      if (!user) {
        openAuthModal('login', 'Sign in to post a verified product review.')
        return
      }
      try {
        const { product: updated } = await api.post(
          `/api/products/${encodeURIComponent(productId)}/reviews`,
          review
        )
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        showToast('Thank you! Your verified review is now live.', 'success')
      } catch (err) {
        showToast(err.message || 'Failed to submit review', 'error')
      }
    },
    [user, openAuthModal, showToast]
  )

  // Orders via Express
  const placeOrder = useCallback(
    async ({
      shipping,
      shippingMethod,
      payment,
      couponCode,
      discountAmount,
      shippingCost,
      warrantyAddon = 0,
    }) => {
      if (!user) {
        openAuthModal('login', 'Please sign in to place your order.')
        return null
      }
      try {
        const { order, products: freshProducts, coupons: freshCoupons } = await api.post(
          '/api/orders',
          {
            items: hydratedCart.map((i) => ({
              productId: i.productId,
              name: i.name,
              image: i.image,
              color: i.color,
              variant: i.variant,
              price: i.price,
              quantity: i.quantity,
            })),
            shipping,
            shippingMethod,
            payment,
            couponCode,
            discountAmount,
            shippingCost,
            warrantyAddon,
          }
        )
        setOrders((prev) => [order, ...prev])
        if (Array.isArray(freshProducts)) setProducts(freshProducts)
        if (Array.isArray(freshCoupons)) setCoupons(freshCoupons)
        setCart([])
        cartRef.current = []
        return order
      } catch (err) {
        showToast(err.message || 'Failed to place order', 'error')
        return null
      }
    },
    [user, openAuthModal, hydratedCart, showToast]
  )

  const updateOrderStatus = useCallback(
    async (orderId, newStatus, note = '', courierTracking = '', courierName = '') => {
      try {
        const { order: updatedOrder, products: freshProducts, audit } = await api.patch(
          `/api/orders/${encodeURIComponent(orderId)}/status`,
          {
            status: newStatus,
            note,
            trackingNumber: courierTracking,
            courier: courierName,
          }
        )
        setOrders((prev) => prev.map((o) => (o.id === orderId ? updatedOrder : o)))
        if (Array.isArray(freshProducts)) setProducts(freshProducts)
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast(`Order ${orderId} updated to "${newStatus}"`, 'success')
      } catch (err) {
        showToast(err.message || 'Failed to update order status', 'error')
      }
    },
    [showToast]
  )

  const trackOrderByQuery = useCallback(async (queryText) => {
    const clean = String(queryText || '').trim()
    if (!clean) return null
    try {
      const { order } = await api.get(`/api/orders/track/${encodeURIComponent(clean)}`, {
        auth: false,
      })
      return order || null
    } catch {
      return null
    }
  }, [])

  // Admin: Manage Customer Accounts
  const updateUserAdmin = useCallback(
    async (uid, updates) => {
      try {
        const { user: updated, audit } = await api.patch(
          `/api/admin/users/${encodeURIComponent(uid)}`,
          updates
        )
        setAllUsers((prev) => prev.map((u) => (u.uid === uid ? updated : u)))
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast('Customer account updated', 'success')
      } catch (err) {
        showToast(err.message || 'Failed to update customer', 'error')
      }
    },
    [showToast]
  )

  // Contact / RMA Messages
  const submitContactMessage = useCallback(
    async ({ name, email, phone, subject, message }) => {
      try {
        const { message: saved } = await api.post(
          '/api/messages',
          { name, email, phone, subject, message },
          { auth: false }
        )
        if (saved) setMessages((prev) => [saved, ...prev])
        showToast('Message received! TechGrid support will respond shortly.', 'success')
      } catch (err) {
        showToast(err.message || 'Failed to send message', 'error')
      }
    },
    [showToast]
  )

  const markMessageRead = useCallback(async (id) => {
    try {
      const { message: saved } = await api.patch(`/api/admin/messages/${encodeURIComponent(id)}/read`, {})
      setMessages((prev) => prev.map((m) => (m.id === id ? saved : m)))
    } catch {}
  }, [])

  // Store Settings
  const updateSettings = useCallback(
    async (nextSettings) => {
      try {
        const { settings: saved, audit } = await api.put('/api/settings', nextSettings)
        setSettings({ ...DEFAULT_SETTINGS, ...saved })
        if (audit) setAuditLogs((prev) => [audit, ...prev])
        showToast('Store settings updated!', 'success')
      } catch (err) {
        showToast(err.message || 'Failed to update settings', 'error')
      }
    },
    [showToast]
  )

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        allUsers,
        messages,
        coupons,
        restockAlerts,
        auditLogs,
        emailLogs,
        settings,
        currency,
        setCurrency,
        wishlist,
        toggleWishlist,
        compareIds,
        toggleCompare,
        clearCompare,
        recentlyViewedIds,
        markProductViewed,
        subscribeRestockAlert,
        cart: hydratedCart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartDrawerOpen,
        setCartDrawerOpen,
        searchModalOpen,
        setSearchModalOpen,
        quickViewProduct,
        setQuickViewProduct,
        showToast,
        validateCoupon,
        saveCoupon,
        deleteCoupon,
        saveProduct,
        deleteProduct,
        updateProductStock,
        applyProductSale,
        applyCategorySale,
        addProductReview,
        placeOrder,
        updateOrderStatus,
        trackOrderByQuery,
        updateUserAdmin,
        submitContactMessage,
        markMessageRead,
        updateSettings,
        refreshStoreData,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

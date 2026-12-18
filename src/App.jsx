import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { StoreProvider } from './context/StoreContext'
import ErrorBoundary from './components/ErrorBoundary'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import SearchModal from './components/SearchModal'
import QuickViewModal from './components/QuickViewModal'
import AuthModal from './components/AuthModal'
import BackToTop from './components/BackToTop'
import SmoothScroll from './components/SmoothScroll'
import CompareFloatingBar from './components/CompareFloatingBar'
import WhatsAppWidget from './components/WhatsAppWidget'
import MobileBottomNav from './components/MobileBottomNav'
import { PageLoadingFallback } from './components/ProductSkeleton'

// Route-level code splitting for faster initial load
const HomePage = lazy(() => import('./pages/HomePage'))
const ShopPage = lazy(() => import('./pages/ShopPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const PCBuilderPage = lazy(() => import('./pages/PCBuilderPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const OrdersPage = lazy(() => import('./pages/OrdersPage'))
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const FAQPage = lazy(() => import('./pages/FAQPage'))
const ComparePage = lazy(() => import('./pages/ComparePage'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function AppShell() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <>
      <SmoothScroll disabled={isAdminRoute} />
      {!isAdminRoute && <Header />}

      <main
        key={isAdminRoute ? 'admin-shell' : location.pathname}
        className={isAdminRoute ? '' : 'tg-page-enter'}
        style={{ minHeight: isAdminRoute ? '100vh' : '70vh' }}
      >
        <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/pc-builder" element={<PCBuilderPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsAppWidget />}
      {!isAdminRoute && <BackToTop />}
      {!isAdminRoute && <CompareFloatingBar />}
      {!isAdminRoute && <MobileBottomNav />}

      {/* Global Overlays */}
      <CartDrawer />
      <SearchModal />
      <QuickViewModal />
      <AuthModal />
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <StoreProvider>
            <AppShell />
          </StoreProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

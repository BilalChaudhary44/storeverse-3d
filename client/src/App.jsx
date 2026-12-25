import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'

const Store3D = lazy(() => import('./pages/Store3D.jsx'))
const Shop = lazy(() => import('./pages/Shop.jsx'))
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const Orders = lazy(() => import('./pages/Orders.jsx'))
const Track = lazy(() => import('./pages/Track.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))
const AuthPages = lazy(() =>
  import('./pages/Auth.jsx').then((module) => ({ default: module.Login })),
)
const RegisterPage = lazy(() =>
  import('./pages/Auth.jsx').then((module) => ({ default: module.Register })),
)

function PageLoading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center pt-20">
      <Loader2 size={34} className="animate-spin text-brand-600" aria-label="Loading page" />
    </main>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <ScrollToTop />
      <div className="flex-1 pb-4">
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/store-3d" element={<Store3D />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/track" element={<Track />} />
            <Route path="/login" element={<AuthPages />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}

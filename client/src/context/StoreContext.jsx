import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { api } from '../lib/api.js'

const StoreContext = createContext(null)

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => load('storeverse-user', null))
  const [cart, setCart] = useState(() => load('storeverse-cart', []))
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    localStorage.setItem('storeverse-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (user) localStorage.setItem('storeverse-user', JSON.stringify(user))
    else localStorage.removeItem('storeverse-user')
  }, [user])

  // Verify the saved session once on load
  useEffect(() => {
    if (!localStorage.getItem('storeverse-token')) return
    api('/api/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('storeverse-token')
        setUser(null)
      })
  }, [])

  const toast = useCallback((message) => {
    const id = Date.now() + Math.random()
    setToasts((current) => [...current, { id, message }])
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 3200)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem('storeverse-token', data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (payload) => {
    const data = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    localStorage.setItem('storeverse-token', data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('storeverse-token')
    setUser(null)
  }, [])

  const addToCart = useCallback(
    (product, quantity = 1) => {
      setCart((current) => {
        const existing = current.find((item) => item.productId === product._id)
        if (existing) {
          return current.map((item) =>
            item.productId === product._id
              ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
              : item,
          )
        }
        return [
          ...current,
          {
            productId: product._id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            unit: product.unit,
            imageUrl: product.imageUrl || '',
            color: product.color,
            category: product.category,
            quantity,
          },
        ]
      })
      toast(`${product.name} added to cart`)
    },
    [toast],
  )

  const updateQuantity = useCallback((productId, quantity) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) =>
            item.productId === productId ? { ...item, quantity: Math.min(20, quantity) } : item,
          ),
    )
  }, [])

  const removeFromCart = useCallback((productId) => {
    setCart((current) => current.filter((item) => item.productId !== productId))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart])
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  )

  const value = {
    user,
    login,
    register,
    logout,
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toast,
  }

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="flex items-center gap-2 rounded-full bg-brand-900 px-5 py-3 text-sm font-semibold text-white shadow-2xl"
            >
              <CheckCircle2 size={17} className="text-brand-400" />
              {item.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside StoreProvider')
  return context
}

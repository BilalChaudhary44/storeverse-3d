import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Banknote, CircleCheck, CreditCard, Loader2, Lock } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { api, formatPrice } from '../lib/api.js'
import { DELIVERY_FEE, FREE_DELIVERY_ABOVE } from './Cart.jsx'

export default function Checkout() {
  const { user, cart, cartSubtotal, clearCart, toast } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    city: '',
    address: '',
    paymentMethod: 'cod',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [placed, setPlaced] = useState(null)

  const deliveryFee = cartSubtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE
  const total = cartSubtotal + deliveryFee

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const validate = () => {
    const next = {}
    if (form.fullName.trim().length < 3) next.fullName = 'Enter your full name.'
    if (!/^0\d{10}$/.test(form.phone.trim())) next.phone = 'Enter a valid mobile number like 03001234567.'
    if (form.city.trim().length < 2) next.city = 'Enter your city.'
    if (form.address.trim().length < 10) next.address = 'Enter your complete address (at least 10 characters).'
    if (form.paymentMethod === 'simulated-card') {
      const digits = form.cardNumber.replace(/\s/g, '')
      if (!/^\d{16}$/.test(digits)) next.cardNumber = 'Enter the 16-digit test card number.'
      if (!/^\d{2}\/\d{2}$/.test(form.cardExpiry)) next.cardExpiry = 'Use MM/YY format.'
      if (!/^\d{3}$/.test(form.cardCvc)) next.cardCvc = 'Enter the 3-digit CVC.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } })
      return
    }
    if (!validate()) return
    setBusy(true)
    try {
      const data = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
          shippingAddress: {
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            city: form.city.trim(),
            address: form.address.trim(),
          },
          paymentMethod: form.paymentMethod,
        }),
      })
      setPlaced(data.order)
      clearCart()
      window.scrollTo(0, 0)
    } catch (error) {
      toast(error.message)
    } finally {
      setBusy(false)
    }
  }

  if (placed) {
    return (
      <main className="mx-auto max-w-2xl px-4 pt-32 pb-10 text-center sm:px-6">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.4 }}>
          <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <CircleCheck size={52} />
          </span>
        </motion.div>
        <h1 className="mt-7 font-display text-4xl font-extrabold">Order placed</h1>
        <p className="mt-3 leading-relaxed text-muted">
          Thank you, {placed.shippingAddress.fullName}. Your groceries are being packed.
          {placed.paymentMethod === 'cod'
            ? ` Please keep ${formatPrice(placed.total)} ready for Cash on Delivery.`
            : ' Your simulated card payment was approved — no real money was charged.'}
        </p>
        <div className="card mt-8 p-6 text-left">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-muted uppercase">Tracking ID</p>
              <p className="font-display text-2xl font-extrabold text-brand-700">{placed.trackingId}</p>
            </div>
            <span className="rounded-full bg-brand-50 px-4 py-1.5 text-sm font-bold text-brand-700">
              {placed.orderStatus}
            </span>
          </div>
          <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            {placed.items.map((item) => (
              <li key={item.name} className="flex justify-between gap-3">
                <span>{item.name} <span className="text-muted">× {item.quantity}</span></span>
                <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-3 border-t border-line pt-3 font-display text-base font-bold">
              <span>Total</span>
              <span>{formatPrice(placed.total)}</span>
            </li>
          </ul>
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/orders" className="btn-primary">View my orders</Link>
          <Link to={`/track?id=${placed.trackingId}&phone=${placed.shippingAddress.phone}`} className="btn-ghost">
            Track this order
          </Link>
          <Link to="/shop" className="btn-ghost">Continue shopping</Link>
        </div>
      </main>
    )
  }

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-4 pt-32 pb-10 text-center sm:px-6">
        <h1 className="font-display text-4xl font-extrabold">Your cart is empty</h1>
        <p className="mt-3 text-muted">Add some groceries first, then come back to checkout.</p>
        <Link to="/shop" className="btn-primary mt-7">Browse products</Link>
      </main>
    )
  }

  const fieldError = (key) =>
    errors[key] ? <p className="mt-1.5 text-sm font-medium text-red-600">{errors[key]}</p> : null

  return (
    <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">Almost done</p>
      <h1 className="mt-1 font-display text-4xl font-extrabold">Checkout</h1>

      {!user && (
        <div className="card mt-7 flex flex-wrap items-center justify-between gap-3 border-warm-400/50 bg-warm-400/10 p-5">
          <p className="font-medium">Please log in to place your order. Your cart is saved.</p>
          <Link to="/login" state={{ from: '/checkout' }} className="btn-primary">Log in</Link>
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-9 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-6" aria-label="Delivery details">
            <h2 className="font-display text-xl font-extrabold">Delivery details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold">Full name</label>
                <input id="fullName" value={form.fullName} onChange={set('fullName')} className={`field ${errors.fullName ? 'field-error' : ''}`} placeholder="Your full name" autoComplete="name" />
                {fieldError('fullName')}
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold">Mobile number</label>
                <input id="phone" value={form.phone} onChange={set('phone')} className={`field ${errors.phone ? 'field-error' : ''}`} placeholder="03001234567" inputMode="tel" autoComplete="tel" />
                {fieldError('phone')}
              </div>
              <div>
                <label htmlFor="city" className="mb-1.5 block text-sm font-semibold">City</label>
                <input id="city" value={form.city} onChange={set('city')} className={`field ${errors.city ? 'field-error' : ''}`} placeholder="Okara" autoComplete="address-level2" />
                {fieldError('city')}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className="mb-1.5 block text-sm font-semibold">Complete address</label>
                <textarea id="address" value={form.address} onChange={set('address')} rows={3} className={`field resize-none ${errors.address ? 'field-error' : ''}`} placeholder="House, street, area, nearest landmark" autoComplete="street-address" />
                {fieldError('address')}
              </div>
            </div>
          </section>

          <section className="card p-6" aria-label="Payment method">
            <h2 className="font-display text-xl font-extrabold">Payment method</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setForm((current) => ({ ...current, paymentMethod: 'cod' }))}
                aria-pressed={form.paymentMethod === 'cod'}
                className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition ${
                  form.paymentMethod === 'cod' ? 'border-brand-500 bg-brand-50' : 'border-line bg-white hover:border-brand-400'
                }`}
              >
                <Banknote size={26} className="mt-0.5 shrink-0 text-brand-600" />
                <span>
                  <span className="block font-display font-bold">Cash on Delivery</span>
                  <span className="mt-0.5 block text-sm text-muted">Pay in cash when your groceries arrive.</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setForm((current) => ({ ...current, paymentMethod: 'simulated-card' }))}
                aria-pressed={form.paymentMethod === 'simulated-card'}
                className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition ${
                  form.paymentMethod === 'simulated-card' ? 'border-brand-500 bg-brand-50' : 'border-line bg-white hover:border-brand-400'
                }`}
              >
                <CreditCard size={26} className="mt-0.5 shrink-0 text-brand-600" />
                <span>
                  <span className="block font-display font-bold">Simulated Card</span>
                  <span className="mt-0.5 block text-sm text-muted">Demo checkout. No real card, no real charge.</span>
                </span>
              </button>
            </div>

            {form.paymentMethod === 'simulated-card' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
                <div className="mt-5 grid gap-4 rounded-2xl bg-surface-2 p-5 sm:grid-cols-[1fr_130px_110px]">
                  <div>
                    <label htmlFor="cardNumber" className="mb-1.5 block text-sm font-semibold">Test card number</label>
                    <input
                      id="cardNumber"
                      value={form.cardNumber}
                      onChange={(event) => {
                        const digits = event.target.value.replace(/\D/g, '').slice(0, 16)
                        setForm((current) => ({ ...current, cardNumber: digits.replace(/(.{4})/g, '$1 ').trim() }))
                        setErrors((current) => ({ ...current, cardNumber: '' }))
                      }}
                      className={`field ${errors.cardNumber ? 'field-error' : ''}`}
                      placeholder="4242 4242 4242 4242"
                      inputMode="numeric"
                      autoComplete="off"
                    />
                    {fieldError('cardNumber')}
                  </div>
                  <div>
                    <label htmlFor="cardExpiry" className="mb-1.5 block text-sm font-semibold">Expiry</label>
                    <input id="cardExpiry" value={form.cardExpiry} onChange={set('cardExpiry')} className={`field ${errors.cardExpiry ? 'field-error' : ''}`} placeholder="12/28" autoComplete="off" />
                    {fieldError('cardExpiry')}
                  </div>
                  <div>
                    <label htmlFor="cardCvc" className="mb-1.5 block text-sm font-semibold">CVC</label>
                    <input id="cardCvc" value={form.cardCvc} onChange={set('cardCvc')} className={`field ${errors.cardCvc ? 'field-error' : ''}`} placeholder="123" inputMode="numeric" autoComplete="off" />
                    {fieldError('cardCvc')}
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-muted sm:col-span-3">
                    <Lock size={13} /> Simulated payment for demonstration only. Card details never leave your browser and are never stored.
                  </p>
                </div>
              </motion.div>
            )}
          </section>
        </div>

        <aside className="card p-6 lg:sticky lg:top-24" aria-label="Order summary">
          <h2 className="font-display text-xl font-extrabold">Your order</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {cart.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: item.color }} />
                <span className="min-w-0 flex-1 truncate">
                  {item.name} <span className="text-muted">× {item.quantity}</span>
                </span>
                <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-semibold">{formatPrice(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="font-semibold">{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3">
              <dt className="font-display font-bold">Total</dt>
              <dd className="font-display text-xl font-extrabold">{formatPrice(total)}</dd>
            </div>
          </dl>
          <button type="submit" disabled={busy} className="btn-primary mt-6 w-full">
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Placing order…
              </>
            ) : user ? (
              `Place order · ${formatPrice(total)}`
            ) : (
              'Log in to place order'
            )}
          </button>
          <p className="mt-4 text-center text-xs leading-relaxed text-muted">
            By ordering you agree to pay {form.paymentMethod === 'cod' ? 'cash on delivery' : 'through the simulated checkout'}.
            This is a university demonstration store.
          </p>
        </aside>
      </form>
    </main>
  )
}

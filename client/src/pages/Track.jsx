import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CircleCheck, Loader2, PackageSearch } from 'lucide-react'
import { OrderCard } from './Orders.jsx'
import { api } from '../lib/api.js'

const STEPS = ['Placed', 'Confirmed', 'Packed', 'Out for delivery', 'Delivered']

export default function Track() {
  const [params] = useSearchParams()
  const [trackingId, setTrackingId] = useState(params.get('id') || '')
  const [phone, setPhone] = useState(params.get('phone') || '')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const lookup = async (id, mobile) => {
    setBusy(true)
    setError('')
    setOrder(null)
    try {
      const data = await api(
        `/api/orders/track/${encodeURIComponent(id.trim())}?phone=${encodeURIComponent(mobile.trim())}`,
      )
      setOrder(data.order)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    const id = params.get('id')
    const mobile = params.get('phone')
    if (id && mobile) lookup(id, mobile)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submit = (event) => {
    event.preventDefault()
    if (!trackingId.trim() || !/^0\d{10}$/.test(phone.trim())) {
      setError('Enter your tracking ID and the mobile number used for the order.')
      return
    }
    lookup(trackingId, phone)
  }

  const activeStep = order ? STEPS.indexOf(order.orderStatus) : -1

  return (
    <main className="mx-auto max-w-3xl px-4 pt-28 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">Order tracking</p>
      <h1 className="mt-1 font-display text-4xl font-extrabold">Where is my order?</h1>
      <p className="mt-2 text-muted">
        Enter the tracking ID from your order confirmation and your mobile number. No login needed.
      </p>

      <form onSubmit={submit} className="card mt-8 grid gap-4 p-6 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <label htmlFor="trackingId" className="mb-1.5 block text-sm font-semibold">Tracking ID</label>
          <input
            id="trackingId"
            value={trackingId}
            onChange={(event) => setTrackingId(event.target.value.toUpperCase())}
            placeholder="SV-XXXXXX"
            className="field uppercase"
          />
        </div>
        <div>
          <label htmlFor="trackPhone" className="mb-1.5 block text-sm font-semibold">Mobile number</label>
          <input
            id="trackPhone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="03001234567"
            inputMode="tel"
            className="field"
          />
        </div>
        <button type="submit" disabled={busy} className="btn-primary self-end">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <PackageSearch size={18} />}
          Track
        </button>
      </form>

      {error && (
        <p className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {order && (
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-5">
          <section className="card p-6" aria-label="Delivery progress">
            {order.orderStatus === 'Cancelled' ? (
              <p className="font-display text-lg font-bold text-red-600">
                This order was cancelled. Please contact the store if this was a mistake.
              </p>
            ) : (
              <ol className="flex items-start">
                {STEPS.map((step, index) => {
                  const done = index <= activeStep
                  return (
                    <li key={step} className="relative flex flex-1 flex-col items-center text-center">
                      {index > 0 && (
                        <span
                          className={`absolute top-4 right-1/2 left-[-50%] h-1 rounded-full ${
                            index <= activeStep ? 'bg-brand-500' : 'bg-line'
                          }`}
                        />
                      )}
                      <span
                        className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                          done ? 'border-brand-500 bg-brand-500 text-white' : 'border-line bg-white text-muted'
                        }`}
                      >
                        {done ? <CircleCheck size={17} /> : <span className="text-xs font-bold">{index + 1}</span>}
                      </span>
                      <span className={`mt-2 px-1 text-[0.7rem] leading-tight font-semibold sm:text-xs ${done ? 'text-brand-700' : 'text-muted'}`}>
                        {step}
                      </span>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>
          <OrderCard order={{ ...order, deliveryFee: 0 }} />
        </motion.div>
      )}
    </main>
  )
}

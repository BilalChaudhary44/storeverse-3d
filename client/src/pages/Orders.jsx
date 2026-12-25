import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package } from 'lucide-react'
import { EmptyState, ErrorState, Loading } from '../components/States.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { api, formatPrice } from '../lib/api.js'

export const STATUS_STYLES = {
  Placed: 'bg-sky-50 text-sky-700',
  Confirmed: 'bg-indigo-50 text-indigo-700',
  Packed: 'bg-violet-50 text-violet-700',
  'Out for delivery': 'bg-amber-50 text-amber-700',
  Delivered: 'bg-brand-50 text-brand-700',
  Cancelled: 'bg-red-50 text-red-700',
}

export function OrderCard({ order, actions }) {
  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-muted uppercase">Tracking ID</p>
          <p className="font-display text-lg font-extrabold text-brand-700">{order.trackingId}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${STATUS_STYLES[order.orderStatus] || 'bg-surface-2'}`}>
            {order.orderStatus}
          </span>
          <span className="rounded-full bg-surface-2 px-3.5 py-1.5 text-xs font-bold text-muted">
            {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Simulated Card'}
            {order.paymentStatus === 'paid' ? ' · Paid' : order.paymentStatus === 'paid-simulated' ? ' · Approved' : ''}
          </span>
        </div>
      </div>
      <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
        {order.items.map((item) => (
          <li key={`${order.trackingId}-${item.name}`} className="flex items-center gap-3">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: item.color }} />
            <span className="min-w-0 flex-1 truncate">
              {item.name} <span className="text-muted">× {item.quantity} ({item.unit})</span>
            </span>
            <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-sm text-muted">
          {new Date(order.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
          {' · '}
          {order.shippingAddress?.city || order.city}
          {' · Delivery '}
          {order.deliveryFee === 0 ? 'Free' : formatPrice(order.deliveryFee)}
        </p>
        <p className="font-display text-lg font-extrabold">{formatPrice(order.total)}</p>
      </div>
      {actions}
    </article>
  )
}

export default function Orders() {
  const { user } = useStore()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: '/orders' } })
      return
    }
    api('/api/orders/my')
      .then((data) => setOrders(data.orders))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user, navigate])

  return (
    <main className="mx-auto max-w-5xl px-4 pt-28 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">Order history</p>
      <h1 className="mt-1 font-display text-4xl font-extrabold">My orders</h1>

      <div className="mt-9">
        {loading ? (
          <Loading label="Loading your orders…" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => window.location.reload()} />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            message="When you place your first grocery order, it will appear here with live status updates."
            action={
              <Link to="/shop" className="btn-primary mt-2">
                <Package size={18} /> Start shopping
              </Link>
            }
          />
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  ClipboardList,
  Loader2,
  Package,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { ErrorState, Loading } from '../components/States.jsx'
import { OrderCard } from './Orders.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { api, CATEGORIES, formatPrice } from '../lib/api.js'

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'Fresh Produce',
  price: '',
  compareAtPrice: '',
  unit: 'pack',
  stock: '50',
  color: '#22c55e',
  imageUrl: '',
  featured: false,
}

export default function Admin() {
  const { user, toast } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [statsData, productsData, ordersData] = await Promise.all([
        api('/api/admin/stats'),
        api('/api/products'),
        api('/api/orders'),
      ])
      setStats(statsData.stats)
      setProducts(productsData.products)
      setOrders(ordersData.orders)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: '/admin' } })
      return
    }
    if (user.role !== 'admin') {
      navigate('/')
      return
    }
    load()
  }, [user, navigate, load])

  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [key]: value }))
  }

  const startEdit = (product) => {
    setEditingId(product._id)
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      unit: product.unit,
      stock: String(product.stock),
      color: product.color,
      imageUrl: product.imageUrl || '',
      featured: product.featured,
    })
    setTab('products')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submitProduct = async (event) => {
    event.preventDefault()
    setBusy(true)
    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      stock: Number(form.stock),
    }
    try {
      if (editingId) {
        await api(`/api/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) })
        toast('Product updated')
      } else {
        await api('/api/products', { method: 'POST', body: JSON.stringify(payload) })
        toast('Product added to the store')
      }
      setForm(EMPTY_FORM)
      setEditingId(null)
      await load()
    } catch (err) {
      toast(err.message)
    } finally {
      setBusy(false)
    }
  }

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the store?`)) return
    try {
      await api(`/api/products/${product._id}`, { method: 'DELETE' })
      toast('Product deleted')
      await load()
    } catch (err) {
      toast(err.message)
    }
  }

  const changeStatus = async (order, orderStatus) => {
    try {
      await api(`/api/orders/${order._id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ orderStatus }),
      })
      toast(`${order.trackingId} marked ${orderStatus}`)
      await load()
    } catch (err) {
      toast(err.message)
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
        <Loading label="Loading admin dashboard…" />
      </main>
    )
  }
  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
        <ErrorState message={error} onRetry={load} />
      </main>
    )
  }

  const statCards = [
    { Icon: Wallet, label: 'Total revenue', value: formatPrice(stats?.revenue || 0) },
    { Icon: ClipboardList, label: 'Orders', value: stats?.orders ?? 0 },
    { Icon: Package, label: 'Products live', value: stats?.products ?? 0 },
    { Icon: Users, label: 'Customers', value: stats?.customers ?? 0 },
  ]

  return (
    <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">Store management</p>
      <h1 className="mt-1 font-display text-4xl font-extrabold">Admin dashboard</h1>

      <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Admin sections">
        {[
          { id: 'overview', label: 'Overview', Icon: BarChart3 },
          { id: 'products', label: 'Products', Icon: Package },
          { id: 'orders', label: 'Orders', Icon: ClipboardList },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`chip ${tab === id ? 'chip-active' : ''}`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <section className="mt-7">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map(({ Icon, label, value }) => (
              <div key={label} className="card card-hover p-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <Icon size={23} />
                </span>
                <p className="mt-4 font-display text-2xl font-extrabold">{value}</p>
                <p className="mt-0.5 text-sm text-muted">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="font-display text-lg font-extrabold">Orders by status</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {Object.entries(stats?.byStatus || {}).length === 0 && (
                  <li className="text-muted">No orders yet.</li>
                )}
                {Object.entries(stats?.byStatus || {}).map(([status, count]) => (
                  <li key={status} className="flex items-center justify-between">
                    <span className="font-medium">{status}</span>
                    <span className="rounded-full bg-surface-2 px-3 py-1 font-bold">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-6">
              <h2 className="font-display text-lg font-extrabold">Low stock alerts</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {(stats?.lowStock || []).length === 0 && <li className="text-muted">All shelves are well stocked.</li>}
                {(stats?.lowStock || []).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3">
                    <span className="truncate font-medium">{item.name}</span>
                    <span className={`shrink-0 rounded-full px-3 py-1 font-bold ${item.stock <= 0 ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                      {item.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {tab === 'products' && (
        <section className="mt-7 grid items-start gap-7 lg:grid-cols-[380px_1fr]">
          <form onSubmit={submitProduct} className="card p-6 lg:sticky lg:top-24">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
              {editingId ? <Pencil size={18} className="text-brand-600" /> : <Plus size={18} className="text-brand-600" />}
              {editingId ? 'Edit product' : 'Add product'}
            </h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="p-name" className="mb-1.5 block text-sm font-semibold">Name</label>
                <input id="p-name" required value={form.name} onChange={set('name')} className="field" placeholder="Fresh Mangoes" />
              </div>
              <div>
                <label htmlFor="p-desc" className="mb-1.5 block text-sm font-semibold">Description</label>
                <textarea id="p-desc" required rows={3} value={form.description} onChange={set('description')} className="field resize-none" placeholder="Short, honest product description" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="p-category" className="mb-1.5 block text-sm font-semibold">Aisle</label>
                  <select id="p-category" value={form.category} onChange={set('category')} className="field">
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="p-unit" className="mb-1.5 block text-sm font-semibold">Unit</label>
                  <input id="p-unit" required value={form.unit} onChange={set('unit')} className="field" placeholder="kg / pack" />
                </div>
                <div>
                  <label htmlFor="p-price" className="mb-1.5 block text-sm font-semibold">Price (Rs)</label>
                  <input id="p-price" required type="number" min="0" value={form.price} onChange={set('price')} className="field" placeholder="450" />
                </div>
                <div>
                  <label htmlFor="p-compare" className="mb-1.5 block text-sm font-semibold">Old price (optional)</label>
                  <input id="p-compare" type="number" min="0" value={form.compareAtPrice} onChange={set('compareAtPrice')} className="field" placeholder="550" />
                </div>
                <div>
                  <label htmlFor="p-stock" className="mb-1.5 block text-sm font-semibold">Stock</label>
                  <input id="p-stock" required type="number" min="0" value={form.stock} onChange={set('stock')} className="field" />
                </div>
                <div>
                  <label htmlFor="p-color" className="mb-1.5 block text-sm font-semibold">Shelf colour</label>
                  <input id="p-color" type="color" value={form.color} onChange={set('color')} className="field h-[46px] cursor-pointer !p-1.5" />
                </div>
              </div>
              <div>
                <label htmlFor="p-image" className="mb-1.5 block text-sm font-semibold">
                  Image URL <span className="font-normal text-muted">(optional — Cloudinary free works)</span>
                </label>
                <input id="p-image" value={form.imageUrl} onChange={set('imageUrl')} className="field" placeholder="https://res.cloudinary.com/…" />
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                <input type="checkbox" checked={form.featured} onChange={set('featured')} className="h-4.5 w-4.5 accent-emerald-600" />
                Featured on home page
              </label>
              <div className="flex gap-2.5">
                <button type="submit" disabled={busy} className="btn-primary flex-1">
                  {busy ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                  {editingId ? 'Save changes' : 'Add product'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null)
                      setForm(EMPTY_FORM)
                    }}
                    className="btn-ghost"
                  >
                    <X size={16} /> Cancel
                  </button>
                )}
              </div>
            </div>
          </form>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-surface-2 text-xs tracking-wider text-muted uppercase">
                    <th className="px-5 py-3.5 font-bold">Product</th>
                    <th className="px-5 py-3.5 font-bold">Aisle</th>
                    <th className="px-5 py-3.5 font-bold">Price</th>
                    <th className="px-5 py-3.5 font-bold">Stock</th>
                    <th className="px-5 py-3.5 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id} className="border-b border-line/60 last:border-0 hover:bg-brand-50/50">
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-3">
                          <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: product.color }} />
                          <span className="font-semibold">{product.name}</span>
                          {product.featured && (
                            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[0.65rem] font-bold text-brand-700">FEATURED</span>
                          )}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-muted">{product.category}</td>
                      <td className="px-5 py-3.5 font-semibold">{formatPrice(product.price)}</td>
                      <td className="px-5 py-3.5">
                        <span className={product.stock <= 10 ? 'font-bold text-amber-600' : ''}>{product.stock}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(product)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition hover:border-brand-400 hover:text-brand-700"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(product)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition hover:border-red-300 hover:text-red-600"
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {tab === 'orders' && (
        <section className="mt-7 space-y-5">
          {orders.length === 0 && (
            <div className="card px-6 py-14 text-center text-muted">No orders received yet.</div>
          )}
          {orders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              actions={
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
                  <p className="text-sm text-muted">
                    {order.shippingAddress.fullName} · {order.shippingAddress.phone} · {order.shippingAddress.address}
                  </p>
                  <label className="ml-auto flex items-center gap-2 text-sm font-semibold">
                    Status
                    <select
                      value={order.orderStatus}
                      onChange={(event) => changeStatus(order, event.target.value)}
                      className="field !w-auto !rounded-full !py-2"
                      aria-label={`Change status of order ${order.trackingId}`}
                    >
                      {['Placed', 'Confirmed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'].map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </label>
                </div>
              }
            />
          ))}
        </section>
      )}
    </main>
  )
}

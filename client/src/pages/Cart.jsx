import { Link } from 'react-router-dom'
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2, Truck } from 'lucide-react'
import { CATEGORY_ICONS } from '../components/ProductCard.jsx'
import { EmptyState } from '../components/States.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice } from '../lib/api.js'

export const FREE_DELIVERY_ABOVE = 3000
export const DELIVERY_FEE = 250

export default function Cart() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart } = useStore()
  const deliveryFee = cartSubtotal >= FREE_DELIVERY_ABOVE || cart.length === 0 ? 0 : DELIVERY_FEE
  const remaining = FREE_DELIVERY_ABOVE - cartSubtotal
  const progress = Math.min(100, (cartSubtotal / FREE_DELIVERY_ABOVE) * 100)

  return (
    <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">Your basket</p>
      <h1 className="mt-1 font-display text-4xl font-extrabold">Shopping cart</h1>

      {cart.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Your cart is empty"
            message="Walk through the 3D store or browse the aisles to add fresh groceries."
            action={
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <Link to="/store-3d" className="btn-primary">Enter the 3D Store</Link>
                <Link to="/shop" className="btn-ghost">Browse products</Link>
              </div>
            }
          />
        </div>
      ) : (
        <div className="mt-9 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <section aria-label="Cart items" className="space-y-4">
            {cart.map((item) => {
              const Icon = CATEGORY_ICONS[item.category] || ShoppingCart
              return (
                <article key={item.productId} className="card flex gap-4 p-4">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                    />
                  ) : (
                    <span
                      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-white"
                      style={{ background: `linear-gradient(145deg, ${item.color}, ${item.color}b8)` }}
                    >
                      <Icon size={34} strokeWidth={1.7} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link to={`/product/${item.slug}`} className="font-display font-bold transition hover:text-brand-700">
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-sm text-muted">
                          {formatPrice(item.price)} per {item.unit}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:border-red-300 hover:text-red-600"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex items-center rounded-full border border-line">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-full transition hover:text-brand-700"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus size={15} />
                        </button>
                        <span className="w-7 text-center font-display font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-full transition hover:text-brand-700"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                      <p className="font-display text-lg font-extrabold">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </article>
              )
            })}
          </section>

          <aside className="card p-6 lg:sticky lg:top-24" aria-label="Order summary">
            <h2 className="font-display text-xl font-extrabold">Order summary</h2>
            <div className="mt-5">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Truck size={17} className="text-brand-600" />
                {remaining > 0 ? (
                  <>Add <strong>{formatPrice(remaining)}</strong> more for free delivery</>
                ) : (
                  <span className="font-bold text-brand-700">You unlocked free delivery</span>
                )}
              </p>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="gradient-bg h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-semibold">{formatPrice(cartSubtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="font-semibold">{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <dt className="font-display font-bold">Total</dt>
                <dd className="font-display text-xl font-extrabold">{formatPrice(cartSubtotal + deliveryFee)}</dd>
              </div>
            </dl>
            <Link to="/checkout" className="btn-primary mt-6 w-full">
              Proceed to checkout <ArrowRight size={18} />
            </Link>
            <Link to="/shop" className="btn-ghost mt-3 w-full">
              Continue shopping
            </Link>
            <p className="mt-4 text-center text-xs text-muted">
              Cash on Delivery and simulated card payment available.
            </p>
          </aside>
        </div>
      )}
    </main>
  )
}

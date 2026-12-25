import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Apple,
  CakeSlice,
  CupSoda,
  Milk,
  Package,
  Plus,
  Sparkles,
  Star,
} from 'lucide-react'
import { formatPrice } from '../lib/api.js'
import { useStore } from '../context/StoreContext.jsx'

export const CATEGORY_ICONS = {
  'Fresh Produce': Apple,
  'Dairy & Eggs': Milk,
  Bakery: CakeSlice,
  Beverages: CupSoda,
  Snacks: Package,
  Household: Sparkles,
}

export function Stars({ rating, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= Math.round(rating) ? 'fill-warm-400 text-warm-400' : 'text-line'}
        />
      ))}
    </span>
  )
}

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useStore()
  const Icon = CATEGORY_ICONS[product.category] || Package
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round((1 - product.price / product.compareAtPrice) * 100)
      : 0
  const outOfStock = product.stock <= 0

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: (index % 4) * 0.06 }}
      className="card card-hover group flex flex-col overflow-hidden"
    >
      <Link to={`/product/${product.slug}`} className="relative block" aria-label={`View ${product.name}`}>
        <div
          className="relative flex h-44 items-center justify-center overflow-hidden"
          style={{
            background: `radial-gradient(circle at 30% 20%, ${product.color}33, transparent 60%), linear-gradient(140deg, ${product.color}26, #f6f8f4 70%)`,
          }}
        >
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <>
              <span
                className="absolute h-28 w-28 rounded-full opacity-25 blur-2xl transition group-hover:scale-125"
                style={{ background: product.color }}
              />
              <span
                className="relative flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-xl transition duration-300 group-hover:-rotate-6 group-hover:scale-110"
                style={{ background: `linear-gradient(140deg, ${product.color}, ${product.color}bb)` }}
              >
                <Icon size={38} strokeWidth={1.7} />
              </span>
            </>
          )}
          {discount > 0 && (
            <span className="absolute top-3 left-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow">
              -{discount}%
            </span>
          )}
          {outOfStock && (
            <span className="absolute top-3 right-3 rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white">
              Out of stock
            </span>
          )}
          {!outOfStock && product.stock <= 10 && (
            <span className="absolute top-3 right-3 rounded-full bg-warm-500 px-2.5 py-1 text-xs font-bold text-white">
              Only {product.stock} left
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[0.7rem] font-bold tracking-widest text-brand-600 uppercase">{product.category}</p>
        <Link to={`/product/${product.slug}`} className="mt-1 font-display text-[0.98rem] leading-snug font-bold transition hover:text-brand-700">
          {product.name}
        </Link>
        <div className="mt-1.5 flex items-center gap-2">
          <Stars rating={product.rating} />
          <span className="text-xs font-medium text-muted">
            {product.rating?.toFixed(1)} ({product.reviewsCount})
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="font-display text-lg leading-none font-extrabold">{formatPrice(product.price)}</p>
            <p className="mt-1 text-xs text-muted">
              per {product.unit}
              {discount > 0 && (
                <span className="ml-1.5 line-through">{formatPrice(product.compareAtPrice)}</span>
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-line disabled:shadow-none"
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus size={20} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}

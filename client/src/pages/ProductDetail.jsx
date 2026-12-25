import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  BadgeCheck,
  ChefHat,
  CircleCheck,
  Flame,
  HeartPulse,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react'
import ProductCard, { CATEGORY_ICONS, Stars } from '../components/ProductCard.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { api, formatPrice } from '../lib/api.js'
import { smartLabelFor } from '../lib/smartLabel.js'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user, addToCart, toast } = useStore()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    setQuantity(1)
    api(`/api/products/${slug}`)
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    window.scrollTo(0, 0)
    return () => {
      cancelled = true
    }
  }, [slug])

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
        <Loading label="Loading product…" />
      </main>
    )
  }
  if (error || !data) {
    return (
      <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
        <ErrorState message={error || 'Product not found.'} />
      </main>
    )
  }

  const { product, reviews, related } = data
  const Icon = CATEGORY_ICONS[product.category] || Package
  const label = smartLabelFor(product)
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round((1 - product.price / product.compareAtPrice) * 100)
      : 0

  const submitReview = async (event) => {
    event.preventDefault()
    if (!user) {
      navigate('/login', { state: { from: `/product/${slug}` } })
      return
    }
    setReviewBusy(true)
    try {
      const result = await api(`/api/products/${product._id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewText }),
      })
      setData((current) => ({ ...current, product: result.product, reviews: result.reviews }))
      setReviewText('')
      toast('Thanks for your review')
    } catch (err) {
      toast(err.message)
    } finally {
      setReviewBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-brand-700"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        {/* visual + smart label */}
        <div className="relative">
          <div
            className="relative flex h-[420px] items-center justify-center overflow-hidden rounded-[2rem] border border-line sm:h-[500px]"
            style={{
              background: `radial-gradient(circle at 25% 15%, ${product.color}40, transparent 55%), linear-gradient(150deg, ${product.color}2b, #0b1f16 130%)`,
            }}
          >
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <>
                <span className="absolute h-64 w-64 rounded-full opacity-30 blur-3xl" style={{ background: product.color }} />
                <motion.span
                  initial={{ scale: 0.85, rotate: -6, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.55, type: 'spring', bounce: 0.35 }}
                  className="relative flex h-44 w-44 items-center justify-center rounded-[2.5rem] text-white shadow-2xl"
                  style={{ background: `linear-gradient(145deg, ${product.color}, ${product.color}b8)` }}
                >
                  <Icon size={92} strokeWidth={1.35} />
                </motion.span>
              </>
            )}

            {/* AR-style floating smart chips */}
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="absolute top-4 left-1/2 flex -translate-x-1/2 gap-2"
            >
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/25 px-3 py-2 text-xs font-bold text-ink shadow-lg backdrop-blur-md">
                <Flame size={14} className="text-orange-600" /> {label.calories}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/25 px-3 py-2 text-xs font-bold text-ink shadow-lg backdrop-blur-md">
                <HeartPulse size={14} className="text-brand-700" /> Freshness: {label.freshness}%
              </span>
              <span className="hidden items-center gap-1.5 rounded-xl border border-white/40 bg-white/25 px-3 py-2 text-xs font-bold text-ink shadow-lg backdrop-blur-md sm:inline-flex">
                <BadgeCheck size={14} className="text-brand-700" /> {label.highlights[0]}
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="absolute bottom-4 left-4 hidden rounded-2xl border border-white/40 bg-white/25 p-4 shadow-lg backdrop-blur-md sm:block"
            >
              {label.benefits.map((benefit) => (
                <p key={benefit} className="flex items-center gap-2 py-0.5 text-sm font-semibold text-ink">
                  <CircleCheck size={16} className="text-brand-700" /> {benefit}
                </p>
              ))}
            </motion.div>
          </div>

          {/* recipe ideas */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {label.recipes.map((recipe) => (
              <div key={recipe.name} className="card flex items-center gap-3.5 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-warm-400/20 text-warm-500">
                  <ChefHat size={22} />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display font-bold">{recipe.name}</p>
                  <p className="truncate text-xs text-muted">{recipe.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* details */}
        <div>
          <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">{product.category}</p>
          <h1 className="mt-1.5 font-display text-4xl font-extrabold">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Stars rating={product.rating} size={17} />
            <span className="text-sm font-medium text-muted">
              {product.rating?.toFixed(1)} · {product.reviewsCount} review{product.reviewsCount === 1 ? '' : 's'}
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${product.stock > 0 ? 'bg-brand-50 text-brand-700' : 'bg-red-50 text-red-700'}`}>
              {product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}
            </span>
          </div>

          <p className="mt-5 leading-relaxed text-muted">{product.description}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {label.highlights.map((highlight) => (
              <span key={highlight} className="rounded-full border border-brand-100 bg-brand-50 px-3.5 py-1.5 text-sm font-semibold text-brand-700">
                {highlight}
              </span>
            ))}
          </div>

          <div className="mt-7 flex items-end gap-3">
            <p className="font-display text-4xl font-extrabold">{formatPrice(product.price)}</p>
            {discount > 0 && (
              <>
                <p className="pb-1 text-lg text-muted line-through">{formatPrice(product.compareAtPrice)}</p>
                <span className="mb-1.5 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white">Save {discount}%</span>
              </>
            )}
            <p className="pb-1.5 text-sm text-muted">per {product.unit}</p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-line bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-12 w-12 items-center justify-center rounded-full transition hover:text-brand-700"
                aria-label="Decrease quantity"
              >
                <Minus size={18} />
              </button>
              <span className="w-8 text-center font-display text-lg font-bold" aria-label={`Quantity ${quantity}`}>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="flex h-12 w-12 items-center justify-center rounded-full transition hover:text-brand-700"
                aria-label="Increase quantity"
              >
                <Plus size={18} />
              </button>
            </div>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, quantity)}
              className="btn-primary flex-1 sm:flex-none sm:px-9"
            >
              <ShoppingCart size={19} /> Add to cart
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                addToCart(product, quantity)
                navigate('/checkout')
              }}
              className="btn-ghost flex-1 sm:flex-none"
            >
              Buy now
            </button>
          </div>

          <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted">
            <Truck size={17} className="text-brand-600" />
            Free delivery above Rs 3,000 · Cash on Delivery available
          </p>

          {/* reviews */}
          <section className="mt-10 border-t border-line pt-8" aria-label="Customer reviews">
            <h2 className="font-display text-2xl font-extrabold">Customer reviews</h2>
            <div className="mt-5 space-y-4">
              {reviews.length === 0 && <p className="text-sm text-muted">No reviews yet. Be the first to share your experience.</p>}
              {reviews.map((review) => (
                <article key={review._id} className="card p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-display font-bold">{review.userName}</p>
                    <Stars rating={review.rating} />
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{review.comment}</p>
                </article>
              ))}
            </div>

            <form onSubmit={submitReview} className="card mt-5 p-5">
              <h3 className="font-display font-bold">{user ? 'Write a review' : 'Log in to write a review'}</h3>
              <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label="Your rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`${star} star${star === 1 ? '' : 's'}`}
                    aria-checked={reviewRating === star}
                    role="radio"
                    className="p-0.5"
                  >
                    <Star size={24} className={star <= reviewRating ? 'fill-warm-400 text-warm-400' : 'text-line'} />
                  </button>
                ))}
              </div>
              <label className="sr-only" htmlFor="review-text">Your review</label>
              <textarea
                id="review-text"
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                rows={3}
                maxLength={600}
                placeholder="How was the quality and delivery?"
                className="field mt-3 resize-none"
              />
              <button type="submit" disabled={reviewBusy} className="btn-primary mt-4">
                {reviewBusy ? 'Saving…' : user ? 'Post review' : 'Log in & review'}
              </button>
            </form>
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="pt-16">
          <h2 className="font-display text-3xl font-extrabold">More from this aisle</h2>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item, index) => (
              <ProductCard key={item._id} product={item} index={index} />
            ))}
          </div>
        </section>
      )}

      <p className="pt-10 text-center text-sm text-muted">
        Looking for something else?{' '}
        <Link to="/store-3d" className="font-bold text-brand-700 hover:underline">
          Walk the 3D aisles
        </Link>
      </p>
    </main>
  )
}

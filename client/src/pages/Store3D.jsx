import { Suspense, lazy, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, MousePointerClick, Rotate3d, X } from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import { Loading } from '../components/States.jsx'
import { CATEGORIES } from '../lib/api.js'
import { useProducts } from '../lib/hooks.js'

const StoreCanvas = lazy(() => import('../three/StoreScene.jsx'))

export default function Store3D() {
  const [aisle, setAisle] = useState('overview')
  const [panelCategory, setPanelCategory] = useState(null)
  const { products, loading } = useProducts(
    panelCategory ? { category: panelCategory } : { featured: 'true' },
  )

  useEffect(() => {
    document.title = '3D Store — StoreVerse 3D'
    return () => {
      document.title = 'StoreVerse 3D — The Virtual Supermarket'
    }
  }, [])

  const jumpTo = (name) => {
    setAisle(name)
    setPanelCategory(name === 'overview' ? null : name)
  }

  return (
    <main className="bg-brand-900 pt-[4.5rem]">
      <div className="relative h-[calc(100vh-4.5rem)] min-h-[560px]">
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center text-emerald-100/70">
              Building your 3D supermarket…
            </div>
          }
        >
          <StoreCanvas
            aisle={aisle}
            onSelectCategory={(category) => {
              setAisle(category)
              setPanelCategory(category)
            }}
            className="absolute inset-0"
          />
        </Suspense>

        {/* header overlay */}
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-1.5 text-xs font-bold tracking-widest text-emerald-100 uppercase backdrop-blur">
                <Rotate3d size={14} className="text-brand-400" /> Interactive 3D supermarket
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold text-white drop-shadow sm:text-4xl">
                {aisle === 'overview' ? 'The Virtual Supermarket' : `${aisle} Aisle`}
              </h1>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-emerald-50/85">
                <MousePointerClick size={15} /> Drag to look around · Scroll to zoom · Click a shelf to shop
              </p>
            </div>
          </div>
        </div>

        {/* aisle buttons */}
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-5 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {['overview', ...CATEGORIES].map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => jumpTo(name)}
                className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold backdrop-blur transition ${
                  aisle === name
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/40'
                    : 'border border-white/25 bg-black/35 text-white hover:bg-black/55'
                }`}
              >
                {name === 'overview' ? 'Full Store' : name}
              </button>
            ))}
          </div>
        </div>

        {/* product panel */}
        <AnimatePresence>
          {panelCategory && (
            <motion.aside
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              transition={{ duration: 0.35 }}
              className="absolute top-24 right-4 bottom-24 hidden w-[340px] flex-col overflow-hidden rounded-3xl border border-white/20 bg-white/95 shadow-2xl backdrop-blur-xl md:flex lg:right-8"
              aria-label={`${panelCategory} products`}
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <div>
                  <h2 className="font-display text-lg leading-tight font-extrabold">{panelCategory}</h2>
                  <p className="text-xs text-muted">Tap + to add straight to your cart</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelCategory(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition hover:border-brand-400 hover:text-brand-700"
                  aria-label="Close product panel"
                >
                  <X size={17} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {loading ? (
                  <Loading label="Loading aisle…" />
                ) : (
                  <div className="grid gap-4">
                    {products.map((product, index) => (
                      <ProductCard key={product._id} product={product} index={index} />
                    ))}
                  </div>
                )}
              </div>
              <Link
                to={`/shop?category=${encodeURIComponent(panelCategory)}`}
                className="flex items-center justify-center gap-2 border-t border-line bg-brand-50 px-5 py-3.5 text-sm font-bold text-brand-700 transition hover:bg-brand-100"
              >
                View full aisle <ArrowRight size={16} />
              </Link>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* mobile product strip */}
      {panelCategory && (
        <section className="bg-canvas px-4 py-8 md:hidden">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold">{panelCategory}</h2>
            <Link
              to={`/shop?category=${encodeURIComponent(panelCategory)}`}
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-700"
            >
              View all <ArrowRight size={15} />
            </Link>
          </div>
          {loading ? (
            <Loading label="Loading aisle…" />
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {products.map((product, index) => (
                <ProductCard key={product._id} product={product} index={index} />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  )
}

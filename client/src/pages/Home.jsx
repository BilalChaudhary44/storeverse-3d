import { Suspense, lazy, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Banknote,
  Leaf,
  MousePointerClick,
  Rotate3d,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react'
import ProductCard, { CATEGORY_ICONS } from '../components/ProductCard.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { CATEGORIES } from '../lib/api.js'
import { useProducts } from '../lib/hooks.js'

const StoreCanvas = lazy(() => import('../three/StoreScene.jsx'))

const CATEGORY_BLURBS = {
  'Fresh Produce': 'Fruits & vegetables, checked daily',
  'Dairy & Eggs': 'Milk, eggs, yogurt and cheese',
  Bakery: 'Fresh bread, croissants and cakes',
  Beverages: 'Juices, coffee, tea and water',
  Snacks: 'Chips, nuts and chocolate',
  Household: 'Cleaning and home essentials',
}

export default function Home() {
  const navigate = useNavigate()
  const [aisle, setAisle] = useState('overview')
  const { products: featured, loading, error } = useProducts({ featured: 'true' })

  return (
    <main>
      {/* 3D hero */}
      <section className="relative overflow-hidden bg-brand-900 pt-[4.5rem]">
        <div className="relative h-[560px] sm:h-[620px]">
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-emerald-100/70">
                Loading the 3D store…
              </div>
            }
          >
            <StoreCanvas
              aisle={aisle}
              onSelectCategory={(category) => navigate(`/shop?category=${encodeURIComponent(category)}`)}
              className="absolute inset-0"
            />
          </Suspense>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-900/70 via-transparent to-brand-900/25" />

          <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-widest text-emerald-100 uppercase backdrop-blur">
                <Rotate3d size={14} className="text-brand-400" />
                A supermarket you can walk through
              </span>
              <h1 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold text-white sm:text-6xl">
                Welcome to
                <span className="gradient-text block">StoreVerse 3D</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-50/85 sm:text-lg">
                Drag to look around the store, tap an aisle to fly there, and click any shelf to
                shop that section. Fresh groceries, Cash on Delivery, zero fuss.
              </p>
              <div className="pointer-events-auto mt-7 flex flex-wrap gap-3">
                <Link to="/store-3d" className="btn-primary">
                  Enter the 3D Store <ArrowRight size={18} />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <ShoppingCart size={18} /> Shop groceries
                </Link>
              </div>
            </motion.div>
          </div>

          {/* aisle quick-jump chips */}
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {['overview', ...CATEGORIES].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setAisle(name)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold backdrop-blur transition ${
                    aisle === name
                      ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/40'
                      : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {name === 'overview' ? 'Full Store' : name}
                </button>
              ))}
              <span className="ml-auto hidden shrink-0 items-center gap-1.5 self-center text-xs font-medium text-emerald-100/70 md:inline-flex">
                <MousePointerClick size={14} /> Click a shelf to shop it
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* trust strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: Leaf, title: 'Fresh every morning', text: 'Produce and bakery checked daily before the store opens.' },
            { Icon: Truck, title: 'Fast home delivery', text: 'Free delivery on orders above Rs 3,000, tracked live.' },
            { Icon: Banknote, title: 'Cash on Delivery', text: 'Pay at your door, or use the simulated card checkout.' },
            { Icon: ShieldCheck, title: 'Secure accounts', text: 'JWT login with bcrypt-hashed passwords. No paid services.' },
          ].map(({ Icon, title, text }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.07 }}
              className="card card-hover flex gap-4 p-5"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <Icon size={23} />
              </span>
              <div>
                <h3 className="font-display font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">Store aisles</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold">Shop by aisle</h2>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:gap-2.5 transition-all">
            View everything <ArrowRight size={17} />
          </Link>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category, index) => {
            const Icon = CATEGORY_ICONS[category]
            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.07 }}
              >
                <Link to={`/shop?category=${encodeURIComponent(category)}`} className="card card-hover group flex items-center gap-4 p-5">
                  <span className="gradient-bg flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition group-hover:scale-110 group-hover:-rotate-6">
                    <Icon size={27} strokeWidth={1.8} />
                  </span>
                  <span>
                    <span className="block font-display text-lg font-bold">{category}</span>
                    <span className="mt-0.5 block text-sm text-muted">{CATEGORY_BLURBS[category]}</span>
                  </span>
                  <ArrowRight size={19} className="ml-auto shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-brand-600" />
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* featured */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">Hand-picked</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold">Featured this week</h2>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 transition-all hover:gap-2.5">
            Shop all <ArrowRight size={17} />
          </Link>
        </div>
        <div className="mt-7">
          {loading ? (
            <Loading label="Loading featured products…" />
          ) : error ? (
            <ErrorState message={error} onRetry={() => window.location.reload()} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.slice(0, 8).map((product, index) => (
                <ProductCard key={product._id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-12 text-white sm:px-12">
          <h2 className="font-display text-3xl font-extrabold">How StoreVerse 3D works</h2>
          <div className="mt-9 grid gap-8 md:grid-cols-3">
            {[
              { step: '01', title: 'Walk the 3D aisles', text: 'Enter the virtual supermarket, fly between aisles and click shelves to browse real products from the database.' },
              { step: '02', title: 'Fill your cart', text: 'Add groceries, check smart labels with freshness and nutrition, and review your order before checkout.' },
              { step: '03', title: 'Pay cash on delivery', text: 'Place the order, get a tracking ID instantly and follow it from packing to your doorstep.' },
            ].map((item) => (
              <div key={item.step}>
                <p className="gradient-text font-display text-4xl font-extrabold">{item.step}</p>
                <h3 className="mt-3 font-display text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/75">{item.text}</p>
              </div>
            ))}
          </div>
          <Link to="/store-3d" className="btn-primary mt-10">
            Start exploring <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  )
}

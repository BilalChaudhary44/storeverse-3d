import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import { EmptyState, ErrorState, Loading } from '../components/States.jsx'
import { CATEGORIES } from '../lib/api.js'
import { useProducts } from '../lib/hooks.js'

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'name', label: 'Name A–Z' },
]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || 'All'
  const search = params.get('search') || ''
  const sort = params.get('sort') || 'featured'

  const query = useMemo(
    () => ({
      category: category === 'All' ? '' : category,
      search,
      sort,
    }),
    [category, search, sort],
  )
  const { products, loading, error } = useProducts(query)
  const [visible, setVisible] = useState(24)
  useEffect(() => {
    setVisible(24)
  }, [category, search, sort])

  const update = (patch) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (!value || value === 'All') next.delete(key)
      else next.set(key, value)
    }
    setParams(next)
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">StoreVerse 3D catalogue</p>
      <h1 className="mt-1 font-display text-4xl font-extrabold">
        {category === 'All' ? 'Shop all groceries' : category}
      </h1>
      <p className="mt-2 max-w-2xl text-muted">
        Fresh produce, dairy, bakery and everyday essentials — live from the MongoDB catalogue.
        Add to cart and pay cash on delivery.
      </p>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {['All', ...CATEGORIES].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => update({ category: name })}
              className={`chip ${category === name ? 'chip-active' : ''}`}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex gap-3 lg:ml-auto">
          <label className="relative flex-1 lg:w-64">
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => update({ search: event.target.value })}
              placeholder="Search products…"
              aria-label="Search products"
              className="field !rounded-full !pl-10"
            />
          </label>
          <label className="sr-only" htmlFor="sort">Sort products</label>
          <select
            id="sort"
            value={sort}
            onChange={(event) => update({ sort: event.target.value })}
            className="field !w-auto !rounded-full font-medium"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <Loading label="Loading products…" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => window.location.reload()} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            message="Try a different search or aisle. New stock arrives every morning."
            action={
              <button type="button" className="btn-primary mt-2" onClick={() => setParams({})}>
                Clear filters
              </button>
            }
          />
        ) : (
          <>
            <p className="mb-4 text-sm font-medium text-muted">
              Showing {Math.min(visible, products.length)} of {products.length} product{products.length === 1 ? '' : 's'}
              {search && (
                <>
                  {' '}for “<span className="font-semibold text-ink">{search}</span>”
                </>
              )}
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.slice(0, visible).map((product, index) => (
                <ProductCard key={product._id} product={product} index={index} />
              ))}
            </div>
            {visible < products.length && (
              <div className="mt-10 text-center">
                <button type="button" className="btn-primary" onClick={() => setVisible((v) => v + 24)}>
                  Load more products
                </button>
                <p className="mt-3 text-sm text-muted">
                  {products.length - visible} more products in this aisle
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}

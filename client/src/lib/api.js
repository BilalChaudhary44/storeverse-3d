import { LOCAL_CATALOGUE } from './catalogue.js'

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export function getToken() {
  return localStorage.getItem('storeverse-token')
}

/*
 * Catalogue fallback: if the backend is not reachable (only the frontend is
 * running, or the free Render server is still waking up), product pages are
 * served from the built-in 210-product catalogue instead of an error screen.
 * Live MongoDB data is always tried first.
 */
function localCatalogueResponse(path) {
  const url = new URL(path, 'http://local')
  if (url.pathname === '/api/products') {
    let list = [...LOCAL_CATALOGUE]
    const category = url.searchParams.get('category')
    const search = (url.searchParams.get('search') || '').toLowerCase()
    if (category) list = list.filter((p) => p.category === category)
    if (url.searchParams.get('featured') === 'true') list = list.filter((p) => p.featured)
    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) || p.category.toLowerCase().includes(search),
      )
    }
    const sort = url.searchParams.get('sort')
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating)
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
    return { products: list }
  }
  const match = url.pathname.match(/^\/api\/products\/(.+)$/)
  if (match) {
    const product = LOCAL_CATALOGUE.find((p) => p.slug === match[1])
    if (product) {
      return {
        product,
        reviews: [
          {
            _id: 'local-review',
            userName: 'Demo Customer',
            rating: 5,
            comment: 'Fresh quality and fast delivery. Ordered again this week.',
          },
        ],
        related: LOCAL_CATALOGUE.filter(
          (p) => p.category === product.category && p._id !== product._id,
        ).slice(0, 4),
      }
    }
  }
  return null
}

export async function api(path, options = {}) {
  const token = getToken()
  const method = (options.method || 'GET').toUpperCase()
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...options,
    })
  } catch {
    if (method === 'GET') {
      const fallback = localCatalogueResponse(path)
      if (fallback) return fallback
    }
    throw new Error(
      'Cannot reach the StoreVerse server. Please start the backend (npm run dev:server) or wait a few seconds if the free server is waking up.',
    )
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (method === 'GET' && response.status >= 500) {
      const fallback = localCatalogueResponse(path)
      if (fallback) return fallback
    }
    throw new Error(data.message || 'Something went wrong. Please try again.')
  }
  return data
}

export function formatPrice(value) {
  return `Rs ${Number(value).toLocaleString('en-PK')}`
}

export const CATEGORIES = [
  'Fresh Produce',
  'Dairy & Eggs',
  'Bakery',
  'Beverages',
  'Snacks',
  'Household',
]

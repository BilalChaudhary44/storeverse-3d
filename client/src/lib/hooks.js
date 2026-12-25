import { useEffect, useState } from 'react'
import { api } from './api.js'

export function useProducts(params = {}) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const key = JSON.stringify(params)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    const query = new URLSearchParams(
      Object.entries(JSON.parse(key)).filter(([, value]) => value !== '' && value != null),
    ).toString()
    api(`/api/products${query ? `?${query}` : ''}`)
      .then((data) => {
        if (!cancelled) setProducts(data.products)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [key])

  return { products, loading, error }
}

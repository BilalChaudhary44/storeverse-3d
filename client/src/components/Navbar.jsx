import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Box, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingCart, User, X } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'

const links = [
  { to: '/', label: 'Home' },
  { to: '/store-3d', label: '3D Store' },
  { to: '/shop', label: 'Shop' },
  { to: '/track', label: 'Track Order' },
]

export default function Navbar() {
  const { user, logout, cartCount } = useStore()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    setMenuOpen(false)
    navigate(`/shop${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`)
  }

  const linkClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive ? 'bg-brand-600 text-white' : 'text-ink hover:bg-brand-50 hover:text-brand-700'
    }`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/90 shadow-[0_10px_36px_-18px_rgba(5,46,22,0.45)] backdrop-blur-xl' : 'bg-white/70 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="StoreVerse 3D home">
          <span className="gradient-bg flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-lg">
            <Box size={21} />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            Store<span className="gradient-text">Verse</span>
            <span className="ml-1.5 rounded-md bg-brand-900 px-1.5 py-0.5 align-middle text-[0.65rem] font-bold tracking-widest text-brand-400">3D</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden min-w-0 flex-1 max-w-xs items-center md:flex">
          <label className="relative w-full">
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search groceries…"
              aria-label="Search groceries"
              className="field !rounded-full !py-2.5 !pl-10"
            />
          </label>
        </form>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <Link
            to="/cart"
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white transition hover:border-brand-400 hover:text-brand-700"
            aria-label={`Cart, ${cartCount} items`}
          >
            <ShoppingCart size={19} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[0.68rem] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <>
              <Link
                to="/orders"
                className="hidden h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold transition hover:border-brand-400 hover:text-brand-700 sm:flex"
              >
                <Package size={17} /> My Orders
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout()
                  navigate('/')
                }}
                className="flex h-11 items-center gap-2 rounded-full bg-brand-900 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
                aria-label={`Log out ${user.name}`}
              >
                <User size={17} />
                <span className="hidden max-w-24 truncate sm:inline">{user.name.split(' ')[0]}</span>
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary !px-5 !py-2.5">
              Log in
            </Link>
          )}

          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-line bg-white/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <form onSubmit={submitSearch} className="mb-3 md:hidden">
            <label className="relative block">
              <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search groceries…"
                aria-label="Search groceries"
                className="field !rounded-full !pl-10"
              />
            </label>
          </form>
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setMenuOpen(false)} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
            {user && (
              <NavLink to="/orders" onClick={() => setMenuOpen(false)} className={linkClass}>
                My Orders
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={linkClass}>
                <span className="inline-flex items-center gap-2"><LayoutDashboard size={16} /> Admin Dashboard</span>
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}

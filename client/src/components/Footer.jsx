import { Link } from 'react-router-dom'
import { Banknote, Box, Leaf, ShieldCheck, Truck } from 'lucide-react'
import { CATEGORIES } from '../lib/api.js'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-20 bg-brand-900 text-emerald-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="gradient-bg flex h-10 w-10 items-center justify-center rounded-xl text-white">
              <Box size={21} />
            </span>
            <span className="font-display text-lg font-extrabold">
              StoreVerse <span className="text-brand-400">3D</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-emerald-100/70">
            Walk through a virtual supermarket in 3D, fill your cart with fresh groceries and pay
            cash on delivery. Built entirely on free-tier technology.
          </p>
        </div>

        <nav aria-label="Shop categories">
          <h3 className="font-display text-sm font-bold tracking-widest text-brand-400 uppercase">Aisles</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <Link to={`/shop?category=${encodeURIComponent(category)}`} className="text-emerald-100/80 transition hover:text-white">
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Store links">
          <h3 className="font-display text-sm font-bold tracking-widest text-brand-400 uppercase">Store</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/store-3d" className="text-emerald-100/80 transition hover:text-white">Enter the 3D Store</Link></li>
            <li><Link to="/shop" className="text-emerald-100/80 transition hover:text-white">Shop all products</Link></li>
            <li><Link to="/cart" className="text-emerald-100/80 transition hover:text-white">Your cart</Link></li>
            <li><Link to="/track" className="text-emerald-100/80 transition hover:text-white">Track your order</Link></li>
            <li><Link to="/orders" className="text-emerald-100/80 transition hover:text-white">My orders</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="font-display text-sm font-bold tracking-widest text-brand-400 uppercase">Why StoreVerse</h3>
          <ul className="mt-4 space-y-3 text-sm text-emerald-100/80">
            <li className="flex items-center gap-2.5"><Leaf size={16} className="shrink-0 text-brand-400" /> Fresh produce, checked daily</li>
            <li className="flex items-center gap-2.5"><Truck size={16} className="shrink-0 text-brand-400" /> Free delivery above Rs 3,000</li>
            <li className="flex items-center gap-2.5"><Banknote size={16} className="shrink-0 text-brand-400" /> Cash on Delivery available</li>
            <li className="flex items-center gap-2.5"><ShieldCheck size={16} className="shrink-0 text-brand-400" /> Secure JWT login, bcrypt passwords</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-emerald-100/60 sm:flex-row sm:px-6 lg:px-8">
          <p>© {YEAR} StoreVerse 3D. University demonstration project — sample prices, simulated payments.</p>
          <p>React · Node.js · Express · MongoDB · Three.js</p>
        </div>
      </div>
    </footer>
  )
}

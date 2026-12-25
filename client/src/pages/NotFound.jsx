import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-4 pt-36 pb-10 text-center sm:px-6">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Compass size={38} />
      </span>
      <p className="gradient-text mt-7 font-display text-7xl font-extrabold">404</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold">This aisle does not exist</h1>
      <p className="mt-3 max-w-md leading-relaxed text-muted">
        The page you are looking for may have moved to another shelf. Head back to the store
        entrance and start again.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Back to home</Link>
        <Link to="/store-3d" className="btn-ghost">Enter the 3D Store</Link>
      </div>
    </main>
  )
}

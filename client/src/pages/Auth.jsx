import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Box, Loader2, Lock, Mail, Phone, User } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'

export function Login() {
  const { login, toast } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = await login(email.trim(), password)
      toast(`Welcome back, ${user.name.split(' ')[0]}`)
      navigate(user.role === 'admin' && from === '/' ? '/admin' : from)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 pt-32 sm:px-6">
      <div className="card p-8">
        <span className="gradient-bg mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg">
          <Box size={28} />
        </span>
        <h1 className="mt-5 text-center font-display text-3xl font-extrabold">Welcome back</h1>
        <p className="mt-2 text-center text-sm text-muted">Log in to shop, checkout and track orders.</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold">Email</label>
            <label className="relative block">
              <Mail size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" className="field !pl-10" />
            </label>
          </div>
          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold">Password</label>
            <label className="relative block">
              <Lock size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input id="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" className="field !pl-10" />
            </label>
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 size={18} className="animate-spin" /> : null}
            Log in
          </button>
        </form>

        <div className="mt-6 rounded-2xl bg-surface-2 p-4 text-xs leading-relaxed text-muted">
          <p className="font-bold text-ink">Demo accounts</p>
          <p className="mt-1">Customer: customer@storeverse.demo / Customer@123</p>
          <p>Admin: admin@storeverse.demo (password set via SEED_ADMIN_PASSWORD)</p>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          New to StoreVerse?{' '}
          <Link to="/register" state={{ from }} className="font-bold text-brand-700 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  )
}

export function Register() {
  const { register, toast } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setBusy(true)
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      })
      toast(`Account created. Welcome, ${user.name.split(' ')[0]}`)
      navigate(from)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 pt-32 sm:px-6">
      <div className="card p-8">
        <span className="gradient-bg mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg">
          <Box size={28} />
        </span>
        <h1 className="mt-5 text-center font-display text-3xl font-extrabold">Create account</h1>
        <p className="mt-2 text-center text-sm text-muted">Free forever. Your password is hashed with bcrypt.</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-sm font-semibold">Full name</label>
            <label className="relative block">
              <User size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input id="reg-name" required value={form.name} onChange={set('name')} placeholder="Your full name" autoComplete="name" className="field !pl-10" />
            </label>
          </div>
          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-sm font-semibold">Email</label>
            <label className="relative block">
              <Mail size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input id="reg-email" type="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" className="field !pl-10" />
            </label>
          </div>
          <div>
            <label htmlFor="reg-phone" className="mb-1.5 block text-sm font-semibold">Mobile number <span className="font-normal text-muted">(optional)</span></label>
            <label className="relative block">
              <Phone size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input id="reg-phone" value={form.phone} onChange={set('phone')} placeholder="03001234567" inputMode="tel" autoComplete="tel" className="field !pl-10" />
            </label>
          </div>
          <div>
            <label htmlFor="reg-password" className="mb-1.5 block text-sm font-semibold">Password</label>
            <label className="relative block">
              <Lock size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input id="reg-password" type="password" required value={form.password} onChange={set('password')} placeholder="At least 6 characters" autoComplete="new-password" className="field !pl-10" />
            </label>
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 size={18} className="animate-spin" /> : null}
            Create free account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" state={{ from }} className="font-bold text-brand-700 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  )
}

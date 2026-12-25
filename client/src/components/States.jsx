import { Loader2, PackageSearch, TriangleAlert } from 'lucide-react'

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted">
      <Loader2 size={34} className="animate-spin text-brand-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
        <TriangleAlert size={26} />
      </span>
      <h2 className="font-display text-lg font-bold">Something went wrong</h2>
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-2">
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="card mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <PackageSearch size={26} />
      </span>
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      {action}
    </div>
  )
}

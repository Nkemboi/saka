import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="container-saka flex flex-col items-center py-24 text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-50 text-ink-400">
        <Compass className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tightest">Pole — page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">
        The page or listing you're looking for doesn't exist in this prototype. Head back and
        keep exploring.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Back to the directory
      </Link>
    </div>
  )
}

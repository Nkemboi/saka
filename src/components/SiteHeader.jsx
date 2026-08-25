import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Store, UserRound, X } from 'lucide-react'
import { Wordmark } from './Wordmark.jsx'

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const navCls = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
      isActive ? 'bg-shamba-50 text-shamba-700' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
    }`
  return (
    <header className="sticky top-0 z-[1000] border-b border-ink-100 bg-paper/85 backdrop-blur-md">
      <div className="container-saka flex h-16 items-center justify-between gap-3">
        <Link to="/" aria-label="Saka.ke home" className="shrink-0">
          <Wordmark />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <NavLink to="/" end className={navCls}>
            Explore
          </NavLink>
          <NavLink to="/results" className={navCls}>
            All listings
          </NavLink>
          <NavLink to="/owner" className={navCls}>
            For owners
          </NavLink>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/claim" className="btn-primary hidden sm:inline-flex">
            <Store className="h-4 w-4" /> Claim your business
          </Link>
          <button
            className="rounded-lg border border-ink-200 p-2 text-ink-700 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-ink-100 bg-paper px-4 py-3 md:hidden" aria-label="Mobile">
          <Link to="/" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-ink-50">
            Explore
          </Link>
          <Link to="/results" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-ink-50">
            All listings
          </Link>
          <Link to="/owner" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-ink-50">
            <UserRound className="mr-1.5 inline h-4 w-4" /> For owners
          </Link>
          <Link to="/claim" onClick={() => setOpen(false)} className="btn-primary mt-2 w-full">
            <Store className="h-4 w-4" /> Claim your business
          </Link>
        </nav>
      )}
    </header>
  )
}

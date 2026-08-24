import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Store, X } from 'lucide-react'
import { useClaim } from './ClaimContext.jsx'

export function Wordmark({ tone = 'dark' }) {
  const fg = tone === 'dark' ? 'text-ink-900' : 'text-paper'
  return (
    <span className={`inline-flex items-center gap-2 ${fg}`}>
      <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#0E1A16" />
        <circle cx="30" cy="32" r="14" fill="none" stroke="#1F8A5F" strokeWidth="6" />
        <line x1="40" y1="42" x2="50" y2="52" stroke="#F2A20C" strokeWidth="6" strokeLinecap="round" />
        <circle cx="30" cy="32" r="4" fill="#C4462B" />
      </svg>
      <span className="font-display text-xl font-bold tracking-tightest">
        saka<span className="text-shamba-600">.ke</span>
      </span>
    </span>
  )
}

export default function SiteHeader() {
  const claim = useClaim()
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
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={claim} className="btn-primary hidden sm:inline-flex">
            <Store className="h-4 w-4" /> Claim your business
          </button>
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
          <button
            onClick={() => {
              setOpen(false)
              claim()
            }}
            className="btn-primary mt-2 w-full"
          >
            <Store className="h-4 w-4" /> Claim your business
          </button>
        </nav>
      )}
    </header>
  )
}

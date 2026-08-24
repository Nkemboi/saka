import { Link } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'
import { COUNTIES } from '../data/counties'
import { Wordmark } from './SiteHeader.jsx'

export default function SiteFooter() {
  return (
    <footer className="texture-band mt-16 text-paper">
      <div className="container-saka grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="max-w-xs">
          <Wordmark tone="light" />
          <p className="mt-4 text-sm leading-relaxed text-ink-300">
            The AI-powered business directory for Kenya. Discover, compare and reach verified
            businesses across all 47 counties — karibu.
          </p>
          <p className="mt-4 text-2xs uppercase tracking-widest text-ink-400">
            Prototype · seed data only
          </p>
        </div>
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-jua-300">Categories</h3>
          <ul className="mt-4 grid grid-cols-1 gap-2">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link to={`/results?category=${c.id}`} className="text-sm text-ink-200 transition hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-jua-300">Counties</h3>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {COUNTIES.map((c) => (
              <li key={c.name}>
                <Link to={`/results?county=${encodeURIComponent(c.name)}`} className="text-sm text-ink-200 transition hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-jua-300">For business owners</h3>
          <p className="mt-4 text-sm leading-relaxed text-ink-300">
            Listing on Saka.ke will always be free. Featured placement, verified badges and
            analytics arrive with the claim-your-listing flow in Phase 2.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-saka flex flex-col items-center justify-between gap-2 py-5 text-2xs text-ink-400 sm:flex-row">
          <span>© 2026 Saka.ke · Nairobi, Kenya</span>
          <span>Imagery is illustrative stock for this prototype.</span>
        </div>
      </div>
    </footer>
  )
}

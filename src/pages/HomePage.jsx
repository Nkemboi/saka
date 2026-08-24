import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, MapPin, Sparkles, Store, X } from 'lucide-react'
import { LISTINGS } from '../data/listings'
import { CATEGORIES, categoryById } from '../data/categories'
import { COUNTIES } from '../data/counties'
import FilterBar from '../components/FilterBar.jsx'
import MapView from '../components/MapView.jsx'
import ListingCard from '../components/ListingCard.jsx'
import BrandMark from '../components/BrandMark.jsx'
import CategoryIcon from '../components/CategoryIcon.jsx'
import RatingStars from '../components/RatingStars.jsx'
import { useClaim } from '../components/ClaimContext.jsx'

const POPULAR = ['nyama choma', 'barber', 'coffee', 'hardware', 'beach hotel']

export default function HomePage() {
  const navigate = useNavigate()
  const claim = useClaim()
  const [filters, setFilters] = useState({ category: '', county: '', town: '', q: '' })
  const [selected, setSelected] = useState(null)

  const toParams = (f) => {
    const p = new URLSearchParams()
    if (f.category) p.set('category', f.category)
    if (f.county) p.set('county', f.county)
    if (f.town) p.set('town', f.town)
    if (f.q) p.set('q', f.q)
    return p.toString()
  }

  const onFilterChange = (next) => {
    const { submit, ...rest } = next
    setFilters(rest)
    if (submit) navigate(`/results?${toParams(rest)}`)
  }

  const featured = useMemo(() => LISTINGS.filter((l) => l.featured), [])
  const countyCounts = useMemo(() => {
    const m = {}
    for (const l of LISTINGS) m[l.county] = (m[l.county] || 0) + 1
    return m
  }, [])
  const catCounts = useMemo(() => {
    const m = {}
    for (const l of LISTINGS) m[l.category] = (m[l.category] || 0) + 1
    return m
  }, [])

  return (
    <>
      {/* ── Hero + search + filters ─────────────────────────────────────── */}
      <section className="texture-hero text-white">
        <div className="container-saka pb-24 pt-12 sm:pt-16 lg:pb-28 lg:pt-20">
          <p className="chip bg-white/10 text-jua-300 ring-1 ring-white/15">
            <Sparkles className="h-3 w-3" /> Kenya's AI-powered business directory
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-extrabold leading-[1.04] tracking-tightest sm:text-5xl lg:text-6xl">
            Find it. <span className="text-shamba-300">Saka it.</span>
            <br />
            Anywhere in Kenya.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-200 sm:text-lg">
            Discover verified businesses across the counties — from Nairobi choma joints to
            Watamu reef lodges — on one map, one tap away on WhatsApp.
          </p>

          <FilterBar dark value={filters} onChange={onFilterChange} className="mt-8 max-w-5xl" />

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ink-300">
            <span className="mr-1 font-medium uppercase tracking-widest text-ink-400">Popular:</span>
            {POPULAR.map((s) => (
              <button
                key={s}
                onClick={() => navigate(`/results?q=${encodeURIComponent(s)}`)}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-ink-100 transition hover:border-jua-400/60 hover:text-jua-300"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Interactive map ─────────────────────────────────────────────── */}
      <section className="container-saka -mt-14 lg:-mt-16" aria-label="Business map">
        <div className="card-surface overflow-hidden shadow-lift">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-4 py-3 sm:px-5">
            <h2 className="font-display text-sm font-bold uppercase tracking-widest text-ink-700">
              Explore the map
            </h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {CATEGORIES.slice(0, 6).map((c) => (
                <button
                  key={c.id}
                  onClick={() => navigate(`/results?category=${c.id}`)}
                  className="flex items-center gap-1.5 text-2xs font-semibold text-ink-500 transition hover:text-ink-900"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.short}
                </button>
              ))}
              <span className="text-2xs text-ink-400">+{CATEGORIES.length - 6} more</span>
            </div>
          </div>
          <div className="relative">
            <MapView
              listings={LISTINGS}
              onSelect={setSelected}
              activeId={selected?.id}
              className="h-[380px] w-full sm:h-[460px]"
            />
            {selected && (
              <div className="absolute bottom-4 left-4 right-4 z-[900] sm:right-auto sm:w-80">
                <div className="card-surface relative animate-fade-up p-4 shadow-lift">
                  <button
                    onClick={() => setSelected(null)}
                    className="absolute right-3 top-3 rounded-full p-1 text-ink-400 transition hover:bg-ink-50 hover:text-ink-800"
                    aria-label="Close preview"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-3">
                    <BrandMark listing={selected} size={44} surface="#FFFFFF" />
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-bold text-ink-900">{selected.name}</h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
                        {categoryById(selected.category)?.short}
                        <span className="text-ink-300">·</span>
                        <MapPin className="h-3 w-3" /> {selected.town}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <RatingStars rating={selected.rating} />
                    <Link
                      to={`/listing/${selected.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-shamba-700 hover:text-shamba-800"
                    >
                      View listing <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="border-t border-ink-100 bg-paper-50 px-4 py-2.5 text-2xs text-ink-400 sm:px-5">
            Tap a bubble to zoom in · tap a dot to preview the business · {LISTINGS.length} listings live in this prototype
          </div>
        </div>
      </section>

      {/* ── Featured listings ───────────────────────────────────────────── */}
      <section className="container-saka mt-14" aria-label="Featured listings">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xs font-bold uppercase tracking-widest text-jua-500">Featured</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tightest sm:text-3xl">
              This week's spotlight
            </h2>
          </div>
          <Link to="/results" className="hidden items-center gap-1 text-sm font-semibold text-shamba-700 hover:text-shamba-800 sm:inline-flex">
            Browse all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="no-scrollbar -mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {featured.map((l) => (
            <ListingCard key={l.id} listing={l} className="w-72 shrink-0 snap-start" />
          ))}
        </div>
      </section>

      {/* ── Category grid ───────────────────────────────────────────────── */}
      <section className="container-saka mt-14" aria-label="Browse by category">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xs font-bold uppercase tracking-widest text-jua-500">Browse</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tightest sm:text-3xl">
              By category
            </h2>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/results?category=${c.id}`}
              className="card-surface group p-4 transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition group-hover:scale-105"
                  style={{ backgroundColor: `${c.color}1A`, color: c.color }}
                >
                  <CategoryIcon id={c.id} className="h-5 w-5" />
                </span>
                <span className="text-2xs font-bold text-ink-400">{catCounts[c.id] || 0}</span>
              </div>
              <h3 className="mt-3 font-display text-sm font-bold tracking-tight text-ink-900">{c.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Counties + claim CTA ────────────────────────────────────────── */}
      <section className="texture-band mt-16 text-white">
        <div className="container-saka grid gap-10 py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <p className="text-2xs font-bold uppercase tracking-widest text-jua-300">Coverage</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tightest sm:text-3xl">
              From Mombasa to Nyeri
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-200">
              The seed import covers {COUNTIES.length} counties today; the full 47 arrive with the
              national rollout. Jump straight to your home county:
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {COUNTIES.map((c) => (
                <Link
                  key={c.name}
                  to={`/results?county=${encodeURIComponent(c.name)}`}
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-ink-100 transition hover:border-shamba-400 hover:text-shamba-300"
                >
                  {c.name} <span className="text-ink-400">· {countyCounts[c.name] || 0}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/12 bg-white/5 p-6 backdrop-blur-sm sm:p-8">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-jua-400 text-ink-900">
              <Store className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight">Own a business?</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-200">
              Claiming your Saka listing is free — forever. Verified owners enrich their own
              profile and unlock featured placement when Phase 2 opens.
            </p>
            <button onClick={claim} className="btn mt-5 w-full bg-jua-400 text-ink-900 hover:bg-jua-300">
              Claim your free listing
            </button>
          </div>
        </div>
      </section>
    </>
  )
}

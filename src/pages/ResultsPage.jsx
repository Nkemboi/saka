import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LayoutGrid, Rows3, SearchX } from 'lucide-react'
import { CATEGORIES, categoryById } from '../data/categories'
import { countyByName } from '../data/counties'
import { useDirectory } from '../store/DirectoryContext.jsx'
import { applyFilters, sortListings } from '../lib/search'
import FilterBar from '../components/FilterBar.jsx'
import ListingCard from '../components/ListingCard.jsx'

const SORTS = [
  { value: 'match', label: 'Best match' },
  { value: 'rating', label: 'Top rated' },
  { value: 'reviews', label: 'Most reviewed' },
  { value: 'name', label: 'Name A–Z' },
]

export default function ResultsPage() {
  const [params, setParams] = useSearchParams()
  const { listings } = useDirectory()

  const fromParams = () => ({
    category: params.get('category') || '',
    county: params.get('county') || '',
    town: params.get('town') || '',
    q: params.get('q') || '',
  })
  const [filters, setFilters] = useState(fromParams)
  const [sort, setSort] = useState(params.get('q') ? 'match' : 'rating')
  const [view, setView] = useState('grid')

  // Stay in sync with external navigation (footer links, back button…).
  useEffect(() => {
    const next = {
      category: params.get('category') || '',
      county: params.get('county') || '',
      town: params.get('town') || '',
      q: params.get('q') || '',
    }
    setFilters((cur) =>
      JSON.stringify(cur) === JSON.stringify(next) ? cur : next,
    )
  }, [params])

  const onChange = (next) => {
    const { submit, ...rest } = next
    setFilters(rest)
    const p = new URLSearchParams()
    if (rest.category) p.set('category', rest.category)
    if (rest.county) p.set('county', rest.county)
    if (rest.town) p.set('town', rest.town)
    if (rest.q) p.set('q', rest.q)
    setParams(p, { replace: true })
  }

  const results = useMemo(() => {
    const filtered = applyFilters(listings, filters)
    return sortListings(filtered, sort, filters.q)
  }, [filters, sort, listings])

  const activeBits = [
    filters.category && categoryById(filters.category)?.name,
    filters.county && countyByName(filters.county)?.name,
    filters.town,
  ].filter(Boolean)

  const clearAll = () => onChange({ category: '', county: '', town: '', q: '' })

  return (
    <div className="container-saka py-8 lg:py-10">
      <header>
        <p className="text-2xs font-bold uppercase tracking-widest text-jua-500">Directory</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tightest sm:text-4xl">
          {filters.q ? `Results for “${filters.q}”` : activeBits.length ? activeBits.join(' · ') : 'All businesses'}
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          {results.length} {results.length === 1 ? 'business' : 'businesses'}
          {activeBits.length > 0 && ' matching your filters'}
        </p>
      </header>

      <FilterBar value={filters} onChange={onChange} className="mt-6 rounded-2xl border border-ink-100 bg-white p-3 shadow-card sm:p-4" />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-ink-500">
          <label htmlFor="sort" className="font-medium">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="field w-auto py-1.5 text-xs font-semibold">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-ink-200 bg-white p-1">
          <button
            onClick={() => setView('grid')}
            aria-label="Grid view"
            className={`rounded-lg p-1.5 transition ${view === 'grid' ? 'bg-ink-900 text-white' : 'text-ink-500 hover:text-ink-900'}`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView('list')}
            aria-label="List view"
            className={`rounded-lg p-1.5 transition ${view === 'list' ? 'bg-ink-900 text-white' : 'text-ink-500 hover:text-ink-900'}`}
          >
            <Rows3 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="card-surface mt-8 flex flex-col items-center px-6 py-16 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-50 text-ink-400">
            <SearchX className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-lg font-bold">Hakuna results here</h2>
          <p className="mt-2 max-w-sm text-sm text-ink-500">
            No businesses match that combination yet. Try widening the county or clearing a
            filter — the seed data is a taste of what the full import brings.
          </p>
          <button onClick={clearAll} className="btn-primary mt-5">Clear all filters</button>
        </div>
      ) : (
        <div
          className={
            view === 'grid'
              ? 'mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
              : 'mt-6 flex flex-col gap-3'
          }
        >
          {results.map((l, i) => (
            <ListingCard
              key={l.id}
              listing={l}
              variant={view === 'grid' ? 'grid' : 'list'}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            />
          ))}
        </div>
      )}

      <p className="mt-10 text-center text-2xs text-ink-400">
        Categories on Saka: {CATEGORIES.map((c) => c.short).join(' · ')}
      </p>
    </div>
  )
}

import { useMemo } from 'react'
import { ChevronDown, Search, SlidersHorizontal } from 'lucide-react'
import { CATEGORIES } from '../data/categories'
import { ALL_TOWNS, COUNTIES, townsForCounty } from '../data/counties'

function Select({ label, value, onChange, options, placeholder, icon: Icon }) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="field appearance-none pr-9 font-medium"
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-shamba-600" />}
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
    </label>
  )
}

// Shared filter surface (home hero + results page). `value` and `onChange`
// are controlled by the parent so home can navigate and results can update
// the URL without unmounting anything.
export default function FilterBar({ value, onChange, className = '', dark = false }) {
  const towns = useMemo(() => {
    if (value.county) return townsForCounty(value.county).map((t) => ({ value: t, label: t }))
    return ALL_TOWNS.map((t) => ({ value: t, label: t }))
  }, [value.county])

  const set = (patch) => {
    const next = { ...value, ...patch }
    if (patch.county !== undefined && patch.county !== value.county) next.town = ''
    onChange(next)
  }

  return (
    <div className={className}>
      <form
        className="grid grid-cols-2 gap-2.5 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]"
        onSubmit={(e) => e.preventDefault()}
        role="search"
      >
        <label className={`relative col-span-2 block lg:col-span-1 ${dark ? '' : ''}`}>
          <span className="sr-only">Search businesses</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={value.q || ''}
            onChange={(e) => set({ q: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && set({ q: e.target.value, submit: Date.now() })}
            placeholder="Search businesses, e.g. “nyama choma”"
            className={`field pl-10 ${dark ? 'border-white/15 bg-white/10 text-white placeholder:text-ink-300' : ''}`}
          />
        </label>
        <Select
          label="Category"
          placeholder="All categories"
          value={value.category}
          onChange={(v) => set({ category: v })}
          options={CATEGORIES.map((c) => ({ value: c.id, label: c.name }))}
        />
        <Select
          label="County"
          placeholder="All counties"
          value={value.county}
          onChange={(v) => set({ county: v })}
          options={COUNTIES.map((c) => ({ value: c.name, label: c.name }))}
        />
        <Select
          label="Town"
          placeholder={value.county ? `Towns in ${value.county}` : 'All towns'}
          value={value.town}
          onChange={(v) => set({ town: v })}
          options={towns}
        />
        <button
          type="button"
          onClick={() => set({ submit: Date.now() })}
          className={`col-span-2 lg:col-span-1 ${dark ? 'btn bg-jua-400 text-ink-900 hover:bg-jua-300' : 'btn-primary'}`}
        >
          <SlidersHorizontal className="h-4 w-4" /> Show results
        </button>
      </form>
    </div>
  )
}

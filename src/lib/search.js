import { categoryById } from '../data/categories'

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

function tokens(q) {
  return norm(q).split(/[^a-z0-9&]+/).filter(Boolean)
}

// Relevance score for a listing against a free-text query. 0 = no match.
export function scoreListing(listing, query) {
  const q = tokens(query)
  if (!q.length) return 1
  const cat = categoryById(listing.category)
  const hay = {
    name: norm(listing.name),
    town: norm(listing.town),
    county: norm(listing.county),
    category: norm(`${cat?.name || ''} ${cat?.short || ''}`),
    tags: norm((listing.tags || []).join(' ')),
    desc: norm(listing.description),
  }
  let score = 0
  for (const t of q) {
    let hit = 0
    if (hay.name.includes(t)) hit += hay.name.startsWith(t) ? 6 : 4
    if (hay.town.includes(t)) hit += 3
    if (hay.county.includes(t)) hit += 2
    if (hay.category.includes(t)) hit += 3
    if (hay.tags.includes(t)) hit += 2
    if (hay.desc.includes(t)) hit += 1
    if (!hit) return 0
    score += hit
  }
  // small popularity prior so ties resolve sensibly
  return score + Math.min(listing.reviews || 0, 200) / 400
}

export function searchListings(listings, query) {
  const q = tokens(query)
  if (!q.length) return [...listings]
  return listings
    .map((l) => [scoreListing(l, query), l])
    .filter(([s]) => s > 0)
    .sort((a, b) => b[0] - a[0])
    .map(([, l]) => l)
}

export function applyFilters(listings, { category, county, town, q }) {
  let out = listings
  if (category) out = out.filter((l) => l.category === category)
  if (county) out = out.filter((l) => l.county === county)
  if (town) out = out.filter((l) => l.town === town)
  if (q && q.trim()) return searchListings(out, q)
  return [...out]
}

export function sortListings(listings, mode, q) {
  const arr = [...listings]
  switch (mode) {
    case 'rating':
      return arr.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    case 'reviews':
      return arr.sort((a, b) => b.reviews - a.reviews)
    case 'name':
      return arr.sort((a, b) => a.name.localeCompare(b.name))
    case 'match':
    default:
      return q ? arr.sort((a, b) => scoreListing(b, q) - scoreListing(a, q)) : arr.sort((a, b) => b.rating - a.rating)
  }
}

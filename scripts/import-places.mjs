// Google Places seed import for Saka.ke.
//
//   npx vite-node scripts/import-places.mjs                     # dry-run on the fixture
//   GOOGLE_PLACES_API_KEY=… npx vite-node scripts/import-places.mjs --live
//
// Live mode walks a county×category query matrix against the Text Search
// endpoint; dry-run mode reads scripts/fixtures/places-nairobi.json, which
// mirrors the captured response shape. Either way the adapter maps results
// onto the Saka listing schema, the shared validator vets them, and the
// survivors land in src/data/imported.listings.json — which the app merges
// over the seed at startup.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { placeToListing } from '../src/lib/placesAdapter.js'
import { listingIssues, datasetReport } from '../src/lib/validate.js'
import { LISTINGS, slugify } from '../src/data/listings.js'
import { CATEGORIES, categoryById } from '../src/data/categories.js'
import { townCoords, townsForCounty } from '../src/data/counties'

const here = (p) => fileURLToPath(new URL(p, import.meta.url))

const { values } = parseArgs({
  options: {
    live: { type: 'boolean', default: false },
    key: { type: 'string', default: process.env.GOOGLE_PLACES_API_KEY || '' },
    fixture: { type: 'string', default: here('../scripts/fixtures/places-nairobi.json') },
    out: { type: 'string', default: here('../src/data/imported.listings.json') },
    county: { type: 'string', default: 'Nairobi' },
  },
})

async function fetchBatchesLive({ key, county }) {
  const batches = []
  const cats = CATEGORIES.slice(0, 6)
  for (const town of townsForCounty(county).slice(0, 3)) {
    for (const cat of cats) {
      const q = encodeURIComponent(`${cat.name} in ${town}, ${county}, Kenya`)
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${q}&key=${key}`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Places API ${res.status} for ${q}`)
      const data = await res.json()
      batches.push({ county, town, category: cat.id, results: data.results || [] })
    }
  }
  return batches
}

const batches = values.live
  ? await fetchBatchesLive({ key: values.key, county: values.county })
  : JSON.parse(readFileSync(values.fixture, 'utf8')).batches

const takenSlugs = new Set(LISTINGS.map((l) => l.slug))
const imported = []
const dropped = []

for (const batch of batches) {
  for (const place of batch.results) {
    const ctx = {
      county: batch.county,
      town: batch.town,
      category: batch.category || null,
      center: townCoords(batch.county, batch.town),
    }
    const { listing, error } = placeToListing(place, ctx, { apiKey: values.live ? values.key : null })
    if (error) {
      dropped.push({ name: place.name, reason: error })
      continue
    }
    let slug = slugify(listing.name)
    let i = 2
    while (takenSlugs.has(slug)) slug = `${slugify(listing.name)}-${i++}`
    takenSlugs.add(slug)
    listing.slug = slug
    const issues = listingIssues(listing)
    if (issues.length) {
      dropped.push({ name: listing.name, reason: issues.join('; ') })
      continue
    }
    imported.push(listing)
  }
}

writeFileSync(values.out, JSON.stringify(imported, null, 2) + '\n')

console.log(`\nSaka Places import ${values.live ? '(live)' : '(dry-run fixture)'}`)
console.log(`  batches scanned : ${batches.length}`)
console.log(`  imported        : ${imported.length} → ${values.out}`)
for (const l of imported) {
  console.log(`    + ${l.name.padEnd(28)} ${categoryById(l.category).short.padEnd(12)} ${l.town}  ${l.rating ? `★${l.rating}` : 'new'}`)
}
if (dropped.length) {
  console.log(`  dropped         : ${dropped.length}`)
  for (const d of dropped) console.log(`    - ${d.name}: ${d.reason}`)
}
const report = datasetReport(imported)
console.log(`  validation      : ${report.ok ? 'PASS' : 'FAIL'} (${report.issues.length} issues)`)
process.exit(report.ok ? 0 : 1)

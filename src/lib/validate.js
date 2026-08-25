// Dataset contract validation — shared by the vitest suite AND the Places
// import script, so nothing the importer writes can drift from what the app
// and tests expect.
import { categoryById } from '../data/categories'
import { countyByName } from '../data/counties'
import { toMsisdn } from './phone'

export function listingIssues(l) {
  const issues = []
  const at = (msg) => issues.push(`${l?.id || l?.name || 'unknown'}: ${msg}`)
  if (!l?.name) at('missing name')
  if (!l?.slug || !/^[a-z0-9-]+$/.test(l.slug)) at('bad slug')
  if (!categoryById(l?.category)) at(`unknown category "${l?.category}"`)
  if (!countyByName(l?.county)) at(`unknown county "${l?.county}"`)
  if (!l?.town) at('missing town')
  if (!l?.address) at('missing address')
  if (!l?.description) at('missing description')
  if (typeof l?.whatsapp !== 'boolean') at('whatsapp not boolean')
  if (typeof l?.featured !== 'boolean') at('featured not boolean')
  if (typeof l?.verified !== 'boolean') at('verified not boolean')
  // phone may be absent (unclaimed Places imports); the UI handles it.
  if (l?.phone != null && !toMsisdn(l.phone)) at(`unparseable phone "${l.phone}"`)
  if (typeof l?.rating !== 'number' || l.rating < 0 || l.rating > 5) at('rating out of 0..5')
  if (!Array.isArray(l?.hours) || l.hours.length !== 7) at('hours must be 7 entries')
  if (!Array.isArray(l?.gallery) || l.gallery.length < 3 || l.gallery.length > 6) at('gallery must be 3..6 photos')
  if (!l?.logo?.initials || !l?.logo?.color) at('missing logo')
  if (typeof l?.lat !== 'number' || l.lat < -5.1 || l.lat > 5.3) at('lat outside Kenya')
  if (typeof l?.lng !== 'number' || l.lng < 33.4 || l.lng > 42.3) at('lng outside Kenya')
  return issues
}

export function datasetReport(listings) {
  const issues = []
  const slugs = new Set()
  for (const l of listings) {
    issues.push(...listingIssues(l))
    if (slugs.has(l?.slug)) issues.push(`${l.slug}: duplicate slug`)
    slugs.add(l?.slug)
  }
  return {
    count: listings.length,
    counties: new Set(listings.map((l) => l.county)).size,
    categories: new Set(listings.map((l) => l.category)).size,
    issues,
    ok: issues.length === 0,
  }
}

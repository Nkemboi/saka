// Google Places → Saka listing adapter. Pure functions, unit-tested against
// a captured Text Search response (scripts/fixtures/places-nairobi.json).
import { categoryById, mediaPoolFor } from '../data/categories'
import { toMsisdn } from './phone'
import { strHash } from './hash'
import { initialsOf, slugify } from '../data/listings'

const CHIP_COLORS = [
  '#14704C', '#C4462B', '#B06A05', '#3B6BB0', '#7E5BD6', '#159A7A',
  '#C24E86', '#5A54D9', '#96622F', '#2F7FA3', '#0D4733', '#7E2818',
]

// Places `types` → Saka category, first match wins.
const TYPE_MAP = [
  ['restaurant', 'restaurants'],
  ['meal_delivery', 'restaurants'],
  ['meal_takeaway', 'restaurants'],
  ['cafe', 'cafes'],
  ['bakery', 'cafes'],
  ['beauty_salon', 'salons'],
  ['hair_care', 'salons'],
  ['spa', 'salons'],
  ['hardware_store', 'hardware'],
  ['general_contractor', 'hardware'],
  ['car_repair', 'auto'],
  ['car_dealer', 'auto'],
  ['clothing_store', 'retail'],
  ['shopping_mall', 'retail'],
  ['store', 'retail'],
  ['lawyer', 'professional'],
  ['accounting', 'professional'],
  ['insurance_agency', 'professional'],
  ['doctor', 'health'],
  ['hospital', 'health'],
  ['pharmacy', 'health'],
  ['dentist', 'health'],
  ['gym', 'health'],
  ['lodging', 'hotels'],
  ['school', 'education'],
  ['university', 'education'],
  ['secondary_school', 'education'],
]

const NAME_KEYWORDS = [
  [/agrovet|farm|shamba|orchard|dairy|grain/i, 'agri'],
  [/tech|software|digital|systems|labs?$/i, 'tech'],
]

export function guessCategory(types = [], name = '') {
  // Name signals ("agrovet", "digital labs") beat generic Places types
  // like `store`, which would otherwise swallow half the economy.
  for (const [re, cat] of NAME_KEYWORDS) if (re.test(name)) return cat
  for (const t of types) {
    const hit = TYPE_MAP.find(([pt]) => pt === t)
    if (hit) return hit[1]
  }
  return null
}

const two = (x) => String(x).padStart(2, '0')
const fmt = (min) => `${two(Math.floor(min / 60))}:${two(min % 60)}`
const toMin = (t) => parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(2, 4), 10)

// Google `opening_hours.periods` (day 0 = Sunday) → our Mon..Sun array of
// "HH:MM-HH:MM" / null. Handles 24h (open==close=="0000") and overnight.
export function periodsToHours(periods) {
  if (!Array.isArray(periods) || periods.length === 0) return null
  const hours = Array(7).fill(null)
  for (const p of periods) {
    if (!p?.open?.time) continue
    const start = toMin(p.open.time)
    const dayDelta = p.close ? (p.close.day - p.open.day + 7) % 7 : 1
    const closeMin = p.close ? toMin(p.close.time) : 0
    let end
    if (p.close && closeMin === 0 && dayDelta === 0 && start === 0) {
      end = 1440 // 24 hours
    } else if (closeMin === 0) {
      end = 1440 // closes at midnight
    } else {
      end = closeMin + (dayDelta > 0 ? 1440 : 0)
    }
    const range = `${fmt(start)}-${end === 1440 ? '24:00' : fmt(end % 1440)}`
    if (periods.length === 1 && start === 0 && end === 1440 && dayDelta === 0) {
      return Array(7).fill('00:00-24:00')
    }
    hours[(p.open.day + 6) % 7] = range
  }
  return hours
}

export function defaultHours(categoryId) {
  const d = categoryById(categoryId)?.defaultHours || '08:00-17:00'
  return Array(7).fill(d)
}

// Photos: with a live key we'd deep-link the Places photo endpoint; without
// one the prototype maps onto the category stock pool (deterministically).
export function galleryFor(place, categoryId, apiKey = null) {
  const refs = (place.photos || []).slice(0, 6)
  if (apiKey && refs.length >= 3) {
    return refs.map(
      (ph) =>
        `https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photoreference=${ph.photo_reference}&key=${apiKey}`,
    )
  }
  const pool = mediaPoolFor(categoryId)
  const h = strHash(place.place_id || place.name || 'x')
  const start = h % pool.length
  const count = 4 + (h >> 3) % 2
  return Array.from({ length: count }, (_, i) => pool[(start + i) % pool.length])
}

export function placeToListing(place, ctx, { apiKey = null } = {}) {
  const category = ctx.category || guessCategory(place.types, place.name)
  if (!category) return { error: `no category mapping for "${place.name}"`, place }
  const cat = categoryById(category)
  const msisdn = place.international_phone_number ? toMsisdn(place.international_phone_number) : null
  const hours = periodsToHours(place.opening_hours?.periods) || defaultHours(category)
  const id = ctx.idPrefix || 'imp'
  const lat =
    typeof place.geometry?.location?.lat === 'number'
      ? +place.geometry.location.lat.toFixed(5)
      : (ctx.center?.[0] ?? -1.2864)
  const lng =
    typeof place.geometry?.location?.lng === 'number'
      ? +place.geometry.location.lng.toFixed(5)
      : (ctx.center?.[1] ?? 36.8172)
  return {
    listing: {
      id: `${id}-${strHash(place.place_id || place.name).toString(36)}`,
      slug: slugify(place.name), // importer de-dups against the seed
      source: 'places',
      placeId: place.place_id || null,
      name: place.name,
      category,
      county: ctx.county,
      town: ctx.town,
      address: place.formatted_address || `${ctx.town}, ${ctx.county}`,
      phone: msisdn ? `+${msisdn}` : null,
      whatsapp: Boolean(msisdn && /^254(1|7)/.test(msisdn)),
      description:
        place.editorial_summary?.overview ||
        `${place.name} — added via the Google Places seed import in ${ctx.town}, ${ctx.county}. The profile enriches when the owner claims it on Saka.ke.`,
      hours,
      rating: typeof place.rating === 'number' ? place.rating : 0,
      reviews: place.user_ratings_total || 0,
      featured: false,
      verified: false, // Places imports are unverified until claimed
      price: 2,
      tags: (place.types || []).slice(0, 3),
      gallery: galleryFor(place, category, apiKey),
      logo: {
        initials: initialsOf(place.name),
        color: CHIP_COLORS[strHash(place.name) % CHIP_COLORS.length],
      },
      lat,
      lng,
    },
    category: cat,
  }
}

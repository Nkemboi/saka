import { describe, expect, it } from 'vitest'
import { LISTINGS } from '../data/listings'
import { CATEGORIES, categoryById } from '../data/categories'
import { COUNTIES } from '../data/counties'
import { toMsisdn, waLink } from '../lib/phone'
import { applyFilters, searchListings } from '../lib/search'

describe('dataset contract (mirrors the future API shape)', () => {
  const SEED = LISTINGS.filter((l) => l.source === 'seed')
  it('seed layer has 40–60 mock listings; imports stack on top', () => {
    expect(SEED.length).toBeGreaterThanOrEqual(40)
    expect(SEED.length).toBeLessThanOrEqual(60)
    expect(LISTINGS.length).toBeGreaterThanOrEqual(SEED.length)
  })
  it('covers at least 8 counties and 10 categories', () => {
    expect(new Set(LISTINGS.map((l) => l.county)).size).toBeGreaterThanOrEqual(8)
    expect(new Set(LISTINGS.map((l) => l.category)).size).toBeGreaterThanOrEqual(10)
  })
  it('all counties/categories resolve to taxonomy entries', () => {
    for (const c of COUNTIES) expect(typeof c.center[0]).toBe('number')
    for (const l of LISTINGS) expect(categoryById(l.category)).toBeTruthy()
  })
  it('every listing has the required fields', () => {
    for (const l of LISTINGS) {
      expect(l.name, l.id).toBeTruthy()
      expect(l.slug, l.id).toMatch(/^[a-z0-9-]+$/)
      expect(l.address, l.id).toBeTruthy()
      expect(l.description, l.id).toBeTruthy()
      expect(typeof l.whatsapp, l.id).toBe('boolean')
      expect(typeof l.featured, l.id).toBe('boolean')
      expect(typeof l.verified, l.id).toBe('boolean')
      expect(l.rating, l.id).toBeGreaterThanOrEqual(0)
      expect(l.rating, l.id).toBeLessThanOrEqual(5)
      if (l.phone != null) expect(toMsisdn(l.phone), `${l.id} phone`).toBeTruthy()
      if (l.whatsapp) expect(waLink(l.phone), `${l.id} wa`).toContain('https://wa.me/254')
    }
  })
  it('coordinates sit inside Kenya', () => {
    for (const l of LISTINGS) {
      expect(l.lat, l.id).toBeGreaterThan(-5.1)
      expect(l.lat, l.id).toBeLessThan(5.3)
      expect(l.lng, l.id).toBeGreaterThan(33.4)
      expect(l.lng, l.id).toBeLessThan(42.3)
    }
  })
  it('slugs are unique', () => {
    const slugs = LISTINGS.map((l) => l.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})

describe('search + filters', () => {
  it('town options narrow by county via applyFilters', () => {
    const nbo = applyFilters(LISTINGS, { county: 'Nairobi', town: 'Westlands', category: '', q: '' })
    expect(nbo.length).toBeGreaterThan(0)
    expect(nbo.every((l) => l.county === 'Nairobi' && l.town === 'Westlands')).toBe(true)
  })
  it('free-text matches name and town', () => {
    const r = searchListings(LISTINGS, 'nyama choma')
    expect(r.length).toBeGreaterThan(0)
    const r2 = searchListings(LISTINGS, 'watamu')
    expect(r2.some((l) => l.town === 'Watamu')).toBe(true)
  })
  it('returns nothing for nonsense', () => {
    expect(searchListings(LISTINGS, 'zzzqx')).toHaveLength(0)
  })
})

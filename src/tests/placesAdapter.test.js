import { describe, expect, it } from 'vitest'
import { guessCategory, periodsToHours, placeToListing } from '../lib/placesAdapter'
import { listingIssues } from '../lib/validate'

const P = (open, close) => ({ open, close })

describe('periodsToHours', () => {
  it('maps a plain week (Google day 0=Sunday → Mon..Sun)', () => {
    const periods = [0, 1, 2, 3, 4, 5, 6].map((d) => P({ day: d, time: '0800' }, { day: d, time: '1700' }))
    const hours = periodsToHours(periods)
    expect(hours).toHaveLength(7)
    expect(hours[0]).toBe('08:00-17:00') // Monday = Google day 1
    expect(hours[6]).toBe('08:00-17:00') // Sunday = Google day 0
  })
  it('leaves days without periods closed', () => {
    const periods = [P({ day: 1, time: '0900' }, { day: 1, time: '1800' })]
    expect(periodsToHours(periods)[6]).toBeNull()
    expect(periodsToHours(periods)[0]).toBe('09:00-18:00')
  })
  it('detects 24h businesses', () => {
    const hours = periodsToHours([P({ day: 0, time: '0000' }, { day: 0, time: '0000' })])
    expect(hours).toEqual(Array(7).fill('00:00-24:00'))
  })
  it('keeps overnight closes readable by parseRange', () => {
    // Google day 5 = Friday → Mon-based index 4
    const hours = periodsToHours([P({ day: 5, time: '1800' }, { day: 6, time: '0200' })])
    expect(hours[4]).toBe('18:00-02:00')
  })
  it('null when no periods', () => {
    expect(periodsToHours(undefined)).toBeNull()
    expect(periodsToHours([])).toBeNull()
  })
})

describe('guessCategory', () => {
  it('maps Places types', () => {
    expect(guessCategory(['cafe', 'food'], 'X')).toBe('cafes')
    expect(guessCategory(['beauty_salon'], 'X')).toBe('salons')
    expect(guessCategory(['lodging'], 'X')).toBe('hotels')
    expect(guessCategory(['hardware_store'], 'X')).toBe('hardware')
  })
  it('falls back to name keywords', () => {
    expect(guessCategory(['store'], 'Shamba Fresh Agrovet')).toBe('agri')
    expect(guessCategory([], 'Savanna Digital Labs')).toBe('tech')
  })
  it('gives up gracefully', () => {
    expect(guessCategory(['park'], 'Uhuru Park')).toBeNull()
  })
})

describe('placeToListing', () => {
  const base = {
    place_id: 'p1',
    name: 'Jua Breakfast Bar',
    formatted_address: 'Woodvale Grove, Westlands',
    geometry: { location: { lat: -1.26612, lng: 36.80871 } },
    international_phone_number: '+254 711 402 210',
    rating: 4.6,
    user_ratings_total: 189,
    types: ['cafe'],
  }
  const ctx = { county: 'Nairobi', town: 'Westlands', category: null }

  it('maps core fields and mobile WhatsApp', () => {
    const { listing } = placeToListing(base, ctx)
    expect(listing.category).toBe('cafes')
    expect(listing.phone).toBe('+254711402210')
    expect(listing.whatsapp).toBe(true)
    expect(listing.verified).toBe(false)
    expect(listing.source).toBe('places')
    expect(listingIssues(listing)).toEqual([])
  })
  it('landlines get no WhatsApp', () => {
    const { listing } = placeToListing({ ...base, international_phone_number: '020 800 4412' }, ctx)
    expect(listing.whatsapp).toBe(false)
  })
  it('missing rating reads as 0 (New), missing phone tolerated', () => {
    const { listing } = placeToListing({ ...base, rating: undefined, international_phone_number: undefined }, ctx)
    expect(listing.rating).toBe(0)
    expect(listing.phone).toBeNull()
    expect(listingIssues(listing)).toEqual([])
  })
  it('errors when no category can be inferred', () => {
    const { error } = placeToListing({ ...base, types: ['park'], name: 'Uhuru Park' }, ctx)
    expect(error).toBeTruthy()
  })
})

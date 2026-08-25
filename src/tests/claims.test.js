import { describe, expect, it } from 'vitest'
import {
  AUTO_APPROVE_MS,
  CLAIM_STATUS,
  generateOtp,
  makeClaim,
  mergeListing,
  settleClaims,
  validateEnrichment,
  validateOwner,
} from '../lib/claims'

const seed = { id: 'k-001', verified: false, description: 'x', phone: '0722000111', gallery: ['a', 'b', 'c'] }

describe('mergeListing', () => {
  it('applies owner overlays on top of the seed', () => {
    const merged = mergeListing(seed, { description: 'New copy', whatsapp: false }, null)
    expect(merged.description).toBe('New copy')
    expect(merged.claimed).toBe(false)
    expect(merged.verified).toBe(false)
  })
  it('a verified claim flips the badge on', () => {
    const claim = { status: CLAIM_STATUS.VERIFIED }
    expect(mergeListing(seed, null, claim).verified).toBe(true)
    expect(mergeListing(seed, null, claim).claimed).toBe(true)
  })
  it('pending claim marks claimed but not verified', () => {
    const merged = mergeListing(seed, null, { status: CLAIM_STATUS.PENDING })
    expect(merged.claimed).toBe(true)
    expect(merged.verified).toBe(false)
  })
})

describe('settleClaims (demo moderation queue)', () => {
  it('approves pending claims after the demo window', () => {
    const now = 1_000_000
    const claims = { 'k-001': makeClaim('Amina', '0722000111', {}, now - AUTO_APPROVE_MS - 1) }
    const settled = settleClaims(claims, now)
    expect(settled['k-001'].status).toBe(CLAIM_STATUS.VERIFIED)
    expect(settled['k-001'].verifiedAt).toBeLessThanOrEqual(now)
  })
  it('leaves fresh pending claims alone', () => {
    const now = 1_000_000
    const claims = { 'k-001': makeClaim('Amina', '0722000111', {}, now - 1000) }
    expect(settleClaims(claims, now)).toBe(claims) // unchanged reference
  })
})

describe('validation', () => {
  const good = { description: 'A perfectly lovely description of the business.', phone: '0722000111', gallery: ['a', 'b', 'c'] }
  it('accepts a healthy form', () => {
    expect(validateEnrichment(good)).toEqual({})
  })
  it('rejects short descriptions, bad phones, too few photos', () => {
    const errs = validateEnrichment({ description: 'short', phone: '123', gallery: ['a'] })
    expect(Object.keys(errs)).toEqual(['description', 'phone', 'gallery'])
  })
  it('caps the gallery at six', () => {
    const errs = validateEnrichment({ ...good, gallery: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] })
    expect(errs.gallery).toBeTruthy()
  })
  it('owner validation', () => {
    expect(validateOwner({ ownerName: 'Amina Noor', phone: '0722000111' })).toEqual({})
    expect(Object.keys(validateOwner({ ownerName: '', phone: 'nope' }))).toHaveLength(2)
  })
})

describe('generateOtp', () => {
  it('always yields a 4-digit code', () => {
    for (let i = 0; i < 50; i++) expect(generateOtp()).toMatch(/^[1-9]\d{3}$/)
  })
})

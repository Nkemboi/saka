// Pure claim-flow logic (no React) so it can be unit-tested.
import { toMsisdn } from './phone'

export const CLAIM_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
}

// How long a "pending" review takes in demo time before auto-approval.
export const AUTO_APPROVE_MS = 15_000

export function mergeListing(seed, overlay, claim) {
  const merged = { ...seed, ...(overlay || {}) }
  merged.claimed = Boolean(claim)
  merged.verified = seed.verified || claim?.status === CLAIM_STATUS.VERIFIED
  merged.claim = claim || null
  return merged
}

// Pending claims older than AUTO_APPROVE_MS are approved on load — stands in
// for the moderation queue the real backend will run.
export function settleClaims(claims, now = Date.now()) {
  let changed = false
  const next = {}
  for (const [id, c] of Object.entries(claims)) {
    if (c.status === CLAIM_STATUS.PENDING && now - c.submittedAt >= AUTO_APPROVE_MS) {
      next[id] = { ...c, status: CLAIM_STATUS.VERIFIED, verifiedAt: c.submittedAt + AUTO_APPROVE_MS }
      changed = true
    } else {
      next[id] = c
    }
  }
  return changed ? next : claims
}

export function makeClaim(ownerName, phone, patch, now = Date.now()) {
  return { ownerName, phone, patch, status: CLAIM_STATUS.PENDING, submittedAt: now }
}

export function validateEnrichment({ description, phone, gallery }) {
  const errors = {}
  if (!description || description.trim().length < 30) {
    errors.description = 'Give customers at least 30 characters about what you do.'
  }
  if (!toMsisdn(phone)) {
    errors.phone = 'Enter a valid Kenyan phone number, e.g. 0722 000 000.'
  }
  if (!Array.isArray(gallery) || gallery.length < 3) {
    errors.gallery = 'Add at least 3 photos (customers judge with their eyes).'
  }
  if (gallery && gallery.length > 6) {
    errors.gallery = 'Up to 6 photos on a listing.'
  }
  return errors
}

export function validateOwner({ ownerName, phone }) {
  const errors = {}
  if (!ownerName || ownerName.trim().length < 3) errors.ownerName = 'Tell us your name.'
  if (!toMsisdn(phone)) errors.phone = 'Enter a valid Kenyan phone number.'
  return errors
}

// 4-digit demo OTP — the real flow will send this over SMS.
export function generateOtp(rand = Math.random) {
  return String(Math.floor(rand() * 9000) + 1000)
}

// Directory store: seed listings + owner-submitted overlays + claim records.
// Persisted to localStorage so the prototype behaves like it has a backend.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LISTINGS } from '../data/listings'
import { CLAIM_STATUS, makeClaim, mergeListing, settleClaims } from '../lib/claims'

const KEYS = { session: 'saka.session.v1', claims: 'saka.claims.v1', overlays: 'saka.overlays.v1' }

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* quota/private mode — prototype keeps going in memory */
  }
}

const Ctx = createContext(null)
export const useDirectory = () => useContext(Ctx)

export function DirectoryProvider({ children }) {
  const [session, setSession] = useState(() => load(KEYS.session, null))
  const [claims, setClaims] = useState(() => settleClaims(load(KEYS.claims, {})))
  const [overlays, setOverlays] = useState(() => load(KEYS.overlays, {}))

  useEffect(() => save(KEYS.session, session), [session])
  useEffect(() => save(KEYS.claims, claims), [claims])
  useEffect(() => save(KEYS.overlays, overlays), [overlays])

  const listings = useMemo(
    () => LISTINGS.map((l) => mergeListing(l, overlays[l.id], claims[l.id])),
    [claims, overlays],
  )

  const bySlug = useCallback((slug) => listings.find((l) => l.slug === slug), [listings])
  const byId = useCallback((id) => listings.find((l) => l.id === id), [listings])

  const login = useCallback((ownerName, phone) => setSession({ ownerName, phone, at: Date.now() }), [])
  const logout = useCallback(() => setSession(null), [])

  const submitClaim = useCallback((listingId, { ownerName, phone, patch }) => {
    setClaims((c) => ({ ...c, [listingId]: makeClaim(ownerName, phone, patch) }))
    setOverlays((o) => ({ ...o, [listingId]: patch }))
  }, [])

  const updateEnrichment = useCallback((listingId, patch) => {
    setOverlays((o) => ({ ...o, [listingId]: { ...o[listingId], ...patch } }))
  }, [])

  const approveClaim = useCallback((listingId) => {
    setClaims((c) =>
      c[listingId]
        ? { ...c, [listingId]: { ...c[listingId], status: CLAIM_STATUS.VERIFIED, verifiedAt: Date.now() } }
        : c,
    )
  }, [])

  const unclaim = useCallback((listingId) => {
    setClaims((c) => {
      const { [listingId]: _drop, ...rest } = c
      return rest
    })
    setOverlays((o) => {
      const { [listingId]: _drop, ...rest } = o
      return rest
    })
  }, [])

  const value = useMemo(
    () => ({
      listings,
      bySlug,
      byId,
      session,
      login,
      logout,
      claims,
      submitClaim,
      updateEnrichment,
      approveClaim,
      unclaim,
    }),
    [listings, bySlug, byId, session, login, logout, claims, submitClaim, updateEnrichment, approveClaim, unclaim],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

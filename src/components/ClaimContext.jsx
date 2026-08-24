// The owner "claim your listing" flow is out of scope for this prototype,
// but the surface area is part of the product story — so the CTA opens a
// clearly-labelled "coming in Phase 2" dialog instead of dead-ending.
import { createContext, useCallback, useContext, useState } from 'react'
import { Sparkles, X } from 'lucide-react'
import { Modal } from './Modal.jsx'

const ClaimCtx = createContext(() => {})

export const useClaim = () => useContext(ClaimCtx)

export function ClaimProvider({ children }) {
  const [open, setOpen] = useState(false)
  const show = useCallback(() => setOpen(true), [])
  return (
    <ClaimCtx.Provider value={show}>
      {children}
      <Modal open={open} onClose={() => setOpen(false)} labelledBy="claim-title">
        <div className="relative rounded-2xl bg-white p-6 shadow-lift sm:p-8">
          <button
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 rounded-full p-1.5 text-ink-400 transition hover:bg-ink-50 hover:text-ink-700"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-shamba-50 text-shamba-700">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 id="claim-title" className="text-xl font-bold tracking-tight">
            Claiming opens in Phase 2
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            Listings on Saka.ke are free to claim forever. In the next phase, verified owners
            will enrich their own profiles — photos, hours, WhatsApp — and unlock featured
            placement and analytics. This prototype is data-only; nothing here is paid for.
          </p>
          <button onClick={() => setOpen(false)} className="btn-primary mt-5 w-full">
            Got it — keep exploring
          </button>
        </div>
      </Modal>
    </ClaimCtx.Provider>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck, BarChart3, ExternalLink, Hourglass, LogOut, PencilLine, Store, Trash2,
} from 'lucide-react'
import { useDirectory } from '../store/DirectoryContext.jsx'
import { CLAIM_STATUS } from '../lib/claims'
import BrandMark from '../components/BrandMark.jsx'
import OtpStep from '../components/claim/OtpStep.jsx'

export default function OwnerPage() {
  const { session, login, logout, listings, claims, approveClaim, unclaim } = useDirectory()
  const [confirmId, setConfirmId] = useState(null)

  if (!session) {
    return (
      <div className="container-saka py-12">
        <div className="card-surface mx-auto max-w-md p-6">
          <OtpStep onVerified={({ ownerName, phone }) => login(ownerName, phone)} title="Owner sign-in" />
        </div>
      </div>
    )
  }

  const mine = listings.filter((l) => claims[l.id])

  return (
    <div className="container-saka py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-2xs font-bold uppercase tracking-widest text-jua-500">Owner dashboard</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tightest">Karibu, {session.ownerName.split(' ')[0]}</h1>
        </div>
        <button onClick={logout} className="btn-ghost">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </header>

      {mine.length === 0 ? (
        <div className="card-surface mt-8 flex flex-col items-center p-12 text-center">
          <Store className="h-8 w-8 text-ink-300" />
          <h2 className="mt-3 font-display text-lg font-bold">No claimed businesses yet</h2>
          <p className="mt-2 max-w-sm text-sm text-ink-500">
            Claim your free listing to manage photos, hours and your WhatsApp button — and earn
            the verified badge.
          </p>
          <Link to="/claim" className="btn-primary mt-5">Claim your business</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {mine.map((l) => {
            const claim = claims[l.id]
            const pending = claim.status === CLAIM_STATUS.PENDING
            return (
              <article key={l.id} className="card-surface p-5">
                <div className="flex items-start gap-3">
                  <BrandMark listing={l} size={48} surface="#FFFFFF" />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-base font-bold tracking-tight">{l.name}</h2>
                    <p className="text-xs text-ink-500">{l.town}, {l.county}</p>
                  </div>
                  <span className={`chip ${pending ? 'bg-jua-50 text-jua-600' : 'bg-shamba-50 text-shamba-700'}`}>
                    {pending ? <Hourglass className="h-3 w-3" /> : <BadgeCheck className="h-3 w-3" />}
                    {pending ? 'In review' : 'Verified'}
                  </span>
                </div>

                {pending && (
                  <button onClick={() => approveClaim(l.id)} className="btn-ghost mt-4 w-full text-xs">
                    <Hourglass className="h-3.5 w-3.5" /> Fast-forward review (demo)
                  </button>
                )}

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link to={`/listing/${l.slug}`} className="btn-ghost text-xs">
                    <ExternalLink className="h-3.5 w-3.5" /> Public page
                  </Link>
                  <Link to={`/claim/${l.slug}?edit=1`} className="btn-ghost text-xs">
                    <PencilLine className="h-3.5 w-3.5" /> Edit profile
                  </Link>
                </div>

                <div className="mt-3 border-t border-ink-50 pt-3">
                  {confirmId === l.id ? (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-udongo-600">Remove your claim?</span>
                      <span className="flex gap-2">
                        <button onClick={() => { unclaim(l.id); setConfirmId(null) }} className="rounded-lg bg-udongo-500 px-2.5 py-1 font-bold text-white">
                          Yes, unclaim
                        </button>
                        <button onClick={() => setConfirmId(null)} className="rounded-lg bg-ink-50 px-2.5 py-1 font-semibold text-ink-600">
                          Keep
                        </button>
                      </span>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmId(l.id)} className="text-2xs font-semibold text-ink-400 transition hover:text-udongo-600">
                      <Trash2 className="mr-1 inline h-3 w-3" /> Unclaim listing
                    </button>
                  )}
                </div>
              </article>
            )
          })}

          <div className="flex flex-col justify-center rounded-2xl border border-dashed border-ink-200 bg-paper-50 p-6 text-center">
            <BarChart3 className="mx-auto h-6 w-6 text-ink-300" />
            <h3 className="mt-2 font-display text-sm font-bold text-ink-700">Analytics — Phase 3</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-500">
              Profile views, WhatsApp taps and map directions will land here once the real
              backend ships.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

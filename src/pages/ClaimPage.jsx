import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BadgeCheck, Check, Hourglass, Search, Store } from 'lucide-react'
import { useDirectory } from '../store/DirectoryContext.jsx'
import { validateEnrichment } from '../lib/claims'
import { CHIP_COLORS } from '../data/listings'
import BrandMark from '../components/BrandMark.jsx'
import OtpStep from '../components/claim/OtpStep.jsx'
import HoursEditor from '../components/claim/HoursEditor.jsx'
import PhotoPicker from '../components/claim/PhotoPicker.jsx'

const STEPS = ['Business', 'Verify', 'Enrich', 'Done']

const formFrom = (l) => ({
  description: l.description,
  phone: l.phone,
  whatsapp: l.whatsapp,
  address: l.address,
  tags: (l.tags || []).join(', '),
  hours: [...l.hours],
  gallery: [...l.gallery],
  color: l.logo.color,
})

export default function ClaimPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { listings, bySlug, session, login, claims, submitClaim, updateEnrichment } = useDirectory()

  const picked = slug ? bySlug(slug) : null
  const owned = picked && claims[picked.id] ? picked : null

  const [step, setStep] = useState(() => {
    if (owned) return 2
    if (picked) return session ? 2 : 1
    return 0
  })
  const [query, setQuery] = useState('')
  const [listing, setListing] = useState(owned || picked || null)
  const [form, setForm] = useState(() => (owned || (picked && session) ? formFrom(owned || picked) : null))
  const [errors, setErrors] = useState({})

  const startEnrich = (l) => {
    setListing(l)
    setForm(formFrom(l))
    setErrors({})
    setStep(2)
  }

  const pickResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    return listings
      .filter((l) => !l.claimed)
      .filter((l) => !q || `${l.name} ${l.town} ${l.county}`.toLowerCase().includes(q))
      .slice(0, 8)
  }, [listings, query])

  // already claimed by someone in this demo browser
  if (picked && picked.claimed && !owned) {
    return (
      <Shell step={0}>
        <div className="card-surface mx-auto max-w-md p-6 text-center">
          <BadgeCheck className="mx-auto h-8 w-8 text-shamba-600" />
          <h2 className="mt-3 font-display text-lg font-bold">Already claimed</h2>
          <p className="mt-2 text-sm text-ink-500">
            {picked.name} has an owner on this device. Head to the dashboard to manage it.
          </p>
          <Link to="/owner" className="btn-primary mt-4 w-full">Open owner dashboard</Link>
        </div>
      </Shell>
    )
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = validateEnrichment(form)
    setErrors(errs)
    if (Object.keys(errs).length) return
    const patch = {
      description: form.description.trim(),
      phone: form.phone,
      whatsapp: form.whatsapp,
      address: form.address,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      hours: form.hours,
      gallery: form.gallery,
      logo: { ...listing.logo, color: form.color },
    }
    if (owned) {
      updateEnrichment(listing.id, patch)
    } else {
      submitClaim(listing.id, { ownerName: session.ownerName, phone: session.phone, patch })
    }
    setStep(3)
  }

  const status = listing && claims[listing.id]?.status

  return (
    <Shell step={step}>
      {step === 0 && (
        <div className="card-surface mx-auto max-w-xl p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
            <Store className="h-4 w-4 text-shamba-600" /> Which business is yours?
          </h2>
          <label className="relative mt-4 block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              className="field pl-10"
              placeholder="Search your business name or town…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </label>
          <ul className="mt-4 divide-y divide-ink-50">
            {pickResults.map((l) => (
              <li key={l.id}>
                <button
                  onClick={() => (session ? startEnrich(l) : (setListing(l), setStep(1)))}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition hover:bg-shamba-50"
                >
                  <BrandMark listing={l} size={36} surface="#FFFFFF" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink-900">{l.name}</span>
                    <span className="block text-xs text-ink-500">{l.town}, {l.county}</span>
                  </span>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-ink-300" />
                </button>
              </li>
            ))}
            {pickResults.length === 0 && (
              <li className="px-2 py-6 text-center text-sm text-ink-500">
                Nothing unclaimed matches. The national Google Places import will add it — for now,
                try a different spelling.
              </li>
            )}
          </ul>
        </div>
      )}

      {step === 1 && listing && (
        <div className="card-surface mx-auto max-w-md p-6">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-paper-100 p-3">
            <BrandMark listing={listing} size={40} surface="#F4EFE6" />
            <div className="min-w-0 text-sm">
              <p className="truncate font-semibold text-ink-900">{listing.name}</p>
              <p className="text-xs text-ink-500">{listing.town}, {listing.county}</p>
            </div>
            <button onClick={() => setStep(0)} className="ml-auto text-xs font-semibold text-ink-400 hover:text-ink-700">
              Change
            </button>
          </div>
          <OtpStep
            onVerified={({ ownerName, phone }) => {
              login(ownerName, phone)
              startEnrich(listing)
            }}
          />
        </div>
      )}

      {step === 2 && listing && form && (
        <form onSubmit={submit} className="card-surface mx-auto max-w-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <BrandMark listing={listing} size={44} surface="#FFFFFF" />
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight">Enrich your profile</h2>
              <p className="text-xs text-ink-500">This is what customers will see on Saka.ke</p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink-700">Description</span>
              <textarea
                className="field min-h-[96px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              {errors.description && <span className="mt-1 block text-xs text-udongo-600">{errors.description}</span>}
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink-700">Customer phone</span>
                <input className="field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                {errors.phone && <span className="mt-1 block text-xs text-udongo-600">{errors.phone}</span>}
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink-700">Street address</span>
                <input className="field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </label>
            </div>

            <label className="flex items-center justify-between rounded-xl border border-ink-100 px-4 py-3">
              <span className="text-sm font-semibold text-ink-800">Accept WhatsApp enquiries</span>
              <input
                type="checkbox"
                checked={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.checked })}
                className="h-4 w-4 accent-[#1FAF57]"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink-700">Tags (comma separated)</span>
              <input className="field" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            </label>

            <div>
              <span className="mb-1 block text-xs font-semibold text-ink-700">Opening hours</span>
              <HoursEditor value={form.hours} onChange={(hours) => setForm({ ...form, hours })} />
            </div>

            <div>
              <span className="mb-1 block text-xs font-semibold text-ink-700">Photos</span>
              <PhotoPicker category={listing.category} value={form.gallery} onChange={(gallery) => setForm({ ...form, gallery })} />
              {errors.gallery && <span className="mt-1 block text-xs text-udongo-600">{errors.gallery}</span>}
            </div>

            <div>
              <span className="mb-1 block text-xs font-semibold text-ink-700">Logo colour</span>
              <div className="flex flex-wrap gap-2">
                {CHIP_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setForm({ ...form, color: c })}
                    className={`h-8 w-8 rounded-lg transition ${form.color === c ? 'ring-2 ring-ink-900 ring-offset-2' : 'hover:scale-105'}`}
                    style={{ backgroundColor: c }}
                    aria-label={`Logo colour ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between gap-3">
            <button type="button" onClick={() => (owned ? navigate('/owner') : setStep(session ? 0 : 1))} className="btn-ghost">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button type="submit" className="btn-primary">
              {owned ? 'Save changes' : 'Submit for review'} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {step === 3 && listing && (
        <div className="card-surface mx-auto max-w-md p-8 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-shamba-50 text-shamba-700">
            {status === 'verified' ? <BadgeCheck className="h-6 w-6" /> : <Hourglass className="h-6 w-6" />}
          </span>
          <h2 className="mt-4 font-display text-xl font-extrabold tracking-tight">
            {owned ? 'Changes saved' : 'Asante! Claim submitted'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            {status === 'verified'
              ? 'Your listing is verified — the badge is live on your public page.'
              : 'Our review queue is simulated in this demo: approval lands in ~15 seconds. Watch it flip on the dashboard.'}
          </p>
          <div className="mt-6 grid gap-2">
            <Link to="/owner" className="btn-primary w-full">Open owner dashboard</Link>
            <Link to={`/listing/${listing.slug}`} className="btn-ghost w-full">View public listing</Link>
          </div>
        </div>
      )}
    </Shell>
  )
}

function Shell({ step, children }) {
  return (
    <div className="container-saka py-10">
      <ol className="mx-auto mb-8 flex max-w-md items-center justify-between" aria-label="Claim progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-2 last:flex-none">
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                i < step ? 'bg-shamba-600 text-white' : i === step ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-400'
              }`}
            >
              {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`text-xs font-semibold ${i === step ? 'text-ink-900' : 'text-ink-400'}`}>{s}</span>
            {i < STEPS.length - 1 && <span className="mx-2 h-px flex-1 bg-ink-200" />}
          </li>
        ))}
      </ol>
      {children}
    </div>
  )
}

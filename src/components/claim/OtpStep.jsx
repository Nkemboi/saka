import { useState } from 'react'
import { MessageSquareText, ShieldCheck } from 'lucide-react'
import { generateOtp, validateOwner } from '../../lib/claims'
import { formatLocal } from '../../lib/phone'

// Mock phone-OTP sign-in. The "SMS" is surfaced as a demo bubble — the real
// flow will send it over SMS/M-Pesa-verified numbers.
export default function OtpStep({ onVerified, requireName = true, title = 'Verify it’s you' }) {
  const [ownerName, setOwnerName] = useState('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState(null)
  const [entry, setEntry] = useState('')
  const [error, setError] = useState('')

  const send = (e) => {
    e?.preventDefault()
    if (requireName) {
      const errs = validateOwner({ ownerName, phone })
      if (Object.keys(errs).length) {
        setError(errs.ownerName || errs.phone)
        return
      }
    }
    setError('')
    setEntry('')
    setCode(generateOtp())
  }

  const verify = (e) => {
    e.preventDefault()
    if (entry.trim() !== code) {
      setError('Hapana — that code doesn’t match. Check the demo SMS and retry.')
      return
    }
    onVerified({ ownerName: requireName ? ownerName.trim() : 'Owner', phone })
  }

  return (
    <form onSubmit={code ? verify : send} className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-shamba-50 text-shamba-700">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight">{title}</h2>
          <p className="text-xs text-ink-500">We verify owners by phone — it takes 20 seconds.</p>
        </div>
      </div>

      {requireName && (
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-700">Your name</span>
          <input
            className="field"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="e.g. Wanjiku Kamau"
            autoComplete="name"
          />
        </label>
      )}
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-ink-700">Phone number</span>
        <input
          className="field"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="07XX XXX XXX"
          inputMode="tel"
          autoComplete="tel"
        />
      </label>

      {code && (
        <>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink-700">4-digit code</span>
            <input
              className="field text-center font-display text-xl font-bold tracking-[0.5em]"
              value={entry}
              onChange={(e) => setEntry(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••"
              inputMode="numeric"
              autoFocus
            />
          </label>
          <button type="button" onClick={send} className="text-xs font-semibold text-shamba-700 underline-offset-2 hover:underline">
            Resend code
          </button>
        </>
      )}

      {error && <p className="rounded-lg bg-udongo-50 px-3 py-2 text-xs font-medium text-udongo-600">{error}</p>}

      <button type="submit" className="btn-primary w-full">
        {code ? 'Verify & continue' : 'Send verification code'}
      </button>

      {code && (
        <div className="fixed bottom-4 right-4 z-[1400] w-72 animate-fade-up rounded-2xl border border-ink-100 bg-white p-3.5 shadow-lift">
          <p className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-widest text-ink-400">
            <MessageSquareText className="h-3.5 w-3.5 text-shamba-600" /> Demo SMS · {formatLocal(phone)}
          </p>
          <p className="mt-1.5 text-sm text-ink-700">
            Saka.ke code: <span className="font-display text-base font-extrabold tracking-widest text-ink-900">{code}</span>
          </p>
        </div>
      )}
    </form>
  )
}

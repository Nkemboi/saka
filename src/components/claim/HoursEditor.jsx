import { parseRange } from '../../lib/time'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SLOTS = []
for (let h = 0; h < 24; h++) {
  for (const m of [0, 30]) SLOTS.push(`${String(h).padStart(2, '0')}:${m === 0 ? '00' : '30'}`)
}

function TimeSelect({ value, onChange, ariaLabel }) {
  return (
    <select className="field w-auto py-1.5 text-xs font-semibold" value={value} onChange={(e) => onChange(e.target.value)} aria-label={ariaLabel}>
      {SLOTS.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
      <option value="24:00">24:00</option>
    </select>
  )
}

// Mon..Sun editor producing the same "HH:MM-HH:MM" / null shape the seed uses.
export default function HoursEditor({ value, onChange }) {
  const set = (i, next) => {
    const arr = [...value]
    arr[i] = next
    onChange(arr)
  }
  return (
    <ul className="divide-y divide-ink-50 rounded-xl border border-ink-100">
      {DAYS.map((d, i) => {
        const range = parseRange(value[i])
        const open = range ? `${String(Math.floor(range[0] / 60)).padStart(2, '0')}:${String(range[0] % 60).padStart(2, '0')}` : '08:00'
        const closeRaw = range ? range[1] : 1020
        const close = closeRaw >= 1440 ? '24:00' : `${String(Math.floor((closeRaw % 1440) / 60)).padStart(2, '0')}:${String(closeRaw % 60).padStart(2, '0')}`
        const closed = !range
        return (
          <li key={d} className="flex items-center justify-between gap-2 px-3 py-2">
            <span className="w-10 text-xs font-bold text-ink-700">{d}</span>
            {closed ? (
              <span className="text-xs text-ink-400">Closed</span>
            ) : (
              <span className="flex items-center gap-1.5">
                <TimeSelect ariaLabel={`${d} opens`} value={open} onChange={(v) => set(i, `${v}-${close}`)} />
                <span className="text-xs text-ink-400">to</span>
                <TimeSelect ariaLabel={`${d} closes`} value={close} onChange={(v) => set(i, `${open}-${v}`)} />
              </span>
            )}
            <label className="flex items-center gap-1.5 text-2xs font-semibold text-ink-500">
              <input
                type="checkbox"
                checked={closed}
                onChange={(e) => set(i, e.target.checked ? null : '08:00-17:00')}
                className="h-3.5 w-3.5 accent-shamba-600"
              />
              Closed
            </label>
          </li>
        )
      })}
    </ul>
  )
}

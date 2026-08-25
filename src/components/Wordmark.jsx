export function Wordmark({ tone = 'dark' }) {
  const fg = tone === 'dark' ? 'text-ink-900' : 'text-paper'
  return (
    <span className={`inline-flex items-center gap-2 ${fg}`}>
      <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#0E1A16" />
        <circle cx="30" cy="32" r="14" fill="none" stroke="#1F8A5F" strokeWidth="6" />
        <line x1="40" y1="42" x2="50" y2="52" stroke="#F2A20C" strokeWidth="6" strokeLinecap="round" />
        <circle cx="30" cy="32" r="4" fill="#C4462B" />
      </svg>
      <span className="font-display text-xl font-bold tracking-tightest">
        saka<span className="text-shamba-600">.ke</span>
      </span>
    </span>
  )
}

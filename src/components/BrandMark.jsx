import { useEffect, useRef, useState } from 'react'
import { contrastText, readableTone, shade } from '../lib/color'

// Monogram logo for a listing. The mark always sits on its own coloured chip
// (so it never disappears against any background), while the *tone* of the
// chip — ring, sheen and any accompanying text — flips automatically based on
// the luminance of the surface it's placed on (`surface` prop, or measured
// from the nearest opaque ancestor background when omitted).
export default function BrandMark({ listing, size = 48, surface, withName = false, className = '' }) {
  const wrapRef = useRef(null)
  const [measured, setMeasured] = useState(null)

  useEffect(() => {
    if (surface || !wrapRef.current) return
    let el = wrapRef.current.parentElement
    while (el && el !== document.body) {
      const bg = getComputedStyle(el).backgroundColor
      if (bg && bg !== 'transparent' && !/rgba?\([^)]*,\s*0(\.0+)?\)$/.test(bg)) {
        setMeasured(bg)
        return
      }
      el = el.parentElement
    }
    setMeasured('#FFFFFF')
  }, [surface])

  const bg = surface ?? measured ?? '#FFFFFF'
  const tone = readableTone(bg) // 'light' surface → dark text treatment
  const chip = listing.logo.color
  const clipId = `bm-${listing.id}`

  return (
    <span ref={wrapRef} className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        role="img"
        aria-label={`${listing.name} logo`}
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="96" height="96" rx="24" />
          </clipPath>
        </defs>
        <rect width="96" height="96" rx="24" fill={chip} />
        <g clipPath={`url(#${clipId})`}>
          {/* corner sheen flips with surface tone */}
          <circle cx="88" cy="8" r="42" fill={tone === 'light' ? shade(chip, 0.14) : shade(chip, 0.1)} opacity="0.7" />
          <circle cx="100" cy="96" r="30" fill="none" stroke="#FFFFFF" strokeWidth="10" opacity="0.14" />
        </g>
        <text
          x="48"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
          fontWeight="700"
          fontSize={listing.logo.initials.length > 1 ? 40 : 46}
          fill={contrastText(chip)}
          letterSpacing="-1"
        >
          {listing.logo.initials}
        </text>
        <rect
          x="1.5"
          y="1.5"
          width="93"
          height="93"
          rx="22.5"
          fill="none"
          stroke={tone === 'light' ? 'rgba(14,26,22,0.14)' : 'rgba(255,255,255,0.3)'}
          strokeWidth="3"
        />
      </svg>
      {withName && (
        <span
          className={`font-display font-bold tracking-tight ${tone === 'light' ? 'text-ink-900' : 'text-white'}`}
          style={{ fontSize: size * 0.42 }}
        >
          {listing.name}
        </span>
      )}
    </span>
  )
}

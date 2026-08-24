// Tiny colour-math helpers used for the automatic light/dark logo variant
// switching (BrandMark) — we measure the surface colour and pick the logo
// treatment that stays legible on it.

export function parseColor(input) {
  if (!input || typeof input !== 'string') return null
  const s = input.trim().toLowerCase()
  if (s === 'transparent' || s === 'none' || s === '') return null
  if (s.startsWith('#')) {
    let hex = s.slice(1)
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('')
    if (hex.length === 4) hex = hex.split('').map((c) => c + c).join('')
    if (hex.length !== 6 && hex.length !== 8) return null
    const r = parseInt(hex.slice(0, 2), 16)
    const g = parseInt(hex.slice(2, 4), 16)
    const b = parseInt(hex.slice(4, 6), 16)
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1
    if ([r, g, b].some((n) => Number.isNaN(n))) return null
    return { r, g, b, a }
  }
  const m = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/)
  if (!m) return null
  return {
    r: Math.round(parseFloat(m[1])),
    g: Math.round(parseFloat(m[2])),
    b: Math.round(parseFloat(m[3])),
    a: m[4] == null ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]),
  }
}

// WCAG relative luminance (0 = black, 1 = white).
export function luminance(input) {
  const c = typeof input === 'string' ? parseColor(input) : input
  if (!c) return 1
  const lin = (v) => {
    const x = v / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
}

// 'light' when the surface is bright (so content on it should be dark),
// 'dark' when the surface is deep (content should be light).
export function readableTone(surface, threshold = 0.45) {
  const c = parseColor(surface)
  if (!c) return 'light' // unknown surfaces get the safe dark-on-light treatment
  // Blend alpha against an assumed white page background.
  const l = luminance(c)
  const effective = l * c.a + 1 * (1 - c.a)
  return effective > threshold ? 'light' : 'dark'
}

// Best text colour (near-white or near-ink) to sit on a given fill.
// Threshold sits below mid-luminance so ambers/jua tones get ink text
// (ink-on-amber ≈ 9:1 vs white-on-amber ≈ 2:1).
export function contrastText(fill) {
  return luminance(fill) > 0.35 ? '#0E1A16' : '#FFFFFF'
}

// Simple hex shade helper for chips/rings.
export function shade(hex, amt) {
  const c = parseColor(hex)
  if (!c) return hex
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)))
  const h = (n) => n.toString(16).padStart(2, '0')
  return `#${h(f(c.r))}${h(f(c.g))}${h(f(c.b))}`
}

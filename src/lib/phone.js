// Kenyan phone number normalisation + deep links.

// Accepts local (0722 481 902), bare (722481902 / 111234567) or international
// (+254 722 481 902) formats and returns an MSISDN like "254722481902".
// Returns null when the value cannot be a Kenyan number.
export function toMsisdn(input) {
  if (input == null) return null
  const digits = String(input).replace(/\D+/g, '')
  if (!digits) return null
  if (digits.startsWith('254') && digits.length === 12) return digits
  if (digits.startsWith('0') && digits.length === 10) return '254' + digits.slice(1)
  if (digits.length === 9 && /^[17]/.test(digits)) return '254' + digits
  return null
}

export function formatE164(input) {
  const m = toMsisdn(input)
  return m ? '+' + m : null
}

// Human-readable local format: 0722 481 902 (mobile) or 020 224 8810 (landline)
export function formatLocal(input) {
  const m = toMsisdn(input)
  if (!m) return String(input)
  const local = '0' + m.slice(3)
  if (!/^0(1|7)/.test(local)) {
    // landline: 3-digit area code grouping
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
  }
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`
}

// https://wa.me/254XXXXXXXXX with an optional prefilled greeting.
export function waLink(input, message) {
  const m = toMsisdn(input)
  if (!m) return null
  const base = `https://wa.me/${m}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function telLink(input) {
  const m = toMsisdn(input)
  return m ? `tel:+${m}` : null
}

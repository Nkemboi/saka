import { describe, expect, it } from 'vitest'
import { formatLocal, telLink, toMsisdn, waLink } from '../lib/phone'

describe('toMsisdn', () => {
  it('normalises local format', () => {
    expect(toMsisdn('0722 481 902')).toBe('254722481902')
  })
  it('normalises international format', () => {
    expect(toMsisdn('+254 722 481 902')).toBe('254722481902')
  })
  it('normalises bare 9-digit numbers', () => {
    expect(toMsisdn('722481902')).toBe('254722481902')
    expect(toMsisdn('111234567')).toBe('254111234567')
  })
  it('normalises landline-style 020 numbers', () => {
    // 020 224 8810 -> digits 0202248810 (10 digits, starts with 0)
    expect(toMsisdn('020 224 8810')).toBe('254202248810')
  })
  it('rejects garbage', () => {
    expect(toMsisdn('hello')).toBeNull()
    expect(toMsisdn('')).toBeNull()
    expect(toMsisdn('12345')).toBeNull()
  })
})

describe('waLink', () => {
  it('builds a wa.me deep link', () => {
    expect(waLink('0722 481 902')).toBe('https://wa.me/254722481902')
  })
  it('encodes the prefilled message', () => {
    const link = waLink('+254722481902', 'Habari! I found you on Saka.ke')
    expect(link).toContain('https://wa.me/254722481902?text=')
    expect(link).toContain(encodeURIComponent('Habari! I found you on Saka.ke'))
  })
  it('returns null for missing phone', () => {
    expect(waLink(null)).toBeNull()
  })
})

describe('formatLocal / telLink', () => {
  it('formats local display', () => {
    expect(formatLocal('254722481902')).toBe('0722 481 902')
  })
  it('tel link', () => {
    expect(telLink('0722481902')).toBe('tel:+254722481902')
  })
})

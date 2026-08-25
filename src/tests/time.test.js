import { describe, expect, it } from 'vitest'
import { openState, parseRange } from '../lib/time'

const week = (d, opts) => {
  const arr = Array(7).fill(d)
  return arr
}

describe('parseRange', () => {
  it('parses simple ranges', () => {
    expect(parseRange('08:00-17:00')).toEqual([480, 1020])
  })
  it('treats 00:00-24:00 as all day', () => {
    expect(parseRange('00:00-24:00')).toEqual([0, 1440])
  })
  it('handles overnight ranges', () => {
    expect(parseRange('18:00-02:00')).toEqual([1080, 1560])
  })
  it('null for closed', () => {
    expect(parseRange(null)).toBeNull()
    expect(parseRange('closed')).toBeNull()
  })
})

describe('openState', () => {
  const hours = ['08:00-17:00', '08:00-17:00', '08:00-17:00', '08:00-17:00', '08:00-17:00', '08:00-13:00', null]

  it('open during the day (Tue 10:00)', () => {
    const s = openState(hours, { day: 1, minutes: 600 })
    expect(s.open).toBe(true)
    expect(s.label).toContain('closes 5pm')
  })
  it('closed before opening (Tue 07:00)', () => {
    const s = openState(hours, { day: 1, minutes: 420 })
    expect(s.open).toBe(false)
    expect(s.label).toContain('opens 8am today')
  })
  it('closed Sunday, points to Monday', () => {
    const s = openState(hours, { day: 6, minutes: 600 })
    expect(s.open).toBe(false)
    expect(s.label).toContain('tomorrow')
  })
  it('24h listings are always open', () => {
    const h = week('00:00-24:00')
    expect(openState(h, { day: 6, minutes: 240 }).open).toBe(true)
  })
  it('overnight ranges stay open past midnight', () => {
    const h = Array(7).fill('18:00-02:00')
    const s = openState(h, { day: 2, minutes: 60 }) // Wed 01:00, opened Tue 18:00
    expect(s.open).toBe(true)
  })
})

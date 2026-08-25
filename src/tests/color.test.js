import { describe, expect, it } from 'vitest'
import { contrastText, luminance, parseColor, readableTone } from '../lib/color'

describe('parseColor', () => {
  it('parses 3 and 6 digit hex', () => {
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 })
    expect(parseColor('#0E1A16')).toEqual({ r: 14, g: 26, b: 22, a: 1 })
  })
  it('parses rgb()/rgba()', () => {
    expect(parseColor('rgb(14, 26, 22)')).toMatchObject({ r: 14, g: 26, b: 22 })
    expect(parseColor('rgba(0, 0, 0, 0)')).toMatchObject({ a: 0 })
  })
  it('rejects unknown input', () => {
    expect(parseColor('transparent')).toBeNull()
    expect(parseColor('nope')).toBeNull()
    expect(parseColor(null)).toBeNull()
  })
})

describe('luminance + readableTone', () => {
  it('white is bright, ink is dark', () => {
    expect(luminance('#FFFFFF')).toBeCloseTo(1, 1)
    expect(luminance('#0E1A16')).toBeLessThan(0.05)
  })
  it('dark hero surface gets light content', () => {
    expect(readableTone('#0E1A16')).toBe('dark')
    expect(readableTone('rgb(14, 26, 22)')).toBe('dark')
  })
  it('paper surface gets dark content', () => {
    expect(readableTone('#FBF8F3')).toBe('light')
    expect(readableTone('#FFFFFF')).toBe('light')
  })
  it('transparent surfaces fall back safely', () => {
    expect(readableTone('rgba(0,0,0,0)')).toBe('light')
    expect(readableTone(undefined)).toBe('light')
  })
})

describe('contrastText', () => {
  it('picks white text on dark chips and ink on light chips', () => {
    expect(contrastText('#14704C')).toBe('#FFFFFF')
    expect(contrastText('#F2A20C')).toBe('#0E1A16')
  })
})

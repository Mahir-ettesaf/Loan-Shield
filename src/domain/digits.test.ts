import { describe, expect, it } from 'vitest'
import {
  formatMoney,
  formatPercent,
  parseNumericInput,
  toBanglaDigits,
  toEnglishDigits,
} from './digits'

describe('digit conversion', () => {
  it('converts Bangla digits to English and back', () => {
    expect(toEnglishDigits('৫০০০')).toBe('5000')
    expect(toBanglaDigits('5000')).toBe('৫০০০')
    expect(toEnglishDigits('কিস্তি ৭ দিন')).toBe('কিস্তি 7 দিন')
  })
})

describe('parseNumericInput', () => {
  it('reads Bangla digits', () => {
    expect(parseNumericInput('৭৫০')).toBe(750)
  })

  it('reads separators and the taka sign', () => {
    expect(parseNumericInput('৳ 5,000')).toBe(5000)
    expect(parseNumericInput('৳৫,০০০.৫০')).toBe(5000.5)
    expect(parseNumericInput('  2500 ')).toBe(2500)
  })

  it('returns null when there is no usable number', () => {
    expect(parseNumericInput('')).toBeNull()
    expect(parseNumericInput('abc')).toBeNull()
    expect(parseNumericInput('৫ হাজার')).toBeNull()
    expect(parseNumericInput('5.5.5')).toBeNull()
  })
})

describe('formatting', () => {
  it('formats BDT with grouping in both languages', () => {
    expect(formatMoney(4250, 'en')).toBe('৳4,250')
    expect(formatMoney(4250, 'bn')).toBe('৳৪,২৫০')
    expect(formatMoney(920.5, 'en')).toBe('৳920.5')
  })

  it('formats percentages', () => {
    expect(formatPercent(17.647, 1, 'en')).toBe('17.6%')
    expect(formatPercent(920.17, 0, 'bn')).toBe('৯২০%')
  })
})

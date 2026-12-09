/**
 * Bangla / English digit handling and BDT formatting.
 * Everything runs in the browser: no network, no Intl dependency on a specific locale.
 */

import type { Lang } from './types'

const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯'

/** Maps every Bangla digit to its ASCII counterpart. */
export function toEnglishDigits(input: string): string {
  let out = ''
  for (const char of input) {
    const index = BANGLA_DIGITS.indexOf(char)
    out += index >= 0 ? String(index) : char
  }
  return out
}

/** Maps every ASCII digit to its Bangla counterpart. */
export function toBanglaDigits(input: string): string {
  let out = ''
  for (const char of input) {
    const code = char.charCodeAt(0)
    out += code >= 48 && code <= 57 ? BANGLA_DIGITS[code - 48] : char
  }
  return out
}

/**
 * Reads a user-entered number: accepts Bangla digits, ASCII digits, spaces,
 * commas, the ৳ sign and a leading decimal point. Returns null when there is
 * no number at all or the leftovers are not a valid number.
 */
export function parseNumericInput(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null

  const normalised = toEnglishDigits(raw)
    .replace(/[৳,\s\u00a0]/g, '')
    .replace(/[।|]/g, '')

  if (normalised === '') return null
  if (!/^-?\d*\.?\d+$/.test(normalised)) return null

  const value = Number(normalised)
  return Number.isFinite(value) ? value : null
}

/** True when the raw string contains at least one digit (Bangla or English). */
export function hasDigit(raw: string): boolean {
  return /[0-9০-৯]/.test(raw)
}

function groupThousands(value: string): string {
  const [whole, fraction] = value.split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return fraction ? `${grouped}.${fraction}` : grouped
}

function trimTrailingZeros(value: string): string {
  return value.includes('.') ? value.replace(/0+$/, '').replace(/\.$/, '') : value
}

/** Money in BDT, e.g. ৳4,250 or ৳4,250.75. */
export function formatMoney(value: number, lang: Lang = 'bn'): string {
  const rounded = Math.round(value * 100) / 100
  const body = groupThousands(trimTrailingZeros(Math.abs(rounded).toFixed(2)))
  const sign = rounded < 0 ? '−' : ''
  const text = `৳${sign}${body}`
  return lang === 'bn' ? toBanglaDigits(text) : text
}

/** Percentage with a fixed number of decimals, e.g. 17.6% or ৯২০%. */
export function formatPercent(value: number, decimals = 1, lang: Lang = 'bn'): string {
  const text = `${trimTrailingZeros(value.toFixed(decimals))}%`
  return lang === 'bn' ? toBanglaDigits(text) : text
}

/** Plain number (no currency) with optional decimals and digit localisation. */
export function formatNumber(value: number, decimals = 0, lang: Lang = 'bn'): string {
  const text = trimTrailingZeros(value.toFixed(decimals))
  return lang === 'bn' ? toBanglaDigits(text) : text
}

/** Rounds to two decimals — used for money so 4250.005 does not leak. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

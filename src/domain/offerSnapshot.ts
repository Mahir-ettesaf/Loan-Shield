/**
 * A reviewed offer, frozen for side-by-side comparison.
 *
 * The data lives in session state only. Missing figures stay `null` so the UI
 * can print "Unknown" instead of a number the person never confirmed.
 */

import type { LoanCostResult } from './loanCost'
import type { FeeState } from './offerTerms'
import { separateAdvance, type TermsDraft } from './termsDraft'
import { parseNumericInput } from './digits'

export type OfferSlot = 'A' | 'B'

export interface OfferSnapshot {
  id: string
  slot: OfferSlot
  approved: number | null
  fee: number | null
  feeState: FeeState | ''
  /** Cash actually expected in hand. */
  received: number | null
  repayment: number | null
  /** Total borrowing cost: repayment − cash received. */
  cost: number | null
  days: number | null
  /** Simple annualised figure for orientation only. */
  annualized: number | null
  /** The offer wants a fee as a separate transfer before payout. */
  separateAdvance: number | null
  warnings: string[]
}

const num = (raw: string): number | null => {
  const value = parseNumericInput(raw)
  return value === null || value <= 0 ? null : value
}

export function snapshotFrom(
  id: string,
  slot: OfferSlot,
  draft: TermsDraft,
  cost: LoanCostResult | null,
): OfferSnapshot {
  const approved = num(draft.approvedAmount)
  const fee = num(draft.feeAmount)
  const repayment = num(draft.totalRepayment)
  const days = num(draft.loanDays)
  const advance = separateAdvance(draft)

  const received =
    cost?.ok && cost.actualReceived !== null
      ? cost.actualReceived
      : draft.feeState === 'requestedSeparate' || draft.feeState === 'none'
        ? approved
        : null

  const warnings: string[] = []
  if (advance !== null) warnings.push('separateAdvance')
  if (draft.feeState === 'unclear' || draft.feeState === '') warnings.push('feeUnclear')
  if (draft.feeState === 'none' && fee === null) warnings.push('noFeeStated')
  if (cost?.ok && cost.level === 'high') warnings.push('costHigh')
  if (cost?.ok && cost.level === 'caution') warnings.push('costCaution')
  if (repayment !== null && approved !== null && draft.feeState === 'deducted' && fee !== null && repayment < approved) {
    warnings.push('repaymentBelowLoan')
  }

  return {
    id,
    slot,
    approved,
    fee,
    feeState: draft.feeState,
    received,
    repayment,
    cost: cost?.ok ? cost.totalCost : null,
    days,
    annualized: cost?.ok ? cost.annualizedPercent : null,
    separateAdvance: advance,
    warnings,
  }
}

export type ComparisonNote = 'differentPeriods' | 'unknownFigures' | 'similarCost' | 'costlier'

/** Observations only — never a recommendation or a "winner". */
export function compareOffers(a: OfferSnapshot, b: OfferSnapshot): ComparisonNote[] {
  const notes: ComparisonNote[] = []
  if (a.days !== null && b.days !== null && a.days !== b.days) notes.push('differentPeriods')
  if (
    a.received === null ||
    b.received === null ||
    a.repayment === null ||
    b.repayment === null ||
    a.cost === null ||
    b.cost === null
  ) {
    notes.push('unknownFigures')
  }
  if (a.cost !== null && b.cost !== null) {
    const smaller = Math.min(a.cost, b.cost)
    const larger = Math.max(a.cost, b.cost)
    if (larger > 0 && (larger - smaller) / larger < 0.05) notes.push('similarCost')
    else notes.push('costlier')
  }
  return notes
}

/** Replaces the oldest slot once both are occupied. */
export function addToComparison(
  current: OfferSnapshot[],
  next: OfferSnapshot,
): OfferSnapshot[] {
  if (current.length === 0) return [{ ...next, slot: 'A' }]
  if (current.length === 1) return [{ ...current[0], slot: 'A' }, { ...next, slot: 'B' }]
  return [{ ...current[1], slot: 'A' }, { ...next, slot: 'B' }]
}

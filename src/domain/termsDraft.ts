/**
 * The editable draft behind the terms review.
 *
 * Screenshot text and pasted text both land here. A fee the message did not
 * explain stays an explicit "unclear" state — it is never turned into zero.
 */

import type { LoanCostInput } from './loanCost'
import { parseNumericInput } from './digits'
import type { FeeState, TermField, TermsExtraction } from './offerTerms'

export interface TermsDraft {
  approvedAmount: string
  feeAmount: string
  feeState: FeeState | ''
  totalRepayment: string
  loanDays: string
  /** A due date we could not convert — shown so the user can type the days. */
  dueDateText: string | null
}

export const EMPTY_DRAFT: TermsDraft = {
  approvedAmount: '',
  feeAmount: '',
  feeState: '',
  totalRepayment: '',
  loanDays: '',
  dueDateText: null,
}

const asText = (value: number | null | undefined): string => (value === null || value === undefined ? '' : String(value))

/** Suggets values from the extraction; nothing is invented. */
export function draftFromTerms(terms: TermsExtraction): TermsDraft {
  return {
    approvedAmount: asText(terms.approvedAmount?.value),
    feeAmount: asText(terms.feeAmount?.value),
    feeState: terms.feeState === 'none' ? '' : terms.feeState,
    totalRepayment: asText(terms.totalRepayment?.value),
    loanDays: asText(terms.loanDays?.value),
    dueDateText: terms.dueDateText,
  }
}

export type DraftIssue = 'missing' | 'unclearFee' | 'invalid'

export interface DraftCheck {
  /** Problems that block a receipt, per field. */
  issues: Partial<Record<TermField | 'feeState', DraftIssue>>
  ready: boolean
  /** The calculator input this draft would produce. */
  input: LoanCostInput | null
}

const money = (raw: string): number | null => parseNumericInput(raw)

/**
 * A draft can only become a receipt when every figure the maths needs is
 * present and the fee has an explicit state.
 */
export function checkDraft(draft: TermsDraft): DraftCheck {
  const issues: DraftCheck['issues'] = {}
  const approved = money(draft.approvedAmount)
  const fee = draft.feeAmount.trim() === '' ? 0 : money(draft.feeAmount)
  const repayment = money(draft.totalRepayment)
  const days = money(draft.loanDays)

  // Empty means “missing”; text that is not a number means “invalid”.
  const trouble = (raw: string, value: number | null, minimum: number): DraftIssue | null => {
    if (raw.trim() === '') return 'missing'
    if (value === null || value < minimum) return 'invalid'
    return null
  }

  const approvedIssue = trouble(draft.approvedAmount, approved, 1)
  if (approvedIssue) issues.approvedAmount = approvedIssue
  if (draft.feeAmount.trim() !== '' && fee === null) issues.feeAmount = 'invalid'
  const repaymentIssue = trouble(draft.totalRepayment, repayment, 1)
  if (repaymentIssue) issues.totalRepayment = repaymentIssue
  const daysIssue = trouble(draft.loanDays, days, 1)
  if (daysIssue) issues.loanDays = daysIssue

  const feeKnown = draft.feeState === 'deducted' || draft.feeState === 'requestedSeparate' || draft.feeState === 'none'
  if (!feeKnown) issues.feeState = 'unclearFee'
  if (feeKnown && draft.feeState !== 'none' && (fee === null || fee <= 0)) issues.feeAmount = 'missing'

  const ready = Object.keys(issues).length === 0

  const input: LoanCostInput | null = ready
    ? {
        promisedAmount: String(approved),
        // Only a confirmed deduction is subtracted: an advance payment is not a
        // deduction, and an unknown fee is never treated as zero.
        upfrontDeduction: draft.feeState === 'deducted' ? String(fee) : '',
        totalRepayment: String(repayment),
        loanDays: String(days),
        feeDeductedFromPromised: draft.feeState === 'deducted',
      }
    : null

  return { issues, ready, input }
}

/** Money the offer demands before payout, as a separate transfer. */
export function separateAdvance(draft: TermsDraft): number | null {
  if (draft.feeState !== 'requestedSeparate') return null
  const fee = money(draft.feeAmount)
  return fee !== null && fee > 0 ? fee : null
}

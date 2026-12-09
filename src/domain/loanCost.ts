/**
 * True cost of a loan.
 *
 *   actual cash received   = promised amount − upfront deduction
 *   total borrowing cost   = total repayment − actual cash received
 *   cost for the period %  = total cost ÷ actual cash received × 100
 *   simple annualised %    = period cost % × 365 ÷ loan days
 *
 * The annualised figure is a simple comparison (365 / days), not an APR: it
 * ignores compounding. The UI must label it that way.
 */

import { parseNumericInput, roundMoney } from './digits'
import type { RiskLevel } from './types'

export type LoanField = 'promisedAmount' | 'upfrontDeduction' | 'totalRepayment' | 'loanDays'

export type CostErrorCode =
  | 'required'
  | 'notANumber'
  | 'mustBePositive'
  | 'deductionTooLarge'
  | 'daysTooSmall'
  | 'repaymentTooLow'

export interface LoanCostInput {
  promisedAmount: string
  upfrontDeduction: string
  totalRepayment: string
  loanDays: string
  /** User confirms the fee is taken out of the promised amount, not paid separately. */
  feeDeductedFromPromised: boolean
}

export const EMPTY_LOAN_COST_INPUT: LoanCostInput = {
  promisedAmount: '',
  upfrontDeduction: '',
  totalRepayment: '',
  loanDays: '',
  feeDeductedFromPromised: false,
}

export interface LoanCostResult {
  hasInput: boolean
  ok: boolean
  missing: LoanField[]
  errors: Partial<Record<LoanField, CostErrorCode>>
  values: Record<LoanField, number | null>
  actualReceived: number | null
  totalCost: number | null
  periodCostPercent: number | null
  /** Simple annualised figure: periodCostPercent × 365 ÷ days. */
  annualizedPercent: number | null
  level: RiskLevel | null
  /**
   * Kept visible as its own signal until the user confirms the fee comes out of
   * the promised amount.
   */
  cashFirstWarning: boolean
}

const REQUIRED_FIELDS: LoanField[] = ['promisedAmount', 'totalRepayment', 'loanDays']

export const LOAN_COST_HIGH_PERCENT = 40
export const LOAN_COST_HIGH_ANNUALIZED = 300
export const LOAN_COST_CAUTION_PERCENT = 15
export const LOAN_COST_CAUTION_ANNUALIZED = 100

/** Pure formula block — no validation, no formatting. */
export function computeLoanCost(
  promisedAmount: number,
  upfrontDeduction: number,
  totalRepayment: number,
  loanDays: number,
): { actualReceived: number; totalCost: number; periodCostPercent: number; annualizedPercent: number } {
  const actualReceived = roundMoney(promisedAmount - upfrontDeduction)
  const totalCost = roundMoney(totalRepayment - actualReceived)
  const periodCostPercent = actualReceived > 0 ? (totalCost / actualReceived) * 100 : Number.NaN
  const annualizedPercent = periodCostPercent * (365 / loanDays)

  return { actualReceived, totalCost, periodCostPercent, annualizedPercent }
}

function levelFor(periodCostPercent: number, annualizedPercent: number): RiskLevel {
  if (
    periodCostPercent >= LOAN_COST_HIGH_PERCENT ||
    annualizedPercent >= LOAN_COST_HIGH_ANNUALIZED
  ) {
    return 'high'
  }
  if (
    periodCostPercent >= LOAN_COST_CAUTION_PERCENT ||
    annualizedPercent >= LOAN_COST_CAUTION_ANNUALIZED
  ) {
    return 'caution'
  }
  return 'lower'
}

export function reviewLoanCost(input: LoanCostInput): LoanCostResult {
  const raw: Record<LoanField, string> = {
    promisedAmount: input.promisedAmount ?? '',
    upfrontDeduction: input.upfrontDeduction ?? '',
    totalRepayment: input.totalRepayment ?? '',
    loanDays: input.loanDays ?? '',
  }

  const hasInput = Object.values(raw).some((value) => value.trim() !== '')
  const missing: LoanField[] = []
  const errors: Partial<Record<LoanField, CostErrorCode>> = {}
  const values: Record<LoanField, number | null> = {
    promisedAmount: null,
    upfrontDeduction: null,
    totalRepayment: null,
    loanDays: null,
  }

  for (const field of ['promisedAmount', 'upfrontDeduction', 'totalRepayment', 'loanDays'] as LoanField[]) {
    const text = raw[field].trim()
    if (text === '') {
      values[field] = field === 'upfrontDeduction' ? 0 : null
      if (REQUIRED_FIELDS.includes(field)) missing.push(field)
      continue
    }

    const parsed = parseNumericInput(text)
    if (parsed === null) {
      errors[field] = 'notANumber'
      continue
    }
    if (parsed < 0) {
      errors[field] = 'mustBePositive'
      continue
    }
    if (field === 'loanDays') {
      if (parsed < 1) {
        errors.loanDays = 'daysTooSmall'
        continue
      }
    } else if (field !== 'upfrontDeduction' && parsed === 0) {
      errors[field] = 'mustBePositive'
      continue
    }
    values[field] = parsed
  }

  const promised = values.promisedAmount
  const deduction = values.upfrontDeduction
  const repayment = values.totalRepayment
  const days = values.loanDays

  if (promised !== null && deduction !== null && deduction >= promised) {
    errors.upfrontDeduction = 'deductionTooLarge'
  }

  const actualReceived =
    promised !== null && deduction !== null ? roundMoney(promised - deduction) : null
  if (actualReceived !== null && actualReceived > 0 && repayment !== null && repayment < actualReceived) {
    errors.totalRepayment = 'repaymentTooLow'
  }

  const blocking = missing.length > 0 || Object.keys(errors).length > 0

  let computed: ReturnType<typeof computeLoanCost> | null = null
  if (!blocking && promised !== null && deduction !== null && repayment !== null && days !== null) {
    computed = computeLoanCost(promised, deduction, repayment, days)
  }

  const cashFirstWarning = deduction !== null && deduction > 0 && !input.feeDeductedFromPromised

  return {
    hasInput,
    ok: computed !== null,
    missing,
    errors,
    values,
    actualReceived: computed?.actualReceived ?? null,
    totalCost: computed?.totalCost ?? null,
    periodCostPercent: computed?.periodCostPercent ?? null,
    annualizedPercent: computed?.annualizedPercent ?? null,
    level: computed ? levelFor(computed.periodCostPercent, computed.annualizedPercent) : null,
    cashFirstWarning,
  }
}

import { describe, expect, it } from 'vitest'
import { EMPTY_LOAN_COST_INPUT, computeLoanCost, reviewLoanCost } from './loanCost'

const showcase = {
  ...EMPTY_LOAN_COST_INPUT,
  promisedAmount: '5000',
  upfrontDeduction: '750',
  totalRepayment: '5000',
  loanDays: '7',
}

describe('the worked showcase example', () => {
  it('shows ৳4,250 received, ৳750 cost, 17.6% for the period and about 920% simple annualised', () => {
    const result = reviewLoanCost(showcase)

    expect(result.ok).toBe(true)
    expect(result.actualReceived).toBe(4250)
    expect(result.totalCost).toBe(750)
    expect(result.periodCostPercent).toBeCloseTo(17.647, 2)
    expect(result.annualizedPercent).toBeCloseTo(920.17, 1)
    expect(result.level).toBe('high')
  })

  it('displays as 17.6% and ~920% at one decimal / zero decimals', () => {
    const result = reviewLoanCost(showcase)
    expect(result.periodCostPercent?.toFixed(1)).toBe('17.6')
    expect(Math.round(result.annualizedPercent ?? 0)).toBe(920)
  })

  it('accepts the same numbers typed in Bangla digits', () => {
    const result = reviewLoanCost({
      ...EMPTY_LOAN_COST_INPUT,
      promisedAmount: '৫০০০',
      upfrontDeduction: '৭৫০',
      totalRepayment: '৫০০০',
      loanDays: '৭',
    })

    expect(result.ok).toBe(true)
    expect(result.actualReceived).toBe(4250)
    expect(result.periodCostPercent).toBeCloseTo(17.647, 2)
  })

  it('accepts the ৳ sign and thousands separators', () => {
    const result = reviewLoanCost({ ...showcase, promisedAmount: '৳ 5,000', loanDays: '৭' })
    expect(result.ok).toBe(true)
    expect(result.actualReceived).toBe(4250)
  })
})

describe('formulas', () => {
  it('uses 365 days for the simple annualised comparison', () => {
    const costs = computeLoanCost(10000, 0, 11000, 30)
    expect(costs.actualReceived).toBe(10000)
    expect(costs.totalCost).toBe(1000)
    expect(costs.periodCostPercent).toBeCloseTo(10, 6)
    expect(costs.annualizedPercent).toBeCloseTo((10 * 365) / 30, 6)
  })

  it('treats a blank deduction as zero', () => {
    const result = reviewLoanCost({
      ...EMPTY_LOAN_COST_INPUT,
      promisedAmount: '10000',
      totalRepayment: '10000',
      loanDays: '30',
    })
    expect(result.ok).toBe(true)
    expect(result.actualReceived).toBe(10000)
    expect(result.totalCost).toBe(0)
    expect(result.periodCostPercent).toBe(0)
    expect(result.level).toBe('lower')
  })

  it('treats a fee deducted from the promised amount as no cash-first warning', () => {
    expect(reviewLoanCost(showcase).cashFirstWarning).toBe(true)
    expect(
      reviewLoanCost({ ...showcase, feeDeductedFromPromised: true }).cashFirstWarning,
    ).toBe(false)
  })
})

describe('invalid numbers', () => {
  it('rejects a deduction larger than the promised amount', () => {
    const result = reviewLoanCost({ ...showcase, upfrontDeduction: '6000' })
    expect(result.ok).toBe(false)
    expect(result.errors.upfrontDeduction).toBe('deductionTooLarge')
    expect(result.actualReceived).toBeNull()
  })

  it('rejects a loan of zero days', () => {
    const result = reviewLoanCost({ ...showcase, loanDays: '0' })
    expect(result.ok).toBe(false)
    expect(result.errors.loanDays).toBe('daysTooSmall')
  })

  it('rejects text that is not a number', () => {
    const result = reviewLoanCost({ ...showcase, promisedAmount: 'অনেক টাকা' })
    expect(result.ok).toBe(false)
    expect(result.errors.promisedAmount).toBe('notANumber')
  })

  it('rejects zero and negative amounts', () => {
    expect(reviewLoanCost({ ...showcase, promisedAmount: '0' }).errors.promisedAmount).toBe(
      'mustBePositive',
    )
    expect(reviewLoanCost({ ...showcase, totalRepayment: '-500' }).errors.totalRepayment).toBe(
      'mustBePositive',
    )
  })

  it('rejects a repayment smaller than the cash actually received', () => {
    const result = reviewLoanCost({ ...showcase, totalRepayment: '4000' })
    expect(result.ok).toBe(false)
    expect(result.errors.totalRepayment).toBe('repaymentTooLow')
  })

  it('does not divide by zero when the whole amount is deducted', () => {
    const result = reviewLoanCost({ ...showcase, upfrontDeduction: '5000' })
    expect(result.periodCostPercent).toBeNull()
    expect(result.annualizedPercent).toBeNull()
  })
})

describe('missing information', () => {
  it('lists every required field when the form is empty', () => {
    const result = reviewLoanCost(EMPTY_LOAN_COST_INPUT)
    expect(result.hasInput).toBe(false)
    expect(result.ok).toBe(false)
    expect(result.missing).toEqual(['promisedAmount', 'totalRepayment', 'loanDays'])
  })

  it('lists only the field that is still blank', () => {
    const result = reviewLoanCost({ ...showcase, loanDays: '' })
    expect(result.ok).toBe(false)
    expect(result.missing).toEqual(['loanDays'])
  })
})

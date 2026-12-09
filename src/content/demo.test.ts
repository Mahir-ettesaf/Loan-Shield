import { describe, expect, it } from 'vitest'
import { analyzeMessage } from '../domain/analyzeMessage'
import { reviewLoanCost } from '../domain/loanCost'
import {
  COST_EXAMPLE,
  COST_EXAMPLE_LABEL,
  COST_EXAMPLE_STEPS,
  EXAMPLES_DIFFER_NOTE,
  MESSAGE_EXAMPLE,
  MESSAGE_EXAMPLE_CHANNEL,
  MESSAGE_EXAMPLE_LABEL,
} from './demo'

describe('the two examples are different scenarios', () => {
  it('the message example is flagged because it asks for a payment before disbursement', () => {
    for (const lang of ['bn', 'en'] as const) {
      const result = analyzeMessage({ text: MESSAGE_EXAMPLE[lang], channel: MESSAGE_EXAMPLE_CHANNEL, lang })
      expect(result.findings.map((finding) => finding.id)).toContain('upfrontPayment')
      expect(result.level).toBe('high')
    }
  })

  it('the cost example deducts the fee from the loan, so no cash-first warning applies', () => {
    const result = reviewLoanCost(COST_EXAMPLE)

    expect(result.ok).toBe(true)
    expect(result.actualReceived).toBe(4250)
    expect(result.totalCost).toBe(750)
    expect(result.periodCostPercent).toBeCloseTo(17.647, 2)
    expect(result.annualizedPercent).toBeCloseTo(920.17, 1)
    // The label says "fee deducted from loan", so this must not read as cash-first.
    expect(result.cashFirstWarning).toBe(false)
  })

  it('labels the two examples distinctly in both languages', () => {
    for (const lang of ['bn', 'en'] as const) {
      expect(MESSAGE_EXAMPLE_LABEL[lang]).not.toBe(COST_EXAMPLE_LABEL[lang])
      expect(MESSAGE_EXAMPLE_LABEL[lang].length).toBeGreaterThan(0)
      expect(COST_EXAMPLE_LABEL[lang].length).toBeGreaterThan(0)
      expect(EXAMPLES_DIFFER_NOTE[lang]).toContain(
        lang === 'bn' ? 'আলাদা করে' : 'separate payment',
      )
    }
  })

  it('shows the loan sequence the labels promise: 5,000 → 750 → 4,250 → 5,000', () => {
    expect(COST_EXAMPLE_STEPS.map((step) => step.amount)).toEqual([5000, 750, 4250, 5000])
    expect(COST_EXAMPLE_STEPS.find((step) => step.key === 'repaid')?.days).toBe(7)
  })
})

import { describe, expect, it } from 'vitest'
import { addToComparison, compareOffers, snapshotFrom } from './offerSnapshot'
import { reviewLoanCost } from './loanCost'
import type { TermsDraft } from './termsDraft'

const draftA: TermsDraft = {
  approvedAmount: '5000',
  feeAmount: '750',
  feeState: 'deducted',
  totalRepayment: '5000',
  loanDays: '7',
  dueDateText: null,
}

const draftB: TermsDraft = {
  approvedAmount: '3000',
  feeAmount: '300',
  feeState: 'deducted',
  totalRepayment: '3600',
  loanDays: '30',
  dueDateText: null,
}

const costFor = (draft: TermsDraft) =>
  reviewLoanCost({
    promisedAmount: draft.approvedAmount,
    upfrontDeduction: draft.feeAmount,
    totalRepayment: draft.totalRepayment,
    loanDays: draft.loanDays,
    feeDeductedFromPromised: true,
  })

describe('snapshotFrom', () => {
  it('freezes the confirmed figures', () => {
    const offer = snapshotFrom('o1', 'A', draftA, costFor(draftA))
    expect(offer.received).toBe(4250)
    expect(offer.repayment).toBe(5000)
    expect(offer.cost).toBe(750)
    expect(offer.days).toBe(7)
    expect(offer.warnings).toContain('costHigh')
  })

  it('leaves unknown figures null instead of inventing zero', () => {
    const offer = snapshotFrom('o2', 'A', { ...draftA, totalRepayment: '' }, null)
    expect(offer.repayment).toBeNull()
    expect(offer.cost).toBeNull()
    expect(offer.received).toBeNull()
  })

  it('flags a separately paid fee', () => {
    const offer = snapshotFrom('o3', 'A', { ...draftA, feeState: 'requestedSeparate' }, null)
    expect(offer.warnings).toContain('separateAdvance')
    expect(offer.separateAdvance).toBe(750)
  })
})

describe('addToComparison', () => {
  it('fills A, then B, then replaces the oldest', () => {
    const a = snapshotFrom('o1', 'A', draftA, costFor(draftA))
    const b = snapshotFrom('o2', 'A', draftB, costFor(draftB))
    const c = snapshotFrom('o3', 'A', draftA, costFor(draftA))

    const one = addToComparison([], a)
    expect(one).toHaveLength(1)
    expect(one[0].slot).toBe('A')

    const two = addToComparison(one, b)
    expect(two.map((offer) => offer.slot)).toEqual(['A', 'B'])
    expect(two[1].id).toBe('o2')

    const three = addToComparison(two, c)
    expect(three).toHaveLength(2)
    expect(three[0].id).toBe('o2')
    expect(three[1].id).toBe('o3')
    expect(three.map((offer) => offer.slot)).toEqual(['A', 'B'])
  })
})

describe('compareOffers', () => {
  it('points out that the periods differ', () => {
    const a = snapshotFrom('o1', 'A', draftA, costFor(draftA))
    const b = snapshotFrom('o2', 'B', draftB, costFor(draftB))
    expect(compareOffers(a, b)).toContain('differentPeriods')
    expect(compareOffers(a, b)).toContain('costlier')
  })

  it('marks a comparison with unknown figures as incomplete', () => {
    const a = snapshotFrom('o1', 'A', { ...draftA, totalRepayment: '' }, null)
    const b = snapshotFrom('o2', 'B', draftB, costFor(draftB))
    expect(compareOffers(a, b)).toContain('unknownFigures')
  })

  it('calls out nearly equal cost', () => {
    const a = snapshotFrom('o1', 'A', draftA, costFor(draftA))
    const b = snapshotFrom('o2', 'B', { ...draftA, approvedAmount: '5000', totalRepayment: '5000' }, costFor(draftA))
    expect(compareOffers(a, b)).toContain('similarCost')
  })
})

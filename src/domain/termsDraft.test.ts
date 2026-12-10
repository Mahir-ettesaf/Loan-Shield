import { describe, expect, it } from 'vitest'
import { checkDraft, draftFromTerms, separateAdvance, type TermsDraft } from './termsDraft'
import { extractTerms } from './offerTerms'

const ACCEPTANCE = '৳৫,০০০ লোন। প্রসেসিং ফি ৳৭৫০। ৭ দিনের মধ্যে ৳৫,০০০ ফেরত দিন।'

const base: TermsDraft = {
  approvedAmount: '5000',
  feeAmount: '750',
  feeState: 'deducted',
  totalRepayment: '5000',
  loanDays: '7',
  dueDateText: null,
}

describe('draftFromTerms', () => {
  it('carries the suggested figures over and keeps the fee unclear', () => {
    const draft = draftFromTerms(extractTerms(ACCEPTANCE))
    expect(draft.approvedAmount).toBe('5000')
    expect(draft.feeAmount).toBe('750')
    expect(draft.totalRepayment).toBe('5000')
    expect(draft.loanDays).toBe('7')
    expect(draft.feeState).toBe('unclear')
  })
})

describe('checkDraft', () => {
  it('refuses to build a receipt while the fee state is unclear', () => {
    const check = checkDraft({ ...base, feeState: 'unclear' })
    expect(check.ready).toBe(false)
    expect(check.input).toBeNull()
    expect(check.issues.feeState).toBe('unclearFee')
  })

  it('never treats an unknown fee as zero', () => {
    const check = checkDraft({ ...base, feeState: '' })
    expect(check.input).toBeNull()
  })

  it('subtracts a fee only when the user confirms it is deducted', () => {
    const deducted = checkDraft(base)
    expect(deducted.ready).toBe(true)
    expect(deducted.input).toMatchObject({
      promisedAmount: '5000',
      upfrontDeduction: '750',
      totalRepayment: '5000',
      loanDays: '7',
      feeDeductedFromPromised: true,
    })
  })

  it('keeps a separately paid fee out of the deduction', () => {
    const separate = checkDraft({ ...base, feeState: 'requestedSeparate' })
    expect(separate.input).toMatchObject({ upfrontDeduction: '', feeDeductedFromPromised: false })
    expect(separateAdvance({ ...base, feeState: 'requestedSeparate' })).toBe(750)
  })

  it('reports each missing or invalid field', () => {
    const check = checkDraft({ ...base, approvedAmount: '', loanDays: 'zero' })
    expect(check.issues.approvedAmount).toBe('missing')
    expect(check.issues.loanDays).toBe('invalid')
    expect(check.ready).toBe(false)
  })

  it('asks for an amount when a fee is declared but no figure is given', () => {
    const check = checkDraft({ ...base, feeAmount: '' })
    expect(check.issues.feeAmount).toBe('missing')
  })

  it('accepts Bangla digits typed by the user', () => {
    const check = checkDraft({ ...base, approvedAmount: '৫০০০', feeAmount: '৭৫০', totalRepayment: '৫০০০', loanDays: '৭' })
    expect(check.input).toMatchObject({ promisedAmount: '5000', upfrontDeduction: '750', loanDays: '7' })
  })
})

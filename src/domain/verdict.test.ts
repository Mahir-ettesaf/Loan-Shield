import { describe, expect, it } from 'vitest'
import { analyzeMessage } from './analyzeMessage'
import { EMPTY_LOAN_COST_INPUT, reviewLoanCost } from './loanCost'
import { PERMISSION_IDS, reviewPermissions, type PermissionAnswer, type PermissionId } from './permissions'
import { buildVerdict } from './verdict'

const allNone = Object.fromEntries(
  PERMISSION_IDS.map((id) => [id, 'noneObserved' as PermissionAnswer]),
) as Record<PermissionId, PermissionAnswer>

const showcaseCost = {
  ...EMPTY_LOAN_COST_INPUT,
  promisedAmount: '5000',
  upfrontDeduction: '750',
  totalRepayment: '5000',
  loanDays: '7',
}

const demoText =
  'অভিনন্দন! আপনার ৫,০০০ টাকা লোন অনুমোদিত হয়েছে। কোনো ডকুমেন্ট লাগবে না, ১০০% গ্যারান্টি। তবে লোন ছাড়ার আগে ৭৫০ টাকা প্রসেসিং ফি বিকাশে পাঠান, ১০ মিনিটের মধ্যে।'

describe('overall verdict', () => {
  it('is high for the showcase demo across all three checks', () => {
    const verdict = buildVerdict({
      message: analyzeMessage({ text: demoText, channel: 'whatsapp', lang: 'bn' }),
      permissions: reviewPermissions({ contacts: 'granted', sms: 'granted' }),
      cost: reviewLoanCost(showcaseCost),
    })

    expect(verdict.level).toBe('high')
    expect(verdict.untouched).toBe(false)
  })

  it('is lower only when everything was checked and nothing was found', () => {
    const verdict = buildVerdict({
      message: analyzeMessage({
        text: 'পুরনো গ্রাহকদের জন্য আমাদের নতুন ঋণ সেবা চালু হয়েছে। বিস্তারিত জানতে নিকটস্থ শাখায় যোগাযোগ করুন।',
        channel: 'sms',
        lang: 'bn',
      }),
      permissions: reviewPermissions(allNone),
      cost: reviewLoanCost({
        ...EMPTY_LOAN_COST_INPUT,
        promisedAmount: '10000',
        upfrontDeduction: '0',
        totalRepayment: '10200',
        loanDays: '365',
      }),
    })

    expect(verdict.level).toBe('lower')
    expect(verdict.missing).toHaveLength(0)
  })

  it('holds back "lower risk" and lists what is missing', () => {
    const verdict = buildVerdict({
      message: analyzeMessage({
        text: 'পুরনো গ্রাহকদের জন্য আমাদের নতুন ঋণ সেবা চালু হয়েছে। বিস্তারিত জানতে নিকটস্থ শাখায় যোগাযোগ করুন।',
        channel: 'sms',
        lang: 'bn',
      }),
      permissions: reviewPermissions({}),
      cost: reviewLoanCost(EMPTY_LOAN_COST_INPUT),
    })

    expect(verdict.heldBack).toBe(true)
    expect(verdict.level).toBe('caution')
    expect(verdict.missing.map((item) => item.area)).toEqual(
      expect.arrayContaining(['permissions', 'cost']),
    )
  })

  it('exposes the observed reasons without naming any app or lender', () => {
    const message = analyzeMessage({ text: demoText, channel: 'whatsapp', lang: 'bn' })
    const permissions = reviewPermissions({ contacts: 'granted' })
    const cost = reviewLoanCost(showcaseCost)

    expect(message.findings.map((finding) => finding.id)).toEqual(
      expect.arrayContaining(['upfrontPayment', 'instantApproval', 'urgency']),
    )
    expect(message.channel).toBe('whatsapp')
    expect(permissions.granted).toEqual(['contacts'])
    expect(cost.cashFirstWarning).toBe(true)
  })

  it('is cautious before anything is entered', () => {
    const verdict = buildVerdict({
      message: null,
      permissions: reviewPermissions({}),
      cost: reviewLoanCost(EMPTY_LOAN_COST_INPUT),
    })
    expect(verdict.untouched).toBe(true)
    expect(verdict.level).toBe('caution')
    expect(verdict.missing).toHaveLength(3)
  })
})

import { describe, expect, it } from 'vitest'
import { buildQuestions, extractTerms, formatQuestions, hasTerms } from './offerTerms'

/** The acceptance example from the brief. */
const ACCEPTANCE_BN = '৳৫,০০০ লোন। প্রসেসিং ফি ৳৭৫০। ৭ দিনের মধ্যে ৳৫,০০০ ফেরত দিন।'

describe('extractTerms — Bangla acceptance example', () => {
  const terms = extractTerms(ACCEPTANCE_BN)

  it('reads the approved amount, fee, repayment and period', () => {
    expect(terms.approvedAmount?.value).toBe(5000)
    expect(terms.feeAmount?.value).toBe(750)
    expect(terms.totalRepayment?.value).toBe(5000)
    expect(terms.loanDays?.value).toBe(7)
  })

  it('leaves the fee state unclear when the message never says how it is collected', () => {
    expect(terms.feeState).toBe('unclear')
    expect(terms.ambiguous).toContain('feeState')
  })

  it('keeps the exact source phrase for every value', () => {
    expect(terms.approvedAmount?.evidence).toContain('লোন')
    expect(terms.feeAmount?.evidence).toContain('৭৫০')
    expect(terms.loanDays?.evidence).toBe('৭ দিনের')
  })

  it('reports nothing missing', () => {
    expect(terms.missing).toEqual([])
  })
})

describe('extractTerms — fee states', () => {
  it('reads a deducted fee', () => {
    const terms = extractTerms('৫,০০০ টাকা লোন। প্রসেসিং ফি ৭৫০ টাকা কেটে নেওয়া হবে। ৭ দিনে ৫,০০০ ফেরত।')
    expect(terms.feeState).toBe('deducted')
  })

  it('reads a fee the borrower must send first', () => {
    const terms = extractTerms('লোন ছাড়ার আগে ৭৫০ টাকা ফি বিকাশে পাঠান। ৫,০০০ টাকা লোন, ৭ দিনে ৫,০০০ ফেরত।')
    expect(terms.feeState).toBe('requestedSeparate')
  })

  it('reads an explicit no-fee statement', () => {
    const terms = extractTerms('৫,০০০ টাকা লোন, কোনো ফি নেই। ৭ দিনে ৫,০০০ ফেরত দিতে হবে।')
    expect(terms.feeState).toBe('none')
  })

  it('keeps a bare fee mention unclear', () => {
    const terms = extractTerms('প্রসেসিং ফি ৳৭৫০')
    expect(terms.feeAmount?.value).toBe(750)
    expect(terms.feeState).toBe('unclear')
  })
})

describe('extractTerms — noise stays out of money fields', () => {
  it('ignores phone numbers, OTPs, percentages and unrelated dates', () => {
    const terms = extractTerms(
      'অভিনন্দন! ৫,০০০ টাকা লোন অনুমোদিত। OTP: ৪৫৬৭৮৯ দিন। যোগাযোগ ০১৭১২৩৪৫৬৭৮। সার্ভিস চার্জ ২৫%। ২০২৬ সালের ১৫ জানুয়ারি আবেদন করুন।',
    )
    expect(terms.approvedAmount?.value).toBe(5000)
    expect(terms.feeAmount).toBeNull()
    expect(terms.totalRepayment).toBeNull()
    expect(terms.loanDays).toBeNull()
  })

  it('ignores a one-time code even when it is four digits', () => {
    const terms = extractTerms('৫,০০০ টাকা লোন। আপনার পিন কোড ১২৩৪ পাঠান।')
    expect(terms.approvedAmount?.value).toBe(5000)
    expect(terms.totalRepayment).toBeNull()
  })
})

describe('extractTerms — English and mixed text', () => {
  it('reads an English offer with a deducted fee', () => {
    const terms = extractTerms(
      'Your loan of BDT 5,000 is approved. Processing fee 750 will be deducted. Repay 5,500 within 14 days.',
    )
    expect(terms.approvedAmount?.value).toBe(5000)
    expect(terms.feeAmount?.value).toBe(750)
    expect(terms.totalRepayment?.value).toBe(5500)
    expect(terms.loanDays?.value).toBe(14)
    expect(terms.feeState).toBe('deducted')
  })

  it('reads a mixed Bangla/English message', () => {
    const terms = extractTerms('৳5,000 loan approved. প্রসেসিং ফি ৳750 কেটে নেওয়া হবে। Repay ৳5,000 in 7 days.')
    expect(terms.approvedAmount?.value).toBe(5000)
    expect(terms.feeAmount?.value).toBe(750)
    expect(terms.totalRepayment?.value).toBe(5000)
    expect(terms.loanDays?.value).toBe(7)
  })

  it('converts weeks to days', () => {
    expect(extractTerms('৫,০০০ লোন, ২ সপ্তাহে ফেরত।').loanDays?.value).toBe(14)
  })
})

describe('extractTerms — gaps and conflicts', () => {
  it('flags a due date it cannot convert into days', () => {
    const terms = extractTerms('৫,০০০ টাকা লোন। ১৫ জানুয়ারি ৳৫,০০০ ফেরত দিতে হবে।')
    expect(terms.loanDays).toBeNull()
    expect(terms.dueDateText).not.toBeNull()
    expect(terms.ambiguous).toContain('loanDays')
  })

  it('marks two different repayment figures as a conflict', () => {
    const terms = extractTerms('৫,০০০ লোন। মোট ফেরত ৫,৫০০ টাকা। আবার বলা হচ্ছে ফেরত দিতে হবে ৬,৫০০ টাকা।')
    expect(terms.conflicts).toContain('totalRepayment')
    expect(terms.ambiguous).toContain('totalRepayment')
  })

  it('keeps a repayment below the approved amount flagged', () => {
    const terms = extractTerms('৫,০০০ লোন, ফি ৭৫০ কেটে নেওয়া হবে। ৪,৫০০ ফেরত দিতে হবে।')
    expect(terms.conflicts).toContain('totalRepayment')
  })

  it('reports missing fields instead of inventing them', () => {
    const terms = extractTerms('আপনার লোন অনুমোদিত হয়েছে, বিস্তারিত পরে জানানো হবে।')
    expect(hasTerms(terms)).toBe(false)
    expect(terms.missing).toEqual(['approvedAmount', 'totalRepayment', 'loanDays'])
  })
})

describe('buildQuestions / formatQuestions', () => {
  const terms = extractTerms(ACCEPTANCE_BN)

  it('asks about the fee and the cash in hand while the fee is unclear', () => {
    const ids = buildQuestions(terms).map((question) => question.id)
    expect(ids).toContain('fee')
    expect(ids).toContain('cash')
  })

  it('asks for the period when a date could not be converted', () => {
    const dated = extractTerms('৫,০০০ টাকা লোন। ১৫ জানুয়ারি ফেরত দিতে হবে।')
    expect(buildQuestions(dated).map((question) => question.id)).toContain('when')
  })

  it('never copies phone numbers, codes or message text into the clipboard block', () => {
    const risky = extractTerms(
      '৫,০০০ টাকা লোন। ফোন ০১৭১২৩৪৫৬৭৮, OTP ৪৫৬৭৮৯। প্রসেসিং ফি ৭৫০ টাকা।',
    )
    const text = formatQuestions(buildQuestions(risky), 'bn')
    expect(text).not.toMatch(/০১৭১২৩৪৫৬৭৮/)
    expect(text).not.toMatch(/৪৫৬৭৮৯/)
    expect(text).not.toContain('৫,০০০')
    expect(text.startsWith('ঋণদাতাকে যাচাইয়ের প্রশ্ন:')).toBe(true)
  })

  it('numbers only the chosen questions', () => {
    const chosen = buildQuestions(terms).slice(0, 2)
    const text = formatQuestions(chosen, 'en')
    const lines = text.split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[1].startsWith('1. ')).toBe(true)
    expect(lines[2].startsWith('2. ')).toBe(true)
  })
})

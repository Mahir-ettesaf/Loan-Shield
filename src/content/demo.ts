/**
 * The two examples behind "Try an example".
 *
 * They are deliberately DIFFERENT scenarios and must never be read as one
 * transaction:
 *
 *   MESSAGE_EXAMPLE — a fictional offer that asks for a ৳750 payment as a
 *   separate transfer before the loan is released. It exists to demonstrate
 *   the upfront-payment warning.
 *
 *   COST_EXAMPLE — ৳5,000 approved, ৳750 deducted from that approved amount
 *   before payout, ৳4,250 received, ৳5,000 repaid after 7 days. It exists to
 *   demonstrate the true-cost calculation.
 */

import type { LoanCostInput } from '../domain/loanCost'
import type { ChannelId } from '../domain/messageRules'
import type { Lang } from '../domain/types'

export const MESSAGE_EXAMPLE: Record<Lang, string> = {
  bn: 'অভিনন্দন! আপনার ৫,০০০ টাকা লোন অনুমোদিত হয়েছে। কোনো ডকুমেন্ট লাগবে না, ১০০% গ্যারান্টি। শুধু লোন ছাড়ার আগে ৭৫০ টাকা প্রসেসিং ফি বিকাশে পাঠান, ১০ মিনিটের মধ্যে। বিস্তারিত: WhatsApp 01XXX-XXXXXX',
  en: 'Congratulations! Your ৳5,000 loan is approved. No documents needed, 100% guaranteed. Just send the ৳750 processing fee by bKash before we can release it, within 10 minutes. Details on WhatsApp 01XXX-XXXXXX',
}

export const MESSAGE_EXAMPLE_LABEL: Record<Lang, string> = {
  bn: 'কাল্পনিক বার্তার উদাহরণ',
  en: 'Fictional message example',
}

export const COST_EXAMPLE_LABEL: Record<Lang, string> = {
  bn: 'খরচের উদাহরণ — ফি লোন থেকে কাটা',
  en: 'Cost example — fee deducted from loan',
}

/** Shown wherever both examples are visible, so they are not read as one deal. */
export const EXAMPLES_DIFFER_NOTE: Record<Lang, string> = {
  bn: 'দুটি আলাদা পরিস্থিতি: বার্তার উদাহরণে ফি লোন ছাড়ার আগে আলাদা করে পাঠাতে বলা হয়েছে; খরচের উদাহরণে ফি অনুমোদিত লোনের টাকা থেকেই কেটে নেওয়া হয়েছে।',
  en: 'Two separate scenarios: the message example asks for the fee as a separate payment before the loan is released; in the cost example the fee is deducted from the approved loan itself.',
}

export const MESSAGE_EXAMPLE_CHANNEL: ChannelId = 'whatsapp'

export const COST_EXAMPLE: LoanCostInput = {
  promisedAmount: '5000',
  upfrontDeduction: '750',
  totalRepayment: '5000',
  loanDays: '7',
  feeDeductedFromPromised: true,
}

/** The ৳5,000 scenario as an ordered sequence for display. */
export type CostExampleStepKey = 'approved' | 'deducted' | 'received' | 'repaid'

export const COST_EXAMPLE_STEPS: Array<{ key: CostExampleStepKey; amount: number; days?: number }> = [
  { key: 'approved', amount: 5000 },
  { key: 'deducted', amount: 750 },
  { key: 'received', amount: 4250 },
  { key: 'repaid', amount: 5000, days: 7 },
]

/** Short excerpt used by the hero's compact "example check" card. */
export const HERO_EXAMPLE: Record<Lang, string> = {
  bn: '“ঋণ ছাড়ার আগে ৭৫০ টাকা পাঠান।”',
  en: '“Send ৳750 before we release the loan.”',
}

export const COST_EXAMPLE_STEP_LABEL: Record<CostExampleStepKey, Record<Lang, string>> = {
  approved: { bn: 'অনুমোদিত ঋণ', en: 'Loan approved' },
  deducted: { bn: 'ফি কেটে নেওয়া', en: 'Fee deducted' },
  received: { bn: 'হাতে পাওয়া', en: 'You receive' },
  repaid: { bn: '৭ দিন পরে ফেরত', en: 'Repaid after 7 days' },
}

/**
 * The showcase example used by "Try an example".
 * The message is fictional; the numbers are the ৳5,000 scenario from the
 * product brief (৳750 deducted, ৳5,000 repaid after 7 days).
 */

import type { LoanCostInput } from '../domain/loanCost'
import type { PermissionAnswer, PermissionId } from '../domain/permissions'
import type { ChannelId } from '../domain/messageRules'
import type { Lang } from '../domain/types'

export const DEMO_MESSAGE: Record<Lang, string> = {
  bn: 'অভিনন্দন! আপনার ৫,০০০ টাকা লোন অনুমোদিত হয়েছে। কোনো ডকুমেন্ট লাগবে না, ১০০% গ্যারান্টি। শুধু লোন ছাড়ার আগে ৭৫০ টাকা প্রসেসিং ফি বিকাশে পাঠান, ১০ মিনিটের মধ্যে। বিস্তারিত: WhatsApp 01XXX-XXXXXX',
  en: 'Congratulations! Your ৳5,000 loan is approved. No documents needed, 100% guaranteed. Just send the ৳750 processing fee by bKash before we can release it, within 10 minutes. Details on WhatsApp 01XXX-XXXXXX',
}

export const DEMO_CHANNEL: ChannelId = 'whatsapp'

export const DEMO_COST: LoanCostInput = {
  promisedAmount: '5000',
  upfrontDeduction: '750',
  totalRepayment: '5000',
  loanDays: '7',
  feeDeductedFromPromised: false,
}

export const DEMO_PERMISSIONS: Partial<Record<PermissionId, PermissionAnswer>> = {
  contacts: 'granted',
  sms: 'granted',
  photos: 'granted',
  callLogs: 'granted',
  location: 'noneObserved',
  camera: 'noneObserved',
  microphone: 'noneObserved',
}

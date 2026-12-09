import type { SignalId } from '../domain/messageRules'

/** One short, familiar phrase per signal — shown as a hint in the checklist. */
export const SIGNAL_EXAMPLE: Record<SignalId, { bn: string; en: string }> = {
  upfrontPayment: { bn: 'যেমন: “ফি আগে পাঠান”', en: 'e.g. “send the fee first”' },
  credentialRequest: { bn: 'যেমন: “OTP / পিন দিন”', en: 'e.g. “give us the OTP / PIN”' },
  instantApproval: { bn: 'যেমন: “ডকুমেন্ট ছাড়াই অনুমোদন”', en: 'e.g. “approved without documents”' },
  urgency: { bn: 'যেমন: “মাত্র ১০ মিনিটের মধ্যে”', en: 'e.g. “within 10 minutes”' },
  threat: { bn: 'যেমন: “পরিবারকে জানিয়ে দেওয়া হবে”', en: 'e.g. “we will tell your family”' },
  link: { bn: 'যেমন: “লিংকে ক্লিক করে APK নামান”', en: 'e.g. “click the link to install the APK”' },
}

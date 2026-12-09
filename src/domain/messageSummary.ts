/**
 * Turns detected signals into a short, specific explanation.
 *
 * The wording is Bangla-first and names the phrase that triggered it, so the
 * reader can see exactly what produced the warning. English is a full mirror.
 */

import type { Lang, RiskLevel } from './types'
import type { SignalId } from './messageRules'

export interface SignalCopy {
  label: Record<Lang, string>
  explain: (phrase: string | null, lang: Lang) => string
}

/**
 * Quotes the matched phrase. The manual checklist path has no phrase to quote,
 * so it falls back to a neutral phrase that still reads as a sentence.
 */
const q = (phrase: string | null, lang: Lang): string =>
  phrase ? `“${phrase}”` : lang === 'bn' ? 'এই ধরনের কথা' : 'this kind of wording'

const SIGNAL_COPY: Record<SignalId, SignalCopy> = {
  upfrontPayment: {
    label: { bn: 'আগে টাকা চাওয়া', en: 'Money demanded upfront' },
    explain: (phrase, lang) =>
      lang === 'bn'
        ? `বার্তাটি লোন ছাড়ার আগেই আলাদা করে টাকা পাঠাতে বলছে — ${q(phrase, lang)}। লোন পাওয়ার আগে আলাদা পেমেন্ট চাওয়া ঋণ প্রতারণার সবচেয়ে সাধারণ ধরন। আগে ঋণদাতার অনুমোদন যাচাই করুন, এবং কোনো ফি অনুমোদিত লোনের টাকা থেকেই কাটা হবে কিনা তা লিখিতভাবে নিশ্চিত করুন।`
        : `The message asks you to send money as a separate payment before the loan is released — ${q(phrase, lang)}. Payment before disbursement is the most common form of loan fraud. Verify the lender’s licence first, and get it confirmed in writing that any fee is deducted from the approved loan.`,
  },
  credentialRequest: {
    label: { bn: 'OTP / PIN চাওয়া', en: 'OTP or PIN requested' },
    explain: (phrase, lang) =>
      lang === 'bn'
        ? `বার্তাটি আপনার OTP বা PIN চাইছে ${q(phrase, lang)}। কোনো ব্যাংক, এমএফএস বা অনুমোদিত প্রতিষ্ঠান ফোনে বা চ্যাটে OTP বা PIN কখনো চায় না।`
        : `The message asks for your OTP or PIN ${q(phrase, lang)}. No bank, MFS provider or licensed lender ever asks for an OTP or PIN over a call or a chat.`,
  },
  threat: {
    label: { bn: 'ভয় দেখানো', en: 'Threats' },
    explain: (phrase, lang) =>
      lang === 'bn'
        ? `বার্তায় ভয় দেখানোর ভাষা আছে ${q(phrase, lang)} — ছবি ছড়ানো, পরিবার বা ফোনবুকে যোগাযোগের হুমকি দেওয়া হয়। এটি বেআইনি এবং এটি রিপোর্ট করার মতো বিষয়।`
        : `The message uses threatening language ${q(phrase, lang)} — publishing photos or contacting your family and phonebook. That behaviour is illegal and worth reporting, not repaying under pressure.`,
  },
  instantApproval: {
    label: { bn: 'ডকুমেন্ট ছাড়া / নিশ্চিত অনুমোদন', en: 'No documents / guaranteed approval' },
    explain: (phrase, lang) =>
      lang === 'bn'
        ? `“ডকুমেন্ট ছাড়া”, “কোনো কাগজপত্র নেই” বা “নিশ্চিত অনুমোদন” ধরনের প্রতিশ্রুতি আছে ${q(phrase, lang)}। কোনো বৈধ প্রতিষ্ঠান আয় ও পরিচয় যাচাই ছাড়া ঋণ দেয় না — এই প্রতিশ্রুতি সাধারণত শর্ত লুকানোর কৌশল।`
        : `The offer promises “no documents” or “guaranteed approval” — the wording that matched is ${q(phrase, lang)}. No licensed lender skips identity and income checks; that promise is usually how the real terms get hidden.`,
  },
  urgency: {
    label: { bn: 'সময়ের চাপ', en: 'Time pressure' },
    explain: (phrase, lang) =>
      lang === 'bn'
        ? `বার্তাটি দ্রুত সিদ্ধান্ত নিতে চাপ দিচ্ছে ${q(phrase, lang)}। তাড়াহুড়ো করালে আপনি শর্ত পড়া, দরদাম করা বা ঋণদাতা যাচাই করার সুযোগ হারান — আসল ঋণদাতা তাড়াহুড়ো করায় না।`
        : `The offer pushes you to decide fast — the wording that matched is ${q(phrase, lang)}. Time pressure removes your chance to read the terms, compare lenders or verify anyone, and a real lender does not need to rush you.`,
  },
  link: {
    label: { bn: 'বার্তায় লিংক', en: 'Link in the message' },
    explain: (phrase, lang) =>
      lang === 'bn'
        ? `বার্তায় একটি লিংক আছে ${q(phrase, lang)}। লিংক থাকা একা ঝুঁকির প্রমাণ নয়, তবে এই সাইটটি কখনো কোনো লিংক খোলে না বা যাচাই করে না। অচেনা লিংকে ক্লিক করে APK ইনস্টল করলে আপনার ফোনের তথ্য চলে যেতে পারে।`
        : `The message contains a link ${q(phrase, lang)}. A link on its own is not proof of risk, but this site never opens or verifies one. Installing an APK from an unfamiliar link can hand over your phone's data.`,
  },
}

export const signalLabel = (id: SignalId, lang: Lang): string => SIGNAL_COPY[id].label[lang]

export const signalExplanation = (id: SignalId, phrase: string | null, lang: Lang): string =>
  SIGNAL_COPY[id].explain(phrase, lang)

const LIMITS: Record<Lang, string> = {
  bn: 'মনে রাখুন: এই ফলাফল শুধু দেখা যাওয়া সংকেতের ওপর নির্ভর করে। এটি কোনো ঋণদাতাকে যাচাই করতে পারে না এবং নিরাপত্তার নিশ্চয়তা দেয় না।',
  en: 'Remember: this result reflects observed signals only. It cannot verify a lender and it does not guarantee safety.',
}

const CLOSING: Record<RiskLevel, Record<Lang, string>> = {
  high: {
    bn: 'টাকা পাঠাবেন না, অ্যাপ ইনস্টল করবেন না। আগে ঋণদাতাটি বাংলাদেশ ব্যাংকের অনুমোদিত তালিকায় আছে কিনা নিজে যাচাই করুন এবং সব লেনদেনের স্ক্রিনশট ও রসিদ রেখে দিন।',
    en: 'Do not send money and do not install the app. First verify the lender against Bangladesh Bank’s list of licensed institutions, and keep screenshots and receipts of every payment.',
  },
  caution: {
    bn: 'টাকা পাঠানোর আগে নিজে ঋণদাতাটি যাচাই করুন — প্রতিষ্ঠানের নাম, অনুমোদন নম্বর ও হেল্পলাইন দেখুন, এবং সব লেনদেনের রসিদ রাখুন।',
    en: 'Verify the lender yourself before sending anything — check the institution’s name, licence and helpline, and keep a receipt for every payment.',
  },
  lower: {
    bn: 'শোনানো ভালো লাগলেও নিজে যাচাই ছাড়া সিদ্ধান্ত নেবেন না — শর্ত লিখিতভাবে নিন এবং শুরুর দিকে ছোট অঙ্কে থাকুন।',
    en: 'Even when nothing looks wrong, take the terms in writing and keep early amounts small — no tool can replace your own check.',
  },
}

const NO_SIGNAL: Record<Lang, string> = {
  bn: 'প্রদত্ত লেখায় আমাদের পরিচিত ঝুঁকির সংকেত মেলেনি। এটি নিরাপত্তার নিশ্চয়তা নয় — ঋণদাতার অনুমোদন ও শর্ত নিজে যাচাই করুন।',
  en: 'We did not match any known warning phrase in the text you provided. That is not a guarantee of safety — still verify the lender’s licence and terms yourself.',
}

const TOO_SHORT: Record<Lang, string> = {
  bn: 'লেখাটি খুব ছোট, তাই সিদ্ধান্ত দেওয়ার মতো যথেষ্ট তথ্য নেই।',
  en: 'The text is too short to judge anything from.',
}

export interface SummaryFinding {
  id: SignalId
  weight: number
  phrases: string[]
}

/**
 * Builds the short response shown under the message box.
 * At most two explanations are used so the answer stays readable on a phone.
 */
export function buildMessageSummary(
  findings: SummaryFinding[],
  level: RiskLevel,
  insufficientInfo: boolean,
  lang: Lang,
): string {
  const ranked = [...findings].sort((a, b) => b.weight - a.weight)
  const parts: string[] = []

  if (ranked.length === 0) {
    parts.push(insufficientInfo ? TOO_SHORT[lang] : NO_SIGNAL[lang])
    parts.push(LIMITS[lang])
    return parts.join(' ')
  }

  // Prefer the two heaviest distinct signals; a bare link is only narrated
  // when nothing more serious was found.
  const chosen = ranked.slice(0, 2)
  for (const finding of chosen) {
    parts.push(signalExplanation(finding.id, finding.phrases[0] ?? null, lang))
  }

  // When a serious signal was found, the specific explanation stands on its
  // own; the "too short" caveat would only dilute it.
  if (insufficientInfo && level !== 'high') parts.push(TOO_SHORT[lang])
  parts.push(CLOSING[level][lang])
  parts.push(LIMITS[lang])
  return parts.join(' ')
}

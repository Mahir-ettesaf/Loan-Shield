/**
 * Turns offer text into reviewable loan terms.
 *
 * One extraction path serves pasted text and confirmed screenshot text, so
 * both inputs behave identically. Nothing is guessed: a value is only
 * suggested when a phrase supports it, and a fee stays "unclear" until the
 * person says how it is collected.
 */

import { parseNumericInput, toEnglishDigits } from './digits'

export type TermField = 'approvedAmount' | 'feeAmount' | 'totalRepayment' | 'loanDays'

/** How the fee is collected — the point this product refuses to guess. */
export type FeeState = 'deducted' | 'requestedSeparate' | 'none' | 'unclear'

export type ReviewField = TermField | 'feeState'

export interface TermSuggestion {
  field: TermField
  /** Numeric value in taka, or days for loanDays. */
  value: number
  /** The exact phrase from the message that supports this value. */
  evidence: string
}

export interface TermsExtraction {
  approvedAmount: TermSuggestion | null
  feeAmount: TermSuggestion | null
  totalRepayment: TermSuggestion | null
  loanDays: TermSuggestion | null
  feeState: FeeState
  /** Phrase that decided the fee state, when there is one. */
  feeStateEvidence: string | null
  /** An explicit due date that cannot be turned into days safely. */
  dueDateText: string | null
  /** Fields with two or more different values in the message. */
  conflicts: TermField[]
  /** Fields the person has to decide or correct. */
  ambiguous: ReviewField[]
  missing: TermField[]
}

interface Token {
  kind: 'money' | 'phone' | 'code' | 'percent' | 'date' | 'duration'
  value: number
  raw: string
  start: number
  end: number
  hasMoneyCue: boolean
}

const NUMBER_RE = /[০-৯0-9][০-৯0-9,.\u0964]*/g

const MONTH_WORDS =
  /(জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর|january|february|march|april|may|june|july|august|september|october|november|december|তারিখ|due date|deadline)/i

const PHONE_WORDS =
  /(মোবাইল|নম্বর|ফোন|phone|call|যোগাযোগ|whatsapp|হোয়াটসঅ্যাপ|bkash|বিকাশ|নগদ|nagad)/i
const CODE_WORDS = /(otp|ওটিপি|কোড|code|pin|পিন|ভেরিফিকেশন|verification)/i

const APPROVE_WORDS =
  /(অনুমোদিত|অনুমোদন|মঞ্জুর|লোন|ঋণ|পাবেন|approved|approve|sanction|loan|granted|eligible)/i
const FEE_WORDS =
  /(ফি|ফী|চার্জ|fee|charge|commission|কমিশন|সার্ভিস|service|advance\s*(?:fee|payment))/i
const REPAY_WORDS =
  /(ফেরত|পরিশোধ|শোধ|ফেরত দিতে|repay|return|pay back|payback|settle|repayment)/i
const TERM_WORDS = /(দিন|দিনে|দিনের|সপ্তাহ|মাস|তারিখ|মধ্যে|সময়ে|days?|weeks?|months?|date|within|due)/i

const NO_FEE_WORDS =
  /(কোনো\s*ফি\s*নেই|ফি\s*নেই|কোনো\s*চার্জ\s*নেই|চার্জ\s*নেই|ফি\s*ছাড়া|no\s*fee|zero\s*fee|no\s*charge|fee[-\s]?free)/i
const DEDUCT_WORDS =
  /(কেটে|কাটা|কেটে\s*নেবে|কেটে\s*নেওয়া|বাদ\s*দিয়ে|deduct|deducted|withheld|net\s*of)/i
const SEPARATE_WORDS =
  /(আগে\s*পাঠান|আগে\s*পাঠাতে|আগে\s*দিতে|আগে\s*জমা|আগে\s*পরিশোধ|পাঠান|জমা\s*দিন|send|deposit|transfer|advance|upfront|আগাম|আগেই|নিতে\s*হবে)/i

/** Splits on Bangla/English sentence marks, keeping each chunk's offset. */
function splitSentences(text: string): Array<{ text: string; start: number }> {
  const chunks: Array<{ text: string; start: number }> = []
  let start = 0
  const push = (end: number) => {
    const chunk = text.slice(start, end)
    if (chunk.trim() !== '') chunks.push({ text: chunk, start })
    start = end
  }
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (char === '।' || char === '\n' || char === '!' || char === '?' || char === ';') {
      push(i + 1)
      continue
    }
    // A full stop ends a sentence only when it is not part of a number (5.5).
    if (char === '.' && !/[0-9০-৯]/.test(text[i - 1] ?? '') && !/[0-9০-৯]/.test(text[i + 1] ?? '')) {
      push(i + 1)
    }
  }
  if (start < text.length) push(text.length)
  return chunks
}

function digitsOf(raw: string): string {
  return toEnglishDigits(raw).replace(/[^\d]/g, '')
}

/**
 * Finds numbers and decides whether each one can be money. Phone numbers,
 * one-time codes, percentages and dates are recognised so they never land in
 * a taka field.
 */
function scanTokens(text: string): Token[] {
  const tokens: Token[] = []
  NUMBER_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = NUMBER_RE.exec(text)) !== null) {
    const raw = match[0].replace(/[.\u0964]+$/, '')
    if (raw === '') continue
    const start = match.index
    const end = start + raw.length
    const value = parseNumericInput(raw)
    if (value === null) continue
    const before = text.slice(Math.max(0, start - 22), start)
    const after = text.slice(end, Math.min(text.length, end + 14))
    const digits = digitsOf(raw)
    const hasMoneyCue = /(৳|টাকা|taka|tk\b|bdt|\/-)/i.test(before + ' ' + after)

    let kind: Token['kind'] = 'money'
    if (/^[০-৯0-9]{1,2}[/-][০-৯0-9]{1,2}([/-][০-৯0-9]{2,4})?$/.test(raw) || MONTH_WORDS.test(after)) {
      kind = 'date'
    } else if (/^\s*(%|শতাংশ|percent)/i.test(after)) {
      kind = 'percent'
    } else if (CODE_WORDS.test(before)) {
      kind = 'code'
    } else if (PHONE_WORDS.test(before) && digits.length >= 6) {
      kind = 'phone'
    } else if (digits.length >= 10) {
      kind = 'phone'
    } else if (/^\s*(দিন|দিনে|দিনের|সপ্তাহ|মাস|days?|weeks?|months?)/i.test(after)) {
      // “৭ দিন” is a period, never a taka amount.
      kind = 'duration'
    }

    tokens.push({ kind, value, raw, start, end, hasMoneyCue })
  }
  return tokens
}

type SentenceType = 'fee' | 'repay' | 'approve' | 'term' | 'other'

/** One job per sentence: fee wins over repayment, which wins over approval. */
function sentenceType(sentence: string): SentenceType {
  if (FEE_WORDS.test(sentence)) return 'fee'
  if (REPAY_WORDS.test(sentence)) return 'repay'
  if (APPROVE_WORDS.test(sentence)) return 'approve'
  if (TERM_WORDS.test(sentence)) return 'term'
  return 'other'
}

interface SentenceInfo {
  text: string
  start: number
  type: SentenceType
  amounts: Token[]
}

function readSentences(text: string, tokens: Token[]): SentenceInfo[] {
  return splitSentences(text).map((sentence) => {
    const end = sentence.start + sentence.text.length
    const inSentence = tokens.filter(
      (token) => token.kind === 'money' && token.start >= sentence.start && token.start < end,
    )
    const withCue = inSentence.filter((token) => token.hasMoneyCue)
    return {
      text: sentence.text,
      start: sentence.start,
      type: sentenceType(sentence.text),
      amounts: withCue.length > 0 ? withCue : inSentence,
    }
  })
}

function evidenceFrom(sentence: SentenceInfo, token: Token): string {
  const line = sentence.text.trim()
  if (line.length <= 96) return line
  const from = token.start - sentence.start
  const to = from + token.raw.length
  return sentence.text.slice(Math.max(0, from - 26), Math.min(sentence.text.length, to + 26)).trim()
}

function suggestion(
  field: TermField,
  sentence: SentenceInfo | undefined,
  token: Token | undefined,
): TermSuggestion | null {
  if (!sentence || !token) return null
  return { field, value: token.value, evidence: evidenceFrom(sentence, token) }
}

function pickDays(text: string): TermSuggestion | null {
  const re = /(?<![০-৯0-9])([০-৯0-9]{1,3})\s*(দিনের|দিনে|দিন|দিনությ|days?|সপ্তাহ|weeks?|মাস|months?)/gi
  let match: RegExpExecArray | null
  while ((match = re.exec(text)) !== null) {
    const count = parseNumericInput(match[1])
    if (count === null || count <= 0 || count > 3650) continue
    const unit = match[2].toLowerCase()
    const multiplier = /সপ্তাহ|week/.test(unit) ? 7 : /মাস|month/.test(unit) ? 30 : 1
    const days = Math.round(count * multiplier)
    if (days > 3650) continue
    return { field: 'loanDays', value: days, evidence: match[0].trim() }
  }
  return null
}

function feeStateFrom(
  text: string,
  fee: TermSuggestion | null,
): { state: FeeState; evidence: string | null } {
  const sentences = splitSentences(text)
  if (NO_FEE_WORDS.test(text)) {
    const sentence = sentences.find((item) => NO_FEE_WORDS.test(item.text))
    return { state: 'none', evidence: sentence?.text.trim() ?? null }
  }
  const feeSentences = sentences.filter((sentence) => FEE_WORDS.test(sentence.text))
  const deducted = feeSentences.find((sentence) => DEDUCT_WORDS.test(sentence.text))
  if (deducted) return { state: 'deducted', evidence: deducted.text.trim() }

  const separate = feeSentences.find((sentence) => SEPARATE_WORDS.test(sentence.text))
  if (separate) return { state: 'requestedSeparate', evidence: separate.text.trim() }

  const mention = feeSentences[0] ?? null
  if (!fee && !mention) return { state: 'unclear', evidence: null }
  return { state: 'unclear', evidence: mention?.text.trim() ?? null }
}

/** Main entry: text in, reviewable terms out. */
export function extractTerms(input: string): TermsExtraction {
  const text = (input ?? '').trim()
  const tokens = scanTokens(text)
  const sentences = readSentences(text, tokens)

  const feeSentences = sentences.filter((sentence) => sentence.type === 'fee' && sentence.amounts.length > 0)
  // A fee is normally the smaller figure when a loan amount shares the sentence.
  const feeToken = feeSentences
    .flatMap((sentence) => sentence.amounts)
    .reduce<Token | undefined>((smallest, token) => (!smallest || token.value < smallest.value ? token : smallest), undefined)
  const feeSentence = sentences.find((sentence) => feeToken && sentence.amounts.includes(feeToken))
  const feeAmount = suggestion('feeAmount', feeSentence, feeToken)

  let approveSentences = sentences.filter(
    (sentence) => sentence.type === 'approve' && sentence.amounts.length > 0,
  )
  let approvedToken: Token | undefined
  if (approveSentences.length > 0) {
    approvedToken = approveSentences
      .flatMap((sentence) => sentence.amounts)
      .reduce((a, b) => (b.value > a.value ? b : a))
  } else {
    // Fallback: an approving word anywhere, minus the fee figure.
    approveSentences = sentences.filter(
      (sentence) => APPROVE_WORDS.test(sentence.text) && sentence.amounts.some((t) => t.value !== feeAmount?.value),
    )
    const options = approveSentences
      .flatMap((sentence) => sentence.amounts)
      .filter((token) => token.value !== feeAmount?.value)
    approvedToken = options.length > 0 ? options.reduce((a, b) => (b.value > a.value ? b : a)) : undefined
  }
  const approvedSentence = sentences.find((sentence) => approvedToken && sentence.amounts.includes(approvedToken))
  const approvedAmount = suggestion('approvedAmount', approvedSentence, approvedToken)

  const repaySentences = sentences.filter((sentence) => sentence.type === 'repay' && sentence.amounts.length > 0)
  const repayToken = repaySentences[0]?.amounts[0]
  const totalRepayment = suggestion('totalRepayment', repaySentences[0], repayToken)

  const loanDays = pickDays(text)
  const { state: feeState, evidence: feeStateEvidence } = feeStateFrom(text, feeAmount)

  const conflicts: TermField[] = []
  const approveValues = [
    ...new Set(approveSentences.filter((s) => s.type === 'approve').flatMap((s) => s.amounts.map((t) => t.value))),
  ]
  if (approveValues.length > 1) conflicts.push('approvedAmount')
  const feeValues = [...new Set(feeSentences.flatMap((s) => s.amounts.map((t) => t.value)))]
  if (feeValues.length > 1) conflicts.push('feeAmount')
  const repayValues = [...new Set(repaySentences.flatMap((s) => s.amounts.map((t) => t.value)))]
  if (repayValues.length > 1) conflicts.push('totalRepayment')

  if (
    approvedAmount &&
    totalRepayment &&
    totalRepayment.value < approvedAmount.value &&
    feeState === 'deducted' &&
    !conflicts.includes('totalRepayment')
  ) {
    conflicts.push('totalRepayment')
  }

  const dueDateText =
    loanDays === null && MONTH_WORDS.test(text) ? (MONTH_WORDS.exec(text)?.[0] ?? null) : null

  const missing: TermField[] = []
  if (!approvedAmount) missing.push('approvedAmount')
  if (!totalRepayment) missing.push('totalRepayment')
  if (!loanDays && !dueDateText) missing.push('loanDays')

  const ambiguous: ReviewField[] = []
  if (feeState === 'unclear') ambiguous.push('feeState')
  if (dueDateText && !loanDays) ambiguous.push('loanDays')
  for (const field of conflicts) if (!ambiguous.includes(field)) ambiguous.push(field)

  return {
    approvedAmount,
    feeAmount,
    totalRepayment,
    loanDays,
    feeState,
    feeStateEvidence,
    dueDateText,
    conflicts,
    ambiguous,
    missing,
  }
}

/** True when the message carries at least one reviewable number. */
export function hasTerms(terms: TermsExtraction): boolean {
  return Boolean(terms.approvedAmount || terms.feeAmount || terms.totalRepayment || terms.loanDays)
}

export interface Question {
  id: string
  bn: string
  en: string
}

/**
 * Questions for the lender, built from what is missing or ambiguous.
 * Deliberately generic: no message text, amounts, phone numbers, names or
 * codes are ever copied out of this app.
 */
export function buildQuestions(terms: TermsExtraction): Question[] {
  const questions: Question[] = []
  const push = (id: string, bn: string, en: string) => {
    if (!questions.some((item) => item.id === id)) questions.push({ id, bn, en })
  }

  if (!terms.approvedAmount) {
    push(
      'approved',
      'আমার অনুমোদিত ঋণের পরিমাণ কত, এবং সেটি লিখিতভাবে কোথায় দেখতে পাব?',
      'What is my approved loan amount, and where can I see it in writing?',
    )
  }
  if (terms.feeState === 'unclear') {
    push(
      'fee',
      'প্রসেসিং ফি-টি অনুমোদিত লোন থেকে কাটা হবে, নাকি আলাদা করে পাঠাতে হবে?',
      'Is the processing fee deducted from the approved loan, or do I have to pay it separately?',
    )
    push(
      'cash',
      'লোন ছাড়ার পর আমি হাতে ঠিক কত টাকা পাব?',
      'Exactly how much cash will I receive after the loan is released?',
    )
  }
  if (!terms.totalRepayment) {
    push(
      'repay',
      'মোট কত টাকা ফেরত দিতে হবে — সব ফি ও সুদ ধরে?',
      'How much do I have to repay in total, including every fee and interest?',
    )
  }
  if (!terms.loanDays) {
    push(
      'when',
      'আমাকে ঠিক কত দিনের মধ্যে ফেরত দিতে হবে, এবং শেষ তারিখ কোনটি?',
      'Exactly how many days do I have to repay, and what is the last date?',
    )
  }
  if (terms.conflicts.length > 0) {
    push(
      'conflict',
      'আপনার পাঠানো তথ্যে একই বিষয়ে আলাদা আলাদা অঙ্ক আছে — কোনটি সঠিক?',
      'Your message gives different figures for the same thing — which one is correct?',
    )
  }
  if (terms.feeState === 'requestedSeparate') {
    push(
      'separate',
      'ফি আলাদা করে পাঠানোর পর যদি লোন না পাই, টাকা কীভাবে ফেরত পাব — লিখিতভাবে জানান।',
      'If I pay the fee separately and the loan is not released, how do I get that money back — in writing?',
    )
  }

  push(
    'written',
    'সব শর্ত, সব ফি এবং ফেরতের শেষ তারিখ লিখিতভাবে (মেসেজে) পাঠান।',
    'Send every term, every fee and the final repayment date in writing (in a message).',
  )

  return questions
}

/** Plain-text block for the clipboard: only the chosen questions. */
export function formatQuestions(chosen: Question[], lang: 'bn' | 'en'): string {
  const header = lang === 'bn' ? 'ঋণদাতাকে যাচাইয়ের প্রশ্ন:' : 'Questions to ask the lender:'
  const body = chosen.map(
    (question, index) => `${index + 1}. ${lang === 'bn' ? question.bn : question.en}`,
  )
  return [header, ...body].join('\n')
}

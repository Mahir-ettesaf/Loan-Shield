/**
 * Local message analysis.
 *
 * Input: the pasted text, the channel it arrived through (context only), and
 * any manual checklist ticks. Output: observed signals, a score, a traffic
 * light and a short explanation. No network calls, no link following, no
 * storage. A URL in the text is only ever read as characters.
 */

import { atLeast, type Lang, type RiskLevel } from './types'
import {
  CAUTION_THRESHOLD,
  HIGH_THRESHOLD,
  MIN_WORDS_FOR_LOWER_RISK,
  NEGATION_AFTER,
  NEGATION_BEFORE,
  NEGATION_PARTICLE,
  SIGNAL_RULES,
  type ChannelId,
  type SignalId,
} from './messageRules'
import { buildMessageSummary, type SummaryFinding } from './messageSummary'

export interface SignalMatch {
  phrase: string
  start: number
  end: number
}

export interface SignalFinding {
  id: SignalId
  weight: number
  matches: SignalMatch[]
}

export interface HighlightRange {
  start: number
  end: number
}

export interface MessageAnalysis {
  /** True when there is any message text to work with. */
  hasText: boolean
  /** True when the user supplied text, a channel, or checklist answers. */
  hasInput: boolean
  wordCount: number
  score: number
  level: RiskLevel | null
  findings: SignalFinding[]
  /** Context only: shown to the reader, never scored. */
  channel: ChannelId | null
  /** Signals whose only matches were cancelled by negation (“… নেই”). */
  negated: SignalId[]
  insufficientInfo: boolean
  summary: string
  /** Non-overlapping character ranges to highlight in the original text. */
  highlights: HighlightRange[]
}

export interface AnalyzeMessageInput {
  text: string
  channel?: ChannelId | null
  /** Signals confirmed from the manual checklist (no phrases attached). */
  checklist?: SignalId[]
  lang?: Lang
}

const NEGATION_WINDOW_BEFORE = 60
const NEGATION_WINDOW_AFTER = 30

/**
 * Negation only reaches inside one clause. Without this, “no documents!” in
 * the previous sentence would cancel “processing fee” in the next one.
 */
const CLAUSE_BREAK = /[.!?,;:।\n]/

function findAll(text: string, pattern: RegExp): SignalMatch[] {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  const scanner = new RegExp(pattern.source, flags)
  const matches: SignalMatch[] = []
  let hit: RegExpExecArray | null
  while ((hit = scanner.exec(text)) !== null) {
    const phrase = hit[0].trim()
    if (phrase) {
      const start = hit.index
      matches.push({ phrase, start, end: start + hit[0].length })
    }
    if (hit[0].length === 0) scanner.lastIndex += 1
    if (matches.length > 12) break
  }
  return matches
}

/**
 * True when the words around a match cancel it: “no guarantee”, “never ask for
 * your PIN”, “গ্যারান্টি নেই”. The matched phrase itself is never inspected,
 * so “no documents” and “ডকুমেন্ট ছাড়া” still count as the offer they are.
 */
export function isNegated(text: string, match: SignalMatch): boolean {
  const beforeSlice = text.slice(Math.max(0, match.start - NEGATION_WINDOW_BEFORE), match.start)
  const afterSlice = text.slice(match.end, Math.min(text.length, match.end + NEGATION_WINDOW_AFTER))

  const beforeParts = beforeSlice.split(CLAUSE_BREAK)
  const before = beforeParts[beforeParts.length - 1]
  const after = afterSlice.split(CLAUSE_BREAK)[0]

  if (NEGATION_AFTER.test(after)) return true
  if (NEGATION_BEFORE.test(before)) return true

  const clause = `${before} ${after}`
  if (/কখনো(?:ও|ই)?/.test(clause) && NEGATION_PARTICLE.test(clause)) return true

  return false
}

function mergeRanges(ranges: HighlightRange[]): HighlightRange[] {
  const sorted = [...ranges].sort((a, b) => a.start - b.start || a.end - b.end)
  const merged: HighlightRange[] = []
  for (const range of sorted) {
    const last = merged[merged.length - 1]
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end)
    } else {
      merged.push({ ...range })
    }
  }
  return merged
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function analyzeMessage(input: AnalyzeMessageInput): MessageAnalysis {
  const text = input.text ?? ''
  const channel = input.channel ?? null
  const checklist = input.checklist ?? []
  const lang = input.lang ?? 'bn'

  const wordCount = countWords(text)
  const findings: SignalFinding[] = []
  const negated: SignalId[] = []
  const highlights: HighlightRange[] = []

  for (const rule of SIGNAL_RULES) {
    if (checklist.includes(rule.id)) {
      findings.push({ id: rule.id, weight: rule.weight, matches: [] })
      continue
    }
    if (wordCount === 0) continue

    const raw: SignalMatch[] = []
    for (const pattern of rule.patterns) {
      for (const match of findAll(text, pattern)) {
        if (!raw.some((seen) => seen.start === match.start && seen.end === match.end)) {
          raw.push(match)
        }
      }
    }

    const kept = raw.filter((match) => !isNegated(text, match))

    if (kept.length > 0) {
      findings.push({ id: rule.id, weight: rule.weight, matches: kept })
      highlights.push(...kept.map(({ start, end }) => ({ start, end })))
    } else if (raw.length > 0) {
      negated.push(rule.id)
    }
  }

  const hasInput = wordCount > 0 || channel !== null || checklist.length > 0
  // The channel is context: it adds nothing to the score.
  const score = findings.reduce((total, finding) => total + finding.weight, 0)

  const insufficientInfo = wordCount < MIN_WORDS_FOR_LOWER_RISK && checklist.length === 0
  let level: RiskLevel | null = null
  if (hasInput) {
    if (score >= HIGH_THRESHOLD) level = 'high'
    else if (score >= CAUTION_THRESHOLD) level = 'caution'
    else level = 'lower'

    // Too little text to stand behind: never report lower risk.
    if (insufficientInfo) level = atLeast(level, 'caution')
  }

  const summaryFindings: SummaryFinding[] = findings.map((finding) => ({
    id: finding.id,
    weight: finding.weight,
    phrases: finding.matches.map((match) => match.phrase),
  }))

  const summary = hasInput
    ? buildMessageSummary(summaryFindings, level ?? 'caution', insufficientInfo, lang)
    : ''

  return {
    hasText: wordCount > 0,
    hasInput,
    wordCount,
    score,
    level,
    findings,
    channel,
    negated,
    insufficientInfo,
    summary,
    highlights: mergeRanges(highlights),
  }
}

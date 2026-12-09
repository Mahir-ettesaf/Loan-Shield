/**
 * Local message analysis.
 *
 * Input: the pasted text, the channel it arrived through, and any manual
 * checklist ticks. Output: observed signals, a score, a traffic light and a
 * short explanation. No network calls, no link following, no storage.
 */

import { atLeast, type Lang, type RiskLevel } from './types'
import {
  CAUTION_THRESHOLD,
  CHANNEL_RULES,
  HIGH_THRESHOLD,
  MIN_WORDS_FOR_LOWER_RISK,
  SIGNAL_RULES,
  channelWeight,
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
  channel: ChannelId | null
  channelScore: number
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
  const highlights: HighlightRange[] = []

  for (const rule of SIGNAL_RULES) {
    if (checklist.includes(rule.id)) {
      findings.push({ id: rule.id, weight: rule.weight, matches: [] })
      continue
    }
    if (wordCount === 0) continue

    const matches: SignalMatch[] = []
    for (const pattern of rule.patterns) {
      for (const match of findAll(text, pattern)) {
        if (!matches.some((seen) => seen.start === match.start && seen.end === match.end)) {
          matches.push(match)
        }
      }
    }

    if (matches.length > 0) {
      findings.push({ id: rule.id, weight: rule.weight, matches })
      highlights.push(...matches.map(({ start, end }) => ({ start, end })))
    }
  }

  const hasInput = wordCount > 0 || channel !== null || checklist.length > 0
  const signalScore = findings.reduce((total, finding) => total + finding.weight, 0)
  const channelScore = channel ? channelWeight(channel) : 0
  const score = signalScore + channelScore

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
    channelScore,
    insufficientInfo,
    summary,
    highlights: mergeRanges(highlights),
  }
}

/** True when the channel alone is a reason worth listing in the result. */
export function channelIsReason(channel: ChannelId | null): boolean {
  if (!channel) return false
  return channelWeight(channel) >= CAUTION_THRESHOLD - 10
}

export function channelWeightOf(channel: ChannelId): number {
  return CHANNEL_RULES.find((rule) => rule.id === channel)?.weight ?? 0
}

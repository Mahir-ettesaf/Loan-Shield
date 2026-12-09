/** Shared domain types for Loan Shield. */

export type Lang = 'bn' | 'en'

/**
 * Three traffic-light outcomes the product promises.
 * `lower` is deliberately worded "Lower Observed Risk", never "safe".
 */
export type RiskLevel = 'lower' | 'caution' | 'high'

export const LEVEL_RANK: Record<RiskLevel, number> = {
  lower: 0,
  caution: 1,
  high: 2,
}

/** Highest level wins. `null` entries are ignored (area not assessed). */
export function worstLevel(...levels: Array<RiskLevel | null | undefined>): RiskLevel | null {
  let result: RiskLevel | null = null
  for (const level of levels) {
    if (!level) continue
    if (result === null || LEVEL_RANK[level] > LEVEL_RANK[result]) result = level
  }
  return result
}

export function atLeast(level: RiskLevel, floor: RiskLevel): RiskLevel {
  return LEVEL_RANK[level] >= LEVEL_RANK[floor] ? level : floor
}

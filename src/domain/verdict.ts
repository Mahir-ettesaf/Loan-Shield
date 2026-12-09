/**
 * Combines the three checks into one traffic light.
 *
 * Rules:
 *  - the worst area wins;
 *  - anything unknown is listed as missing information, separately;
 *  - and "Lower Observed Risk" is never shown while information is missing.
 */

import { worstLevel, type RiskLevel } from './types'
import type { MessageAnalysis } from './analyzeMessage'
import type { PermissionReview } from './permissions'
import type { LoanCostResult } from './loanCost'

export type MissingArea = 'message' | 'permissions' | 'cost'

export interface MissingItem {
  area: MissingArea
  /** Field name or reason key, resolved to text by the UI. */
  key: string
}

export interface OverallVerdict {
  level: RiskLevel
  areas: Record<MissingArea, RiskLevel | null>
  missing: MissingItem[]
  /** True when a Lower Observed Risk would have been shown but information is missing. */
  heldBack: boolean
  /** True when nothing at all has been entered. */
  untouched: boolean
}

export interface VerdictInput {
  message: MessageAnalysis | null
  permissions: PermissionReview
  cost: LoanCostResult
}

export function buildVerdict({ message, permissions, cost }: VerdictInput): OverallVerdict {
  const missing: MissingItem[] = []

  if (!message?.hasInput) {
    missing.push({ area: 'message', key: 'notChecked' })
  } else if (message.insufficientInfo) {
    missing.push({ area: 'message', key: 'tooShort' })
  }

  if (permissions.status === 'unanswered') {
    missing.push({ area: 'permissions', key: 'notChecked' })
  } else if (permissions.status === 'unknownOnly') {
    missing.push({ area: 'permissions', key: 'unknownOnly' })
  } else if (permissions.unknown.length > 0) {
    missing.push({ area: 'permissions', key: 'partial' })
  }

  if (!cost.hasInput) {
    missing.push({ area: 'cost', key: 'notChecked' })
  } else if (!cost.ok) {
    for (const field of cost.missing) missing.push({ area: 'cost', key: field })
    for (const field of Object.keys(cost.errors)) missing.push({ area: 'cost', key: field })
  }

  const areas: Record<MissingArea, RiskLevel | null> = {
    message: message?.hasInput ? message.level : null,
    permissions: permissions.level,
    cost: cost.level,
  }

  const worst = worstLevel(areas.message, areas.permissions, areas.cost)
  const untouched = !message?.hasInput && !permissions.touched && !cost.hasInput

  const heldBack = worst === 'lower' && missing.length > 0
  const level: RiskLevel = heldBack ? 'caution' : (worst ?? 'caution')

  return { level, areas, missing, heldBack, untouched }
}

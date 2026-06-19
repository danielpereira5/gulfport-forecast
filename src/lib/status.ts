/**
 * Shared status comparison — used whenever multiple metrics combine into one result.
 * Rule: worst metric wins (NO-GO > IFFY > GO).
 */
import type { DayStatus } from './types'

export const STATUS_RANK: Record<DayStatus, number> = {
  GO: 0,
  IFFY: 1,
  'NO-GO': 2,
}

export function worstStatus(statuses: DayStatus[]): DayStatus {
  return statuses.reduce<DayStatus>(
    (worst, current) =>
      STATUS_RANK[current] > STATUS_RANK[worst] ? current : worst,
    'GO',
  )
}

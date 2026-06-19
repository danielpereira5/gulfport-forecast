/**
  Turns hourly statuses into time ranges for the UI.
 *
 * Ex:
 *   "No-Go conditions at 2 PM."
 *   "Iffy conditions start at 11 AM and continue until 1 PM."
 */
import type { DayStatus, HourlyEvaluation } from './types'

interface TimeRange {
  startLabel: string
  endLabel: string
}

function groupHourlyRanges(
  hourly: HourlyEvaluation[],
  status: Extract<DayStatus, 'IFFY' | 'NO-GO'>,
): TimeRange[] {
  const ranges: TimeRange[] = []
  let current: TimeRange | null = null

  for (const hour of hourly) {
    if (hour.status !== status) {
      if (current) {
        ranges.push(current)
        current = null
      }
      continue
    }

    if (!current) {
      current = { startLabel: hour.hourLabel, endLabel: hour.hourLabel }
    } else {
      current.endLabel = hour.hourLabel
    }
  }

  if (current) {
    ranges.push(current)
  }

  return ranges
}

function formatConditionSentence(
  statusLabel: 'No-Go' | 'Iffy',
  range: TimeRange,
): string {
  if (range.startLabel === range.endLabel) {
    return `${statusLabel} conditions at ${range.startLabel}.`
  }
  return `${statusLabel} conditions start at ${range.startLabel} and continue until ${range.endLabel}.`
}

/** Short hint beside the day badge, e.g. "starting at 2 PM". */
export function getStatusStartHint(
  hourly: HourlyEvaluation[],
  dayStatus: DayStatus,
): string | null {
  if (dayStatus === 'GO') return null

  const targetStatus: Extract<DayStatus, 'IFFY' | 'NO-GO'> =
    dayStatus === 'NO-GO' ? 'NO-GO' : 'IFFY'

  const ranges = groupHourlyRanges(hourly, targetStatus)
  if (ranges.length > 0) {
    return `starting at ${ranges[0].startLabel}`
  }

  const firstConcern = hourly.find((h) => h.status !== 'GO')
  return firstConcern ? `starting at ${firstConcern.hourLabel}` : null
}

export function getDayConditionTimeMessages(
  hourly: HourlyEvaluation[],
): string[] {
  const messages: string[] = []

  for (const range of groupHourlyRanges(hourly, 'NO-GO')) {
    messages.push(formatConditionSentence('No-Go', range))
  }
  for (const range of groupHourlyRanges(hourly, 'IFFY')) {
    messages.push(formatConditionSentence('Iffy', range))
  }

  return messages
}

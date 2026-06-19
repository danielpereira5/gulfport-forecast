/**
 * Step 1 — Summarize hourly API data into one row per day (demo window only).
 *
 * Only hours 8 AM – 5 PM count. Aggregation picks the worst case in that window:
 *   max wind, max waves, total rain, min visibility
 */
import {
  DEMO_HOUR_END,
  DEMO_HOUR_START,
} from './thresholds'
import type { DailyStats, HourlyReading } from './types'
import { metersToFeet } from './units'

export function getHourFromTime(time: string): number {
  return Number.parseInt(time.split('T')[1]?.slice(0, 2) ?? '-1', 10)
}

export function isInDemoWindow(time: string): boolean {
  const hour = getHourFromTime(time)
  return hour >= DEMO_HOUR_START && hour < DEMO_HOUR_END
}

export function getDateFromTime(time: string): string {
  return time.split('T')[0]
}

function maxNullable(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null && !Number.isNaN(v))
  return valid.length > 0 ? Math.max(...valid) : null
}

function minNullable(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null && !Number.isNaN(v))
  return valid.length > 0 ? Math.min(...valid) : null
}

export function aggregateDay(hours: HourlyReading[]): DailyStats {
  const date = getDateFromTime(hours[0]?.time ?? '')
  const demoHours = hours.filter((h) => isInDemoWindow(h.time))

  const precipValues = demoHours.map((h) => h.precipitationMm ?? 0)

  return {
    date,
    maxWindKn: maxNullable(demoHours.map((h) => h.windKn)),
    maxWaveFt: maxNullable(
      demoHours.map((h) =>
        h.waveHeightM !== null ? metersToFeet(h.waveHeightM) : null,
      ),
    ),
    totalPrecipMm: precipValues.reduce((sum, mm) => sum + mm, 0),
    maxHourlyPrecipMm: precipValues.length > 0 ? Math.max(...precipValues) : 0,
    minVisibilityM: minNullable(demoHours.map((h) => h.visibilityM)),
  }
}

export function aggregateDays(readings: HourlyReading[]): DailyStats[] {
  const byDate = new Map<string, HourlyReading[]>()

  for (const reading of readings) {
    const date = getDateFromTime(reading.time)
    const existing = byDate.get(date) ?? []
    existing.push(reading)
    byDate.set(date, existing)
  }

  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, hours]) => aggregateDay(hours))
}

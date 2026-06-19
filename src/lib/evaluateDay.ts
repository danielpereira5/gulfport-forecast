/**
 * Combines metrics into hourly and daily GO / IFFY / NO-GO results.
 *
 * Main entry point: evaluateDayFromHours()
 *   hourly API readings → daily card + hourly breakdown rows
 *
 * Rule: worst metric wins at both hour and day level.
 */
import { aggregateDay, getHourFromTime, isInDemoWindow } from './aggregateDay'
import {
  evaluatePrecipitation,
  evaluateVisibility,
  evaluateWaves,
  evaluateWind,
} from './evaluateMetrics.ts'
import { worstStatus } from './status'
import type {
  DailyStats,
  DayEvaluation,
  HourlyEvaluation,
  HourlyReading,
  MetricEvaluation,
  MetricName,
} from './types'
import { metersToFeet } from './units'
import {
  evaluateWeatherCode,
  evaluateWeatherCodeForWindow,
  weatherCodeLabel,
} from './weatherCode.ts'

export {
  evaluatePrecipitation,
  evaluateVisibility,
  evaluateWaves,
  evaluateWind,
} from './evaluateMetrics.ts'
export {
  getDayConditionTimeMessages,
  getStatusStartHint,
} from './conditionTimes.ts'

export function formatHourLabel(time: string): string {
  const hour = getHourFromTime(time)
  const period = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 || 12
  return `${h12} ${period}`
}

/** Score one hour — used for the expandable hourly table. */
export function evaluateHour(reading: HourlyReading): HourlyEvaluation {
  const precipMm = reading.precipitationMm ?? 0
  const waveFt =
    reading.waveHeightM !== null ? metersToFeet(reading.waveHeightM) : null

  const statuses = [
    evaluateWind(reading.windKn).status,
    evaluateWaves(waveFt).status,
    evaluatePrecipitation(precipMm, precipMm).status,
    evaluateVisibility(reading.visibilityM).status,
    evaluateWeatherCode(reading.weatherCode).status,
  ]

  return {
    time: reading.time,
    hourLabel: formatHourLabel(reading.time),
    windKn: reading.windKn,
    waveFt,
    precipitationMm: precipMm,
    precipitationProbPct: reading.precipitationProbPct,
    visibilityM: reading.visibilityM,
    weatherCodeLabel: weatherCodeLabel(reading.weatherCode),
    status: worstStatus(statuses),
  }
}

/** Score one day from pre-aggregated demo-window stats (summary row on card). */
export function evaluateDay(stats: DailyStats): DayEvaluation {
  const metrics: MetricEvaluation[] = [
    evaluateWind(stats.maxWindKn),
    evaluateWaves(stats.maxWaveFt),
    evaluatePrecipitation(stats.totalPrecipMm, stats.maxHourlyPrecipMm),
    evaluateVisibility(stats.minVisibilityM),
  ]

  const status = worstStatus(metrics.map((m) => m.status))
  const reasons = metrics
    .filter((m) => m.status !== 'GO')
    .map((m) => m.reason)

  return { date: stats.date, stats, metrics, status, reasons, hourly: [] }
}

/**
 * Full pipeline for one calendar day.
 * Called by openMeteo.ts after merging weather + marine hourly data.
 */
export function evaluateDayFromHours(hours: HourlyReading[]): DayEvaluation {
  const stats = aggregateDay(hours)
  const demoHours = hours
    .filter((h) => isInDemoWindow(h.time))
    .sort((a, b) => a.time.localeCompare(b.time))
  const hourly = demoHours.map(evaluateHour)

  const dayEval = evaluateDay(stats)
  const weatherMetric = evaluateWeatherCodeForWindow(
    demoHours.map((h) => h.weatherCode),
  )
  const metrics = [...dayEval.metrics, weatherMetric]

  const status = worstStatus([
    ...metrics.map((m) => m.status),
    ...hourly.map((h) => h.status),
  ])
  const reasons = metrics
    .filter((m) => m.status !== 'GO')
    .map((m) => m.reason)

  return {
    ...dayEval,
    metrics,
    status,
    reasons,
    hourly,
  }
}

export function getMetricEvaluation(
  evaluation: DayEvaluation,
  metric: MetricName,
): MetricEvaluation {
  return evaluation.metrics.find((m) => m.metric === metric)!
}

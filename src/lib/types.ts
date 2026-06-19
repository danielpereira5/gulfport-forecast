/**
 * Data shapes flowing through the forecast pipeline.
 *
 * HourlyReading  → raw merged API row
 * DailyStats     → one-day summary for the demo window
 * DayEvaluation  → summary + hourly rows + GO/IFFY/NO-GO (what the UI renders)
 */
export type DayStatus = 'GO' | 'IFFY' | 'NO-GO'

export type MetricName =
  | 'wind'
  | 'waves'
  | 'precipitation'
  | 'visibility'
  | 'weather'

/** One hour of merged weather + marine data */
export interface HourlyReading {
  time: string
  windKn: number | null
  precipitationMm: number | null
  precipitationProbPct: number | null
  visibilityM: number | null
  weatherCode: number | null
  waveHeightM: number | null
}

/** Aggregated values for one day within the demo window */
export interface DailyStats {
  date: string
  maxWindKn: number | null
  maxWaveFt: number | null
  totalPrecipMm: number
  maxHourlyPrecipMm: number
  minVisibilityM: number | null
}

/** Result of scoring a single metric */
export interface MetricEvaluation {
  metric: MetricName
  status: DayStatus
  reason: string
}

/** One hour after scoring — shown in the expandable breakdown table */
export interface HourlyEvaluation {
  time: string
  hourLabel: string
  windKn: number | null
  waveFt: number | null
  precipitationMm: number
  precipitationProbPct: number | null
  visibilityM: number | null
  weatherCodeLabel: string
  status: DayStatus
}

/** One day on the forecast grid */
export interface DayEvaluation {
  date: string
  stats: DailyStats
  metrics: MetricEvaluation[]
  status: DayStatus
  reasons: string[]
  hourly: HourlyEvaluation[]
}

export interface ForecastResult {
  days: DayEvaluation[]
  fetchedAt: Date
  waveDataAvailable: boolean
}

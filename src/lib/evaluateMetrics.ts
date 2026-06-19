/**
 * Step 2 — Score individual metrics against Tara's thresholds.
 *
 * Each function takes one number (or daily summary) and returns GO / IFFY / NO-GO.
 * Threshold constants live in thresholds.ts.
 */
import {
  PRECIP_NO_GO_HOURLY_MM,
  PRECIP_NO_GO_TOTAL_MM,
  VISIBILITY_GO_MIN_M,
  VISIBILITY_IFFY_MIN_M,
  WAVE_GO_MAX_FT,
  WAVE_IFFY_MAX_FT,
  WIND_GO_MAX,
  WIND_IFFY_MAX,
} from './thresholds'
import type { MetricEvaluation } from './types'

export function evaluateWind(knots: number | null): MetricEvaluation {
  if (knots === null) {
    return { metric: 'wind', status: 'IFFY', reason: 'Wind data unavailable' }
  }
  if (knots > WIND_IFFY_MAX) {
    return {
      metric: 'wind',
      status: 'NO-GO',
      reason: `Wind ${Math.round(knots)} kn exceeds 20 kn`,
    }
  }
  if (knots >= WIND_GO_MAX) {
    return {
      metric: 'wind',
      status: 'IFFY',
      reason: `Wind ${Math.round(knots)} kn is borderline (15–20 kn)`,
    }
  }
  return { metric: 'wind', status: 'GO', reason: `Wind ${Math.round(knots)} kn` }
}

export function evaluateWaves(feet: number | null): MetricEvaluation {
  if (feet === null) {
    return { metric: 'waves', status: 'IFFY', reason: 'Wave data unavailable' }
  }
  if (feet > WAVE_IFFY_MAX_FT) {
    return {
      metric: 'waves',
      status: 'NO-GO',
      reason: `Waves ${feet.toFixed(1)} ft exceed 4 ft`,
    }
  }
  if (feet >= WAVE_GO_MAX_FT) {
    return {
      metric: 'waves',
      status: 'IFFY',
      reason: `Waves ${feet.toFixed(1)} ft are manageable (2–4 ft)`,
    }
  }
  return { metric: 'waves', status: 'GO', reason: `Waves ${feet.toFixed(1)} ft` }
}

export function evaluatePrecipitation(
  totalMm: number,
  maxHourlyMm: number,
): MetricEvaluation {
  if (totalMm >= PRECIP_NO_GO_TOTAL_MM || maxHourlyMm >= PRECIP_NO_GO_HOURLY_MM) {
    return {
      metric: 'precipitation',
      status: 'NO-GO',
      reason: `Heavy rain expected (${totalMm.toFixed(1)} mm in demo window)`,
    }
  }
  if (totalMm > 0) {
    return {
      metric: 'precipitation',
      status: 'IFFY',
      reason: `Light rain possible (${totalMm.toFixed(1)} mm)`,
    }
  }
  return {
    metric: 'precipitation',
    status: 'GO',
    reason: 'No rain expected',
  }
}

export function evaluateVisibility(meters: number | null): MetricEvaluation {
  if (meters === null) {
    return {
      metric: 'visibility',
      status: 'IFFY',
      reason: 'Visibility data unavailable',
    }
  }
  if (meters < VISIBILITY_IFFY_MIN_M) {
    return {
      metric: 'visibility',
      status: 'NO-GO',
      reason: `Low visibility (${(meters / 1000).toFixed(1)} km)`,
    }
  }
  if (meters < VISIBILITY_GO_MIN_M) {
    return {
      metric: 'visibility',
      status: 'IFFY',
      reason: `Reduced visibility (${(meters / 1000).toFixed(1)} km)`,
    }
  }
  return {
    metric: 'visibility',
    status: 'GO',
    reason: `Visibility ${(meters / 1000).toFixed(1)} km`,
  }
}

/**
 * Display formatting only
 */
const METERS_TO_FEET = 3.28084

export function metersToFeet(meters: number): number {
  return meters * METERS_TO_FEET
}

export function formatFeet(feet: number): string {
  return `${feet.toFixed(1)} ft`
}

export function formatKnots(knots: number): string {
  return `${Math.round(knots)} kn`
}

export function formatVisibility(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`
  }
  return `${Math.round(meters)} m`
}

export function formatPrecip(mm: number): string {
  if (mm === 0) return 'None'
  return `${mm.toFixed(1)} mm`
}

export function formatPrecipProbability(pct: number | null): string {
  if (pct === null) return '—'
  return `${Math.round(pct)}%`
}

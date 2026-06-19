/**
 * Tara's operational rules
 * Change a number here to change demo scheduling behavior app-wide.
 */

/** Gulf Test Range — Gulfport, MS */
export const LOCATION = {
  name: 'Gulf Test Range',
  city: 'Gulfport, MS',
  latitude: 30.3674,
  longitude: -89.0928,
} as const

export const TIMEZONE = 'America/Chicago'
export const FORECAST_DAYS = 10

/** Demo window: 8 AM – 5 PM local (hours 8–17 inclusive) */
export const DEMO_HOUR_START = 8
export const DEMO_HOUR_END = 18 // exclusive upper bound
export const DEMO_WINDOW_LABEL = '8 AM – 5 PM CT'

/** Tara: over 20 kn no-go, 15–20 iffy */
export const WIND_GO_MAX = 15
export const WIND_IFFY_MAX = 20

/** Tara: over 4 ft rough, 2–4 manageable */
export const WAVE_GO_MAX_FT = 2
export const WAVE_IFFY_MAX_FT = 4

/** Design choice — light rain iffy, heavy no-go */
export const PRECIP_NO_GO_TOTAL_MM = 2
export const PRECIP_NO_GO_HOURLY_MM = 1

/** Design choice — visibility in meters (10 km / 5 km cutoffs) */
export const VISIBILITY_GO_MIN_M = 10_000
export const VISIBILITY_IFFY_MIN_M = 5_000

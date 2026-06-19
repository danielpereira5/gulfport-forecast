/**
 * WMO weather codes from Open-Meteo (thunderstorm, fog, rain, etc.).
 * @see https://open-meteo.com/en/docs
 *
 * Demo go/no-go assignment for Gulfport surface-vessel demos:
 *
 * | Code | Condition                    | Status | Rationale                                      |
 * |------|------------------------------|--------|------------------------------------------------|
 * | 0    | Clear sky                    | GO     | Fine for demos                                 |
 * | 1    | Mainly clear                 | GO     | Fine for demos                                 |
 * | 2    | Partly cloudy                | GO     | Fine for demos                                 |
 * | 3    | Overcast                     | GO     | Cloud cover alone is OK                          |
 * | 45   | Fog                          | NO-GO  | Customer visibility / navigation               |
 * | 48   | Depositing rime fog          | NO-GO  | Same as fog                                    |
 * | 51   | Drizzle: Light               | IFFY   | Light precip — optics demos                    |
 * | 53   | Drizzle: Moderate            | IFFY   | Light precip                                   |
 * | 55   | Drizzle: Dense               | NO-GO  | Heavy drizzle                                  |
 * | 56   | Freezing drizzle: Light      | IFFY   | Unusual on Gulf Coast but treat as borderline    |
 * | 57   | Freezing drizzle: Dense      | NO-GO  | Hazardous                                      |
 * | 61   | Rain: Slight                 | IFFY   | Light rain                                     |
 * | 63   | Rain: Moderate               | IFFY   | Manageable but not ideal                       |
 * | 65   | Rain: Heavy                  | NO-GO  | Tara: rain is bad for demos                    |
 * | 66   | Freezing rain: Light         | NO-GO  | Hazardous                                      |
 * | 67   | Freezing rain: Heavy         | NO-GO  | Hazardous                                      |
 * | 71   | Snow fall: Slight            | IFFY   | Rare at Gulfport                               |
 * | 73   | Snow fall: Moderate          | IFFY   | Rare at Gulfport                               |
 * | 75   | Snow fall: Heavy             | NO-GO  | Unsafe conditions                              |
 * | 77   | Snow grains                  | IFFY   | Rare                                           |
 * | 80   | Rain showers: Slight         | IFFY   | Convective — may not show in mm yet            |
 * | 81   | Rain showers: Moderate       | IFFY   | Showers                                        |
 * | 82   | Rain showers: Violent        | NO-GO  | Heavy convective rain                          |
 * | 85   | Snow showers: Slight         | IFFY   | Rare                                           |
 * | 86   | Snow showers: Heavy          | NO-GO  | Unsafe                                         |
 * | 95   | Thunderstorm                 | NO-GO  | Lightning, gusts — unsafe even if mm is 0      |
 * | 96   | Thunderstorm w/ slight hail  | NO-GO  | Severe weather                                 |
 * | 99   | Thunderstorm w/ heavy hail   | NO-GO  | Severe weather                                 |
 * | *    | Unknown code                 | IFFY   | Conservative default                           |
 */
import type { DayStatus, MetricEvaluation } from './types'
import { STATUS_RANK } from './status'

const WMO_LABELS: Record<number, string> = {
  0: 'Clear',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  56: 'Freezing drizzle',
  57: 'Heavy freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Heavy freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light showers',
  81: 'Showers',
  82: 'Heavy showers',
  85: 'Snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm w/ hail',
  99: 'Thunderstorm w/ heavy hail',
}

const CODE_STATUS: Record<number, DayStatus> = {
  0: 'GO',
  1: 'GO',
  2: 'GO',
  3: 'GO',
  45: 'NO-GO',
  48: 'NO-GO',
  51: 'IFFY',
  53: 'IFFY',
  55: 'NO-GO',
  56: 'IFFY',
  57: 'NO-GO',
  61: 'IFFY',
  63: 'IFFY',
  65: 'NO-GO',
  66: 'NO-GO',
  67: 'NO-GO',
  71: 'IFFY',
  73: 'IFFY',
  75: 'NO-GO',
  77: 'IFFY',
  80: 'IFFY',
  81: 'IFFY',
  82: 'NO-GO',
  85: 'IFFY',
  86: 'NO-GO',
  95: 'NO-GO',
  96: 'NO-GO',
  99: 'NO-GO',
}

const GO_WEATHER: MetricEvaluation = {
  metric: 'weather',
  status: 'GO',
  reason: 'Clear conditions',
}

export function weatherCodeLabel(code: number | null): string {
  if (code === null) return '—'
  return WMO_LABELS[code] ?? `Code ${code}`
}

export function evaluateWeatherCode(code: number | null): MetricEvaluation {
  if (code === null) {
    return {
      metric: 'weather',
      status: 'GO',
      reason: 'Weather code not provided',
    }
  }

  const label = weatherCodeLabel(code)
  const status = CODE_STATUS[code] ?? 'IFFY'

  if (status === 'GO') {
    return { metric: 'weather', status: 'GO', reason: label }
  }
  if (status === 'NO-GO') {
    return {
      metric: 'weather',
      status: 'NO-GO',
      reason: `${label} (WMO ${code}) — unsafe for demos`,
    }
  }
  return {
    metric: 'weather',
    status: 'IFFY',
    reason: `${label} (WMO ${code}) — borderline conditions`,
  }
}

/** Worst weather-code evaluation across demo-window hours. */
export function evaluateWeatherCodeForWindow(
  codes: (number | null)[],
): MetricEvaluation {
  const validCodes = codes.filter((code): code is number => code !== null)

  if (validCodes.length === 0) {
    return GO_WEATHER
  }

  return validCodes.reduce<MetricEvaluation>(
    (worst, code) => {
      const current = evaluateWeatherCode(code)
      return STATUS_RANK[current.status] > STATUS_RANK[worst.status]
        ? current
        : worst
    },
    evaluateWeatherCode(validCodes[0]),
  )
}

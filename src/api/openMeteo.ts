import type { MarineApiResponse, WeatherApiResponse } from './types'
import { getDateFromTime } from '../lib/aggregateDay'
import { evaluateDayFromHours } from '../lib/evaluateDay'
import {
  FORECAST_DAYS,
  LOCATION,
  TIMEZONE,
} from '../lib/thresholds'
import type { ForecastResult, HourlyReading } from '../lib/types'

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast'
const MARINE_URL = 'https://marine-api.open-meteo.com/v1/marine'

function buildParams(base: Record<string, string>): string {
  return new URLSearchParams(base).toString()
}

async function fetchWeather(): Promise<WeatherApiResponse> {
  const params = buildParams({
    latitude: String(LOCATION.latitude),
    longitude: String(LOCATION.longitude),
    hourly: 'wind_speed_10m,precipitation,precipitation_probability,visibility,weather_code',
    wind_speed_unit: 'kn',
    timezone: TIMEZONE,
    forecast_days: String(FORECAST_DAYS),
  })

  const response = await fetch(`${WEATHER_URL}?${params}`)
  if (!response.ok) {
    throw new Error(`Weather API failed (${response.status})`)
  }
  return response.json() as Promise<WeatherApiResponse>
}

async function fetchMarine(): Promise<MarineApiResponse | null> {
  const params = buildParams({
    latitude: String(LOCATION.latitude),
    longitude: String(LOCATION.longitude),
    hourly: 'wave_height',
    timezone: TIMEZONE,
    forecast_days: String(FORECAST_DAYS),
  })

  try {
    const response = await fetch(`${MARINE_URL}?${params}`)
    if (!response.ok) return null
    return response.json() as Promise<MarineApiResponse>
  } catch {
    return null
  }
}

function normalizeWeatherCode(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null
  }
  return value
}

export function mergeHourly(
  weather: WeatherApiResponse,
  marine: MarineApiResponse | null,
): HourlyReading[] {
  const waveByTime = new Map<string, number>()
  if (marine) {
    marine.hourly.time.forEach((time, i) => {
      waveByTime.set(time, marine.hourly.wave_height[i])
    })
  }

  return weather.hourly.time.map((time, i) => ({
    time,
    windKn: weather.hourly.wind_speed_10m[i] ?? null,
    precipitationMm: weather.hourly.precipitation[i] ?? null,
    precipitationProbPct: weather.hourly.precipitation_probability[i] ?? null,
    visibilityM: weather.hourly.visibility[i] ?? null,
    weatherCode: normalizeWeatherCode(weather.hourly.weather_code[i]),
    waveHeightM: waveByTime.get(time) ?? null,
  }))
}

export async function fetchForecast(): Promise<ForecastResult> {
  const [weather, marine] = await Promise.all([fetchWeather(), fetchMarine()])
  const readings = mergeHourly(weather, marine)
  const byDate = new Map<string, typeof readings>()

  for (const reading of readings) {
    const date = getDateFromTime(reading.time)
    const existing = byDate.get(date) ?? []
    existing.push(reading)
    byDate.set(date, existing)
  }

  const days = [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, FORECAST_DAYS)
    .map(([, hours]) => evaluateDayFromHours(hours))

  return {
    days,
    fetchedAt: new Date(),
    waveDataAvailable: marine !== null,
  }
}

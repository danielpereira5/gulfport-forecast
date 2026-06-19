import { describe, expect, it } from 'vitest'
import {
  aggregateDay,
  isInDemoWindow,
} from '../aggregateDay'
import type { HourlyReading } from '../types'
import { metersToFeet } from '../units'

function hour(
  date: string,
  h: number,
  overrides: Partial<Omit<HourlyReading, 'time'>> = {},
): HourlyReading {
  return {
    time: `${date}T${String(h).padStart(2, '0')}:00`,
    windKn: 10,
    precipitationMm: 0,
    precipitationProbPct: null,
    visibilityM: 15_000,
    weatherCode: 0,
    waveHeightM: 0.5,
    ...overrides,
  }
}

describe('isInDemoWindow', () => {
  it('includes 8 AM and 5 PM', () => {
    expect(isInDemoWindow('2024-06-19T08:00')).toBe(true)
    expect(isInDemoWindow('2024-06-19T17:00')).toBe(true)
  })

  it('excludes 7 AM and 6 PM', () => {
    expect(isInDemoWindow('2024-06-19T07:00')).toBe(false)
    expect(isInDemoWindow('2024-06-19T18:00')).toBe(false)
  })
})

describe('aggregateDay', () => {
  it('uses max wind, min visibility, and sum precip in demo window', () => {
    const stats = aggregateDay([
      hour('2024-06-19', 10, { windKn: 10, visibilityM: 15_000, precipitationMm: 0 }),
      hour('2024-06-19', 11, { windKn: 18, visibilityM: 8_000, precipitationMm: 0.3 }),
      hour('2024-06-19', 12, { windKn: 12, visibilityM: 12_000, precipitationMm: 0.2 }),
    ])

    expect(stats.maxWindKn).toBe(18)
    expect(stats.minVisibilityM).toBe(8_000)
    expect(stats.totalPrecipMm).toBeCloseTo(0.5)
    expect(stats.maxHourlyPrecipMm).toBeCloseTo(0.3)
  })

  it('excludes hours outside demo window from aggregation', () => {
    const stats = aggregateDay([
      hour('2024-06-19', 7, { windKn: 30 }),
      hour('2024-06-19', 10, { windKn: 10 }),
    ])

    expect(stats.maxWindKn).toBe(10)
  })

  it('includes 8 AM and 5 PM in aggregation', () => {
    const stats = aggregateDay([
      hour('2024-06-19', 8, { windKn: 22 }),
      hour('2024-06-19', 17, { windKn: 16 }),
    ])

    expect(stats.maxWindKn).toBe(22)
  })

  it('captures morning fine, afternoon bad via max wind', () => {
    const stats = aggregateDay([
      hour('2024-06-19', 9, { windKn: 10 }),
      hour('2024-06-19', 14, { windKn: 22 }),
    ])

    expect(stats.maxWindKn).toBe(22)
  })
})

describe('metersToFeet', () => {
  it('converts 1.2192 m to ~4 ft', () => {
    expect(metersToFeet(1.2192)).toBeCloseTo(4.0, 1)
  })
})

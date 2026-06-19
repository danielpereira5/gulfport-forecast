import { describe, expect, it, test } from 'vitest'
import {
  evaluateDay,
  evaluateDayFromHours,
  evaluateHour,
  evaluatePrecipitation,
  evaluateVisibility,
  evaluateWaves,
  evaluateWind,
} from '../evaluateDay'
import type { DailyStats, HourlyReading } from '../types'

function stats(overrides: Partial<DailyStats> = {}): DailyStats {
  return {
    date: '2024-06-19',
    maxWindKn: 10,
    maxWaveFt: 1.5,
    totalPrecipMm: 0,
    maxHourlyPrecipMm: 0,
    minVisibilityM: 15_000,
    ...overrides,
  }
}

describe('evaluateWind', () => {
  test.each([
    [14, 'GO'],
    [15, 'IFFY'],
    [20, 'IFFY'],
    [21, 'NO-GO'],
  ] as const)('wind %i kn → %s', (knots, expected) => {
    expect(evaluateWind(knots).status).toBe(expected)
  })
})

describe('evaluateWaves', () => {
  test.each([
    [1.9, 'GO'],
    [2.0, 'IFFY'],
    [4.0, 'IFFY'],
    [4.1, 'NO-GO'],
  ] as const)('waves %f ft → %s', (feet, expected) => {
    expect(evaluateWaves(feet).status).toBe(expected)
  })
})

describe('evaluatePrecipitation', () => {
  it('0 mm → GO', () => {
    expect(evaluatePrecipitation(0, 0).status).toBe('GO')
  })

  it('light rain → IFFY', () => {
    expect(evaluatePrecipitation(0.5, 0.3).status).toBe('IFFY')
  })

  it('heavy total → NO-GO', () => {
    expect(evaluatePrecipitation(2.5, 0.5).status).toBe('NO-GO')
  })

  it('heavy single hour → NO-GO', () => {
    expect(evaluatePrecipitation(0.5, 1.0).status).toBe('NO-GO')
  })
})

describe('evaluateVisibility', () => {
  test.each([
    [10_000, 'GO'],
    [7_000, 'IFFY'],
    [4_000, 'NO-GO'],
  ] as const)('visibility %i m → %s', (meters, expected) => {
    expect(evaluateVisibility(meters).status).toBe(expected)
  })

  it('null visibility → IFFY', () => {
    expect(evaluateVisibility(null).status).toBe('IFFY')
  })
})

describe('evaluateDay — worst metric wins', () => {
  it('wind NO-GO drags day to NO-GO', () => {
    expect(evaluateDay(stats({ maxWindKn: 25 })).status).toBe('NO-GO')
  })

  it('wind IFFY only → day IFFY', () => {
    expect(evaluateDay(stats({ maxWindKn: 17 })).status).toBe('IFFY')
  })

  it('all metrics GO → day GO', () => {
    expect(evaluateDay(stats()).status).toBe('GO')
  })

  it('includes failing reasons for non-GO days', () => {
    const result = evaluateDay(stats({ maxWindKn: 25 }))
    expect(result.reasons.some((r) => r.toLowerCase().includes('wind'))).toBe(true)
  })
})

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

describe('evaluateHour', () => {
  it('flags a single bad hour as NO-GO', () => {
    const result = evaluateHour(hour('2024-06-19', 14, { windKn: 24 }))
    expect(result.status).toBe('NO-GO')
    expect(result.hourLabel).toBe('2 PM')
  })

  it('thunderstorm code is NO-GO even with zero rain mm', () => {
    const result = evaluateHour(
      hour('2024-06-19', 14, { precipitationMm: 0, weatherCode: 95 }),
    )
    expect(result.status).toBe('NO-GO')
  })
})

describe('evaluateDayFromHours — weather code', () => {
  it('no-go day when hours are thunderstorm with zero mm', () => {
    const result = evaluateDayFromHours([
      hour('2024-06-19', 9, { weatherCode: 95 }),
      hour('2024-06-19', 14, { weatherCode: 95 }),
    ])
    expect(result.status).toBe('NO-GO')
    expect(result.reasons.some((r) => r.includes('Thunderstorm'))).toBe(true)
  })

  it('go day when weather codes are clear (0 and 2)', () => {
    const result = evaluateDayFromHours([
      hour('2026-06-22', 8, { weatherCode: 0 }),
      hour('2026-06-22', 12, { weatherCode: 2 }),
      hour('2026-06-22', 14, { weatherCode: 0 }),
    ])
    expect(result.status).toBe('GO')
    expect(result.reasons.some((r) => r.includes('unavailable'))).toBe(false)
  })
})

describe('evaluateDayFromHours — morning fine, afternoon bad', () => {
  it('day is NO-GO and hourly shows which hours are fine vs bad', () => {
    const result = evaluateDayFromHours([
      hour('2024-06-19', 9, { windKn: 10 }),
      hour('2024-06-19', 10, { windKn: 12 }),
      hour('2024-06-19', 14, { windKn: 24 }),
      hour('2024-06-19', 15, { windKn: 18 }),
    ])

    expect(result.status).toBe('NO-GO')
    expect(result.hourly).toHaveLength(4)
    expect(result.hourly[0].status).toBe('GO')
    expect(result.hourly[2].status).toBe('NO-GO')
    expect(result.hourly[3].status).toBe('IFFY')
  })

  it('any no-go hour forces a no-go day even if daily stats are go', () => {
    const result = evaluateDayFromHours([
      hour('2024-06-19', 9, { windKn: 10 }),
      hour('2024-06-19', 14, { windKn: 24 }),
    ])

    expect(result.status).toBe('NO-GO')
  })
})

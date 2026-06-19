import { describe, expect, it } from 'vitest'
import {
  getDayConditionTimeMessages,
  getStatusStartHint,
} from '../conditionTimes.ts'
import { evaluateHour } from '../evaluateDay.ts'
import type { HourlyEvaluation, HourlyReading } from '../types'

function hour(
  h: number,
  overrides: Partial<Omit<HourlyReading, 'time'>> = {},
): HourlyReading {
  return {
    time: `2024-06-19T${String(h).padStart(2, '0')}:00`,
    windKn: 10,
    precipitationMm: 0,
    precipitationProbPct: null,
    visibilityM: 15_000,
    weatherCode: 0,
    waveHeightM: 0.5,
    ...overrides,
  }
}

function hourlyEval(reading: HourlyReading): HourlyEvaluation {
  return evaluateHour(reading)
}

describe('getDayConditionTimeMessages', () => {
  it('formats a single no-go hour', () => {
    const messages = getDayConditionTimeMessages([
      hourlyEval(hour(14, { windKn: 24 })),
    ])
    expect(messages).toEqual(['No-Go conditions at 2 PM.'])
  })

  it('formats a single iffy hour', () => {
    const messages = getDayConditionTimeMessages([
      hourlyEval(hour(17, { precipitationMm: 0.1 })),
    ])
    expect(messages).toEqual(['Iffy conditions at 5 PM.'])
  })

  it('formats a contiguous no-go range', () => {
    const messages = getDayConditionTimeMessages([
      hourlyEval(hour(14, { windKn: 24 })),
      hourlyEval(hour(15, { windKn: 22 })),
      hourlyEval(hour(16, { windKn: 21 })),
    ])
    expect(messages).toEqual([
      'No-Go conditions start at 2 PM and continue until 4 PM.',
    ])
  })

  it('separates disjoint iffy ranges', () => {
    const messages = getDayConditionTimeMessages([
      hourlyEval(hour(8, { precipitationMm: 0.1 })),
      hourlyEval(hour(9, { precipitationMm: 0 })),
      hourlyEval(hour(14, { windKn: 17 })),
    ])
    expect(messages).toEqual([
      'Iffy conditions at 8 AM.',
      'Iffy conditions at 2 PM.',
    ])
  })

  it('lists no-go and iffy separately on a mixed day', () => {
    const messages = getDayConditionTimeMessages([
      hourlyEval(hour(11, { windKn: 17 })),
      hourlyEval(hour(14, { windKn: 24 })),
      hourlyEval(hour(15, { windKn: 22 })),
    ])
    expect(messages).toEqual([
      'No-Go conditions start at 2 PM and continue until 3 PM.',
      'Iffy conditions at 11 AM.',
    ])
  })
})

describe('getStatusStartHint', () => {
  it('returns null for go days', () => {
    expect(getStatusStartHint([hourlyEval(hour(10))], 'GO')).toBeNull()
  })

  it('returns no-go start time for badge', () => {
    const hourly = [
      hourlyEval(hour(10)),
      hourlyEval(hour(14, { windKn: 24 })),
    ]
    expect(getStatusStartHint(hourly, 'NO-GO')).toBe('starting at 2 PM')
  })

  it('returns iffy start time when day is iffy only', () => {
    const hourly = [hourlyEval(hour(17, { precipitationMm: 0.1 }))]
    expect(getStatusStartHint(hourly, 'IFFY')).toBe('starting at 5 PM')
  })
})

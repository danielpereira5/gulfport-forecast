import { describe, expect, it } from 'vitest'
import {
  evaluateWeatherCode,
  evaluateWeatherCodeForWindow,
  weatherCodeLabel,
} from '../weatherCode.ts'

describe('weatherCodeLabel', () => {
  it('maps known WMO codes', () => {
    expect(weatherCodeLabel(0)).toBe('Clear')
    expect(weatherCodeLabel(95)).toBe('Thunderstorm')
    expect(weatherCodeLabel(61)).toBe('Light rain')
  })

  it('falls back for unknown codes', () => {
    expect(weatherCodeLabel(999)).toBe('Code 999')
    expect(weatherCodeLabel(null)).toBe('—')
  })
})

describe('evaluateWeatherCode', () => {
  it('clear sky is GO', () => {
    expect(evaluateWeatherCode(0).status).toBe('GO')
  })

  it('thunderstorm is NO-GO even when mm may be zero', () => {
    const result = evaluateWeatherCode(95)
    expect(result.status).toBe('NO-GO')
    expect(result.reason).toContain('Thunderstorm')
  })

  it('light rain is IFFY', () => {
    expect(evaluateWeatherCode(61).status).toBe('IFFY')
  })

  it('fog is NO-GO', () => {
    expect(evaluateWeatherCode(45).status).toBe('NO-GO')
  })

  it('unknown code is IFFY', () => {
    expect(evaluateWeatherCode(999).status).toBe('IFFY')
  })
})

describe('evaluateWeatherCodeForWindow', () => {
  it('returns worst code in demo window', () => {
    const result = evaluateWeatherCodeForWindow([0, 61, 95])
    expect(result.status).toBe('NO-GO')
  })

  it('returns GO when all codes are clear (Jun 22 pattern)', () => {
    const result = evaluateWeatherCodeForWindow([0, 0, 2, 0, 0])
    expect(result.status).toBe('GO')
  })

  it('returns GO when all codes are missing', () => {
    expect(evaluateWeatherCodeForWindow([null, null]).status).toBe('GO')
  })
})

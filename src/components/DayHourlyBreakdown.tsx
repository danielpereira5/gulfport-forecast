import type { DayEvaluation, DayStatus, HourlyEvaluation } from '../lib/types'
import {
  formatFeet,
  formatKnots,
  formatPrecip,
  formatPrecipProbability,
  formatVisibility,
} from '../lib/units'

interface DayHourlyBreakdownProps {
  day: DayEvaluation
}

function statusClass(status: DayStatus): string {
  return `status status-${status.toLowerCase()}`
}

function rowClass(hour: HourlyEvaluation): string {
  if (hour.status === 'NO-GO') return 'hourly-row hourly-row-bad'
  if (hour.status === 'IFFY') return 'hourly-row hourly-row-warn'
  return 'hourly-row'
}

export function DayHourlyBreakdown({ day }: DayHourlyBreakdownProps) {
  if (day.hourly.length === 0) {
    return null
  }

  const problemHours = day.hourly.filter((h) => h.status !== 'GO').length

  return (
    <details className="hourly-details">
      <summary>
        Hourly breakdown
        {problemHours > 0 && (
          <span className="hourly-summary-note">
            {problemHours} hour{problemHours !== 1 ? 's' : ''} borderline or worse
          </span>
        )}
      </summary>

      <div className="hourly-table-wrap">
        <table className="hourly-table">
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Status</th>
              <th scope="col">Wind</th>
              <th scope="col">Waves</th>
              <th scope="col">Weather</th>
              <th scope="col">Rain</th>
              <th scope="col">Rain %</th>
              <th scope="col">Vis</th>
            </tr>
          </thead>
          <tbody>
            {day.hourly.map((hour) => (
              <tr key={hour.time} className={rowClass(hour)}>
                <td>{hour.hourLabel}</td>
                <td>
                  <span className={statusClass(hour.status)}>{hour.status}</span>
                </td>
                <td>
                  {hour.windKn !== null ? formatKnots(hour.windKn) : '—'}
                </td>
                <td>
                  {hour.waveFt !== null ? formatFeet(hour.waveFt) : '—'}
                </td>
                <td className="weather-code-cell">{hour.weatherCodeLabel}</td>
                <td>{formatPrecip(hour.precipitationMm)}</td>
                <td>{formatPrecipProbability(hour.precipitationProbPct)}</td>
                <td>
                  {hour.visibilityM !== null
                    ? formatVisibility(hour.visibilityM)
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

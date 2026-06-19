import { DayHourlyBreakdown } from './DayHourlyBreakdown'
import {
  getDayConditionTimeMessages,
  getStatusStartHint,
} from '../lib/conditionTimes.ts'
import { getMetricEvaluation } from '../lib/evaluateDay.ts'
import type { DayEvaluation, DayStatus } from '../lib/types'
import {
  formatFeet,
  formatKnots,
  formatPrecip,
  formatVisibility,
} from '../lib/units'
import { TIMEZONE } from '../lib/thresholds'

interface DayCardProps {
  day: DayEvaluation
  isToday: boolean
}

function statusClass(status: DayStatus): string {
  return `status status-${status.toLowerCase()}`
}

export function DayCard({ day, isToday }: DayCardProps) {
  const { stats } = day
  const date = new Date(`${day.date}T12:00:00`)
  const dayLabel = date.toLocaleDateString('en-US', {
    timeZone: TIMEZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  const wind = getMetricEvaluation(day, 'wind')
  const waves = getMetricEvaluation(day, 'waves')
  const precip = getMetricEvaluation(day, 'precipitation')
  const visibility = getMetricEvaluation(day, 'visibility')
  const conditionTimeMessages = getDayConditionTimeMessages(day.hourly)
  const statusStartHint = getStatusStartHint(day.hourly, day.status)

  return (
    <article className={`day-card ${isToday ? 'day-card-today' : ''}`}>
      <div className="day-card-header">
        <h2>
          {dayLabel}
          {isToday && <span className="today-badge">Today</span>}
        </h2>
        <div className="day-card-status">
          <span className={statusClass(day.status)}>{day.status}</span>
          {statusStartHint && (
            <span className="status-start-hint">{statusStartHint}</span>
          )}
        </div>
      </div>

      <dl className="metrics">
        <div className="metric">
          <dt>Wind <span className="metric-hint">max</span></dt>
          <dd>
            <span className={statusClass(wind.status)}>
              {stats.maxWindKn !== null ? formatKnots(stats.maxWindKn) : '—'}
            </span>
          </dd>
        </div>
        <div className="metric">
          <dt>Waves <span className="metric-hint">max</span></dt>
          <dd>
            <span className={statusClass(waves.status)}>
              {stats.maxWaveFt !== null ? formatFeet(stats.maxWaveFt) : '—'}
            </span>
          </dd>
        </div>
        <div className="metric">
          <dt>Rain <span className="metric-hint">total</span></dt>
          <dd>
            <span className={statusClass(precip.status)}>
              {formatPrecip(stats.totalPrecipMm)}
            </span>
          </dd>
        </div>
        <div className="metric">
          <dt>Visibility <span className="metric-hint">min</span></dt>
          <dd>
            <span className={statusClass(visibility.status)}>
              {stats.minVisibilityM !== null
                ? formatVisibility(stats.minVisibilityM)
                : '—'}
            </span>
          </dd>
        </div>
      </dl>

      {conditionTimeMessages.length > 0 && (
        <div className="day-condition-times">
          {conditionTimeMessages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      {day.reasons.length > 0 && (
        <p className="day-reasons">{day.reasons.join(' · ')}</p>
      )}

      <DayHourlyBreakdown day={day} />
    </article>
  )
}

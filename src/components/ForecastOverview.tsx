import type { DayEvaluation } from '../lib/types'
import { TIMEZONE } from '../lib/thresholds'
import { DayCard } from './DayCard'

interface ForecastOverviewProps {
  days: DayEvaluation[]
}

function todayInTimezone(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: TIMEZONE })
}

export function ForecastOverview({ days }: ForecastOverviewProps) {
  const today = todayInTimezone()

  return (
    <section className="forecast-grid" aria-label="10-day forecast">
      {days.map((day) => (
        <DayCard key={day.date} day={day} isToday={day.date === today} />
      ))}
    </section>
  )
}

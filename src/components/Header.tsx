import { DEMO_WINDOW_LABEL, LOCATION, TIMEZONE } from '../lib/thresholds'

interface HeaderProps {
  fetchedAt: Date | null
  waveDataAvailable: boolean
}

export function Header({ fetchedAt, waveDataAvailable }: HeaderProps) {
  const updatedLabel = fetchedAt
    ? fetchedAt.toLocaleString('en-US', {
        timeZone: TIMEZONE,
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null

  return (
    <header className="app-header">
      <div>
        <h1>Gulfport Forecast</h1>
        <p className="subtitle">10-Day Look Ahead · {LOCATION.name}, {LOCATION.city}</p>
        <p className="demo-window">Demo window: {DEMO_WINDOW_LABEL}</p>
      </div>
      <div className="header-meta">
        {updatedLabel && <p>Updated {updatedLabel}</p>}
        {!waveDataAvailable && (
          <p className="warning">Wave data unavailable — status may be conservative</p>
        )}
      </div>
    </header>
  )
}

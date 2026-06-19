import { ForecastOverview } from './components/ForecastOverview'
import { Header } from './components/Header'
import { useForecast } from './hooks/useForecast'
import './App.css'

function App() {
  const { data, loading, error, refetch } = useForecast()

  return (
    <div className="app">
      <Header
        fetchedAt={data?.fetchedAt ?? null}
        waveDataAvailable={data?.waveDataAvailable ?? true}
      />

      {loading && <p className="state-message">Loading forecast…</p>}

      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button type="button" onClick={refetch}>
            Retry
          </button>
        </div>
      )}

      {data && !loading && <ForecastOverview days={data.days} />}

    </div>
  )
}

export default App

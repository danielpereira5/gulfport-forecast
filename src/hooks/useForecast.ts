import { useCallback, useEffect, useState } from 'react'
import { fetchForecast } from '../api/openMeteo'
import type { ForecastResult } from '../lib/types'

interface UseForecastResult {
  data: ForecastResult | null
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useForecast(): UseForecastResult {
  const [data, setData] = useState<ForecastResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchForecast()
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load forecast')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return { data, loading, error, refetch: load }
}

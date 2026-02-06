import { useState, useEffect, useCallback } from 'react'
import { fetchThingSpeakData } from '../services/thingSpeak'
import { checkAirQualityAlerts } from '../utils/alerts'

/**
 * Hook que obtiene datos de ThingSpeak y detecta alertas de clima/aire malo.
 * @param {Object} options - { pollInterval: ms, onAlerts: (alerts) => void }
 */
export function useAirQualityAlerts(options = {}) {
  const { pollInterval = 60000, onAlerts } = options
  const [data, setData] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      const result = await fetchThingSpeakData()
      setData(result)
      setError(null)
      const lastFeed = result?.feeds?.[result.feeds.length - 1]
      const channel = result?.channel || {}
      const newAlerts = checkAirQualityAlerts(lastFeed, channel)
      setAlerts(newAlerts)
      onAlerts?.(newAlerts)
      return { data: result, alerts: newAlerts }
    } catch (e) {
      setError(e.message)
      setData(null)
      setAlerts([])
      return { data: null, alerts: [] }
    } finally {
      setLoading(false)
    }
  }, [onAlerts])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (pollInterval <= 0) return
    const id = setInterval(fetchData, pollInterval)
    return () => clearInterval(id)
  }, [fetchData, pollInterval])

  return { data, alerts, loading, error, refetch: fetchData }
}

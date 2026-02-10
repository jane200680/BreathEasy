import { THINGSPEAK_CONFIG } from '../config'

const BASE_URL = 'https://api.thingspeak.com'

/**
 * @param {Object} options
 * @param {number} [options.days] - Número de días hacia atrás (1, 7, 30, etc.)
 */
export async function fetchThingSpeakData(options = {}) {
  const { channelId, readApiKey, results } = THINGSPEAK_CONFIG
  const { days } = options
  let url = `${BASE_URL}/channels/${channelId}/feeds.json?results=${days ? Math.min(8000, results * Math.max(1, days)) : results}`
  if (days) {
    url += `&days=${days}`
  }
  if (readApiKey) {
    url += `&api_key=${readApiKey}`
  }
  const res = await fetch(url)
  if (!res.ok) throw new Error('Error al obtener datos de ThingSpeak')
  const data = await res.json()
  return data
}

/**
 * @param {Array} feeds
 * @param {Object} channel
 * @param {boolean} [showDate] - Si true, muestra fecha en el eje X (para rangos de varios días)
 */
export function parseFeedsToChartData(feeds, channel, showDate = false) {
  if (!feeds || !Array.isArray(feeds)) return []
  const fieldMapping = THINGSPEAK_CONFIG.fieldMapping
  const fieldNames = channel?.field1 ? Object.keys(channel).filter(k => k.startsWith('field')) : []

  return feeds.map((feed) => {
    const date = feed.created_at ? new Date(feed.created_at) : null
    const timeStr = date ? date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) : ''
    const dateStr = date ? date.toLocaleDateString('es', { day: '2-digit', month: '2-digit' }) : ''
    const point = {
      time: showDate ? `${dateStr} ${timeStr}` : timeStr,
      fullDate: feed.created_at,
    }
    fieldNames.forEach((field) => {
      const value = feed[field]
      if (value != null && value !== '') {
        const label = channel?.[field] || fieldMapping[field] || field
        point[label] = parseFloat(value) || value
      }
    })
    return point
  }).reverse()
}

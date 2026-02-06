import { THINGSPEAK_CONFIG } from '../config'

const BASE_URL = 'https://api.thingspeak.com'

export async function fetchThingSpeakData() {
  const { channelId, readApiKey, results } = THINGSPEAK_CONFIG
  let url = `${BASE_URL}/channels/${channelId}/feeds.json?results=${results}`
  if (readApiKey) {
    url += `&api_key=${readApiKey}`
  }
  const res = await fetch(url)
  if (!res.ok) throw new Error('Error al obtener datos de ThingSpeak')
  const data = await res.json()
  return data
}

export function parseFeedsToChartData(feeds, channel) {
  if (!feeds || !Array.isArray(feeds)) return []
  const fieldMapping = THINGSPEAK_CONFIG.fieldMapping
  const fieldNames = channel?.field1 ? Object.keys(channel).filter(k => k.startsWith('field')) : []
  
  return feeds.map((feed) => {
    const point = {
      time: feed.created_at ? new Date(feed.created_at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) : '',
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

import { THINGSPEAK_CONFIG, ALERT_THRESHOLDS } from '../config'

/**
 * Detecta alertas solo para los 4 campos del dashboard (field1-field4).
 * @param {Object} feed - Último feed de ThingSpeak
 * @param {Object} channel - Canal de ThingSpeak con nombres de campos
 * @returns {Array} Lista de alertas { type: 'danger'|'warning', message, field }
 */
export function checkAirQualityAlerts(feed, channel = {}) {
  if (!feed) return []
  const fieldMapping = THINGSPEAK_CONFIG.fieldMapping
  const alerts = []

  for (let i = 1; i <= 4; i++) {
    const field = `field${i}`
    const thresholds = ALERT_THRESHOLDS[field]
    if (!thresholds) continue

    const value = parseFloat(feed[field])
    if (isNaN(value)) continue

    const label = channel[field] || fieldMapping[field] || field

    if (value >= thresholds.danger) {
      alerts.push({
        type: 'danger',
        message: `🚨 Alerta crítica: ${label} en ${value.toFixed(2)} - Nivel peligroso`,
        field,
      })
    } else if (value >= thresholds.warning) {
      alerts.push({
        type: 'warning',
        message: `⚠️ Atención: ${label} en ${value.toFixed(2)} - Nivel elevado`,
        field,
      })
    }
  }

  return alerts
}

/**
 * Solicita permiso para notificaciones del navegador.
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }
  return false
}

/**
 * Envía una notificación del navegador.
 */
export function sendBrowserNotification(title, options = {}) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  new Notification(title, {
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    ...options,
  })
}

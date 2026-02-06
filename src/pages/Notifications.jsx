import { useState, useEffect, useRef } from 'react'
import { fetchThingSpeakData } from '../services/thingSpeak'
import {
  checkAirQualityAlerts,
  requestNotificationPermission,
  sendBrowserNotification,
} from '../utils/alerts'
import './Notifications.css'

const NOTIFICATIONS_KEY = 'monitoreo_co2_notifications'
const LAST_ALERT_NOTIFY_KEY = 'monitoreo_co2_last_alert_notify'

function getStoredNotifications() {
  try {
    const stored = localStorage.getItem(NOTIFICATIONS_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (e) {
    return []
  }
}

function saveNotifications(notifications) {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
}

const cardStyle = {
  background: 'rgba(15, 23, 42, 0.6)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(16, 185, 129, 0.2)',
  borderRadius: '12px',
  padding: '1.5rem',
}

const ALERT_POLL_INTERVAL = 60000 // 1 minuto

export default function Notifications() {
  const [notifications, setNotifications] = useState(getStoredNotifications)
  const [liveData, setLiveData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  )
  const lastNotifiedRef = useRef(null)

  // Solicitar permiso para notificaciones al cargar
  useEffect(() => {
    if ('Notification' in window) {
      setNotifPermission(Notification.permission)
    }
  }, [])

  const handleEnableAlerts = async () => {
    const granted = await requestNotificationPermission()
    setNotifPermission(granted ? 'granted' : 'denied')
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const result = await fetchThingSpeakData()
        if (!cancelled) setLiveData(result)
      } catch (e) {
        if (!cancelled) setLiveData(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    const interval = setInterval(load, ALERT_POLL_INTERVAL)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    if (!liveData?.feeds?.length) return
    const last = liveData.feeds[liveData.feeds.length - 1]
    const channel = liveData.channel || {}
    const alerts = checkAirQualityAlerts(last, channel)

    if (alerts.length === 0) return

    const timestamp = last.created_at || new Date().toISOString()
    const newNotifs = alerts.map((a, i) => ({
      id: `${timestamp}-${a.field}-${i}`,
      type: a.type,
      message: a.message,
      timestamp,
    }))

    setNotifications((prev) => {
      const fiveMinAgo = Date.now() - 5 * 60 * 1000
      const recentMessages = new Set(
        prev.filter((n) => new Date(n.timestamp).getTime() > fiveMinAgo).map((n) => n.message)
      )
      const toAdd = newNotifs.filter((n) => !recentMessages.has(n.message))
      if (toAdd.length === 0) return prev
      const updated = [...toAdd, ...prev].slice(0, 50)
      saveNotifications(updated)
      return updated
    })

    // Enviar notificación del navegador cuando el clima está mal
    const dangerAlerts = alerts.filter((a) => a.type === 'danger')
    const warningAlerts = alerts.filter((a) => a.type === 'warning')
    const hasBadConditions = dangerAlerts.length > 0 || warningAlerts.length > 0

    if (hasBadConditions && notifPermission === 'granted') {
      const now = Date.now()
      const lastNotified = lastNotifiedRef.current || 0
      if (now - lastNotified > 120000) {
        lastNotifiedRef.current = now
        const title = dangerAlerts.length > 0
          ? '🚨 Alerta: Calidad del aire en nivel peligroso'
          : '⚠️ Atención: Calidad del aire deteriorada'
        const body =
          dangerAlerts.length > 0
            ? dangerAlerts[0].message.replace(/^[^\s]+\s+/, '')
            : warningAlerts[0].message.replace(/^[^\s]+\s+/, '')
        sendBrowserNotification(title, { body })
      }
    }
  }, [liveData, notifPermission])

  const getTypeStyle = (type) => {
    switch (type) {
      case 'danger':
        return { borderLeft: '4px solid var(--danger)', background: 'rgba(239, 68, 68, 0.1)' }
      case 'warning':
        return { borderLeft: '4px solid var(--warning)', background: 'rgba(245, 158, 11, 0.1)' }
      default:
        return { borderLeft: '4px solid var(--green-500)', background: 'rgba(16, 185, 129, 0.1)' }
    }
  }

  const clearAll = () => {
    setNotifications([])
    saveNotifications([])
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 className="page-title" style={{ fontWeight: 700, color: 'var(--green-400)' }}>
          Notificaciones
        </h1>
        <p style={{ color: 'var(--slate-400)', marginTop: '0.25rem' }}>
          Alertas cuando el clima o la calidad del aire están mal
        </p>
      </div>

      {/* Tarjeta para activar notificaciones del aire - llamativa e interactiva */}
      <div
        className={`notif-activate-card notif-card-border ${notifPermission === 'granted' ? 'activated' : ''}`}
        style={{
          ...cardStyle,
          marginBottom: '1.5rem',
          borderColor: notifPermission === 'granted' ? 'rgba(16, 185, 129, 0.6)' : 'rgba(16, 185, 129, 0.5)',
          background: notifPermission === 'granted'
            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.08) 100%)'
            : 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.05) 100%)',
          borderWidth: 2,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 64,
              height: 64,
              minWidth: 64,
              minHeight: 64,
              background: 'linear-gradient(135deg, var(--green-500), var(--green-400))',
              borderRadius: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)',
            }}
          >
            <span className="notif-bell-icon" style={{ fontSize: '2rem' }}>
              🔔
            </span>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h3
              style={{
                color: 'white',
                fontSize: '1.15rem',
                marginBottom: '0.35rem',
                fontWeight: 700,
              }}
            >
              ¡Activa las alertas del aire!
            </h3>
            <p style={{ color: 'var(--slate-300)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Recibe notificaciones en tu dispositivo cuando CO2, PM2.5, temperatura u otros
              indicadores superen niveles peligrosos. <strong style={{ color: 'var(--green-300)' }}>No te pierdas ninguna alerta.</strong>
            </p>
          </div>
          <div style={{ flexShrink: 0 }}>
            {notifPermission === 'granted' ? (
              <div
                className="notif-activated-badge"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.6rem 1.25rem',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.4), rgba(16, 185, 129, 0.2))',
                  borderRadius: 12,
                  color: 'var(--green-300)',
                  fontSize: '1rem',
                  fontWeight: 600,
                  border: '1px solid rgba(16, 185, 129, 0.5)',
                }}
              >
                ✓ Activadas
              </div>
            ) : (
              <button
                type="button"
                className="notif-activate-btn"
                onClick={handleEnableAlerts}
                style={{
                  padding: '0.85rem 1.5rem',
                  minHeight: 48,
                  background: 'linear-gradient(135deg, var(--green-500), var(--green-400))',
                  border: 'none',
                  borderRadius: 12,
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: 700,
                }}
              >
                Activar ahora →
              </button>
            )}
          </div>
        </div>
        {notifPermission === 'denied' && (
          <p
            style={{
              color: 'var(--slate-400)',
              fontSize: '0.8rem',
              marginTop: '1rem',
              paddingTop: '1rem',
              borderTop: '1px solid rgba(148, 163, 184, 0.2)',
            }}
          >
            ⚠️ Si bloqueaste las notificaciones, habilítalas en la configuración del navegador
            para recibir alertas del aire.
          </p>
        )}
      </div>

      {notifications.length > 0 && (
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            className="notif-clear-btn"
            onClick={clearAll}
            style={{
              padding: '0.5rem 1rem',
              background: 'transparent',
              border: '1px solid var(--slate-600)',
              borderRadius: '8px',
              color: 'var(--slate-400)',
              cursor: 'pointer',
              fontSize: '0.875rem',
              transition: 'all 0.2s',
            }}
          >
            Limpiar todas
          </button>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--slate-400)' }}>
          Cargando...
        </div>
      )}

      {!loading && notifications.length === 0 && (
        <div style={cardStyle}>
          <p style={{ color: 'var(--slate-400)' }}>
            No hay alertas recientes. Las alertas aparecerán aquí cuando el clima o la calidad del
            aire estén mal (CO2 alto, PM2.5/PM10 elevados, temperatura extrema, etc.).
          </p>
          <p style={{ color: 'var(--slate-500)', marginTop: '0.5rem', fontSize: '0.875rem' }}>
            Activa las notificaciones del aire arriba para recibir alertas en tu dispositivo incluso
            cuando no estés en la app.
          </p>
          <p style={{ color: 'var(--slate-500)', marginTop: '0.5rem', fontSize: '0.8rem' }}>
            Configura ThingSpeak en <code>src/config.js</code> para recibir datos en tiempo real.
          </p>
        </div>
      )}

      {!loading && notifications.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {notifications.map((n, i) => (
            <div
              key={n.id}
              className="notif-alert-item"
              style={{
                ...cardStyle,
                ...getTypeStyle(n.type),
                animationDelay: `${i * 0.05}s`,
              }}
            >
              <p style={{ color: 'var(--slate-200)' }}>{n.message}</p>
              <p style={{ color: 'var(--slate-500)', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                {new Date(n.timestamp).toLocaleString('es')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

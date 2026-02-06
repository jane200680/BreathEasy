import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { fetchThingSpeakData } from '../services/thingSpeak'
import { checkAirQualityAlerts } from '../utils/alerts'
import { THINGSPEAK_CONFIG } from '../config'
import './Dashboard.css'

const cardStyle = {
  background: 'rgba(15, 23, 42, 0.6)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(16, 185, 129, 0.2)',
  borderRadius: '16px',
  padding: '2rem',
  transition: 'all 0.3s ease',
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const loadData = async () => {
    try {
      const result = await fetchThingSpeakData()
      setData(result)
      setError(null)
    } catch (e) {
      setError(e.message)
      setData(null)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  const lastFeed = data?.feeds?.[data.feeds.length - 1]
  const channel = data?.channel || {}
  const alerts = checkAirQualityAlerts(lastFeed, channel)
  const isBad = alerts.some((a) => a.type === 'danger')
  const isWarning = alerts.some((a) => a.type === 'warning')
  const quality = isBad ? 'mala' : isWarning ? 'regular' : 'buena'

  const qualityConfig = {
    buena: {
      icon: '✓',
      label: 'Calidad del aire buena',
      sublabel: 'Todo en orden. El aire está limpio.',
      color: 'var(--green-400)',
    },
    regular: {
      icon: '⚠',
      label: 'Calidad del aire regular',
      sublabel: 'Presta atención. Algunos indicadores elevados.',
      color: 'var(--warning)',
    },
    mala: {
      icon: '✗',
      label: 'Calidad del aire mala',
      sublabel: '¡Alerta! Revisa las notificaciones.',
      color: 'var(--danger)',
    },
  }

  const config = qualityConfig[quality]

  return (
    <div>
      <div
        className="dash-header"
        style={{
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1 className="page-title" style={{ fontWeight: 700, color: 'var(--green-400)' }}>
            Hola, {user?.name}
          </h1>
          <p style={{ color: 'var(--slate-400)', marginTop: '0.25rem' }}>
            Calidad del aire en tiempo real
          </p>
        </div>
        {!loading && !error && (
          <button
            type="button"
            className={`dash-refresh-btn ${refreshing ? 'loading' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
            style={{
              padding: '0.5rem 1rem',
              background: 'rgba(16, 185, 129, 0.2)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: 12,
              color: 'var(--green-400)',
              cursor: refreshing ? 'wait' : 'pointer',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span style={{ fontSize: '1.1rem' }}>🔄</span>
            {refreshing ? 'Actualizando...' : 'Actualizar'}
          </button>
        )}
      </div>

      {loading && (
        <div
          className="dash-loading"
          style={{
            textAlign: 'center',
            padding: '3rem',
            color: 'var(--slate-400)',
            fontSize: '1.1rem',
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              margin: '0 auto 1rem',
              border: '3px solid rgba(16, 185, 129, 0.3)',
              borderTopColor: 'var(--green-400)',
              borderRadius: '50%',
              animation: 'dashSpin 1s linear infinite',
            }}
          />
          <div>Cargando datos...</div>
        </div>
      )}

      {error && (
        <div
          style={{
            ...cardStyle,
            borderColor: 'var(--danger)',
            color: '#fca5a5',
            animation: 'dashCardEnter 0.5s ease-out',
          }}
        >
          Error: {error}. Verifica tu configuración en <code>src/config.js</code> (channelId y
          readApiKey de ThingSpeak).
        </div>
      )}

      {!loading && !error && (
        <>
          <div
            className={`dash-quality-card card-mobile ${quality}`}
            style={{
              ...cardStyle,
              maxWidth: 420,
              textAlign: 'center',
              borderWidth: 2,
              borderColor:
                quality === 'mala'
                  ? 'rgba(239, 68, 68, 0.6)'
                  : quality === 'regular'
                    ? 'rgba(245, 158, 11, 0.6)'
                    : 'rgba(16, 185, 129, 0.5)',
              background:
                quality === 'mala'
                  ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(239, 68, 68, 0.08) 100%)'
                  : quality === 'regular'
                    ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.08) 100%)'
                    : 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.08) 100%)',
            }}
          >
            <div
              className={`dash-quality-icon ${quality}`}
              style={{
                fontSize: '4rem',
                marginBottom: '0.75rem',
                lineHeight: 1,
              }}
            >
              {config.icon}
            </div>
            <div
              className="dash-quality-text"
              style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: config.color,
                marginBottom: '0.35rem',
              }}
            >
              {config.label}
            </div>
            <p
              style={{
                color: 'var(--slate-400)',
                fontSize: '0.9rem',
              }}
            >
              {config.sublabel}
            </p>
            {(quality === 'mala' || quality === 'regular') && (
              <button
                type="button"
                onClick={() => navigate('/notificaciones')}
                style={{
                  marginTop: '1.25rem',
                  padding: '0.6rem 1.25rem',
                  background: quality === 'mala' ? 'var(--danger)' : 'var(--warning)',
                  border: 'none',
                  borderRadius: 10,
                  color: 'white',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)'
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                Ver alertas →
              </button>
            )}
          </div>

          {/* 4 campos de ThingSpeak */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '1rem',
              marginTop: '1.5rem',
            }}
          >
            {['field1', 'field2', 'field3', 'field4'].map((field, i) => {
              const label = channel[field] || THINGSPEAK_CONFIG.fieldMapping[field] || field
              const value = lastFeed?.[field]
              const numVal = parseFloat(value)
              const displayValue =
                value != null && value !== ''
                  ? !isNaN(numVal)
                    ? numVal.toFixed(2)
                    : String(value)
                  : '--'
              return (
                <div
                  key={field}
                  className="dash-field-card"
                  style={{
                    ...cardStyle,
                    padding: '1.25rem',
                    textAlign: 'center',
                    animation: `dashCardEnter 0.5s ease-out ${i * 0.08}s both`,
                  }}
                >
                  <div
                    style={{
                      color: 'var(--slate-400)',
                      fontSize: '0.8rem',
                      marginBottom: '0.5rem',
                      lineHeight: 1.3,
                    }}
                  >
                    {label}
                  </div>
                  <div
                    style={{
                      fontSize: '1.5rem',
                      fontWeight: 700,
                      color: 'var(--green-400)',
                    }}
                  >
                    {displayValue}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

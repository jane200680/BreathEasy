import React, { useState, useEffect } from 'react'
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { fetchThingSpeakData, parseFeedsToChartData } from '../services/thingSpeak'
import { THINGSPEAK_CONFIG } from '../config'
import './Charts.css'

const cardStyle = {
  background: 'rgba(15, 23, 42, 0.6)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(16, 185, 129, 0.2)',
  borderRadius: '16px',
  padding: '1.5rem',
  marginBottom: '1.5rem',
}

const COLORS = [
  '#10b981', // verde esmeralda
  '#3b82f6', // azul
  '#f59e0b', // ámbar
  '#8b5cf6', // violeta
  '#ec4899', // rosa
  '#06b6d4', // cyan
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div
      style={{
        background: 'rgba(15, 23, 42, 0.95)',
        border: '1px solid rgba(16, 185, 129, 0.4)',
        borderRadius: 12,
        padding: '0.75rem 1rem',
        boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
        minWidth: 160,
      }}
    >
      <div style={{ color: 'var(--slate-400)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
        {label}
      </div>
      {payload.map((entry, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: entry.color,
            fontSize: '0.9rem',
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: entry.color,
            }}
          />
          {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
        </div>
      ))}
    </div>
  )
}

const DAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function getMondayOfWeek(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(d)
  monday.setDate(d.getDate() + diff)
  return monday
}

function getWeekDaysFromMonday(monday) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

function toYYYYMMDD(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function Charts() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const today = toYYYYMMDD(new Date())
  const [selectedDate, setSelectedDate] = useState(today)

  const loadData = async () => {
    try {
      const result = await fetchThingSpeakData({ days: 14 })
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

  if (loading) {
    return (
      <div>
        <div className="charts-header" style={{ marginBottom: '2rem' }}>
          <h1 className="page-title" style={{ fontWeight: 700, color: 'var(--green-400)' }}>
            Gráficas
          </h1>
          <p style={{ color: 'var(--slate-400)', marginTop: '0.25rem' }}>
            Datos en tiempo real
          </p>
        </div>
        <div
          className="charts-loading"
          style={{
            textAlign: 'center',
            padding: '3rem',
            color: 'var(--slate-400)',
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
              animation: 'chartsSpin 1s linear infinite',
            }}
          />
          <div>Cargando gráficas...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <div className="charts-header" style={{ marginBottom: '2rem' }}>
          <h1 className="page-title" style={{ fontWeight: 700, color: 'var(--green-400)' }}>
            Gráficas
          </h1>
        </div>
        <div
          className="charts-empty"
          style={{ ...cardStyle, borderColor: 'var(--danger)', color: '#fca5a5' }}
        >
          Error: {error}. Configura <code>src/config.js</code> con tu channelId y readApiKey de
          ThingSpeak.
        </div>
      </div>
    )
  }

  const rawChartData = parseFeedsToChartData(
    data?.feeds || [],
    data?.channel || {},
    false
  )
  const chartData = rawChartData.filter((point) => {
    if (!point.fullDate) return false
    const pointDate = toYYYYMMDD(new Date(point.fullDate))
    return pointDate === selectedDate
  })
  const channel = data?.channel || {}

  const mondayOfWeek = getMondayOfWeek(new Date())
  const weekDays = getWeekDaysFromMonday(mondayOfWeek)
  const fieldMapping = THINGSPEAK_CONFIG.fieldMapping
  const fields = Object.keys(channel).filter((k) => k.startsWith('field') && channel[k])

  return (
    <div>
      <div
        className="charts-header"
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
            Gráficas
          </h1>
          <p style={{ color: 'var(--slate-400)', marginTop: '0.25rem' }}>
            Datos en tiempo real
          </p>
        </div>
        <button
          type="button"
          className={`charts-refresh-btn ${refreshing ? 'loading' : ''}`}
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
      </div>

      {rawChartData.length === 0 ? (
        <div className="charts-empty" style={cardStyle}>
          No hay datos disponibles. Verifica que tu canal de ThingSpeak tenga datos y la
          configuración en <code>src/config.js</code>.
        </div>
      ) : (
        <div
          className="charts-card"
          style={{
            ...cardStyle,
            borderWidth: 2,
            borderColor: 'rgba(16, 185, 129, 0.35)',
          }}
        >
          <div style={{ marginBottom: '1rem' }}>
            <h2
              style={{
                fontSize: '1.25rem',
                color: 'var(--green-400)',
                fontWeight: 600,
                marginBottom: '0.75rem',
              }}
            >
              Evolución temporal
            </h2>
            <p style={{ color: 'var(--slate-400)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
              Ver día (semana actual, lunes a domingo):
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              {weekDays.map((d) => {
                const dateStr = toYYYYMMDD(d)
                const isSelected = dateStr === selectedDate
                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDate(dateStr)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      borderRadius: 8,
                      border: `1px solid ${isSelected ? 'var(--green-500)' : 'var(--slate-600)'}`,
                      background: isSelected ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                      color: isSelected ? 'var(--green-400)' : 'var(--slate-400)',
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                      minWidth: 56,
                    }}
                  >
                    {DAY_NAMES[d.getDay() === 0 ? 6 : d.getDay() - 1]} {d.getDate()}
                  </button>
                )
              })}
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.5rem', color: 'var(--slate-400)', fontSize: '0.875rem' }}>
                <span>Otra fecha:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  max={today}
                  style={{
                    padding: '0.4rem 0.5rem',
                    borderRadius: 8,
                    border: '1px solid var(--slate-600)',
                    background: 'rgba(15, 23, 42, 0.8)',
                    color: 'var(--slate-200)',
                    fontSize: '0.875rem',
                  }}
                />
              </label>
            </div>
          </div>

          {chartData.length === 0 ? (
            <div
              className="charts-empty"
              style={{
                ...cardStyle,
                marginTop: 0,
                padding: '1.5rem',
                borderColor: 'rgba(251, 191, 36, 0.4)',
                background: 'rgba(251, 191, 36, 0.08)',
                color: 'var(--slate-300)',
              }}
            >
              No hay datos para el día seleccionado (
              {new Date(selectedDate + 'T12:00:00').toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}
              ). Escoge otro día.
            </div>
          ) : (
          <div className="chart-container charts-container" style={{ height: 400 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
              >
                <defs>
                  {fields.map((_, i) => (
                    <linearGradient
                      key={i}
                      id={`gradient-${i}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148, 163, 184, 0.2)"
                  vertical={false}
                />
                <XAxis
                  dataKey="time"
                  stroke="var(--slate-400)"
                  tick={{ fill: 'var(--slate-400)', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(148, 163, 184, 0.3)' }}
                />
                <YAxis
                  stroke="var(--slate-400)"
                  tick={{ fill: 'var(--slate-400)', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(148, 163, 184, 0.3)' }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(16, 185, 129, 0.3)' }} />
                <Legend
                  wrapperStyle={{ paddingTop: '1rem' }}
                  formatter={(value) => (
                    <span style={{ color: 'var(--slate-300)', fontSize: '0.85rem' }}>{value}</span>
                  )}
                />
                {fields.map((field, i) => {
                  const label = channel[field] || fieldMapping[field] || field
                  const color = COLORS[i % COLORS.length]
                  return (
                    <React.Fragment key={field}>
                      <Area
                        type="monotone"
                        dataKey={label}
                        fill={`url(#gradient-${i})`}
                        stroke="none"
                        isAnimationActive
                        animationDuration={800}
                        animationEasing="ease-out"
                      />
                      <Line
                        type="monotone"
                        dataKey={label}
                        stroke={color}
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 6, fill: color, stroke: 'white', strokeWidth: 2 }}
                        connectNulls
                        isAnimationActive
                        animationDuration={800}
                        animationEasing="ease-out"
                      />
                    </React.Fragment>
                  )
                })}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          )}
        </div>
      )}
    </div>
  )
}

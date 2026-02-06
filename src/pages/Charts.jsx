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

const COLORS = ['#10b981', '#34d399', '#6ee7b7', '#22d3ee', '#a78bfa', '#f472b6']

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

export default function Charts() {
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

  if (loading) {
    return (
      <div>
        <div className="charts-header" style={{ marginBottom: '2rem' }}>
          <h1 className="page-title" style={{ fontWeight: 700, color: 'var(--green-400)' }}>
            Gráficas
          </h1>
          <p style={{ color: 'var(--slate-400)', marginTop: '0.25rem' }}>
            Datos en tiempo real desde ThingSpeak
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

  const chartData = parseFeedsToChartData(data?.feeds || [], data?.channel || {})
  const channel = data?.channel || {}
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
            Datos en tiempo real desde ThingSpeak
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

      {chartData.length === 0 ? (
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
          <h2
            style={{
              fontSize: '1.25rem',
              marginBottom: '1rem',
              color: 'var(--green-400)',
              fontWeight: 600,
            }}
          >
            Evolución temporal
          </h2>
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
        </div>
      )}
    </div>
  )
}

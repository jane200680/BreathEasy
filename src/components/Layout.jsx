import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useAirQualityAlerts } from '../hooks/useAirQualityAlerts'
import './Layout.css'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { alerts } = useAirQualityAlerts({ pollInterval: 60000 })

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const hasDanger = alerts.some((a) => a.type === 'danger')
  const hasWarning = alerts.some((a) => a.type === 'warning')

  const navLinkClass = ({ isActive }) => `layout-nav-link${isActive ? ' active' : ''}`

  return (
    <div className="layout">
      {(hasDanger || hasWarning) && (
        <div
          className="layout-alert"
          style={{
            background: hasDanger
              ? 'linear-gradient(90deg, rgba(239, 68, 68, 0.2), rgba(239, 68, 68, 0.05))'
              : 'linear-gradient(90deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.05))',
            borderBottom: `1px solid ${hasDanger ? 'var(--danger)' : 'var(--warning)'}`,
          }}
        >
          <span className="layout-alert-text" style={{ color: 'white', fontWeight: 500 }}>
            {hasDanger ? '🚨' : '⚠️'} {alerts[0]?.message}
          </span>
          <NavLink
            to="/notificaciones"
            style={{
              padding: '0.5rem 0.75rem',
              background: hasDanger ? 'var(--danger)' : 'var(--warning)',
              borderRadius: '6px',
              color: 'white',
              textDecoration: 'none',
              fontSize: '0.875rem',
              flexShrink: 0,
            }}
          >
            Ver alertas
          </NavLink>
        </div>
      )}
      <nav className="layout-header">
        <span className="layout-brand">
          <span className="layout-brand-icon">🌿</span>
          Monitoreo CO2
        </span>
        <div className="layout-nav-desktop">
          <NavLink to="/" end className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/graficas" className={navLinkClass}>
            Gráficas
          </NavLink>
          <NavLink to="/notificaciones" className={navLinkClass}>
            Notificaciones
          </NavLink>
        </div>
        <div className="layout-user">
          <span className="layout-user-name">{user?.name}</span>
          <button type="button" className="layout-logout" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </nav>
      <main className="layout-main app-main">
        <Outlet />
      </main>
      <nav className="layout-nav-bottom">
        <NavLink to="/" end className={navLinkClass}>
          <span>📊</span>
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/graficas" className={navLinkClass}>
          <span>📈</span>
          <span>Gráficas</span>
        </NavLink>
        <NavLink to="/notificaciones" className={navLinkClass}>
          <span>🔔</span>
          <span>Alertas</span>
        </NavLink>
      </nav>
    </div>
  )
}

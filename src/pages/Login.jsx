import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [appleLoading, setAppleLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const { login, user, resetPassword, loginWithGoogle, loginWithApple, useFirebase } = useAuth()
  const navigate = useNavigate()

  if (user) {
    navigate('/')
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const result = await login(email, password)
      if (result.success) navigate('/')
      else setError(result.error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) {
      setError('Introduce tu email para recuperar la contraseña.')
      return
    }
    setSubmitting(true)
    try {
      const result = await resetPassword(email)
      if (result.success) setResetSent(true)
      else setError(result.error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'max(1.5rem, env(safe-area-inset-top)) max(1.5rem, env(safe-area-inset-right)) max(1.5rem, env(safe-area-inset-bottom)) max(1.5rem, env(safe-area-inset-left))',
        backgroundColor: '#022c22',
        backgroundImage: 'linear-gradient(rgba(2, 44, 34, 0.85) 0%, rgba(15, 23, 42, 0.9) 100%), url(https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div
          style={{
            width: 72,
            height: 72,
            margin: '0 auto 1rem',
            background: 'rgba(16, 185, 129, 0.3)',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '2.5rem' }}>🌿</span>
        </div>
        <h1
          style={{
            textAlign: 'center',
            fontSize: '1.75rem',
            fontWeight: 700,
            color: 'white',
            marginBottom: '0.25rem',
          }}
        >
          BreathEasy
        </h1>
        <p
          style={{
            textAlign: 'center',
            color: 'var(--green-300)',
            fontSize: '0.95rem',
            marginBottom: '2rem',
          }}
        >
          Monitorea la calidad del aire en tiempo real
        </p>

        <form onSubmit={handleSubmit}>
          {(error || resetSent) && (
            <div
              style={{
                padding: '0.75rem',
                background: resetSent ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                border: `1px solid ${resetSent ? 'var(--green-500)' : 'var(--danger)'}`,
                borderRadius: 12,
                color: resetSent ? 'var(--green-300)' : '#fca5a5',
                marginBottom: '1rem',
                fontSize: '0.875rem',
              }}
            >
              {resetSent ? 'Revisa tu correo para restablecer la contraseña.' : error}
            </div>
          )}
          <label
            style={{
              display: 'block',
              marginBottom: '0.5rem',
              color: 'white',
              fontSize: '0.9rem',
            }}
          >
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="nombre@ejemplo.com"
            style={{
              width: '100%',
              padding: '0.875rem 1rem',
              minHeight: 48,
              background: 'rgba(30, 41, 59, 0.9)',
              border: '1px solid rgba(71, 85, 105, 0.5)',
              borderRadius: 12,
              color: 'white',
              marginBottom: '1rem',
              fontSize: '16px',
            }}
          />
          <label
            style={{
              display: 'block',
              marginBottom: '0.5rem',
              color: 'white',
              fontSize: '0.9rem',
            }}
          >
            Contraseña
          </label>
          <div style={{ position: 'relative', marginBottom: '0.5rem' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Introduce tu contraseña"
              style={{
                width: '100%',
                padding: '0.875rem 3rem 0.875rem 1rem',
                minHeight: 48,
                background: 'rgba(30, 41, 59, 0.9)',
                border: '1px solid rgba(71, 85, 105, 0.5)',
                borderRadius: 12,
                color: 'white',
                fontSize: '16px',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--slate-400)',
                cursor: 'pointer',
                padding: 4,
                fontSize: '1.1rem',
              }}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? '🔒' : '👁'}
            </button>
          </div>
          <div style={{ textAlign: 'right', marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={submitting}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--green-400)',
                cursor: submitting ? 'wait' : 'pointer',
                fontSize: '0.875rem',
                padding: 0,
              }}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '0.875rem',
              minHeight: 48,
              background: submitting ? 'var(--slate-600)' : 'var(--green-500)',
              border: 'none',
              borderRadius: 12,
              color: 'white',
              fontWeight: 600,
              fontSize: '1rem',
              cursor: submitting ? 'wait' : 'pointer',
            }}
          >
            {submitting ? 'Verificando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            margin: '1.5rem 0',
          }}
        >
          <div style={{ flex: 1, height: 1, background: 'rgba(148, 163, 184, 0.3)' }} />
          <span style={{ color: 'var(--slate-400)', fontSize: '0.75rem' }}>
            O CONTINÚA CON
          </span>
          <div style={{ flex: 1, height: 1, background: 'rgba(148, 163, 184, 0.3)' }} />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            disabled={!useFirebase || googleLoading}
            style={{
              flex: 1,
              padding: '0.75rem',
              minHeight: 48,
              background: 'rgba(30, 41, 59, 0.9)',
              border: '1px solid rgba(71, 85, 105, 0.5)',
              borderRadius: 12,
              color: 'white',
              fontSize: '0.9rem',
              cursor: !useFirebase || googleLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              opacity: !useFirebase ? 0.6 : 1,
            }}
            onClick={async () => {
              setError('')
              setResetSent(false)
              setGoogleLoading(true)
              try {
                const result = await loginWithGoogle()
                if (result.success) navigate('/')
                else setError(result.error)
              } finally {
                setGoogleLoading(false)
              }
            }}
          >
            <span style={{ fontSize: '1.1rem' }}>G</span>
            {googleLoading ? 'Conectando...' : 'Google'}
          </button>
          <button
            type="button"
            disabled={!useFirebase || appleLoading}
            style={{
              flex: 1,
              padding: '0.75rem',
              minHeight: 48,
              background: 'rgba(30, 41, 59, 0.9)',
              border: '1px solid rgba(71, 85, 105, 0.5)',
              borderRadius: 12,
              color: 'white',
              fontSize: '0.9rem',
              cursor: !useFirebase || appleLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              opacity: !useFirebase ? 0.6 : 1,
            }}
            onClick={async () => {
              setError('')
              setResetSent(false)
              setAppleLoading(true)
              try {
                const result = await loginWithApple()
                if (result.success) navigate('/')
                else setError(result.error)
              } finally {
                setAppleLoading(false)
              }
            }}
          >
            <span style={{ fontSize: '1.1rem' }}></span>
            {appleLoading ? 'Conectando...' : 'Apple'}
          </button>
        </div>

        <p
          style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            color: 'var(--slate-400)',
            fontSize: '0.9rem',
          }}
        >
          ¿Primera vez aquí?{' '}
          <Link
            to="/register"
            style={{ color: 'var(--green-400)', textDecoration: 'none', fontWeight: 500 }}
          >
            Crear cuenta
          </Link>
        </p>
      </div>
    </div>
  )
}

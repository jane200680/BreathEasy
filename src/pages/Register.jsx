import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register, user } = useAuth()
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
      const result = await register(email, password, name)
      if (result.success) navigate('/')
      else setError(result.error)
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '0.875rem 1rem',
    minHeight: 48,
    background: 'rgba(30, 41, 59, 0.9)',
    border: '1px solid rgba(71, 85, 105, 0.5)',
    borderRadius: 12,
    color: 'white',
    marginBottom: '1rem',
    fontSize: '16px',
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
          Crear cuenta
        </h1>
        <p
          style={{
            textAlign: 'center',
            color: 'var(--green-300)',
            fontSize: '0.95rem',
            marginBottom: '2rem',
          }}
        >
          Únete para monitorear la calidad del aire.
        </p>

        <form onSubmit={handleSubmit}>
          {error && (
            <div
              style={{
                padding: '0.75rem',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid var(--danger)',
                borderRadius: 12,
                color: '#fca5a5',
                marginBottom: '1rem',
                fontSize: '0.875rem',
              }}
            >
              {error}
            </div>
          )}
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'white', fontSize: '0.9rem' }}>
            Nombre
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            style={inputStyle}
          />
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'white', fontSize: '0.9rem' }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="nombre@ejemplo.com"
            style={inputStyle}
          />
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'white', fontSize: '0.9rem' }}>
            Contraseña (mín. 6 caracteres)
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Introduce tu contraseña"
              style={{ ...inputStyle, marginBottom: 0, paddingRight: '3rem' }}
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
              {showPassword ? '🙈' : '👁'}
            </button>
          </div>
          <div style={{ height: '1rem' }} />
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
            {submitting ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p
          style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            color: 'var(--slate-400)',
            fontSize: '0.9rem',
          }}
        >
          ¿Ya tienes cuenta?{' '}
          <Link
            to="/login"
            style={{ color: 'var(--green-400)', textDecoration: 'none', fontWeight: 500 }}
          >
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  )
}

import { createContext, useContext, useState, useEffect } from 'react'
import {
  getFirebaseAuth,
  isFirebaseConfigured,
} from '../firebase'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
} from 'firebase/auth'
import { DEMO_USERS, USE_LOCAL_AUTH_FALLBACK } from '../config'

const AuthContext = createContext(null)

const USERS_STORAGE_KEY = 'monitoreo_co2_users'
const CURRENT_USER_KEY = 'monitoreo_co2_current_user'

function getStoredUsers() {
  try {
    const stored = localStorage.getItem(USERS_STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch (e) {}
  return DEMO_USERS
}

function saveUsers(users) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const useFirebase = isFirebaseConfigured() && !USE_LOCAL_AUTH_FALLBACK

  useEffect(() => {
    if (useFirebase) {
      const auth = getFirebaseAuth()
      if (auth) {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
          if (firebaseUser) {
            setUser({
              email: firebaseUser.email,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuario',
              uid: firebaseUser.uid,
            })
          } else {
            setUser(null)
          }
          setLoading(false)
        })
        return () => unsubscribe()
      } else {
        setLoading(false)
        return () => {}
      }
    }
    const stored = localStorage.getItem(CURRENT_USER_KEY)
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch (e) {}
    }
    setLoading(false)
    return () => {}
  }, [useFirebase])

  const login = async (email, password) => {
    if (useFirebase) {
      try {
        const auth = getFirebaseAuth()
        if (!auth) return { success: false, error: 'Firebase no configurado' }
        const userCredential = await signInWithEmailAndPassword(auth, email, password)
        const fbUser = userCredential.user
        setUser({
          email: fbUser.email,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Usuario',
          uid: fbUser.uid,
        })
        return { success: true }
      } catch (e) {
        const msg =
          e.code === 'auth/user-not-found'
            ? 'No existe una cuenta con este email'
            : e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential'
              ? 'Contraseña incorrecta'
              : e.code === 'auth/invalid-email'
                ? 'Email no válido'
                : e.code === 'auth/too-many-requests'
                  ? 'Demasiados intentos. Espera un momento.'
                  : e.message || 'Error al iniciar sesión'
        return { success: false, error: msg }
      }
    }
    const users = getStoredUsers()
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    )
    if (found) {
      const userData = { email: found.email, name: found.name }
      setUser(userData)
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userData))
      return { success: true }
    }
    return { success: false, error: 'Email o contraseña incorrectos' }
  }

  const register = async (email, password, name) => {
    if (useFirebase) {
      try {
        const auth = getFirebaseAuth()
        if (!auth) return { success: false, error: 'Firebase no configurado' }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)
        const fbUser = userCredential.user
        const displayName = name?.trim() || email.split('@')[0]
        if (displayName) {
          await updateProfile(fbUser, { displayName })
        }
        setUser({
          email: fbUser.email,
          name: displayName,
          uid: fbUser.uid,
        })
        return { success: true }
      } catch (e) {
        const msg =
          e.code === 'auth/email-already-in-use'
            ? 'Ya existe una cuenta con este email'
            : e.code === 'auth/weak-password'
              ? 'La contraseña debe tener al menos 6 caracteres'
              : e.code === 'auth/invalid-email'
                ? 'Email no válido'
                : e.code === 'auth/operation-not-allowed'
                  ? 'Firebase: Habilita "Email/Password" en Authentication > Sign-in method'
                  : e.code === 'auth/invalid-api-key'
                    ? 'Configuración de Firebase incorrecta. Revisa apiKey en config.js'
                    : e.code === 'auth/network-request-failed'
                      ? 'Error de conexión. Revisa tu internet.'
                      : e.code === 'auth/too-many-requests'
                        ? 'Demasiados intentos. Espera unos minutos.'
                        : e.message || 'Error al crear la cuenta'
        return { success: false, error: msg }
      }
    }
    const users = getStoredUsers()
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'Ya existe una cuenta con este email' }
    }
    if (password.length < 6) {
      return { success: false, error: 'La contraseña debe tener al menos 6 caracteres' }
    }
    const newUser = { email, password, name: name || email.split('@')[0] }
    users.push(newUser)
    saveUsers(users)
    const userData = { email: newUser.email, name: newUser.name }
    setUser(userData)
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userData))
    return { success: true }
  }

  const loginWithGoogle = async () => {
    if (!useFirebase) return { success: false, error: 'Inicio con Google solo disponible con Firebase.' }
    try {
      const auth = getFirebaseAuth()
      if (!auth) return { success: false, error: 'Firebase no configurado' }
      const provider = new GoogleAuthProvider()
      const userCredential = await signInWithPopup(auth, provider)
      const fbUser = userCredential.user
      setUser({
        email: fbUser.email,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Usuario',
        uid: fbUser.uid,
      })
      return { success: true }
    } catch (e) {
      if (e.code === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Se cerró la ventana. Intenta de nuevo.' }
      }
      const msg =
        e.code === 'auth/popup-blocked'
          ? 'El navegador bloqueó la ventana. Permite ventanas emergentes para este sitio.'
          : e.code === 'auth/cancelled-popup-request'
            ? 'Intenta de nuevo.'
            : e.message || 'Error al iniciar sesión con Google'
      return { success: false, error: msg }
    }
  }

  const loginWithApple = async () => {
    if (!useFirebase) return { success: false, error: 'Inicio con Apple solo disponible con Firebase.' }
    try {
      const auth = getFirebaseAuth()
      if (!auth) return { success: false, error: 'Firebase no configurado' }
      const provider = new OAuthProvider('apple.com')
      provider.addScope('email')
      provider.addScope('name')
      const userCredential = await signInWithPopup(auth, provider)
      const fbUser = userCredential.user
      const name = fbUser.displayName || fbUser.email?.split('@')[0] || 'Usuario'
      setUser({
        email: fbUser.email,
        name,
        uid: fbUser.uid,
      })
      return { success: true }
    } catch (e) {
      if (e.code === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Se cerró la ventana. Intenta de nuevo.' }
      }
      const msg =
        e.code === 'auth/popup-blocked'
          ? 'El navegador bloqueó la ventana. Permite ventanas emergentes para este sitio.'
          : e.code === 'auth/cancelled-popup-request'
            ? 'Intenta de nuevo.'
            : e.code === 'auth/operation-not-allowed'
              ? 'Activa "Apple" en Firebase > Authentication > Sign-in method'
              : e.message || 'Error al iniciar sesión con Apple'
      return { success: false, error: msg }
    }
  }

  const resetPassword = async (email) => {
    if (!useFirebase) return { success: false, error: 'Recupera tu contraseña desde la configuración del administrador.' }
    try {
      const auth = getFirebaseAuth()
      if (!auth) return { success: false, error: 'Firebase no configurado' }
      await sendPasswordResetEmail(auth, email)
      return { success: true }
    } catch (e) {
      return {
        success: false,
        error: e.code === 'auth/user-not-found' ? 'No existe una cuenta con este email' : e.message || 'Error al enviar el correo',
      }
    }
  }

  const logout = async () => {
    if (useFirebase) {
      try {
        const auth = getFirebaseAuth()
        if (auth) await signOut(auth)
      } catch (e) {
        console.error('Error al cerrar sesión:', e)
      }
    }
    setUser(null)
    localStorage.removeItem(CURRENT_USER_KEY)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, resetPassword, loginWithGoogle, loginWithApple, useFirebase }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}

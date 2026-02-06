import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { FIREBASE_CONFIG } from './config'

let app = null
let auth = null

export function initFirebase() {
  if (!FIREBASE_CONFIG.apiKey) return null
  if (app) return { app, auth }
  try {
    app = initializeApp(FIREBASE_CONFIG)
    auth = getAuth(app)
    return { app, auth }
  } catch (e) {
    console.error('Error inicializando Firebase:', e)
    return null
  }
}

export function getFirebaseAuth() {
  if (!auth) initFirebase()
  return auth
}

export function isFirebaseConfigured() {
  return !!FIREBASE_CONFIG.apiKey
}

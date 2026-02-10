
const e = import.meta.env

export const FIREBASE_CONFIG = {
  apiKey: e.VITE_FIREBASE_API_KEY || 'AIzaSyAop-sgudUE3Nq_OKq4b6Y9hETagXzSd80',
  authDomain: e.VITE_FIREBASE_AUTH_DOMAIN || 'appco2-c11a1.firebaseapp.com',
  projectId: e.VITE_FIREBASE_PROJECT_ID || 'appco2-c11a1',
  storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET || 'appco2-c11a1.firebasestorage.app',
  messagingSenderId: e.VITE_FIREBASE_MESSAGING_SENDER_ID || '719012700937',
  appId: e.VITE_FIREBASE_APP_ID || '1:719012700937:web:f1d102a771d9d4b422e9d8',
}

export const USE_LOCAL_AUTH_FALLBACK = e.VITE_USE_LOCAL_AUTH_FALLBACK === 'true'

export const THINGSPEAK_CONFIG = {
  channelId: Number(e.VITE_THINGSPEAK_CHANNEL_ID) || 3217692,
  readApiKey: e.VITE_THINGSPEAK_READ_API_KEY || 'V7OPMF0ZATPDJ5KB',
  results: Number(e.VITE_THINGSPEAK_RESULTS) || 100,
  fieldMapping: {
    field1: e.VITE_THINGSPEAK_FIELD1_NAME || 'Lectura sensor',
    field2: e.VITE_THINGSPEAK_FIELD2_NAME || 'Gases Combustibles (ppm)',
    field3: e.VITE_THINGSPEAK_FIELD3_NAME || 'Concentración Humo (%)',
    field4: e.VITE_THINGSPEAK_FIELD4_NAME || 'Voltaje',
  },
}

export const ALERT_THRESHOLDS = {
  field1: { warning: 500, danger: 800 },
  field2: { warning: 100, danger: 200 },
  field3: { warning: 50, danger: 80 },
  field4: { warning: 4.5, danger: 5 },
}

export const DEMO_USERS = [
  { email: 'admin@monitoreo.com', password: 'admin123', name: 'Administrador' },
  { email: 'usuario@ejemplo.com', password: 'usuario123', name: 'Usuario Demo' },
]

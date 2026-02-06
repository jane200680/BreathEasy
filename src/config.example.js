/**
 * CONFIGURACIÓN - Monitoreo CO2
 * Copia este archivo a config.js y añade tus claves.
 *
 * 1. THINGSPEAK: Obtén tu Read API Key en ThingSpeak.com
 * 2. FIREBASE: Crea un proyecto en console.firebase.google.com
 */

export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
}

export const USE_LOCAL_AUTH_FALLBACK = false

export const THINGSPEAK_CONFIG = {
  channelId: 9,
  readApiKey: '',
  results: 100,
  fieldMapping: {
    field1: 'Lectura sensor',
    field2: 'Gases Combustibles (ppm)',
    field3: 'Concentración Humo (%)',
    field4: 'Voltaje',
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


export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAop-sgudUE3Nq_OKq4b6Y9hETagXzSd80',
  authDomain: 'appco2-c11a1.firebaseapp.com',
  projectId: 'appco2-c11a1',
  storageBucket: 'appco2-c11a1.firebasestorage.app',
  messagingSenderId: '719012700937',
  appId: '1:719012700937:web:f1d102a771d9d4b422e9d8',
}


export const USE_LOCAL_AUTH_FALLBACK = false

export const THINGSPEAK_CONFIG = {
  // ID del canal de ThingSpeak 
  channelId: 3217692,
  

  readApiKey: 'V7OPMF0ZATPDJ5KB',

  results: 100,
  

  fieldMapping: {
    field1: 'Lectura sensor',
    field2: 'Gases Combustibles (ppm)',
    field3: 'Cocentracion Humo (%)',
    field4: 'Voltaje',
  },
}

export const ALERT_THRESHOLDS = {
  field1: { warning: 500, danger: 800 },   // Lectura sensor
  field2: { warning: 100, danger: 200 },  // Gases Combustibles (ppm)
  field3: { warning: 50, danger: 80 },    // Concentración Humo (%)
  field4: { warning: 4.5, danger: 5 },     // Voltaje (V)
}


export const DEMO_USERS = [
  { email: 'admin@monitoreo.com', password: 'admin123', name: 'Administrador' },
  { email: 'usuario@ejemplo.com', password: 'usuario123', name: 'Usuario Demo' },
]

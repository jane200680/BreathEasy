/**
 * CONFIGURACIÓN - Monitoreo CO2
 * 
 * Añade aquí tus claves para que los datos sean reales:
 * 
 * 1. THINGSPEAK: Obtén tu Read API Key en ThingSpeak.com
 *    - Channels > My Channels > Tu canal > API Keys > Read API Key
 *    - Para canales públicos no es necesario (usa channelId público)
 * 
 * 2. FIREBASE: Configuración de Firebase para autenticación de usuarios.
 *    - Crea un proyecto en console.firebase.google.com
 *    - Habilita Authentication > Email/Password
 *    - Copia las credenciales de tu proyecto
 */

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAop-sgudUE3Nq_OKq4b6Y9hETagXzSd80',
  authDomain: 'appco2-c11a1.firebaseapp.com',
  projectId: 'appco2-c11a1',
  storageBucket: 'appco2-c11a1.firebasestorage.app',
  messagingSenderId: '719012700937',
  appId: '1:719012700937:web:f1d102a771d9d4b422e9d8',
}

// Si Firebase da error 400: pon true para usar usuarios locales (localStorage)
// O revisa: Firebase Console > Authentication > Sign-in method > Activa "Email/Password"
export const USE_LOCAL_AUTH_FALLBACK = false

export const THINGSPEAK_CONFIG = {
  // ID del canal de ThingSpeak (ejemplo: 9 es un canal público de demo)
  channelId: 3217692,
  
  // Read API Key - REQUERIDO para canales privados
  // Para canales públicos, deja vacío o comenta
  readApiKey: 'V7OPMF0ZATPDJ5KB',
  
  // Número de resultados a obtener (máximo 8000)
  results: 100,
  

  fieldMapping: {
    field1: 'Lectura sensor',
    field2: 'Gases Combustibles (ppm)',
    field3: 'Cocentracion Humo (%)',
    field4: 'Voltaje',
  },
}

/**
 * Umbrales para alertas - solo los 4 campos del dashboard.
 * field1: Lectura sensor | field2: Gases Combustibles | field3: Humo | field4: Voltaje
 */
export const ALERT_THRESHOLDS = {
  field1: { warning: 500, danger: 800 },   // Lectura sensor
  field2: { warning: 100, danger: 200 },  // Gases Combustibles (ppm)
  field3: { warning: 50, danger: 80 },    // Concentración Humo (%)
  field4: { warning: 4.5, danger: 5 },     // Voltaje (V)
}

/**
 * Usuarios de prueba (solo cuando Firebase NO está configurado)
 * Si FIREBASE_CONFIG tiene apiKey, se usa Firebase Auth.
 */
export const DEMO_USERS = [
  { email: 'admin@monitoreo.com', password: 'admin123', name: 'Administrador' },
  { email: 'usuario@ejemplo.com', password: 'usuario123', name: 'Usuario Demo' },
]

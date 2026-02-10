# Monitoreo CO2 - Calidad del Aire

Aplicación profesional para monitoreo de calidad del aire con integración ThingSpeak.

## Características

- **Login y registro** de usuarios
- **Dashboard** con resumen en tiempo real
- **Gráficas** de datos desde ThingSpeak
- **Notificaciones** y alertas automáticas
- Diseño profesional con paleta verde

## Configuración

1. Copia `src/config.example.js` a `src/config.js`
2. Añade tus claves en `src/config.js`

### 1. ThingSpeak

Edita `src/config.js` y añade tus credenciales:

```javascript
export const THINGSPEAK_CONFIG = {
  channelId: 123456,        // ID de tu canal
  readApiKey: 'TU_READ_KEY', // Read API Key (para canales privados)
  results: 100,
  fieldMapping: {
    field1: 'CO2 (ppm)',
    field2: 'Temperatura (°C)',
    // ... según tu canal
  },
}
```

- **channelId**: En ThingSpeak → Channels → My Channels → tu canal
- **readApiKey**: API Keys → Read API Key (solo para canales privados)

### 2. Firebase (autenticación de usuarios)

Edita `src/config.js` y añade las credenciales de tu proyecto Firebase:

```javascript
export const FIREBASE_CONFIG = {
  apiKey: 'TU_API_KEY',
  authDomain: 'tu-proyecto.firebaseapp.com',
  projectId: 'tu-proyecto',
  storageBucket: 'tu-proyecto.appspot.com',
  messagingSenderId: '123456789',
  appId: '1:123456789:web:abc123',
}
```

**Pasos:**
1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com)
2. Habilita **Authentication** → **Sign-in method** → **Email/Password**
3. En Configuración del proyecto, copia las credenciales

Si no configuras Firebase, la app usa `localStorage` con usuarios de prueba:
- `admin@monitoreo.com` / `admin123`
- `usuario@ejemplo.com` / `usuario123`

## Instalación

```bash
npm install
npm run dev
```

## Subir a GitHub

Para publicar el proyecto en GitHub: **[GITHUB.md](GITHUB.md)** (crear repo, enlazar `origin`, `git push`).

## Scripts

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run preview` - Vista previa del build

## Despliegue en internet (DigitalOcean)

Para subir la app a un servidor en DigitalOcean (Droplet con Nginx), sigue la guía:

**[DEPLOY-DIGITALOCEAN.md](DEPLOY-DIGITALOCEAN.md)**

Incluye: crear el Droplet, instalar Nginx y Node, subir el build y opcionalmente HTTPS con Let's Encrypt. En la carpeta `deploy/` hay configuración de Nginx y scripts para desplegar desde tu PC.

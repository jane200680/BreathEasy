# Desplegar App Monitoreo CO2 en DigitalOcean

Guía para poner la aplicación en internet usando un servidor (Droplet) en DigitalOcean.

## Requisitos

- Cuenta en [DigitalOcean](https://www.digitalocean.com/)
- (Opcional) Un dominio apuntando al servidor
- Tu proyecto con `src/config.js` configurado (Firebase, ThingSpeak)

---

## 1. Crear un Droplet en DigitalOcean

1. Entra en **DigitalOcean** → **Create** → **Droplets**.
2. Elige una imagen:
   - **Ubuntu 22.04 LTS** (recomendado).
3. Plan:
   - **Basic** → **Regular** → el plan más barato suele bastar para esta app (1 GB RAM).
4. Región:
   - Elige la más cercana a tus usuarios (por ejemplo **Frankfurt** o **Madrid** si está disponible).
5. Autenticación:
   - Añade tu **SSH key** para poder entrar sin contraseña.
6. Nombre del Droplet (ej.: `app-monitoreo-co2`) y haz clic en **Create Droplet**.

Cuando esté creado, anota la **IP pública** (ej.: `164.92.xxx.xxx`).

---

## 2. Conectarte al servidor por SSH

Desde tu PC (PowerShell o Git Bash):

```bash
ssh root@TU_IP_PUBLICA
```

Sustituye `TU_IP_PUBLICA` por la IP del Droplet. La primera vez acepta el fingerprint escribiendo `yes`.

---

## 3. Instalar Nginx y Node.js en el servidor

Ejecuta en el servidor (como `root` o con `sudo`):

```bash
# Actualizar paquetes
apt update && apt upgrade -y

# Nginx (servidor web)
apt install -y nginx

# Node.js 20 (para poder hacer npm run build en el servidor)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Verificar
node -v
npm -v
nginx -v
```

---

## 4. Subir el proyecto al servidor

Tienes dos opciones: **construir en tu PC y subir solo la carpeta `dist`**, o **subir el código y construir en el servidor**.

### Opción A: Build en tu PC y subir solo `dist`

En **tu PC**, en la carpeta del proyecto:

```bash
# Instalar dependencias y generar build
npm ci
# Crea src/config.js si no existe (copia de config.example.js y rellena tus claves)
npm run build
```

Luego sube la carpeta `dist` al servidor (sustituye `TU_IP` y la ruta si usas otro usuario):

```bash
# Desde tu PC (PowerShell puede usar scp)
scp -r dist root@TU_IP_PUBLICA:/var/www/app-monitoreo-co2
```

Si la carpeta `/var/www/app-monitoreo-co2` no existe en el servidor, créala antes por SSH:

```bash
ssh root@TU_IP_PUBLICA "mkdir -p /var/www/app-monitoreo-co2"
```

Luego en el servidor, los archivos deben quedar así:  
`/var/www/app-monitoreo-co2/index.html`,  
`/var/www/app-monitoreo-co2/assets/`, etc.

### Opción B: Subir código y construir en el servidor

En tu PC:

```bash
# Empaquetar el proyecto (incluye todo menos node_modules)
# Opción 1: con tar (Git Bash o WSL)
tar --exclude='node_modules' --exclude='dist' --exclude='.git' -czvf app-monitoreo-co2.tar.gz .

# Opción 2: con rsync (si tienes rsync/ssh)
rsync -avz --exclude node_modules --exclude dist --exclude .git . root@TU_IP_PUBLICA:/var/www/app-monitoreo-co2-src/
```

En el **servidor**:

```bash
mkdir -p /var/www/app-monitoreo-co2-src
cd /var/www/app-monitoreo-co2-src
# Si subiste por rsync, ya estás aquí. Si subiste el .tar.gz:
# scp app-monitoreo-co2.tar.gz root@TU_IP:/var/www/app-monitoreo-co2-src/
# tar -xzvf app-monitoreo-co2.tar.gz

# Crear config.js (copia del example y edita con nano)
cp src/config.example.js src/config.js
nano src/config.js
# Pega tus claves de Firebase y ThingSpeak, guarda (Ctrl+O, Enter, Ctrl+X)

npm ci
npm run build

# Copiar el build a la carpeta que usará Nginx
mkdir -p /var/www/app-monitoreo-co2
cp -r dist/* /var/www/app-monitoreo-co2/
```

---

## 5. Configurar Nginx

En el servidor:

```bash
# Copiar la config de Nginx del proyecto
# (primero sube el archivo deploy/nginx-app-monitoreo.conf al servidor, o créalo ahí)

nano /etc/nginx/sites-available/app-monitoreo-co2
```

Pega el contenido de `deploy/nginx-app-monitoreo.conf` del repositorio. Si usas **dominio**, cambia la línea `server_name _;` por tu dominio, por ejemplo:

```nginx
server_name tudominio.com www.tudominio.com;
```

Guarda el archivo. Luego:

```bash
# Activar el sitio
ln -sf /etc/nginx/sites-available/app-monitoreo-co2 /etc/nginx/sites-enabled

# Quitar el sitio por defecto si no lo quieres
rm -f /etc/nginx/sites-enabled/default

# Comprobar que la config es correcta
nginx -t

# Recargar Nginx
systemctl reload nginx
```

Comprueba que la carpeta del sitio existe y tiene los archivos:

```bash
ls -la /var/www/app-monitoreo-co2
# Debe haber index.html y assets/
```

---

## 6. Abrir la app en el navegador

Abre:

```text
http://TU_IP_PUBLICA
```

o, si configuraste dominio:

```text
http://tudominio.com
```

Deberías ver la app de Monitoreo CO2 (login, gráficas, etc.).

---

## 7. (Opcional) HTTPS con Let's Encrypt

Si tienes un dominio apuntando a la IP del Droplet:

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d tudominio.com -d www.tudominio.com
```

Sigue las instrucciones. Certbot configurará HTTPS y la renovación automática.

Luego abre: `https://tudominio.com`

---

## 8. Actualizar la app más adelante

Si construyes en tu PC y subes `dist`:

```bash
npm run build
scp -r dist/* root@TU_IP_PUBLICA:/var/www/app-monitoreo-co2/
```

Si construyes en el servidor:

```bash
# En tu PC: sube los cambios (rsync o tar)
# En el servidor:
cd /var/www/app-monitoreo-co2-src
# actualiza código (git pull o sube de nuevo)
npm run build
cp -r dist/* /var/www/app-monitoreo-co2/
```

No hace falta reiniciar Nginx para ver los cambios; solo hace falta sustituir los archivos en `/var/www/app-monitoreo-co2/`.

---

## Resumen de rutas en el servidor

| Ruta | Uso |
|------|-----|
| `/var/www/app-monitoreo-co2/` | Archivos estáticos (index.html, assets) que sirve Nginx |
| `/etc/nginx/sites-available/app-monitoreo-co2` | Configuración de Nginx |
| (Opcional) `/var/www/app-monitoreo-co2-src/` | Código fuente si construyes en el servidor |

---

## Problemas frecuentes

- **Pantalla en blanco**: Revisa que `root` en Nginx apunte a `/var/www/app-monitoreo-co2` y que exista `index.html`. Revisa la consola del navegador (F12) por errores de rutas o de Firebase/ThingSpeak.
- **404 al recargar en una ruta**: La config de Nginx debe tener `try_files $uri $uri/ /index.html;` dentro de `location /`.
- **Firebase/ThingSpeak no funcionan**: Comprueba que en producción usas el mismo `config.js` (o las mismas variables de entorno si las usas) que en local, y que los dominios estén autorizados en la consola de Firebase si aplica.

Si quieres, en el siguiente paso podemos añadir un script (por ejemplo `deploy.sh`) que desde tu PC haga `npm run build` y suba `dist` al servidor con un solo comando.

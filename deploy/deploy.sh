#!/usr/bin/env bash
# Script de despliegue - App Monitoreo CO2
# Uso: ./deploy/deploy.sh [usuario@]IP [--build]
# Ejemplo: ./deploy/deploy.sh root@164.92.xxx.xxx --build

set -e
SERVER="${1:?Falta el servidor. Uso: $0 usuario@IP [--build]}"
DO_BUILD=false
[[ "$2" == "--build" ]] && DO_BUILD=true

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_ROOT"
REMOTE_PATH="/var/www/app-monitoreo-co2"

if [[ "$DO_BUILD" == true ]]; then
  echo "Instalando dependencias y construyendo..."
  npm ci
  npm run build
fi

if [[ ! -f dist/index.html ]]; then
  echo "ERROR: No existe dist/index.html. Ejecuta antes: npm run build"
  exit 1
fi

echo "Subiendo archivos al servidor..."
ssh "$SERVER" "mkdir -p $REMOTE_PATH"
rsync -avz --delete dist/ "$SERVER:$REMOTE_PATH/"
echo "Listo. Abre http://TU_IP en el navegador."

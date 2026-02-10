# Script de despliegue - App Monitoreo CO2
# Uso: .\deploy\deploy.ps1 -Server root@TU_IP
# Requiere: haber hecho npm run build antes, o usar -Build para construirlo

param(
    [Parameter(Mandatory = $true)]
    [string]$Server,
    [switch]$Build
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $projectRoot

if ($Build) {
    Write-Host "Instalando dependencias y construyendo..." -ForegroundColor Cyan
    npm ci
    npm run build
}

if (-not (Test-Path "dist\index.html")) {
    Write-Host "ERROR: No existe dist\index.html. Ejecuta antes: npm run build" -ForegroundColor Red
    exit 1
}

Write-Host "Creando carpeta en el servidor y subiendo archivos..." -ForegroundColor Cyan
$remotePath = "/var/www/app-monitoreo-co2"
# Crear carpeta remota
ssh $Server "mkdir -p $remotePath"
# Subir contenido de dist
scp -r dist\* "${Server}:${remotePath}/"
Write-Host "Listo. Abre http://TU_IP en el navegador (sustituye TU_IP por la IP del servidor)." -ForegroundColor Green

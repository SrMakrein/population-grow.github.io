# ============================================================
# INSTRUCCIONES PARA EJECUTAR CITY BUILDER EN WINDOWS
# ============================================================

Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🏙️  CITY BUILDER GAME - INICIO RÁPIDO WINDOWS" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Verificar si estamos en la carpeta correcta
if (Test-Path "index.html") {
    Write-Host "✅ Carpeta del proyecto detectada" -ForegroundColor Green
} else {
    Write-Host "❌ ERROR: No se encuentra index.html" -ForegroundColor Red
    Write-Host "Asegúrate de estar en la carpeta del proyecto City Builder"
    exit
}

Write-Host ""
Write-Host "📋 OPCIONES DE EJECUCIÓN:" -ForegroundColor Cyan
Write-Host ""
Write-Host "  1. Abrir directamente en navegador (Más fácil)" -ForegroundColor White
Write-Host "  2. Servidor Python (Recomendado)" -ForegroundColor White
Write-Host "  3. Servidor Node.js (Si tienes Node instalado)" -ForegroundColor White
Write-Host "  4. Verificar archivos" -ForegroundColor White
Write-Host "  5. Salir" -ForegroundColor White
Write-Host ""

$option = Read-Host "Selecciona una opción (1-5)"

switch($option) {
    "1" {
        Write-Host ""
        Write-Host "🌐 Abriendo juego en navegador..." -ForegroundColor Green
        $path = (Get-Item "index.html").FullName
        Start-Process $path
        Write-Host "✅ El juego debería abrirse en tu navegador predeterminado" -ForegroundColor Green
        Write-Host ""
    }
    
    "2" {
        Write-Host ""
        Write-Host "🐍 Iniciando servidor Python..." -ForegroundColor Green
        Write-Host ""
        Write-Host "El servidor se está iniciando en http://localhost:8000" -ForegroundColor Cyan
        Write-Host "Abre esa dirección en tu navegador" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Presiona Ctrl+C para detener el servidor" -ForegroundColor Yellow
        Write-Host ""
        python -m http.server 8000
    }
    
    "3" {
        Write-Host ""
        # Verificar si node está instalado
        if (Get-Command node -ErrorAction SilentlyContinue) {
            Write-Host "📦 Instalando http-server..." -ForegroundColor Green
            npm install -g http-server
            Write-Host ""
            Write-Host "🌐 Iniciando servidor..." -ForegroundColor Green
            Write-Host "El servidor se está iniciando en http://localhost:8080" -ForegroundColor Cyan
            Write-Host "Abre esa dirección en tu navegador" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "Presiona Ctrl+C para detener el servidor" -ForegroundColor Yellow
            Write-Host ""
            http-server
        } else {
            Write-Host "❌ Node.js no está instalado" -ForegroundColor Red
            Write-Host "Descárgalo desde: https://nodejs.org/" -ForegroundColor Yellow
        }
    }
    
    "4" {
        Write-Host ""
        Write-Host "🔍 Verificando archivos del proyecto..." -ForegroundColor Cyan
        Write-Host ""
        
        $files = @(
            "index.html",
            "package.json",
            "js/game.js",
            "js/buildings.js",
            "js/resources.js",
            "js/tiles.js",
            "js/ui.js",
            "js/storage.js",
            "css/styles.css",
            "README.md",
            "ARCHITECTURE.md"
        )
        
        $missing = 0
        foreach ($file in $files) {
            if (Test-Path $file) {
                Write-Host "  ✅ $file" -ForegroundColor Green
            } else {
                Write-Host "  ❌ FALTA: $file" -ForegroundColor Red
                $missing++
            }
        }
        
        Write-Host ""
        if ($missing -eq 0) {
            Write-Host "✅ Todos los archivos están presentes" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Faltan $missing archivos" -ForegroundColor Yellow
        }
        Write-Host ""
    }
    
    "5" {
        Write-Host "👋 ¡Hasta pronto!" -ForegroundColor Cyan
        exit
    }
    
    default {
        Write-Host "❌ Opción no válida" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "📚 Para más información, abre:" -ForegroundColor Cyan
Write-Host "  • START_HERE.md - Información general" -ForegroundColor White
Write-Host "  • QUICK_START.md - Guía rápida" -ForegroundColor White
Write-Host "  • README.md - Documentación completa" -ForegroundColor White
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan

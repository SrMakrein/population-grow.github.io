#!/bin/bash
# Script de verificación del proyecto City Builder
# Verifica que todos los archivos necesarios existan

echo "🔍 Verificando estructura del proyecto City Builder..."
echo ""

files_ok=0
files_missing=0

check_file() {
    if [ -f "$1" ]; then
        echo "✅ $1"
        ((files_ok++))
    else
        echo "❌ FALTA: $1"
        ((files_missing++))
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo "✅ 📁 $1/"
        ((files_ok++))
    else
        echo "❌ FALTA: $1/"
        ((files_missing++))
    fi
}

echo "📄 Archivos principales:"
check_file "index.html"
check_file "package.json"
echo ""

echo "📁 Directorios:"
check_dir "js"
check_dir "css"
check_dir "assets"
echo ""

echo "📚 Archivos JavaScript:"
check_file "js/buildings.js"
check_file "js/resources.js"
check_file "js/tiles.js"
check_file "js/storage.js"
check_file "js/ui.js"
check_file "js/game.js"
echo ""

echo "🎨 Archivos CSS:"
check_file "css/styles.css"
echo ""

echo "📖 Documentación:"
check_file "README.md"
check_file "ARCHITECTURE.md"
check_file "QUICK_START.md"
check_file "GITHUB_PAGES_DEPLOY.md"
check_file "RESUMEN_EJECUTIVO.md"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Archivos OK: $files_ok"
echo "❌ Archivos faltantes: $files_missing"
echo ""

if [ $files_missing -eq 0 ]; then
    echo "🎉 ¡Todos los archivos están presentes!"
    echo ""
    echo "🚀 Próximos pasos:"
    echo "1. Abre index.html en tu navegador"
    echo "2. O ejecuta: python -m http.server 8000"
    echo "3. Accede a: http://localhost:8000"
else
    echo "⚠️  Hay archivos faltantes. Por favor, verifica la estructura."
fi

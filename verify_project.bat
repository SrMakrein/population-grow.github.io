@echo off
REM Script de verificación del proyecto City Builder para Windows
REM Verifica que todos los archivos necesarios existan

echo.
echo 🔍 Verificando estructura del proyecto City Builder...
echo.

setlocal enabledelayedexpansion

set files_ok=0
set files_missing=0

:check_main_files
if exist "index.html" (
    echo ✅ index.html
    set /a files_ok+=1
) else (
    echo ❌ FALTA: index.html
    set /a files_missing+=1
)

if exist "package.json" (
    echo ✅ package.json
    set /a files_ok+=1
) else (
    echo ❌ FALTA: package.json
    set /a files_missing+=1
)

echo.
echo 📁 Directorios:
if exist "js\" (
    echo ✅ 📁 js/
    set /a files_ok+=1
) else (
    echo ❌ FALTA: js/
    set /a files_missing+=1
)

if exist "css\" (
    echo ✅ 📁 css/
    set /a files_ok+=1
) else (
    echo ❌ FALTA: css/
    set /a files_missing+=1
)

echo.
echo 📚 Archivos JavaScript:
for %%f in (buildings resources tiles storage ui game) do (
    if exist "js\%%f.js" (
        echo ✅ js/%%f.js
        set /a files_ok+=1
    ) else (
        echo ❌ FALTA: js/%%f.js
        set /a files_missing+=1
    )
)

echo.
echo 🎨 Archivos CSS:
if exist "css\styles.css" (
    echo ✅ css/styles.css
    set /a files_ok+=1
) else (
    echo ❌ FALTA: css/styles.css
    set /a files_missing+=1
)

echo.
echo 📖 Documentación:
for %%f in (README ARCHITECTURE QUICK_START GITHUB_PAGES_DEPLOY RESUMEN_EJECUTIVO) do (
    if exist "%%f.md" (
        echo ✅ %%f.md
        set /a files_ok+=1
    ) else (
        echo ❌ FALTA: %%f.md
        set /a files_missing+=1
    )
)

echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo ✅ Archivos OK: !files_ok!
echo ❌ Archivos faltantes: !files_missing!
echo.

if !files_missing! equ 0 (
    echo 🎉 ¡Todos los archivos están presentes!
    echo.
    echo 🚀 Próximos pasos:
    echo 1. Opción A: Abre index.html en tu navegador
    echo 2. Opción B: Ejecuta: python -m http.server 8000
    echo 3. Opción C: Ejecuta: npx http-server
    echo 4. Accede a: http://localhost:8000 o http://localhost:8080
) else (
    echo ⚠️  Hay archivos faltantes. Por favor, verifica la estructura.
)

echo.
pause

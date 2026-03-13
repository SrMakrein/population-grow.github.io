# City Builder Game - GitHub Pages Deployment Guide

## 🌐 Opción A: Usar tu-usuario.github.io (Recomendado)

### Paso 1: Crear Repositorio Principal
```bash
# En GitHub.com, crea repo: tu-usuario.github.io
# Reemplaza "tu-usuario" con tu username real
```

### Paso 2: Clonar y Configurar Localmente
```bash
git clone https://github.com/tu-usuario/tu-usuario.github.io.git
cd tu-usuario.github.io

# Copiar archivos de City Builder aquí
# (Todos los archivos: index.html, css/, js/, etc)

git add .
git commit -m "Initial commit: City Builder game"
git push -u origin main
```

### Paso 3: Verificar Publicación
- El juego estará disponible en: **https://tu-usuario.github.io**
- Puede tomar 1-2 minutos en actualizar

---

## 🌐 Opción B: Usar Repositorio Personalizado

### Paso 1: Crear Repositorio
```bash
# En GitHub.com, crea repo: ciudad-builder
# (O cualquier otro nombre que prefieras)
```

### Paso 2: Configurar Localmente
```bash
git init
git add .
git commit -m "Initial commit: City Builder game"
git remote add origin https://github.com/tu-usuario/ciudad-builder.git
git branch -M main
git push -u origin main
```

### Paso 3: Activar GitHub Pages

1. Ve a tu repositorio en GitHub
2. Settings → Pages
3. Branch: main, Folder: / (root)
4. Save

### Paso 4: Acceder al Juego
- Disponible en: **https://tu-usuario.github.io/ciudad-builder**
- Espera 1-2 minutos para que se publique

---

## 🔧 Alternativa: Usar Branch gh-pages

```bash
# Crear rama especial para GitHub Pages
git checkout -b gh-pages

# Hacer todos los cambios y commits
git push origin gh-pages
```

En Settings → Pages: seleccionar branch gh-pages

---

## ✅ Verificación

Después de publicar, verifica que:
- [ ] El juego carga sin errores
- [ ] Los controles funcionan
- [ ] Los gráficos se ven bien
- [ ] El audio (si lo hay) funciona
- [ ] El guardado persiste
- [ ] Es accesible desde móvil

---

## 📝 Actualizar el Juego

Para subir nuevas versiones:

```bash
# Hacer cambios locales
# ...

# Commit y push
git add .
git commit -m "Feature: Add new buildings"
git push origin main

# GitHub Pages se actualiza automáticamente
```

---

## 🎯 Dominio Personalizado (Opcional)

Si tienes dominio propio:

1. Compra dominio (Namecheap, GoDaddy, etc)
2. En GitHub Settings → Pages
3. Custom domain: tu-dominio.com
4. En proveedor dominio, apunta a GitHub IP
5. Espera propagación DNS

---

## 🚀 Pasos Finales

1. Verifica todo funciona localmente: `python -m http.server 8000`
2. Sube a GitHub
3. Comparte URL con amigos
4. ¡Disfruta!

---

## ❓ Solución de Problemas

### El sitio muestra 404
- Espera 2-3 minutos más
- Verifica que publicaste en rama correcta
- En Settings → Pages, verifica source

### Cambios no aparecen
- Limpia caché del navegador (Ctrl+Shift+Del)
- Fuerza reload (Ctrl+F5)
- Espera un poco más

### El canvas no se ve
- Verifica tamaño del canvas en HTML
- Abre consola (F12) para errores
- Prueba otro navegador

---

**¡Listo para publicar! 🚀**

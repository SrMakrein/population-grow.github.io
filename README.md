# 🏙️ City Builder - Prototipo Completo

Un juego de construcción de ciudades basado en recursos, 100% funcional en el navegador sin necesidad de servidor.

## 📋 Índice

- [Características](#características)
- [Arquitectura](#arquitectura)
- [Instalación y Ejecución](#instalación-y-ejecución)
- [Cómo Jugar](#cómo-jugar)
- [Edificios Disponibles](#edificios-disponibles)
- [Sistema de Recursos](#sistema-de-recursos)
- [Controles](#controles)
- [Guardado y Carga](#guardado-y-carga)
- [Despliegue en GitHub Pages](#despliegue-en-github-pages)
- [Ideas de Ampliación](#ideas-de-ampliación)

---

## 🎮 Características

### Implementadas ✅

1. **Mapa de 50x50 Tiles**
   - Grilla completamente navegable
   - Desplazamiento con teclado, rueda del ratón y arrastre
   - Visualización óptima de edificios

2. **Sistema de Construcción**
   - 7 tipos diferentes de edificios
   - Validación de espacio y recursos
   - Vista previa de construcción
   - Demolición con reembolso del 50%

3. **Sistema de Recursos**
   - Madera 🪵
   - Piedra 🪨
   - Comida 🥘
   - Capacidad de almacenamiento (ampliable con almacenes)

4. **Producción Automática**
   - Ciclos de simulación ajustables (1x, 2x, 4x)
   - Producción en tiempo real de recursos
   - Modificadores por edificios especiales

5. **Sistema de Población**
   - Basado en casas construidas
   - Afecta la producción de recursos
   - Visible en estadísticas

6. **Interfaz Completa**
   - Panel lateral con recursos y construcción
   - Información detallada de cada edificio
   - Notificaciones en tiempo real
   - Diseño responsivo

7. **Guardado Persistente**
   - localStorage para persistencia
   - Carga automática de última partida
   - Exportación e importación de guardados

---

## 🏗️ Arquitectura

### Estructura Modular

```
City Builder/
├── index.html              (Archivo principal HTML)
├── css/
│   └── styles.css         (Estilos completos)
├── js/
│   ├── buildings.js       (Definición de edificios)
│   ├── resources.js       (Sistema de recursos)
│   ├── tiles.js           (Sistema de mapa/tiles)
│   ├── storage.js         (Guardado/carga con localStorage)
│   ├── ui.js              (Interfaz de usuario)
│   └── game.js            (Lógica principal)
└── assets/                (Carpeta para activos futuros)
```

### Flujo de Datos

```
game.js (Orquestador)
    ↓
├── buildings.js (Definiciones de edificios)
├── resources.js (Gestión de recursos)
├── tiles.js (Sistema de mapa)
├── ui.js (Renderizado de UI)
├── storage.js (Persistencia)
└── Renderizado en Canvas
```

### Clases Principales

#### **CityBuilderGame**
- Orquesta todo el juego
- Maneja el game loop
- Procesa entrada del usuario
- Realiza actualizaciones de simulación

#### **TileMap**
- Gestiona la grilla de tiles
- Coloca y demolición de edificios
- Validación de espacio

#### **ResourceSystem**
- Mantiene cantidad de recursos
- Calcula producción
- Verifica asequibilidad

#### **GameUI**
- Actualiza elementos DOM
- Maneja selección de edificios
- Muestra notificaciones

#### **GameStorage**
- Serializa/deserializa estado
- Maneja localStorage
- Exportación/importación

---

## 🚀 Instalación y Ejecución

### Requisitos
- Navegador moderno (Chrome, Firefox, Edge, Safari)
- HTML5 Canvas soportado
- JavaScript habilitado

### Pasos para Ejecutar Localmente

1. **Descargar o clonar el proyecto**
   ```bash
   git clone https://github.com/tu-usuario/city-builder.git
   cd city-builder
   ```

2. **Opción A: Abrir directamente**
   - Doble-clic en `index.html`
   - El juego se abrirá en tu navegador por defecto

3. **Opción B: Con servidor local** (Recomendado)
   ```bash
   # Con Python 3
   python -m http.server 8000
   
   # O con Node.js
   npx http-server
   ```
   - Acceder a `http://localhost:8000`

4. **Opción C: Live Server en VS Code**
   - Instalar extensión "Live Server"
   - Click derecho en `index.html` → "Open with Live Server"

---

## 🎮 Cómo Jugar

### Objetivo
Construir una ciudad próspera gestión óptima de recursos y población.

### Mecánicas Básicas

1. **Construcción**
   - Selecciona un edificio en el panel lateral derecho
   - Pasa el mouse sobre el mapa para ver la vista previa (verde = válido, rojo = inválido)
   - Click izquierdo para construir

2. **Demolición**
   - Click derecho sobre un edificio
   - Confirma la demolición
   - Recupera el 50% del costo

3. **Navegación del Mapa**
   - **Rueda del ratón**: Desplazar arriba/abajo
   - **Flechas del teclado**: Desplazar en cualquier dirección
   - **Click central + arrastrar**: Mover cámara libremente
   - **Ctrl + Click izquierdo + arrastrar**: Alternativa para mover cámara

4. **Gestión de Recursos**
   - Observa la producción en tiempo real
   - Cada edificio productor genera recursos automáticamente
   - Los recursos se almacenan hasta la capacidad máxima

5. **Población**
   - Cada casa proporciona 5 habitantes
   - La población aparece en el header

---

## 🏢 Edificios Disponibles

### Edificios Residenciales

#### 🏠 Casa
- **Tamaño**: 2x2 tiles
- **Costo**: 10 madera, 5 piedra
- **Función**: Proporciona 5 población
- **Efectos**: Base para industria

### Edificios Productores

#### 🌲 Aserradero (Lumber Mill)
- **Tamaño**: 2x2 tiles
- **Costo**: 20 madera, 10 piedra, 5 comida
- **Producción**: +2 madera/ciclo
- **Mejor para**: Inicio temprano

#### ⛏️ Cantera (Quarry)
- **Tamaño**: 2x2 tiles
- **Costo**: 15 madera, 5 piedra, 5 comida
- **Producción**: +1.5 piedra/ciclo
- **Mejor para**: Construcciones masivas

#### 🌾 Granja (Farm)
- **Tamaño**: 2x2 tiles
- **Costo**: 10 madera, 5 piedra
- **Producción**: +3 comida/ciclo
- **Mejor para**: Sustentar población

#### ⚙️ Molino (Mill)
- **Tamaño**: 2x2 tiles
- **Costo**: 20 madera, 25 piedra, 10 comida
- **Producción**: +2 comida/ciclo
- **Mejor para**: Late game

### Edificios Especiales

#### 🏪 Mercado (Market)
- **Tamaño**: 2x2 tiles
- **Costo**: 30 madera, 30 piedra, 15 comida
- **Efecto**: Aumenta ALL producción +25%
- **Mejor para**: Boost de producción

#### 📦 Almacén (Warehouse)
- **Tamaño**: 3x2 tiles
- **Costo**: 25 madera, 20 piedra, 5 comida
- **Efecto**: +500 capacidad de almacenamiento
- **Mejor para**: Late game

---

## 📦 Sistema de Recursos

### Recursos Base

| Recurso | Emoji | Producción Base | Uso Principal |
|---------|-------|-----------------|---------------|
| Madera  | 🪵    | -               | Construcción  |
| Piedra  | 🪨    | -               | Construcción  |
| Comida  | 🥘    | -               | Consumo       |

### Gestión de Almacenamiento

- **Capacidad Base**: 1000 unidades (total)
- **Ampliación**: Cada almacén +500 capacidad
- **Repartido equitativamente** entre los 3 recursos

### Ciclos de Simulación

- **Normal**: 1 segundo por ciclo
- **Rápido**: 0.5 segundos por ciclo (2x)
- **Muy rápido**: 0.25 segundos por ciclo (4x)

---

## ⌨️ Controles

### Ratón
| Acción | Efecto |
|--------|--------|
| Click izquierdo | Construir edificio seleccionado |
| Click derecho | Demoler edificio |
| Rueda arriba/abajo | Desplazar cámara |
| Botón central + arrastrar | Mover cámara |
| Ctrl + Click izquierdo + arrastrar | Mover cámara (alternativa) |

### Teclado
| Tecla | Efecto |
|-------|--------|
| ↑ / ↓ / ← / → | Mover cámara |
| ESC | Deseleccionar edificio |
| Ctrl + S | Guardar partida |

### Panel Lateral
- Seleccionar edificio para construcción
- Ver recursos disponibles
- Ver producción en tiempo real
- Guardar/Cargar/Nuevo juego

---

## 💾 Guardado y Carga

### Almacenamiento

El juego utiliza **localStorage** del navegador para persistencia:

```javascript
// Se guarda automáticamente:
- Estado del mapa completo
- Recursos disponibles
- Ciclo actual
- Velocidad de juego
- Población
```

### Funcionalidades

1. **Guardado Manual**
   - Click en botón "💾 Guardar"
   - O presionar `Ctrl + S`

2. **Carga Automática**
   - Al abrir el juego, carga última partida automáticamente

3. **Carga Manual**
   - Click en botón "📂 Cargar"
   - Carga la partida guardada

4. **Nuevo Juego**
   - Click en botón "🔄 Nuevo Juego"
   - Requiere confirmación

### Límites de Almacenamiento

- **Espacio disponible**: ~5-10MB en localStorage típicamente
- **Nuestro juego usa**: <100KB por guardado
- **Número de guardados posibles**: Múltiples copias de seguridad automáticas

---

## 🌐 Despliegue en GitHub Pages

### Paso 1: Crear Repositorio en GitHub

```bash
# Inicializar git local
git init
git add .
git commit -m "Initial commit: City Builder game"

# En GitHub, crear repositorio llamado: username.github.io
# O: ciudad-builder (cualquier nombre)
```

### Paso 2: Opciones de Despliegue

#### **Opción A: Repositorio con nombre específico (Recomendado)**

```bash
# Crear repositorio: tu-usuario.github.io
git remote add origin https://github.com/tu-usuario/tu-usuario.github.io.git
git branch -M main
git push -u origin main

# Accesible en: https://tu-usuario.github.io
```

#### **Opción B: Repositorio con nombre personalizado**

```bash
# Crear repositorio: ciudad-builder (cualquier nombre)
git remote add origin https://github.com/tu-usuario/ciudad-builder.git
git branch -M main
git push -u origin main

# Ir a Settings → Pages
# Source: Deploy from a branch
# Branch: main / root
# Guardar

# Accesible en: https://tu-usuario.github.io/ciudad-builder
```

### Paso 3: Verificar Configuración

En tu repositorio GitHub:
1. Ir a **Settings → Pages**
2. Verificar que esté activo
3. Seleccionar rama `main` y carpeta `/root`
4. Guardar cambios

### Paso 4: Acceso

El juego estará disponible en:
- `https://tu-usuario.github.io` (si usas username.github.io)
- `https://tu-usuario.github.io/ciudad-builder` (si usas otro nombre)

### Paso 5: Actualizaciones

Para actualizar el juego:

```bash
# Hacer cambios locales
# ...

# Commit y push
git add .
git commit -m "Descripción de cambios"
git push origin main

# GitHub Pages se actualiza automáticamente en 1-2 minutos
```

---

## 🚀 Ideas de Ampliación

### Corto Plazo (Fácil de implementar)

1. **Más Edificios**
   - Universidad (investigación)
   - Castillo (defensa visual)
   - Templo (bonificación población)
   - Biblioteca (mejoras)

2. **Mejoras Visuales**
   - Animaciones de construcción
   - Efectos de partículas
   - Sonidos ambientes
   - Sistema de luz/sombra

3. **Estadísticas**
   - Gráficos de producción
   - Historia de recursos
   - Registros de eventos
   - Hitos/logros

4. **Sistema de Tecnología**
   - Investigación de mejoras
   - Desbloqueables de edificios
   - Multiplicadores de producción

### Mediano Plazo (Complejidad moderada)

1. **Mecánicas de Población**
   - Consumo de comida
   - Felicidad de ciudadanos
   - Migraciones
   - Efectos en producción

2. **Comercio**
   - Intercambio de recursos
   - Rutas comerciales
   - Mercados dinámicos
   - Precios variables

3. **Desastres Naturales**
   - Terremotos (dañan edificios)
   - Incendios
   - Plagas
   - Efectos temporales

4. **Paisaje Dinámico**
   - Tipos de terreno variables
   - Recursos en el terreno
   - Agua/ríos
   - Vegetación

### Largo Plazo (Características avanzadas)

1. **Modo Multijugador**
   - Cooperativo local (2+ jugadores)
   - Trading entre ciudades
   - Competencia de ciudades

2. **Editor de Mapas**
   - Crear mapas personalizados
   - Compartir mapas
   - Dificultad variable

3. **Campaña/Historia**
   - Misiones secuenciales
   - Narrativa
   - Personajes NPC
   - Objetivos de misión

4. **Modding**
   - Sistema de mods
   - Editor de edificios personalizado
   - Comunidad de creadores

5. **Exportación Avanzada**
   - Guardar como imagen
   - Video de timelapse
   - Estadísticas en PDF
   - Comparativas de juegos

---

## 📊 Estructura de Datos del Guardado

```json
{
  "timestamp": "2026-03-13T12:34:56.000Z",
  "version": "1.0",
  "gameState": {
    "cycle": 150,
    "gameSpeed": 1,
    "population": 25,
    "resources": {
      "resources": {
        "wood": 250,
        "stone": 180,
        "food": 340
      },
      "maxStorage": 1000,
      "accumulatedProduction": {
        "wood": 0.3,
        "stone": 0.2,
        "food": 0.5
      }
    },
    "tileMap": {
      "width": 50,
      "height": 50,
      "tiles": [
        {
          "x": 0,
          "y": 0,
          "building": null,
          "buildingWidth": 0,
          "buildingHeight": 0,
          "terrainType": "grass"
        }
        // ... más tiles
      ]
    }
  }
}
```

---

## 🐛 Solución de Problemas

### El juego no carga
- Verifica que todos los archivos estén en la carpeta correcta
- Abre la consola del navegador (F12) para ver errores
- Intenta con un navegador diferente

### No aparece nada en el canvas
- Asegúrate que el canvas tiene tamaño (width/height en HTML)
- Verifica que JavaScript está habilitado

### Los edificios no se construyen
- Verifica que tienes suficientes recursos
- La vista previa debe ser verde
- Intenta con un edificio más pequeño (Casa)

### El guardado no funciona
- Verifica que localStorage no está deshabilitado
- En navegación privada, localStorage es temporal
- Abre consola (F12) y revisa errores

### Rendimiento lento
- Reduce la velocidad de juego
- Cierra otras pestañas
- Intenta con navegador más reciente

---

## 📝 Licencia

Este proyecto es de código abierto y puede ser usado libremente con o sin modificaciones.

---

## 👨‍💻 Desarrollo

### Tecnologías Usadas
- HTML5
- CSS3 (Grid, Flexbox, Animations)
- Vanilla JavaScript (ES6+)
- Canvas API
- localStorage API

### Compatibilidad
- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Edge 79+
- ✅ Safari 11+
- ✅ Móviles (con limitaciones)

---

## 🎓 Aprendizaje y Contribuciones

El código está completamente comentado y estructurado para facilitar:
- Aprendizaje de desarrollo de juegos
- Entendimiento de arquitectura modular
- Extensión con nuevas características
- Contribuciones de la comunidad

Para contribuir:
1. Fork el repositorio
2. Crea una rama para tu feature
3. Commit y push
4. Abre un Pull Request

---

## 📞 Soporte

Si encuentras problemas o tienes sugerencias:
- Abre un issue en GitHub
- Revisa la documentación
- Consulta la sección de Solución de Problemas

---

**¡Disfruta construyendo tu ciudad! 🏙️**

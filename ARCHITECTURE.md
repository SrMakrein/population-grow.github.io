# 🎮 ARQUITECTURA DEL PROYECTO

## 📐 Visión General

```
┌─────────────────────────────────────────────────────────┐
│                    index.html (UI)                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Header (Stats) │ Canvas (Render) │ Sidebar Panel │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                    game.js (Orquestador)                │
│  • Game Loop                                            │
│  • Input Handling                                       │
│  • State Management                                     │
│  • Rendering                                           │
└─────────────────────────────────────────────────────────┘
    ↓            ↓            ↓            ↓            ↓
┌──────────┐ ┌────────┐ ┌───────┐ ┌──────┐ ┌───────────┐
│buildings │ │resources│ │tiles │ │ui.js │ │storage.js │
│   .js    │ │  .js    │ │ .js  │ │      │ │           │
└──────────┘ └────────┘ └───────┘ └──────┘ └───────────┘
```

---

## 📦 Módulos y Responsabilidades

### 1. **buildings.js** - Definición de Edificios
**Responsabilidad**: Define los tipos de edificios disponibles

**Exports**:
- `BUILDINGS` - Objeto con todos los edificios
- `getBuilding(id)` - Obtiene un edificio por ID
- `getAllBuildings()` - Lista todos los edificios
- `calculateProductionModifier()` - Calcula modificadores
- `calculateStorageCapacity()` - Calcula almacenamiento

**Estructura de Edificio**:
```javascript
{
  id: 'house',
  name: 'Casa',
  emoji: '🏠',
  description: 'Descripción',
  cost: { wood: 10, stone: 5, food: 0 },
  production: { wood: 2 },
  populationBonus: 5,
  width: 2,
  height: 2,
  color: '#e8d5b7',
  modifier: 1.25,  // Opcional
  storageBonus: 500 // Opcional
}
```

---

### 2. **resources.js** - Sistema de Recursos
**Responsabilidad**: Gestiona cantidad, producción y almacenamiento

**Clase Principal**: `ResourceSystem`

**Métodos**:
```javascript
ResourceSystem {
  constructor()
  addResource(type, amount)
  removeResource(type, amount): boolean
  canAfford(cost): boolean
  spend(cost): boolean
  calculateProduction(tiles): object
  processProduction(production, modifier, tiles)
  getStatus(): object
  reset()
  serialize(): object
  deserialize(data)
}
```

**Flujo de Recursos**:
1. Usuario construye edificio → `spend(cost)`
2. Cada ciclo calcula producción → `calculateProduction()`
3. Aplica modificadores → `processProduction()`
4. Almacena en `resources[type]`
5. Valida contra `maxStorage`

---

### 3. **tiles.js** - Sistema de Mapa
**Responsabilidad**: Gestiona la grilla de tiles y edificios

**Clase Principal**: `TileMap`

**Métodos Clave**:
```javascript
TileMap {
  constructor(width, height)
  getTile(x, y): Tile
  canPlaceBuilding(x, y, w, h): boolean
  placeBuilding(x, y, id): boolean
  demolishBuilding(x, y): object
  getBuildingTiles(x, y): array
  getAllBuildings(): array
  getStatistics(): object
  serialize(): object
  deserialize(data)
  clear()
}
```

**Estructura de Tile**:
```javascript
{
  x: 0,
  y: 0,
  building: 'house', // ID del edificio
  buildingWidth: 2,
  buildingHeight: 2,
  buildingX: 0, // Posición inicial del edificio
  buildingY: 0,
  terrainType: 'grass'
}
```

**Validaciones**:
- Chequea límites del mapa
- Verifica que no haya solapamientos
- Valida tamaño del edificio

---

### 4. **ui.js** - Interfaz de Usuario
**Responsabilidad**: Actualiza elementos DOM y maneja UI

**Clase Principal**: `GameUI`

**Métodos Clave**:
```javascript
GameUI {
  constructor()
  initializeElements()
  attachEventListeners()
  updateResourcesPanel(resources, production)
  updateBuildingsPanel(resources)
  updateInfoPanel(buildingId)
  selectBuilding(id)
  deselectBuilding()
  updateStats(population, cycle)
  showNotification(message, type)
  showConfirmDialog(message, onConfirm, onCancel)
  getCanvasSize(): {width, height}
}
```

**Flujo de Actualización UI**:
1. `game.updateUI()` es llamado
2. Obtiene estado actual de recursos y population
3. Llama a `updateResourcesPanel()` y otros
4. DOM se actualiza dinámicamente
5. Cambios reflejados inmediatamente

---

### 5. **storage.js** - Persistencia
**Responsabilidad**: Guardar y cargar estado del juego

**Clase Principal**: `GameStorage`

**Métodos Clave**:
```javascript
GameStorage {
  constructor(gameName)
  saveGame(gameState): boolean
  loadGame(): object | null
  hasSave(): boolean
  deleteSave(): boolean
  getSaveInfo(): object
  exportSave(): string
  importSave(jsonString): boolean
  clearAll(): boolean
  getAllSaves(): array
  loadGameByKey(key): object
}
```

**Mecanismo de Guardado**:
1. `saveGame()` serializa estado completo
2. Convierte a JSON
3. Almacena en `localStorage` con timestamp
4. Crea backup automático
5. Retorna success/fail

**Datos Guardados**:
```javascript
{
  timestamp,
  version,
  gameState: {
    cycle,
    gameSpeed,
    population,
    resources: { ... },
    tileMap: { ... }
  }
}
```

---

### 6. **game.js** - Orquestador Principal
**Responsabilidad**: Coordina todos los módulos y game loop

**Clase Principal**: `CityBuilderGame`

**Método Game Loop**:
```javascript
gameLoop() {
  const deltaTime = now - lastUpdateTime
  
  if (deltaTime >= updateInterval / gameSpeed) {
    update()  // Lógica
    lastUpdateTime = now
  }
  
  render()  // Renderizado
  requestAnimationFrame(() => gameLoop())
}
```

**Ciclo de Update**:
```javascript
update() {
  cycle++
  calculatePopulation()
  production = calculateProduction(tiles)
  modifier = calculateProductionModifier(tiles)
  processProduction(production, modifier, tiles)
  updateUI()
}
```

**Ciclo de Render**:
```javascript
render() {
  clearCanvas()
  drawTiles()
  drawBuildings()
  if (selectedBuilding) drawBuildingPreview()
  drawCanvasUI()
}
```

**Manejo de Input**:
- `handleCanvasMouseDown()` - Click y inicio de arrastre
- `handleCanvasMouseMove()` - Movimiento de cámara
- `handleCanvasWheel()` - Scroll para desplazamiento
- `handleKeyDown()` - Teclado para cámara

---

## 🔄 Flujos Principales

### Flujo de Construcción

```
1. Usuario hace clic en edificio → gameUI.selectBuilding()
2. UI actualiza panel de información
3. Usuario mueve mouse → drawBuildingPreview()
4. Usuario hace clic izquierdo → handlePlaceBuilding()
5. Validar espacio → canPlaceBuilding()
6. Validar recursos → canAfford()
7. Gastar recursos → spend()
8. Colocar edificio → placeBuilding()
9. Actualizar UI → updateUI()
10. Mostrar notificación → showNotification()
```

### Flujo de Producción

```
1. Game Loop: update() ejecutado cada ciclo
2. calculateProduction() suma producción de edificios
3. calculateProductionModifier() aplica bonificadores
4. processProduction() suma a recursos (con fracciones)
5. Validar almacenamiento máximo
6. updateResourcesPanel() muestra cambios
```

### Flujo de Guardado/Carga

```
Guardado:
1. handleSaveGame()
2. gameState.serialize() → JSON
3. localStorage.setItem(saveKey, json)
4. showNotification('Guardado')

Carga:
1. loadGame()
2. JSON desde localStorage
3. deserialize() restaura estado
4. UI se actualiza automáticamente
```

---

## 🎯 Puntos de Extensión

### Agregar Nuevo Edificio

```javascript
// En buildings.js
const BUILDINGS = {
  NEW_BUILDING: {
    id: 'new_building',
    name: 'Mi Edificio',
    emoji: '🏢',
    cost: { wood: 50, stone: 30, food: 10 },
    production: { wood: 5 },
    width: 3,
    height: 2,
    color: '#ff6b6b'
  }
};
```

### Agregar Nuevo Recurso

```javascript
// En resources.js
constructor() {
  this.resources = {
    wood: 100,
    stone: 50,
    food: 100,
    gold: 0  // Nuevo recurso
  };
}

// En buildings.js
const RESOURCE_TYPES = {
  GOLD: {
    id: 'gold',
    name: 'Oro',
    emoji: '🪙',
    color: '#f39c12'
  }
};
```

### Agregar Mecánica Nueva

```javascript
// En game.js
update() {
  // ... código existente ...
  
  // Nueva mecánica
  this.checkDisasters();
  this.updateHappiness();
  this.processTrade();
}

checkDisasters() {
  if (Math.random() < 0.01) {
    // 1% chance de desastre cada ciclo
  }
}
```

---

## 📊 Diagrama de Clases

```
┌─────────────────────┐
│  CityBuilderGame    │ (Orquestador)
├─────────────────────┤
│ - tileMap           │ → TileMap
│ - resources         │ → ResourceSystem
│ - population        │
│ - cycle             │
│ - camera            │
├─────────────────────┤
│ + initialize()      │
│ + start()           │
│ + gameLoop()        │
│ + update()          │
│ + render()          │
│ + handleInput()     │
└─────────────────────┘
         ↓
┌─────────────────────┐
│    TileMap          │
├─────────────────────┤
│ - tiles[]           │
│ - width, height     │
├─────────────────────┤
│ + getTile()         │
│ + placeBuilding()   │
│ + demolishBuilding()│
│ + canPlaceBuilding()│
└─────────────────────┘

┌──────────────────────┐
│  ResourceSystem      │
├──────────────────────┤
│ - resources{}        │
│ - maxStorage         │
│ - accumulated{}      │
├──────────────────────┤
│ + addResource()      │
│ + removeResource()   │
│ + spend()            │
│ + calculateProd()    │
│ + processProduction()│
└──────────────────────┘

┌──────────────────────┐
│     GameUI          │
├──────────────────────┤
│ - selectedBuilding   │
│ - DOM elements       │
├──────────────────────┤
│ + updatePanel()      │
│ + showNotification() │
│ + selectBuilding()   │
└──────────────────────┘

┌──────────────────────┐
│   GameStorage       │
├──────────────────────┤
│ - storageKey        │
├──────────────────────┤
│ + saveGame()        │
│ + loadGame()        │
│ + serialize()       │
│ + deserialize()     │
└──────────────────────┘
```

---

## 🔐 Validaciones y Restricciones

### Validaciones de Construcción
- ✅ Tile dentro del mapa
- ✅ Espacio no ocupado
- ✅ Recursos suficientes
- ✅ Tamaño del edificio válido

### Validaciones de Recursos
- ✅ No permitir valores negativos
- ✅ Respetar almacenamiento máximo
- ✅ Redondeo correcto de producción fraccional

### Validaciones de Guardado
- ✅ Verificar versión compatible
- ✅ Validar estructura JSON
- ✅ Crear backups automáticos

---

## 🚀 Rendimiento

### Optimizaciones Implementadas

1. **Renderizado selectivo**
   - Solo renderiza tiles visibles (20x15 aproximadamente)
   - No renderiza edificios fuera de pantalla

2. **Actualización de UI**
   - Solo actualiza UI cuando cambia (en ciclos)
   - No redibuja cada frame

3. **Serialización eficiente**
   - JSON comprimido con compresión nativa
   - Backups múltiples con límite

4. **Game Loop**
   - `requestAnimationFrame` para 60 FPS
   - Lógica de actualización limitada por tiempo

### Métricas Típicas

- **FPS**: 60 (objetivo)
- **Tamaño archivo guardado**: <100 KB
- **Tiempo de load**: <100ms
- **Memory footprint**: ~10 MB

---

## 🧪 Testing Manual

### Casos de Prueba Recomendados

1. **Construcción**
   - [ ] Construir todos los tipos de edificios
   - [ ] Verificar validación de espacio
   - [ ] Verificar validación de recursos

2. **Recursos**
   - [ ] Verificar producción aumenta
   - [ ] Verificar límite de almacenamiento
   - [ ] Verificar modificador de Mercado

3. **Guardado**
   - [ ] Guardar y recargar
   - [ ] Verificar datos correctos
   - [ ] Múltiples guardados

4. **UI**
   - [ ] Responsiva en diferentes tamaños
   - [ ] Notificaciones aparecen
   - [ ] Diálogos funcionan

5. **Cámara**
   - [ ] Scroll funciona
   - [ ] Teclado funciona
   - [ ] Arrastre funciona
   - [ ] Límites funcionan

---

## 📚 Recursos Útiles

### APIs Utilizadas
- Canvas API (Rendering 2D)
- localStorage API (Persistencia)
- requestAnimationFrame (Game Loop)
- ES6+ JavaScript

### Conceptos Implementados
- Object-Oriented Programming (OOP)
- Model-View-Controller (MVC)
- Event-Driven Architecture
- Game Loop Pattern
- State Management
- Data Serialization

---

## 🎓 Cómo Aprender Modificando Este Código

### Ejercicio 1: Agregar Nuevo Edificio
1. Abre `buildings.js`
2. Agrega nuevo objeto en `BUILDINGS`
3. Abre navegador y verifica que aparece

### Ejercicio 2: Cambiar Producción
1. En `buildings.js` modifica `production`
2. Observa cómo cambian en el juego

### Ejercicio 3: Agregar Nueva Mecánica
1. En `game.js` agrega método en `update()`
2. Modifica lógica según necesites

---

**Última actualización**: 13/03/2026

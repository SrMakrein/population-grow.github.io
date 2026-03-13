/**
 * MÓDULO PRINCIPAL DEL JUEGO
 * Orquesta todos los sistemas y gestiona la lógica principal
 */

class CityBuilderGame {
    constructor() {
        // Estado del juego
        this.tileMap = new TileMap(80, 60);
        this.resources = new ResourceSystem();
        this.population = 0;
        this.cycle = 0;
        this.gameSpeed = 1;
        this.isRunning = false;
        this.lastUpdateTime = Date.now();
        this.updateInterval = 1000; // Milisegundos entre ciclos

        // Sistema de niveles
        this.currentLevel = 1;
        this.levelGoals = {
            1: { populationTarget: 25, description: 'Alcanza 25 población' },
            2: { populationTarget: 50, description: 'Alcanza 50 población' },
            3: { populationTarget: 100, description: 'Alcanza 100 población' },
            4: { populationTarget: 150, description: 'Alcanza 150 población' },
            5: { populationTarget: 200, description: 'Alcanza 200 población' }
        };
        this.levelCompleted = false;

        // Cámara
        this.camera = {
            x: 0,
            y: 0,
            zoom: 1
        };

        // Canvas y contexto
        this.canvas = null;
        this.ctx = null;
        this.tileSize = 20;
        this.tileSizeX = 20;
        this.tileSizeY = 20;
        this.offsetX = 0;
        this.offsetY = 0;

        // Input
        this.mousePos = { x: 0, y: 0 };
        this.isDragging = false;
        this.dragStart = { x: 0, y: 0 };

        // Inicialización
        this.initialize();
    }

    /**
     * Inicializa el juego
     */
    initialize() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Ajustar tamaño del canvas al espacio disponible
        // Usar requestAnimationFrame para asegurar que el layout esté completo
        requestAnimationFrame(() => {
            this.resizeCanvas();
        });
        window.addEventListener('resize', () => this.resizeCanvas());

        // Intentar cargar guardado existente
        const savedState = gameStorage.loadGame();
        if (savedState) {
            this.loadGameState(savedState);
            gameUI.showNotification('Partida cargada', 'success');
        } else {
            this.resetGame();
        }

        // Configurar event listeners
        this.setupEventListeners();

        // Iniciar game loop
        this.start();

        // Actualizar UI
        this.updateUI();
    }

    /**
     * Ajusta el tamaño del canvas al espacio disponible
     */
    resizeCanvas() {
        const gameArea = document.querySelector('.game-area');
        if (gameArea) {
            const rect = gameArea.getBoundingClientRect();
            // El canvas ocupa todo el espacio disponible
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
            
            // Calcular el tamaño de los tiles para llenar completamente el espacio
            // Permitir tiles rectangulares para usar todo el ancho y alto disponible
            this.tileSizeX = Math.floor(rect.width / this.tileMap.width);
            this.tileSizeY = Math.floor(rect.height / this.tileMap.height);
            this.tileSize = Math.min(this.tileSizeX, this.tileSizeY); // Para compatibilidad
            
            // Sin offsets - el mapa llena todo el espacio
            this.offsetX = 0;
            this.offsetY = 0;
        }
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        // Canvas eventos
        this.canvas.addEventListener('mousedown', (e) => this.handleCanvasMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleCanvasMouseUp(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleCanvasMouseMove(e));
        this.canvas.addEventListener('wheel', (e) => this.handleCanvasWheel(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // UI eventos
        gameUI.gameSpeedSelect.addEventListener('change', (e) => {
            this.gameSpeed = parseInt(e.target.value);
        });

        gameUI.saveGameBtn.addEventListener('click', () => this.handleSaveGame());
        gameUI.loadGameBtn.addEventListener('click', () => this.handleLoadGame());
        gameUI.newGameBtn.addEventListener('click', () => this.handleNewGame());

        // Teclado
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    /**
     * Inicia el game loop
     */
    start() {
        this.isRunning = true;
        this.gameLoop();
    }

    /**
     * Detiene el game loop
     */
    stop() {
        this.isRunning = false;
    }

    /**
     * Game loop principal
     */
    gameLoop() {
        if (!this.isRunning) return;

        const now = Date.now();
        const deltaTime = now - this.lastUpdateTime;

        // Actualizar simulación
        if (deltaTime >= this.updateInterval / this.gameSpeed) {
            this.update();
            this.lastUpdateTime = now;
        }

        // Renderizar
        this.render();

        // Siguiente frame
        requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * Actualización de lógica de juego
     */
    update() {
        // Incrementar ciclo
        this.cycle++;

        // Calcular población basada en edificios residenciales
        this.calculatePopulation();

        // Calcular y procesar producción
        const production = this.resources.calculateProduction(this.tileMap.tiles);
        const modifier = calculateProductionModifier(this.tileMap.tiles);
        const patternBonuses = this.calculatePatternBonuses(this.tileMap.tiles);
        this.resources.processProduction(production, modifier, this.tileMap.tiles, patternBonuses);

        // Verificar objetivo del nivel
        if (!this.levelCompleted && this.currentLevel in this.levelGoals) {
            const goal = this.levelGoals[this.currentLevel];
            if (this.population >= goal.populationTarget) {
                this.completedLevel();
            }
        }

        // Actualizar UI cada ciclo
        this.updateUI();
    }

    /**
     * Completa el nivel actual y avanza al siguiente
     */
    completedLevel() {
        this.levelCompleted = true;
        
        // Reproducir sonido
        this.playLevelCompleteSound();
        
        // Notificación
        gameUI.showNotification(`¡NIVEL ${this.currentLevel} COMPLETADO! 🎉`, 'success');
        
        // Esperar 2 segundos antes de avanzar al siguiente nivel
        setTimeout(() => {
            this.nextLevel();
        }, 2000);
    }

    /**
     * Avanza al siguiente nivel
     */
    nextLevel() {
        this.currentLevel++;
        this.levelCompleted = false;
        
        // Si existe el objetivo del siguiente nivel
        if (this.currentLevel in this.levelGoals) {
            // Resetear mapa y recursos
            this.tileMap = new TileMap(50, 20);
            this.resources.reset();
            this.population = 0;
            this.cycle = 0;
            
            // Colocar casa inicial
            const centerX = Math.floor(this.tileMap.width / 2);
            const centerY = Math.floor(this.tileMap.height / 2);
            this.tileMap.placeBuilding(centerX, centerY, 'house');
            
            this.calculatePopulation();
            gameUI.deselectBuilding();
            
            // Mostrar notificación del nuevo nivel
            const goal = this.levelGoals[this.currentLevel];
            gameUI.showNotification(`Nivel ${this.currentLevel} comenzó. Objetivo: ${goal.description}`, 'info');
            
            this.updateUI();
        } else {
            // Juego completado
            gameUI.showNotification('¡JUEGO COMPLETADO! 🏆', 'success');
        }
    }

    /**
     * Reproduce sonido de nivel completado
     */
    playLevelCompleteSound() {
        // Crear un sonido simple usando Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Melodía simple: Do, Mi, Sol
            oscillator.frequency.setValueAtTime(261.63, audioContext.currentTime); // Do
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            
            oscillator.frequency.setValueAtTime(329.63, audioContext.currentTime + 0.1); // Mi
            oscillator.frequency.setValueAtTime(392.00, audioContext.currentTime + 0.2); // Sol
            
            gainNode.gain.setValueAtTime(0, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (e) {
            // Si falla, simplemente ignorar
        }
    }

    /**
     * Renderizado del juego
     */
    render() {
        // Limpiar canvas
        this.ctx.fillStyle = '#16213e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Dibujar grilla de tiles
        this.drawTiles();

        // Dibujar edificios
        this.drawBuildings();

        // Dibujar preview de construcción si hay edificio seleccionado
        if (gameUI.selectedBuilding) {
            this.drawBuildingPreview();
        }

        // Dibujar UI del canvas (coordenadas del mouse)
        this.drawCanvasUI();
    }

    /**
     * Dibuja la grilla de tiles
     */
    drawTiles() {
        // Dibujar todo el mapa sin cámara (el mapa cabe en el canvas)
        for (let y = 0; y < this.tileMap.height; y++) {
            for (let x = 0; x < this.tileMap.width; x++) {
                const screenX = this.offsetX + x * this.tileSizeX;
                const screenY = this.offsetY + y * this.tileSizeY;

                // Dibujar tile base
                this.ctx.fillStyle = '#2a4d3c';
                this.ctx.fillRect(screenX, screenY, this.tileSizeX, this.tileSizeY);

                // Dibujar borde
                this.ctx.strokeStyle = '#1a2d1c';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(screenX, screenY, this.tileSizeX, this.tileSizeY);

                // Sombreado alterno para mejor visualización
                if ((x + y) % 2 === 0) {
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
                    this.ctx.fillRect(screenX, screenY, this.tileSizeX, this.tileSizeY);
                }
            }
        }
    }

    /**
     * Dibuja los edificios en el mapa
     */
    drawBuildings() {
        const buildings = this.tileMap.getAllBuildings();

        for (let buildingData of buildings) {
            const building = buildingData.building;
            const screenX = this.offsetX + buildingData.x * this.tileSizeX;
            const screenY = this.offsetY + buildingData.y * this.tileSizeY;
            const width = building.width * this.tileSizeX;
            const height = building.height * this.tileSizeY;

            // Dibujar edificio
            this.ctx.fillStyle = building.color;
            this.ctx.fillRect(screenX, screenY, width, height);

            // Borde del edificio
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(screenX, screenY, width, height);

            // Emoji/icono del edificio
            this.ctx.font = 'bold 20px Arial';
            this.ctx.fillStyle = '#000';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(
                building.emoji,
                screenX + width / 2,
                screenY + height / 2
            );
        }
    }

    /**
     * Dibuja la vista previa del edificio a construir
     */
    drawBuildingPreview() {
        const building = getBuilding(gameUI.selectedBuilding);
        if (!building) return;

        // Calcular posición centrando el edificio en el cursor
        const buildingCenterX = Math.floor(building.width / 2);
        const buildingCenterY = Math.floor(building.height / 2);
        
        const gridX = Math.floor((this.mousePos.x - this.offsetX) / this.tileSizeX) - buildingCenterX;
        const gridY = Math.floor((this.mousePos.y - this.offsetY) / this.tileSizeY) - buildingCenterY;

        const canPlace = this.tileMap.canPlaceBuilding(gridX, gridY, building.width, building.height);

        const screenX = this.offsetX + gridX * this.tileSizeX;
        const screenY = this.offsetY + gridY * this.tileSizeY;
        const width = building.width * this.tileSizeX;
        const height = building.height * this.tileSizeY;

        // Preview del edificio
        this.ctx.fillStyle = canPlace ? 'rgba(39, 174, 96, 0.5)' : 'rgba(231, 76, 60, 0.5)';
        this.ctx.fillRect(screenX, screenY, width, height);

        // Borde punteado
        this.ctx.strokeStyle = canPlace ? '#27ae60' : '#e74c3c';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.strokeRect(screenX, screenY, width, height);
        this.ctx.setLineDash([]);

        // Emoji preview
        this.ctx.globalAlpha = 0.7;
        this.ctx.font = 'bold 16px Arial';
        this.ctx.fillStyle = '#000';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(
            building.emoji,
            screenX + width / 2,
            screenY + height / 2
        );
        this.ctx.globalAlpha = 1.0;
    }

    /**
     * Dibuja información en el canvas
     */
    drawCanvasUI() {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';

        // Coordenadas del mouse
        const gridX = Math.floor((this.mousePos.x - this.offsetX) / this.tileSize);
        const gridY = Math.floor((this.mousePos.y - this.offsetY) / this.tileSize);
        this.ctx.fillText(`Pos: ${gridX}, ${gridY}`, this.offsetX + 10, this.offsetY + 10);

        // Tamaño del tile
        this.ctx.fillText(`TileSize: ${this.tileSize}px`, this.offsetX + 10, this.offsetY + 25);
    }

    /**
     * Calcula la población disponible basada en casas construidas
     */
    calculatePopulation() {
        this.population = 0;
        const buildings = this.tileMap.getAllBuildings();

        for (let buildingData of buildings) {
            const building = buildingData.building;
            if (building.populationGeneration && building.populationGeneration > 0) {
                this.population += building.populationGeneration;
            }
        }
    }

    /**
     * Calcula la población usada por los edificios que requieren población
     */
    getPopulationUsed() {
        let used = 0;
        const buildings = this.tileMap.getAllBuildings();

        for (let buildingData of buildings) {
            const building = buildingData.building;
            if (building.populationRequired && building.populationRequired > 0) {
                used += building.populationRequired;
            }
        }

        return used;
    }

    /**
     * Calcula bonificadores de producción basados en patrones
     * @param {array} tiles - Array de tiles
     * @returns {object} Modificadores por tipo de recurso
     */
    calculatePatternBonuses(tiles) {
        const bonuses = {
            wood: 1.0,
            stone: 1.0,
            food: 1.0
        };

        const buildings = this.tileMap.getAllBuildings();

        for (let buildingData of buildings) {
            const building = buildingData.building;
            if (!building.patternBonus) continue;

            const bonus = building.patternBonus;
            let bonusAmount = 0;

            switch (bonus.type) {
                case 'line':
                    // Contar edificios en línea horizontal/vertical
                    bonusAmount = this.countLinePatterns(buildingData.x, buildingData.y, building);
                    if (building.production.wood) bonuses.wood += bonusAmount * bonus.value;
                    break;

                case 'cluster':
                    // Contar edificios adyacentes del mismo tipo
                    bonusAmount = this.countAdjacentBuildings(buildingData.x, buildingData.y, building.id);
                    if (building.production.stone) bonuses.stone += bonusAmount * bonus.value;
                    break;

                case 'grid':
                    // Contar edificios en patrón 2x2
                    bonusAmount = this.countGridPattern(buildingData.x, buildingData.y, building);
                    if (building.production.food) bonuses.food += bonusAmount * bonus.value;
                    break;

                case 'synergy':
                    // Bonificación con edificios específicos
                    bonusAmount = this.countAdjacentBuildingType(buildingData.x, buildingData.y, bonus.targetBuilding);
                    if (building.production.food) bonuses.food += bonusAmount * bonus.value;
                    break;
            }
        }

        return bonuses;
    }

    /**
     * Cuenta edificios en línea horizontal o vertical
     */
    countLinePatterns(x, y, building) {
        let count = 0;
        
        // Contar hacia la derecha
        for (let i = x + building.width; i < this.tileMap.width; i += building.width) {
            const tile = this.tileMap.getTile(i, y);
            if (tile && tile.building === building.id) count++;
            else break;
        }
        
        // Contar hacia la izquierda
        for (let i = x - building.width; i >= 0; i -= building.width) {
            const tile = this.tileMap.getTile(i, y);
            if (tile && tile.building === building.id) count++;
            else break;
        }

        return count;
    }

    /**
     * Cuenta edificios adyacentes del mismo tipo
     */
    countAdjacentBuildings(x, y, buildingId) {
        let count = 0;
        const dirs = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (let [dx, dy] of dirs) {
            const tile = this.tileMap.getTile(x + dx, y + dy);
            if (tile && tile.building === buildingId) count++;
        }

        return count;
    }

    /**
     * Cuenta edificios adyacentes de un tipo específico
     */
    countAdjacentBuildingType(x, y, buildingType) {
        let count = 0;
        const dirs = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (let [dx, dy] of dirs) {
            const tile = this.tileMap.getTile(x + dx, y + dy);
            if (tile && tile.building) {
                const building = getBuilding(tile.building);
                if (building && building.id === buildingType) count++;
            }
        }

        return count;
    }

    /**
     * Cuenta patrón de grilla 2x2
     */
    countGridPattern(x, y, building) {
        let count = 0;
        
        // Verificar patrón 2x2 en todas las direcciones
        const offsets = [
            [0, 0], [building.width, 0], 
            [0, building.height], [building.width, building.height]
        ];

        for (let [ox, oy] of offsets) {
            const tile = this.tileMap.getTile(x + ox, y + oy);
            if (tile && tile.building === building.id) count++;
        }

        return count > 2 ? 1 : 0; // Bonus si hay al menos 3 bloques adyacentes
    }

    /**
     * Maneja el clic en el canvas
     * @param {MouseEvent} e - Evento del mouse
     */
    handleCanvasMouseDown(e) {
        if (e.button === 0) {
            // Click izquierdo - construir
            if (gameUI.selectedBuilding) {
                this.handlePlaceBuilding(e);
            }
        } else if (e.button === 2) {
            // Click derecho - demoler
            e.preventDefault();
            this.handleDemolishBuilding(e);
        }

        // Iniciar arrastre de cámara
        this.isDragging = true;
        this.dragStart.x = e.clientX;
        this.dragStart.y = e.clientY;
    }

    /**
     * Maneja el soltar del mouse
     * @param {MouseEvent} e - Evento del mouse
     */
    handleCanvasMouseUp(e) {
        this.isDragging = false;
    }

    /**
     * Maneja el movimiento del mouse
     * @param {MouseEvent} e - Evento del mouse
     */
    handleCanvasMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        
        // Calcular posición relativa al canvas
        let canvasX = e.clientX - rect.left;
        let canvasY = e.clientY - rect.top;
        
        // Ajustar por escala del canvas (si está escalado)
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        this.mousePos.x = canvasX * scaleX;
        this.mousePos.y = canvasY * scaleY;

        // Arrastrar cámara con botón central o control+click
        // DESACTIVADO: El mapa completo es visible
        /* 
        if (this.isDragging && (e.buttons === 4 || e.ctrlKey)) {
            const deltaX = (e.clientX - this.dragStart.x) / this.tileSize;
            const deltaY = (e.clientY - this.dragStart.y) / this.tileSize;

            this.camera.x -= deltaX;
            this.camera.y -= deltaY;

            // Limitar cámara dentro de los límites del mapa
            const visibleTilesX = Math.ceil(this.canvas.width / this.tileSize);
            const visibleTilesY = Math.ceil(this.canvas.height / this.tileSize);
            this.camera.x = Math.max(0, Math.min(this.camera.x, this.tileMap.width - visibleTilesX));
            this.camera.y = Math.max(0, Math.min(this.camera.y, this.tileMap.height - visibleTilesY));

            this.dragStart.x = e.clientX;
            this.dragStart.y = e.clientY;
        }
        */
    }

    /**
     * Maneja la rueda del mouse (zoom)
     * @param {WheelEvent} e - Evento de rueda
     */
    handleCanvasWheel(e) {
        e.preventDefault();

        // Scroll hacia arriba = mover arriba
        if (e.deltaY < 0) {
            this.camera.y -= 3;
        } else {
            this.camera.y += 3;
        }

        // Limitar cámara
        this.camera.y = Math.max(0, Math.min(this.camera.y, this.tileMap.height - 15));
    }

    /**
     * Maneja el presionar de teclas
     * @param {KeyboardEvent} e - Evento de teclado
     */
    handleKeyDown(e) {
        switch (e.key.toLowerCase()) {
            case 'escape':
                gameUI.deselectBuilding();
                break;
            // Las teclas de flecha no hacen nada ya que se ve todo el mapa
            case 's':
                if (e.ctrlKey) {
                    e.preventDefault();
                    this.handleSaveGame();
                }
                break;
        }
        // Cámara siempre en 0,0 ya que el mapa completo es visible
    }

    /**
     * Coloca un edificio en el mapa
     * @param {MouseEvent} e - Evento del mouse
     */
    handlePlaceBuilding(e) {
        const building = getBuilding(gameUI.selectedBuilding);
        if (!building) return;

        // Calcular posición centrando el edificio en el cursor
        const buildingCenterX = Math.floor(building.width / 2);
        const buildingCenterY = Math.floor(building.height / 2);
        
        const gridX = Math.floor((this.mousePos.x - this.offsetX) / this.tileSizeX) - buildingCenterX;
        const gridY = Math.floor((this.mousePos.y - this.offsetY) / this.tileSizeY) - buildingCenterY;

        // Verificar si hay espacio y recursos
        if (!this.tileMap.canPlaceBuilding(gridX, gridY, building.width, building.height)) {
            gameUI.showNotification('No hay espacio para construir aquí', 'error');
            return;
        }

        if (!this.resources.canAfford(building.cost)) {
            gameUI.showNotification('No tienes suficientes recursos', 'error');
            return;
        }

        // Verificar si hay suficiente población disponible
        const populationAvailable = this.population - this.getPopulationUsed();
        if (building.populationRequired && populationAvailable < building.populationRequired) {
            gameUI.showNotification('No tienes suficiente población disponible', 'error');
            return;
        }

        // Gastar recursos y construir
        this.resources.spend(building.cost);
        this.tileMap.placeBuilding(gridX, gridY, gameUI.selectedBuilding);

        gameUI.showNotification(`${building.emoji} ${building.name} construido`, 'success');
        this.updateUI();
    }

    /**
     * Demolición de un edificio
     * @param {MouseEvent} e - Evento del mouse
     */
    handleDemolishBuilding(e) {
        const gridX = Math.floor((this.mousePos.x - this.offsetX) / this.tileSizeX);
        const gridY = Math.floor((this.mousePos.y - this.offsetY) / this.tileSizeY);

        const tile = this.tileMap.getTile(gridX, gridY);
        if (!tile || !tile.building) {
            return;
        }

        const building = getBuilding(tile.building);

        gameUI.showConfirmDialog(
            `¿Demoler ${building.emoji} ${building.name}?`,
            () => {
                const demolished = this.tileMap.demolishBuilding(gridX, gridY);
                if (demolished) {
                    // Reembolsar el 50% del costo
                    for (let resource in demolished.building.cost) {
                        const refund = Math.floor(demolished.building.cost[resource] * 0.5);
                        if (refund > 0) {
                            this.resources.addResource(resource, refund);
                        }
                    }

                    gameUI.showNotification(`${building.emoji} demolido (50% reembolsado)`, 'info');
                    this.updateUI();
                }
            }
        );
    }

    /**
     * Actualiza la UI general
     */
    updateUI() {
        const resources = this.resources.resources;
        const production = this.resources.calculateProduction(this.tileMap.tiles);
        const populationUsed = this.getPopulationUsed();
        const currentGoal = this.levelGoals[this.currentLevel];
        const objective = currentGoal ? currentGoal.populationTarget : '∞';

        gameUI.updateStats(this.population, this.cycle, populationUsed, this.currentLevel, objective);
        gameUI.updateResourcesPanel(resources, production);
        gameUI.updateBuildingsPanel(resources);
    }

    /**
     * Guarda la partida
     */
    handleSaveGame() {
        const success = gameStorage.saveGame({
            cycle: this.cycle,
            gameSpeed: this.gameSpeed,
            population: this.population,
            resources: this.resources,
            tileMap: this.tileMap
        });

        if (success) {
            gameUI.showNotification('Partida guardada exitosamente', 'success');
        } else {
            gameUI.showNotification('Error al guardar partida', 'error');
        }
    }

    /**
     * Carga la partida
     */
    handleLoadGame() {
        const savedState = gameStorage.loadGame();
        if (savedState) {
            this.loadGameState(savedState);
            gameUI.showNotification('Partida cargada exitosamente', 'success');
        } else {
            gameUI.showNotification('No hay partida guardada', 'error');
        }
    }

    /**
     * Carga estado desde guardado
     * @param {object} state - Estado a cargar
     */
    loadGameState(state) {
        this.cycle = state.cycle;
        this.gameSpeed = state.gameSpeed;
        this.population = state.population;
        this.resources.deserialize(state.resources);
        this.tileMap.deserialize(state.tileMap);
        gameUI.gameSpeedSelect.value = this.gameSpeed;
        this.calculatePopulation();
        this.updateUI();
    }

    /**
     * Reinicia el juego
     */
    handleNewGame() {
        gameUI.showConfirmDialog(
            '¿Estás seguro? Se perderá el progreso actual.',
            () => {
                this.resetGame();
                gameUI.showNotification('Nuevo juego iniciado', 'success');
            }
        );
    }

    /**
     * Reinicia el estado del juego
     */
    resetGame() {
        this.tileMap = new TileMap(50, 20);
        this.resources.reset();
        this.population = 0;
        this.cycle = 0;
        this.gameSpeed = 1;
        this.camera = { x: 0, y: 0, zoom: 1 };
        gameUI.deselectBuilding();
        
        // Colocar una Casa inicial en el centro del mapa para dar población inicial
        const centerX = Math.floor(this.tileMap.width / 2);
        const centerY = Math.floor(this.tileMap.height / 2);
        this.tileMap.placeBuilding(centerX, centerY, 'house');
        
        this.calculatePopulation();
        this.updateUI();
    }
}

// Iniciar el juego cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Esperar a que el navegador complete el layout
    requestAnimationFrame(() => {
        window.game = new CityBuilderGame();
        console.log('City Builder Prototipo iniciado');
    });
});

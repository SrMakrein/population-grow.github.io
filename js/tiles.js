/**
 * MÓDULO DE SISTEMA DE TILES/MAPA
 * Gestiona la grilla de tiles y los edificios colocados en ellos
 */

class TileMap {
    constructor(width = 50, height = 50) {
        this.width = width;
        this.height = height;
        this.tiles = [];
        this.initializeTiles();
    }

    /**
     * Inicializa la grilla de tiles
     */
    initializeTiles() {
        this.tiles = [];
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                this.tiles.push({
                    x: x,
                    y: y,
                    building: null,
                    buildingWidth: 0,
                    buildingHeight: 0,
                    terrainType: 'grass' // Tipo de terreno base
                });
            }
        }
    }

    /**
     * Obtiene un tile por coordenadas
     * @param {number} x - Coordenada X
     * @param {number} y - Coordenada Y
     * @returns {object|null} Tile o null si está fuera de límites
     */
    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return null;
        }
        return this.tiles[y * this.width + x];
    }

    /**
     * Verifica si se puede colocar un edificio en una posición
     * @param {number} x - Coordenada X inicial
     * @param {number} y - Coordenada Y inicial
     * @param {number} width - Ancho del edificio
     * @param {number} height - Alto del edificio
     * @returns {boolean} True si hay espacio libre
     */
    canPlaceBuilding(x, y, width, height) {
        // Verificar límites del mapa
        if (x + width > this.width || y + height > this.height) {
            return false;
        }

        // Verificar que todos los tiles estén libres
        for (let dy = 0; dy < height; dy++) {
            for (let dx = 0; dx < width; dx++) {
                const tile = this.getTile(x + dx, y + dy);
                if (!tile || tile.building !== null) {
                    return false;
                }
            }
        }
        return true;
    }

    /**
     * Coloca un edificio en el mapa
     * @param {number} x - Coordenada X
     * @param {number} y - Coordenada Y
     * @param {string} buildingId - ID del edificio
     * @returns {boolean} True si se colocó exitosamente
     */
    placeBuilding(x, y, buildingId) {
        const building = getBuilding(buildingId);
        if (!building) return false;

        if (!this.canPlaceBuilding(x, y, building.width, building.height)) {
            return false;
        }

        // Colocar el edificio en todos los tiles que ocupa
        for (let dy = 0; dy < building.height; dy++) {
            for (let dx = 0; dx < building.width; dx++) {
                const tile = this.getTile(x + dx, y + dy);
                tile.building = buildingId;
                tile.buildingWidth = building.width;
                tile.buildingHeight = building.height;
                tile.buildingX = x; // Posición X inicial del edificio
                tile.buildingY = y; // Posición Y inicial del edificio
            }
        }
        return true;
    }

    /**
     * Demolición de un edificio
     * @param {number} x - Coordenada X
     * @param {number} y - Coordenada Y
     * @returns {object|null} Edificio demolido o null
     */
    demolishBuilding(x, y) {
        const tile = this.getTile(x, y);
        if (!tile || !tile.building) {
            return null;
        }

        const buildingId = tile.building;
        const building = getBuilding(buildingId);
        const demolishedTiles = [];

        // Obtener la posición inicial del edificio
        const startX = tile.buildingX;
        const startY = tile.buildingY;

        // Demoler todos los tiles del edificio
        for (let dy = 0; dy < building.height; dy++) {
            for (let dx = 0; dx < building.width; dx++) {
                const t = this.getTile(startX + dx, startY + dy);
                if (t) {
                    demolishedTiles.push(t);
                    t.building = null;
                    t.buildingWidth = 0;
                    t.buildingHeight = 0;
                    t.buildingX = undefined;
                    t.buildingY = undefined;
                }
            }
        }

        return { buildingId, building, startX, startY, demolishedTiles };
    }

    /**
     * Obtiene todas las coordenadas de un edificio colocado
     * @param {number} x - Coordenada X (de cualquier tile del edificio)
     * @param {number} y - Coordenada Y (de cualquier tile del edificio)
     * @returns {array} Array de {x, y} del edificio completo
     */
    getBuildingTiles(x, y) {
        const tile = this.getTile(x, y);
        if (!tile || !tile.building) return [];

        const tiles = [];
        const building = getBuilding(tile.building);
        const startX = tile.buildingX;
        const startY = tile.buildingY;

        for (let dy = 0; dy < building.height; dy++) {
            for (let dx = 0; dx < building.width; dx++) {
                tiles.push({ x: startX + dx, y: startY + dy });
            }
        }
        return tiles;
    }

    /**
     * Obtiene todos los edificios colocados (sin duplicados)
     * @returns {array} Array de edificios únicos
     */
    getAllBuildings() {
        const buildings = [];
        const processedCoords = new Set();

        for (let tile of this.tiles) {
            if (tile.building && !processedCoords.has(`${tile.buildingX},${tile.buildingY}`)) {
                buildings.push({
                    id: tile.building,
                    x: tile.buildingX,
                    y: tile.buildingY,
                    building: getBuilding(tile.building)
                });
                processedCoords.add(`${tile.buildingX},${tile.buildingY}`);
            }
        }
        return buildings;
    }

    /**
     * Obtiene estadísticas del mapa
     * @returns {object} Estadísticas
     */
    getStatistics() {
        const stats = {
            totalTiles: this.tiles.length,
            occupiedTiles: 0,
            freeTiles: 0,
            buildingCount: {}
        };

        for (let tile of this.tiles) {
            if (tile.building) {
                stats.occupiedTiles++;
                stats.buildingCount[tile.building] = (stats.buildingCount[tile.building] || 0) + 1;
            } else {
                stats.freeTiles++;
            }
        }

        // Contar solo edificios únicos
        for (let buildingId in stats.buildingCount) {
            const building = getBuilding(buildingId);
            stats.buildingCount[buildingId] = Math.ceil(stats.buildingCount[buildingId] / (building.width * building.height));
        }

        return stats;
    }

    /**
     * Serializa el mapa para guardado
     * @returns {object} Estado serializado
     */
    serialize() {
        return {
            width: this.width,
            height: this.height,
            tiles: JSON.parse(JSON.stringify(this.tiles))
        };
    }

    /**
     * Deserializa el mapa desde guardado
     * @param {object} data - Datos serializados
     */
    deserialize(data) {
        this.width = data.width;
        this.height = data.height;
        this.tiles = JSON.parse(JSON.stringify(data.tiles));
    }

    /**
     * Limpia el mapa (reinicia)
     */
    clear() {
        this.initializeTiles();
    }
}

/**
 * MÓDULO DE RECURSOS
 * Gestiona el sistema de recursos y su producción
 */

class ResourceSystem {
    constructor() {
        // Recursos iniciales
        this.resources = {
            wood: 100,
            stone: 50,
            food: 100
        };

        // Capacidad de almacenamiento
        this.maxStorage = 1000;

        // Producción acumulada (para fracciones)
        this.accumulatedProduction = {
            wood: 0,
            stone: 0,
            food: 0
        };
    }

    /**
     * Añade cantidad de un recurso
     * @param {string} resourceType - Tipo de recurso
     * @param {number} amount - Cantidad a añadir
     */
    addResource(resourceType, amount) {
        if (this.resources.hasOwnProperty(resourceType)) {
            this.resources[resourceType] += amount;
            // Limitar al almacenamiento máximo
            if (this.resources[resourceType] > this.maxStorage) {
                this.resources[resourceType] = this.maxStorage;
            }
            // No permitir negativos
            if (this.resources[resourceType] < 0) {
                this.resources[resourceType] = 0;
            }
        }
    }

    /**
     * Substrae cantidad de un recurso
     * @param {string} resourceType - Tipo de recurso
     * @param {number} amount - Cantidad a restar
     * @returns {boolean} True si había suficiente recurso
     */
    removeResource(resourceType, amount) {
        if (this.resources.hasOwnProperty(resourceType) && this.resources[resourceType] >= amount) {
            this.resources[resourceType] -= amount;
            return true;
        }
        return false;
    }

    /**
     * Verifica si hay suficientes recursos para un costo
     * @param {object} cost - Objeto con costos {wood: x, stone: y, food: z}
     * @returns {boolean} True si hay suficientes recursos
     */
    canAfford(cost) {
        for (let resourceType in cost) {
            if (cost[resourceType] > this.resources[resourceType]) {
                return false;
            }
        }
        return true;
    }

    /**
     * Gasta recursos (después de verificar canAfford)
     * @param {object} cost - Objeto con costos
     * @returns {boolean} True si se gastó exitosamente
     */
    spend(cost) {
        if (!this.canAfford(cost)) {
            return false;
        }
        for (let resourceType in cost) {
            this.removeResource(resourceType, cost[resourceType]);
        }
        return true;
    }

    /**
     * Calcula la producción total basada en edificios
     * @param {array} tiles - Array de tiles
     * @returns {object} Objeto con producción por recurso {wood: x, stone: y, food: z}
     */
    calculateProduction(tiles) {
        const production = {
            wood: 0,
            stone: 0,
            food: 0
        };

        for (let tile of tiles) {
            if (tile.building) {
                const building = getBuilding(tile.building);
                if (building && building.production) {
                    for (let resourceType in building.production) {
                        production[resourceType] += building.production[resourceType];
                    }
                }
            }
        }

        return production;
    }

    /**
     * Procesa un ciclo de producción
     * @param {object} production - Objeto con producción
     * @param {number} modifier - Multiplicador de producción
     * @param {array} tiles - Array de tiles
     * @param {object} patternBonuses - Bonificadores por patrón
     */
    processProduction(production, modifier = 1.0, tiles = [], patternBonuses = {}) {
        // Actualizar capacidad de almacenamiento
        this.maxStorage = calculateStorageCapacity(tiles);

        // Aplicar patternBonuses si existen
        const bonuses = patternBonuses || { wood: 1.0, stone: 1.0, food: 1.0 };

        for (let resourceType in production) {
            let amount = production[resourceType] * modifier;
            
            // Aplicar bonificadores por patrón
            if (bonuses[resourceType]) {
                amount *= bonuses[resourceType];
            }
            
            // Acumular producción con decimales
            this.accumulatedProduction[resourceType] += amount;

            // Cuando hay suficiente acumulado, añadir recurso completo
            if (this.accumulatedProduction[resourceType] >= 1) {
                const intAmount = Math.floor(this.accumulatedProduction[resourceType]);
                this.addResource(resourceType, intAmount);
                this.accumulatedProduction[resourceType] -= intAmount;
            }
        }
    }

    /**
     * Obtiene un resumen del estado de recursos
     * @returns {object} Objeto con información de recursos
     */
    getStatus() {
        return {
            resources: { ...this.resources },
            maxStorage: this.maxStorage,
            usage: Object.values(this.resources).reduce((a, b) => a + b, 0) / this.maxStorage
        };
    }

    /**
     * Reinicia los recursos a valores iniciales
     */
    reset() {
        this.resources = {
            wood: 100,
            stone: 50,
            food: 100
        };
        this.accumulatedProduction = {
            wood: 0,
            stone: 0,
            food: 0
        };
    }

    /**
     * Serializa los recursos para guardado
     * @returns {object} Estado serializado
     */
    serialize() {
        return {
            resources: { ...this.resources },
            maxStorage: this.maxStorage,
            accumulatedProduction: { ...this.accumulatedProduction }
        };
    }

    /**
     * Deserializa los recursos desde guardado
     * @param {object} data - Datos serializados
     */
    deserialize(data) {
        if (data.resources) this.resources = { ...data.resources };
        if (data.maxStorage) this.maxStorage = data.maxStorage;
        if (data.accumulatedProduction) this.accumulatedProduction = { ...data.accumulatedProduction };
    }
}

/**
 * Definiciones de tipos de recursos
 */
const RESOURCE_TYPES = {
    WOOD: {
        id: 'wood',
        name: 'Madera',
        emoji: '🪵',
        color: '#8b7355'
    },
    STONE: {
        id: 'stone',
        name: 'Piedra',
        emoji: '🪨',
        color: '#a9a9a9'
    },
    FOOD: {
        id: 'food',
        name: 'Comida',
        emoji: '🥘',
        color: '#f4d03f'
    }
};

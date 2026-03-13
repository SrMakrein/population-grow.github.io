/**
 * MÓDULO DE DEFINICIÓN DE EDIFICIOS
 * Define todos los tipos de edificios disponibles en el juego
 * Cada edificio tiene propiedades de costo, producción y efectos
 */

const BUILDINGS = {
    // EDIFICIOS RESIDENCIALES
    HOUSE: {
        id: 'house',
        name: 'Casa',
        emoji: '🏠',
        description: 'Genera 5 población. Requiere 1 población para operar.',
        cost: {
            wood: 10,
            stone: 5,
            food: 0
        },
        production: {},
        populationGeneration: 5,
        populationRequired: 1,
        width: 2,
        height: 2,
        color: '#e8d5b7'
    },

    // EDIFICIOS PRODUCTORES DE MADERA
    LUMBER_MILL: {
        id: 'lumber_mill',
        name: 'Aserradero',
        emoji: '🌲',
        description: 'Produce 2 madera. Requiere 3 población. Bonificación en línea: +0.5/edificio.',
        cost: {
            wood: 20,
            stone: 10,
            food: 5
        },
        production: {
            wood: 2
        },
        populationGeneration: 0,
        populationRequired: 3,
        width: 2,
        height: 2,
        color: '#8b7355',
        patternBonus: {
            type: 'line',
            value: 0.5 // +0.5 madera por cada edificio en línea
        }
    },

    // EDIFICIOS PRODUCTORES DE PIEDRA
    QUARRY: {
        id: 'quarry',
        name: 'Cantera',
        emoji: '⛏️',
        description: 'Produce 1.5 piedra. Requiere 2 población. Bonificación en grupos: +0.3/adyacente.',
        cost: {
            wood: 15,
            stone: 5,
            food: 5
        },
        production: {
            stone: 1.5
        },
        populationGeneration: 0,
        populationRequired: 2,
        width: 2,
        height: 2,
        color: '#a9a9a9',
        patternBonus: {
            type: 'cluster',
            value: 0.3 // +0.3 piedra por cada adyacente
        }
    },

    // EDIFICIOS PRODUCTORES DE COMIDA
    FARM: {
        id: 'farm',
        name: 'Granja',
        emoji: '🌾',
        description: 'Produce 3 comida. Requiere 2 población. Bonificación en cuadrícula: +0.4/bloque.',
        cost: {
            wood: 10,
            stone: 5,
            food: 0
        },
        production: {
            food: 3
        },
        populationGeneration: 0,
        populationRequired: 2,
        width: 2,
        height: 2,
        color: '#f4d03f',
        patternBonus: {
            type: 'grid',
            value: 0.4 // +0.4 comida por cada bloque adyacente
        }
    },

    // EDIFICIOS DE MERCADO
    MARKET: {
        id: 'market',
        name: 'Mercado',
        emoji: '🏪',
        description: 'Aumenta producción +25%. Requiere 4 población.',
        cost: {
            wood: 30,
            stone: 30,
            food: 15
        },
        production: {},
        populationGeneration: 0,
        populationRequired: 4,
        width: 2,
        height: 2,
        color: '#e74c3c',
        modifier: 1.25 // Multiplicador de producción
    },

    // ALMACÉN
    WAREHOUSE: {
        id: 'warehouse',
        name: 'Almacén',
        emoji: '📦',
        description: 'Almacena +500 recursos. Requiere 2 población.',
        cost: {
            wood: 25,
            stone: 20,
            food: 5
        },
        production: {},
        populationGeneration: 0,
        populationRequired: 2,
        width: 3,
        height: 2,
        color: '#3498db',
        storageBonus: 500
    },

    // MOLINO
    MILL: {
        id: 'mill',
        name: 'Molino',
        emoji: '⚙️',
        description: 'Produce +2 comida. Requiere 3 población. Bonificación con Granjas: +1/adyacente.',
        cost: {
            wood: 20,
            stone: 25,
            food: 10
        },
        production: {
            food: 2
        },
        populationGeneration: 0,
        populationRequired: 3,
        width: 2,
        height: 2,
        color: '#16a085',
        patternBonus: {
            type: 'synergy',
            targetBuilding: 'farm',
            value: 1 // +1 comida por cada Granja adyacente
        }
    }
};

/**
 * Obtiene un edificio por su ID
 * @param {string} buildingId - ID del edificio
 * @returns {object} Objeto del edificio
 */
function getBuilding(buildingId) {
    for (let key in BUILDINGS) {
        if (BUILDINGS[key].id === buildingId) {
            return BUILDINGS[key];
        }
    }
    return null;
}

/**
 * Obtiene todos los edificios disponibles como array
 * @returns {array} Array de edificios
 */
function getAllBuildings() {
    return Object.values(BUILDINGS);
}

/**
 * Calcula el modificador de producción basado en edificios especiales
 * @param {object} resources - Objeto con recursos actuales
 * @param {array} tiles - Array de tiles con edificios construidos
 * @returns {number} Multiplicador de producción (ej: 1.25 para +25%)
 */
function calculateProductionModifier(tiles) {
    let modifier = 1.0;
    let hasMarket = false;

    // Buscar si hay un mercado construido
    for (let tile of tiles) {
        if (tile.building) {
            const building = getBuilding(tile.building);
            if (building && building.modifier) {
                hasMarket = true;
                modifier = building.modifier;
                break;
            }
        }
    }

    return modifier;
}

/**
 * Calcula la capacidad total de almacenamiento
 * @param {array} tiles - Array de tiles con edificios construidos
 * @returns {number} Capacidad total en unidades
 */
function calculateStorageCapacity(tiles) {
    let baseCapacity = 1000; // Capacidad base
    let warehouseBonus = 0;

    for (let tile of tiles) {
        if (tile.building) {
            const building = getBuilding(tile.building);
            if (building && building.storageBonus) {
                warehouseBonus += building.storageBonus;
            }
        }
    }

    return baseCapacity + warehouseBonus;
}

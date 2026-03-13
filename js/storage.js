/**
 * MÓDULO DE GUARDADO Y CARGA
 * Gestiona la persistencia de datos usando localStorage
 */

class GameStorage {
    constructor(gameName = 'cityBuilder') {
        this.gameName = gameName;
        this.storageKey = `${gameName}_save`;
    }

    /**
     * Guarda el estado completo del juego
     * @param {object} gameState - Estado del juego a guardar
     * @returns {boolean} True si se guardó exitosamente
     */
    saveGame(gameState) {
        try {
            const saveData = {
                timestamp: new Date().toISOString(),
                version: '1.0',
                gameState: {
                    cycle: gameState.cycle,
                    gameSpeed: gameState.gameSpeed,
                    population: gameState.population,
                    resources: gameState.resources.serialize(),
                    tileMap: gameState.tileMap.serialize()
                }
            };

            // Comprimir datos (simple conversión a JSON)
            const jsonString = JSON.stringify(saveData);
            localStorage.setItem(this.storageKey, jsonString);

            // Guardar también una copia con timestamp
            localStorage.setItem(`${this.storageKey}_backup_${Date.now()}`, jsonString);

            console.log('Juego guardado exitosamente', saveData.timestamp);
            return true;
        } catch (error) {
            console.error('Error al guardar juego:', error);
            return false;
        }
    }

    /**
     * Carga el estado del juego
     * @returns {object|null} Estado del juego o null si no existe
     */
    loadGame() {
        try {
            const jsonString = localStorage.getItem(this.storageKey);
            if (!jsonString) {
                console.log('No hay guardado disponible');
                return null;
            }

            const saveData = JSON.parse(jsonString);

            // Validar versión
            if (saveData.version !== '1.0') {
                console.warn('Versión de guardado incompatible');
                return null;
            }

            console.log('Juego cargado exitosamente desde', saveData.timestamp);
            return saveData.gameState;
        } catch (error) {
            console.error('Error al cargar juego:', error);
            return null;
        }
    }

    /**
     * Verifica si existe un guardado
     * @returns {boolean} True si existe guardado
     */
    hasSave() {
        return localStorage.getItem(this.storageKey) !== null;
    }

    /**
     * Elimina el guardado actual
     * @returns {boolean} True si se eliminó
     */
    deleteSave() {
        try {
            localStorage.removeItem(this.storageKey);
            console.log('Guardado eliminado');
            return true;
        } catch (error) {
            console.error('Error al eliminar guardado:', error);
            return false;
        }
    }

    /**
     * Obtiene información del guardado sin cargar todo
     * @returns {object|null} Información básica del guardado
     */
    getSaveInfo() {
        try {
            const jsonString = localStorage.getItem(this.storageKey);
            if (!jsonString) return null;

            const saveData = JSON.parse(jsonString);
            return {
                timestamp: saveData.timestamp,
                version: saveData.version,
                cycle: saveData.gameState.cycle,
                population: saveData.gameState.population
            };
        } catch (error) {
            console.error('Error al obtener info del guardado:', error);
            return null;
        }
    }

    /**
     * Exporta el guardado como JSON para descargar
     * @returns {string} String JSON del guardado
     */
    exportSave() {
        try {
            const jsonString = localStorage.getItem(this.storageKey);
            if (!jsonString) {
                console.error('No hay guardado para exportar');
                return null;
            }
            return jsonString;
        } catch (error) {
            console.error('Error al exportar guardado:', error);
            return null;
        }
    }

    /**
     * Importa un guardado desde JSON
     * @param {string} jsonString - String JSON del guardado
     * @returns {boolean} True si se importó exitosamente
     */
    importSave(jsonString) {
        try {
            const saveData = JSON.parse(jsonString);

            // Validaciones básicas
            if (!saveData.gameState || saveData.version !== '1.0') {
                throw new Error('Formato de guardado inválido');
            }

            localStorage.setItem(this.storageKey, jsonString);
            console.log('Guardado importado exitosamente');
            return true;
        } catch (error) {
            console.error('Error al importar guardado:', error);
            return false;
        }
    }

    /**
     * Limpia todos los datos del almacenamiento local
     * @returns {boolean} True si se limpió
     */
    clearAll() {
        try {
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith(this.gameName)) {
                    keysToRemove.push(key);
                }
            }

            keysToRemove.forEach(key => localStorage.removeItem(key));
            console.log(`Limpiados ${keysToRemove.length} elementos del almacenamiento`);
            return true;
        } catch (error) {
            console.error('Error al limpiar almacenamiento:', error);
            return false;
        }
    }

    /**
     * Obtiene lista de todos los guardados disponibles
     * @returns {array} Array de información de guardados
     */
    getAllSaves() {
        try {
            const saves = [];
            const backupPattern = new RegExp(`^${this.storageKey}_backup_\\d+$`);

            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key === this.storageKey || backupPattern.test(key)) {
                    const jsonString = localStorage.getItem(key);
                    const saveData = JSON.parse(jsonString);
                    saves.push({
                        key: key,
                        isBackup: key !== this.storageKey,
                        timestamp: saveData.timestamp,
                        cycle: saveData.gameState.cycle
                    });
                }
            }

            return saves.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        } catch (error) {
            console.error('Error al obtener lista de guardados:', error);
            return [];
        }
    }

    /**
     * Carga un guardado específico por clave
     * @param {string} key - Clave del guardado
     * @returns {object|null} Estado del juego
     */
    loadGameByKey(key) {
        try {
            const jsonString = localStorage.getItem(key);
            if (!jsonString) return null;

            const saveData = JSON.parse(jsonString);
            return saveData.gameState;
        } catch (error) {
            console.error('Error al cargar guardado por clave:', error);
            return null;
        }
    }
}

// Crear instancia global de almacenamiento
const gameStorage = new GameStorage('cityBuilder');

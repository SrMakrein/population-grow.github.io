/**
 * MÓDULO DE INTERFAZ DE USUARIO
 * Gestiona la actualización de la UI y la interacción con elementos HTML
 */

class GameUI {
    constructor() {
        this.selectedBuilding = null;
        this.initializeElements();
        this.attachEventListeners();
    }

    /**
     * Inicializa referencias a elementos del DOM
     */
    initializeElements() {
        // Header
        this.levelValue = document.getElementById('levelValue');
        this.objectiveValue = document.getElementById('objectiveValue');
        this.populationValue = document.getElementById('populationValue');
        this.cycleValue = document.getElementById('cycleValue');
        this.gameSpeedSelect = document.getElementById('gameSpeedSelect');

        // Panels
        this.resourcesGrid = document.getElementById('resourcesGrid');
        this.buildingsList = document.getElementById('buildingsList');
        this.infoContent = document.getElementById('infoContent');

        // Buttons
        this.saveGameBtn = document.getElementById('saveGameBtn');
        this.loadGameBtn = document.getElementById('loadGameBtn');
        this.newGameBtn = document.getElementById('newGameBtn');

        // Canvas
        this.gameCanvas = document.getElementById('gameCanvas');
    }

    /**
     * Adjunta event listeners a elementos interactivos
     */
    attachEventListeners() {
        // Los listeners específicos se añadirán desde game.js
    }

    /**
     * Actualiza el panel de recursos
     * @param {object} resources - Objeto con recursos actuales
     * @param {object} production - Objeto con producción actual
     */
    updateResourcesPanel(resources, production) {
        this.resourcesGrid.innerHTML = '';

        const resourceTypes = Object.keys(RESOURCE_TYPES);
        resourceTypes.forEach(key => {
            const resourceType = RESOURCE_TYPES[key];
            const amount = Math.floor(resources[resourceType.id]);
            const prod = production[resourceType.id] || 0;

            const resourceDiv = document.createElement('div');
            resourceDiv.className = 'resource-item';
            resourceDiv.innerHTML = `
                <div class="resource-name">${resourceType.emoji} ${resourceType.name}</div>
                <div class="resource-amount">${amount}</div>
                <div class="resource-production">+${prod.toFixed(1)}/ciclo</div>
            `;
            this.resourcesGrid.appendChild(resourceDiv);
        });
    }

    /**
     * Actualiza la lista de edificios disponibles
     * @param {object} resources - Recursos actuales para verificar asequibilidad
     */
    updateBuildingsPanel(resources) {
        this.buildingsList.innerHTML = '';

        const buildings = getAllBuildings();
        buildings.forEach(building => {
            const canAfford = this.canAffordBuilding(building, resources);
            const btn = document.createElement('button');
            btn.className = `building-btn ${canAfford ? '' : 'disabled'} ${this.selectedBuilding === building.id ? 'active' : ''}`;
            btn.disabled = !canAfford;

            const costText = this.formatCost(building.cost);

            btn.innerHTML = `
                <span class="building-btn-title">${building.emoji} ${building.name}</span>
                <span class="building-btn-cost">${costText}</span>
            `;

            btn.addEventListener('click', () => {
                if (canAfford) {
                    this.selectBuilding(building.id);
                }
            });

            this.buildingsList.appendChild(btn);
        });
    }

    /**
     * Actualiza el panel de información
     * @param {string} buildingId - ID del edificio seleccionado
     */
    updateInfoPanel(buildingId) {
        if (!buildingId) {
            this.infoContent.innerHTML = '<p>Selecciona un edificio para construir.</p>';
            return;
        }

        const building = getBuilding(buildingId);
        if (!building) return;

        let html = `
            <strong>${building.emoji} ${building.name}</strong>
            <p>${building.description}</p>
            <p><strong>Costo de construcción:</strong></p>
            <ul>
        `;

        for (let resource in building.cost) {
            const amount = building.cost[resource];
            if (amount > 0) {
                const resourceType = RESOURCE_TYPES[resource.toUpperCase()];
                html += `<li>${resourceType.emoji} ${resourceType.name}: ${amount}</li>`;
            }
        }

        html += '</ul>';

        if (building.populationGeneration && building.populationGeneration > 0) {
            html += `<p><strong>Población generada:</strong> +${building.populationGeneration}</p>`;
        }

        if (building.populationRequired && building.populationRequired > 0) {
            html += `<p><strong>Población requerida:</strong> ${building.populationRequired}</p>`;
        }

        if (Object.keys(building.production).length > 0) {
            html += '<p><strong>Producción:</strong></p><ul>';
            for (let resource in building.production) {
                const amount = building.production[resource];
                const resourceType = RESOURCE_TYPES[resource.toUpperCase()];
                html += `<li>${resourceType.emoji} ${amount}/ciclo</li>`;
            }
            html += '</ul>';
        }

        if (building.patternBonus) {
            html += `<p><strong>Bonificación de patrón:</strong><br/>`;
            if (building.patternBonus.type === 'line') {
                html += `+${building.patternBonus.value} producción por edificio en línea</p>`;
            } else if (building.patternBonus.type === 'cluster') {
                html += `+${building.patternBonus.value} por edificio adyacente</p>`;
            } else if (building.patternBonus.type === 'grid') {
                html += `+${building.patternBonus.value} en patrón de cuadrícula</p>`;
            } else if (building.patternBonus.type === 'synergy') {
                html += `+${building.patternBonus.value} por ${building.patternBonus.targetBuilding} adyacente</p>`;
            }
        }

        html += '<p style="font-size: 0.85rem; margin-top: 1rem; opacity: 0.7;">Tamaño: ' + building.width + 'x' + building.height + ' tiles</p>';

        this.infoContent.innerHTML = html;
    }

    /**
     * Selecciona un edificio para construir
     * @param {string} buildingId - ID del edificio
     */
    selectBuilding(buildingId) {
        this.selectedBuilding = buildingId;
        this.updateInfoPanel(buildingId);
        this.updateBuildingsPanel({ wood: 0, stone: 0, food: 0 }); // Fuerza update visual
    }

    /**
     * Deselecciona el edificio actual
     */
    deselectBuilding() {
        this.selectedBuilding = null;
        this.updateInfoPanel(null);
    }

    /**
     * Actualiza estadísticas del header
     * @param {number} population - Población actual
     * @param {number} cycle - Número de ciclo
     * @param {number} populationUsed - Población utilizada (opcional)
     * @param {number} level - Nivel actual (opcional)
     * @param {number} objective - Objetivo del nivel (opcional)
     */
    updateStats(population, cycle, populationUsed = 0, level = 1, objective = 25) {
        const populationAvailable = population - populationUsed;
        this.populationValue.textContent = `${populationUsed} / ${population}`;
        this.cycleValue.textContent = cycle;
        this.levelValue.textContent = level;
        this.objectiveValue.textContent = objective;
    }

    /**
     * Verifica si se puede afordear un edificio
     * @param {object} building - Objeto de edificio
     * @param {object} resources - Recursos actuales
     * @returns {boolean}
     */
    canAffordBuilding(building, resources) {
        for (let resource in building.cost) {
            if (building.cost[resource] > (resources[resource] || 0)) {
                return false;
            }
        }
        return true;
    }

    /**
     * Formatea el costo de un edificio para mostrar
     * @param {object} cost - Objeto de costo
     * @returns {string} String formateado
     */
    formatCost(cost) {
        const parts = [];
        for (let resource in cost) {
            if (cost[resource] > 0) {
                const resourceType = RESOURCE_TYPES[resource.toUpperCase()];
                parts.push(`${resourceType.emoji}${cost[resource]}`);
            }
        }
        return parts.join(', ');
    }

    /**
     * Muestra una notificación temporal
     * @param {string} message - Mensaje a mostrar
     * @param {string} type - Tipo de notificación: 'success', 'error', 'info'
     */
    showNotification(message, type = 'info') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 6px;
            background: ${
                type === 'success' ? '#27ae60' :
                type === 'error' ? '#e74c3c' :
                '#3498db'
            };
            color: white;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 999;
            animation: slideIn 0.3s ease-out;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        // Auto-remover después de 3 segundos
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    /**
     * Muestra un diálogo de confirmación
     * @param {string} message - Mensaje
     * @param {function} onConfirm - Callback si confirma
     * @param {function} onCancel - Callback si cancela
     */
    showConfirmDialog(message, onConfirm, onCancel) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            background: white;
            padding: 2rem;
            border-radius: 8px;
            max-width: 400px;
            text-align: center;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
        `;

        content.innerHTML = `
            <p style="margin-bottom: 1.5rem; color: #2c3e50;">${message}</p>
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button id="confirmBtn" style="
                    padding: 0.75rem 2rem;
                    background: #27ae60;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.3s ease;
                " onmouseover="this.style.background='#229954'" onmouseout="this.style.background='#27ae60'">
                    Confirmar
                </button>
                <button id="cancelBtn" style="
                    padding: 0.75rem 2rem;
                    background: #e74c3c;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.3s ease;
                " onmouseover="this.style.background='#c0392b'" onmouseout="this.style.background='#e74c3c'">
                    Cancelar
                </button>
            </div>
        `;

        modal.appendChild(content);
        document.body.appendChild(modal);

        document.getElementById('confirmBtn').addEventListener('click', () => {
            modal.remove();
            if (onConfirm) onConfirm();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            modal.remove();
            if (onCancel) onCancel();
        });
    }

    /**
     * Obtiene el tamaño actual del canvas
     * @returns {object} {width, height}
     */
    getCanvasSize() {
        return {
            width: this.gameCanvas.width,
            height: this.gameCanvas.height
        };
    }
}

// Crear instancia global de UI
const gameUI = new GameUI();

// TapeViewer.js - Componente para visualizar las cintas de la Máquina de Turing

class TapeViewer {
    /**
     * Constructor del visualizador de cintas
     * @param {string} containerId - ID del contenedor DOM
     * @param {Array<Tape>} tapes - Array de cintas a visualizar
     */
    constructor(containerId, tapes = []) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            Logger.error('TapeViewer', `Contenedor no encontrado: ${containerId}`);
            throw new Error(`Contenedor no encontrado: ${containerId}`);
        }

        this.tapes = tapes;
        this.visibleCells = Constants.VISIBLE_CELLS;
        this.cellWidth = Constants.CELL_WIDTH;
        this.animationDuration = Constants.ANIMATION_DURATION;

        this.setupEventListeners();
        Logger.info('TapeViewer', 'Visualizador de cintas inicializado', {
            tapes: this.tapes.length,
            visibleCells: this.visibleCells
        });
    }

    /**
     * Configura los listeners de eventos
     */
    setupEventListeners() {
        EventBus.on(Constants.EVENTS.UI_TAPE_UPDATE, (tapes) => {
            this.updateTapes(tapes);
        });

        EventBus.on(Constants.EVENTS.MACHINE_RESET, () => {
            this.clear();
        });

        EventBus.on(Constants.EVENTS.MACHINE_INITIALIZED, (machine) => {
            this.setTapes(machine.tapes);
        });
    }

    /**
     * Establece las cintas a visualizar
     * @param {Array<Tape>} tapes - Array de cintas
     */
    setTapes(tapes) {
        this.tapes = tapes;
        this.render();
    }

    /**
     * Actualiza las cintas existentes
     * @param {Array<Tape>} tapes - Array de cintas actualizadas
     */
    updateTapes(tapes) {
        this.tapes = tapes;
        this.render();
    }

    /**
     * Renderiza todas las cintas
     */
    render() {
        if (!this.tapes || this.tapes.length === 0) {
            this.showEmptyState();
            return;
        }

        this.container.innerHTML = '';

        this.tapes.forEach((tape, index) => {
            const tapeElement = this.createTapeElement(tape, index);
            this.container.appendChild(tapeElement);
        });

        Logger.debug('TapeViewer', 'Cintas renderizadas', { count: this.tapes.length });
    }

    /**
     * Crea el elemento DOM para una cinta
     * @param {Tape} tape - Cinta a renderizar
     * @param {number} index - Índice de la cinta
     * @returns {HTMLElement} Elemento DOM de la cinta
     */
    createTapeElement(tape, index) {
        const wrapper = document.createElement('div');
        wrapper.className = 'tape-wrapper';
        wrapper.id = `tape-${index}`;

        // Etiqueta de la cinta
        const label = document.createElement('div');
        label.className = 'tape-label';
        label.innerHTML = `
            <span class="tape-number">Cinta ${index + 1}</span>
            <span class="tape-position">Posición: ${tape.headPosition}</span>
        `;
        wrapper.appendChild(label);

        // Contenedor principal de la cinta
        const tapeContainer = document.createElement('div');
        tapeContainer.className = 'tape-container';

        // Contenedor de celdas con scroll
        const cellsWrapper = document.createElement('div');
        cellsWrapper.className = 'tape-cells-wrapper';

        const cellsContainer = document.createElement('div');
        cellsContainer.className = 'tape-cells';

        // Calcular rango visible centrado en el cabezal
        const startPos = tape.headPosition - Math.floor(this.visibleCells / 2);
        const endPos = startPos + this.visibleCells;

        // Crear celdas
        for (let pos = startPos; pos < endPos; pos++) {
            const cell = this.createCell(tape, pos);
            cellsContainer.appendChild(cell);
        }

        cellsWrapper.appendChild(cellsContainer);
        tapeContainer.appendChild(cellsWrapper);

        // Indicador de cabeza lectora
        const head = document.createElement('div');
        head.className = 'tape-head';
        head.innerHTML = '<div class="head-arrow">▼</div>';
        tapeContainer.appendChild(head);

        wrapper.appendChild(tapeContainer);

        // Información adicional
        const info = document.createElement('div');
        info.className = 'tape-info';
        info.innerHTML = `
            <span>Símbolo actual: <strong>${tape.read()}</strong></span>
            <span>Rango: [${tape.leftBound}, ${tape.rightBound}]</span>
        `;
        wrapper.appendChild(info);

        return wrapper;
    }

    /**
     * Crea una celda individual
     * @param {Tape} tape - Cinta
     * @param {number} position - Posición de la celda
     * @returns {HTMLElement} Elemento DOM de la celda
     */
    createCell(tape, position) {
        const cell = document.createElement('div');
        cell.className = 'tape-cell';
        cell.dataset.position = position;

        const symbol = tape.cells.get(position) || tape.blankSymbol;
        cell.textContent = symbol;

        // Marcar celda del cabezal
        if (position === tape.headPosition) {
            cell.classList.add('head-position');
        }

        // Marcar celda con datos
        if (symbol !== tape.blankSymbol) {
            cell.classList.add('has-data');
        }

        return cell;
    }

    /**
     * Actualiza la vista de una cinta específica
     * @param {number} tapeIndex - Índice de la cinta
     */
    updateTapeView(tapeIndex) {
        if (tapeIndex >= this.tapes.length) return;

        const tape = this.tapes[tapeIndex];
        const tapeElement = this.container.querySelector(`#tape-${tapeIndex}`);

        if (!tapeElement) return;

        const cellsContainer = tapeElement.querySelector('.tape-cells');
        cellsContainer.innerHTML = '';

        const startPos = tape.headPosition - Math.floor(this.visibleCells / 2);
        const endPos = startPos + this.visibleCells;

        for (let pos = startPos; pos < endPos; pos++) {
            const cell = this.createCell(tape, pos);
            cellsContainer.appendChild(cell);
        }

        // Actualizar información
        const info = tapeElement.querySelector('.tape-info');
        if (info) {
            info.innerHTML = `
                <span>Símbolo actual: <strong>${tape.read()}</strong></span>
                <span>Rango: [${tape.leftBound}, ${tape.rightBound}]</span>
            `;
        }

        const label = tapeElement.querySelector('.tape-position');
        if (label) {
            label.textContent = `Posición: ${tape.headPosition}`;
        }
    }

    /**
     * Resalta una celda específica
     * @param {number} tapeIndex - Índice de la cinta
     * @param {number} position - Posición de la celda
     * @param {string} className - Clase CSS a agregar
     * @param {number} duration - Duración del highlight en ms
     */
    highlightCell(tapeIndex, position, className = 'highlighted', duration = 1000) {
        const tapeElement = this.container.querySelector(`#tape-${tapeIndex}`);
        if (!tapeElement) return;

        const cell = tapeElement.querySelector(`[data-position="${position}"]`);
        if (cell) {
            cell.classList.add(className);
            setTimeout(() => {
                cell.classList.remove(className);
            }, duration);
        }
    }

    /**
     * Anima una escritura en la cinta
     * @param {number} tapeIndex - Índice de la cinta
     * @param {string} symbol - Símbolo escrito
     */
    animateWrite(tapeIndex, symbol) {
        const tape = this.tapes[tapeIndex];
        this.highlightCell(tapeIndex, tape.headPosition, 'writing', this.animationDuration);

        setTimeout(() => {
            this.updateTapeView(tapeIndex);
        }, this.animationDuration / 2);
    }

    /**
     * Anima un movimiento de la cinta
     * @param {number} tapeIndex - Índice de la cinta
     * @param {string} direction - Dirección del movimiento ('L', 'R', 'S')
     */
    animateMove(tapeIndex, direction) {
        if (direction === Constants.MOVE_STAY) {
            return;
        }

        const tapeElement = this.container.querySelector(`#tape-${tapeIndex}`);
        if (!tapeElement) return;

        const cellsContainer = tapeElement.querySelector('.tape-cells');

        // Agregar clase de animación
        cellsContainer.classList.add(`moving-${direction.toLowerCase()}`);

        setTimeout(() => {
            this.updateTapeView(tapeIndex);
            cellsContainer.classList.remove(`moving-${direction.toLowerCase()}`);
        }, this.animationDuration);
    }

    /**
     * Resalta un paso completo de ejecución
     * @param {Object} stepData - Datos del paso
     */
    highlightStep(stepData) {
        if (!stepData || !stepData.transition) return;

        const transition = stepData.transition;

        // Resaltar símbolos escritos
        transition.writeSymbols.forEach((symbol, index) => {
            if (index < this.tapes.length) {
                this.animateWrite(index, symbol);
            }
        });

        // Animar movimientos después de las escrituras
        setTimeout(() => {
            transition.movements.forEach((move, index) => {
                if (index < this.tapes.length) {
                    this.animateMove(index, move);
                }
            });
        }, this.animationDuration);
    }

    /**
     * Muestra el estado vacío
     */
    showEmptyState() {
        this.container.innerHTML = `
            <div class="empty-state">
                <p>📼 Carga una entrada o selecciona un ejemplo para comenzar</p>
            </div>
        `;
    }

    /**
     * Limpia el visualizador
     */
    clear() {
        this.tapes = [];
        this.showEmptyState();
        Logger.debug('TapeViewer', 'Visualizador limpiado');
    }

    /**
     * Establece el número de celdas visibles
     * @param {number} count - Número de celdas visibles
     */
    setVisibleCells(count) {
        this.visibleCells = count;
        this.render();
    }

    /**
     * Obtiene la vista HTML de una cinta para exportación
     * @param {number} tapeIndex - Índice de la cinta
     * @returns {string} HTML de la cinta
     */
    getTapeHTML(tapeIndex) {
        const tapeElement = this.container.querySelector(`#tape-${tapeIndex}`);
        return tapeElement ? tapeElement.outerHTML : '';
    }

    /**
     * Destructor - limpia event listeners
     */
    destroy() {
        EventBus.clear(Constants.EVENTS.UI_TAPE_UPDATE);
        EventBus.clear(Constants.EVENTS.MACHINE_RESET);
        EventBus.clear(Constants.EVENTS.MACHINE_INITIALIZED);
        this.clear();
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TapeViewer;
}

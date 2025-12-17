// Tape.js - Clase para representar una cinta de la Máquina de Turing

class Tape {
    /**
     * Constructor de una cinta
     * @param {number} id - Identificador de la cinta
     * @param {string} blankSymbol - Símbolo que representa el blanco (por defecto '_')
     */
    constructor(id, blankSymbol = Constants.BLANK_SYMBOL) {
        this.id = id;
        this.cells = new Map();
        this.blankSymbol = blankSymbol;
        this.headPosition = 0;
        this.leftBound = 0;
        this.rightBound = 0;

        Logger.debug('Tape', `Cinta ${id} creada`, { blankSymbol });
    }

    /**
     * Lee el símbolo en la posición actual del cabezal
     * @returns {string} Símbolo leído
     */
    read() {
        const symbol = this.cells.get(this.headPosition) || this.blankSymbol;
        Logger.debug('Tape', `Lectura en cinta ${this.id}`, {
            position: this.headPosition,
            symbol
        });
        return symbol;
    }

    /**
     * Escribe un símbolo en la posición actual del cabezal
     * @param {string} symbol - Símbolo a escribir
     */
    write(symbol) {
        Logger.debug('Tape', `Escritura en cinta ${this.id}`, {
            position: this.headPosition,
            oldSymbol: this.read(),
            newSymbol: symbol
        });

        if (symbol === this.blankSymbol) {
            this.cells.delete(this.headPosition);
        } else {
            this.cells.set(this.headPosition, symbol);
        }

        this.updateBounds();
    }

    /**
     * Mueve el cabezal en la dirección especificada
     * @param {string} direction - Dirección: 'L' (izquierda), 'R' (derecha), 'S' (stay)
     */
    move(direction) {
        const oldPosition = this.headPosition;

        switch (direction) {
            case Constants.MOVE_LEFT:
                this.headPosition--;
                break;
            case Constants.MOVE_RIGHT:
                this.headPosition++;
                break;
            case Constants.MOVE_STAY:
                break;
            default:
                Logger.error('Tape', `Movimiento inválido en cinta ${this.id}`, { direction });
                throw new Error(`${Constants.ERRORS.INVALID_MOVEMENT}: ${direction}`);
        }

        this.updateBounds();

        Logger.debug('Tape', `Movimiento en cinta ${this.id}`, {
            direction,
            from: oldPosition,
            to: this.headPosition
        });
    }

    /**
     * Actualiza los límites de la cinta (izquierdo y derecho)
     */
    updateBounds() {
        if (this.headPosition < this.leftBound) {
            this.leftBound = this.headPosition;
        }
        if (this.headPosition > this.rightBound) {
            this.rightBound = this.headPosition;
        }

        this.cells.forEach((value, key) => {
            if (key < this.leftBound) {
                this.leftBound = key;
            }
            if (key > this.rightBound) {
                this.rightBound = key;
            }
        });
    }

    /**
     * Carga una cadena de entrada en la cinta desde la posición inicial
     * @param {string} input - Cadena de entrada
     * @param {number} startPosition - Posición inicial (por defecto 0)
     */
    loadInput(input, startPosition = 0) {
        this.clear();
        this.headPosition = startPosition;

        if (!input || input.length === 0) {
            Logger.info('Tape', `Cinta ${this.id} vacía`);
            return;
        }

        for (let i = 0; i < input.length; i++) {
            const symbol = input[i];
            if (symbol !== this.blankSymbol) {
                this.cells.set(startPosition + i, symbol);
            }
        }

        this.updateBounds();

        Logger.info('Tape', `Entrada cargada en cinta ${this.id}`, {
            input,
            length: input.length,
            startPosition
        });
    }

    /**
     * Limpia la cinta (elimina todos los símbolos)
     */
    clear() {
        this.cells.clear();
        this.headPosition = 0;
        this.leftBound = 0;
        this.rightBound = 0;
        Logger.debug('Tape', `Cinta ${this.id} limpiada`);
    }

    /**
     * Obtiene el contenido de la cinta como string
     * @param {boolean} trimBlanks - Si debe eliminar blancos al inicio y final (por defecto true)
     * @returns {string} Contenido de la cinta
     */
    getContent(trimBlanks = true) {
        if (this.cells.size === 0) {
            return '';
        }

        let start = this.leftBound;
        let end = this.rightBound;

        if (!trimBlanks) {
            start = Math.min(start, 0);
            end = Math.max(end, 0);
        }

        let content = '';
        for (let pos = start; pos <= end; pos++) {
            content += this.cells.get(pos) || this.blankSymbol;
        }

        return trimBlanks ? content.replace(/^_+|_+$/g, '') : content;
    }

    /**
     * Obtiene un rango de celdas para visualización
     * @param {number} center - Posición central (por defecto: posición del cabezal)
     * @param {number} range - Número de celdas a cada lado (por defecto: 10)
     * @returns {Array} Array de objetos {position, symbol}
     */
    getVisibleRange(center = null, range = 10) {
        const centerPos = center !== null ? center : this.headPosition;
        const start = centerPos - range;
        const end = centerPos + range;

        const visibleCells = [];
        for (let pos = start; pos <= end; pos++) {
            visibleCells.push({
                position: pos,
                symbol: this.cells.get(pos) || this.blankSymbol,
                isHead: pos === this.headPosition
            });
        }

        return visibleCells;
    }

    /**
     * Clona la cinta (para ramificación no determinista)
     * @returns {Tape} Nueva instancia de Tape
     */
    clone() {
        const newTape = new Tape(this.id, this.blankSymbol);
        newTape.cells = new Map(this.cells);
        newTape.headPosition = this.headPosition;
        newTape.leftBound = this.leftBound;
        newTape.rightBound = this.rightBound;
        return newTape;
    }

    /**
     * Convierte la cinta a objeto JSON
     * @returns {Object} Representación JSON
     */
    toJSON() {
        return {
            id: this.id,
            blankSymbol: this.blankSymbol,
            headPosition: this.headPosition,
            leftBound: this.leftBound,
            rightBound: this.rightBound,
            cells: Array.from(this.cells.entries()).map(([pos, symbol]) => ({
                position: pos,
                symbol
            })),
            content: this.getContent()
        };
    }

    /**
     * Crea una cinta desde un objeto JSON
     * @param {Object} json - Objeto JSON con datos de la cinta
     * @returns {Tape} Nueva instancia de Tape
     */
    static fromJSON(json) {
        const tape = new Tape(json.id, json.blankSymbol);
        tape.headPosition = json.headPosition;
        tape.leftBound = json.leftBound;
        tape.rightBound = json.rightBound;

        if (json.cells) {
            json.cells.forEach(({ position, symbol }) => {
                if (symbol !== tape.blankSymbol) {
                    tape.cells.set(position, symbol);
                }
            });
        } else if (json.content) {
            tape.loadInput(json.content);
        }

        return tape;
    }

    /**
     * Obtiene el tamaño de la cinta (número de celdas no vacías)
     * @returns {number} Número de celdas con símbolos
     */
    size() {
        return this.cells.size;
    }

    /**
     * Obtiene el rango de la cinta (del leftBound al rightBound)
     * @returns {number} Rango de la cinta
     */
    getRange() {
        return this.rightBound - this.leftBound + 1;
    }

    /**
     * Verifica si una posición está dentro del rango explorado
     * @param {number} position - Posición a verificar
     * @returns {boolean} true si está dentro del rango
     */
    isInRange(position) {
        return position >= this.leftBound && position <= this.rightBound;
    }

    /**
     * Obtiene la posición relativa del cabezal respecto al contenido
     * @returns {number} Posición relativa (0 = leftBound)
     */
    getRelativeHeadPosition() {
        return this.headPosition - this.leftBound;
    }

    /**
     * Crea una representación visual de la cinta para debugging
     * @param {number} width - Ancho de la visualización (por defecto 21)
     * @returns {string} Representación visual
     */
    visualize(width = 21) {
        const halfWidth = Math.floor(width / 2);
        const start = this.headPosition - halfWidth;
        const end = this.headPosition + halfWidth;

        let visual = 'Cinta ' + this.id + ': ';
        let tape = '';
        let head = ' '.repeat('Cinta X: '.length);

        for (let pos = start; pos <= end; pos++) {
            const symbol = this.cells.get(pos) || this.blankSymbol;
            tape += `[${symbol}]`;

            if (pos === this.headPosition) {
                head += ' ^ ';
            } else {
                head += '   ';
            }
        }

        visual += tape + '\n' + head;
        return visual;
    }

    /**
     * Representación en string de la cinta
     * @returns {string}
     */
    toString() {
        return `Tape(${this.id}, head=${this.headPosition}, content="${this.getContent()}")`;
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Tape;
}

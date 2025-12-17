// Transition.js - Clase para representar transiciones de la Máquina de Turing

class Transition {
    /**
     * Constructor de una transición
     * @param {string} fromState - Estado origen
     * @param {string} toState - Estado destino
     * @param {Array<string>} readSymbols - Símbolos a leer (uno por cinta)
     * @param {Object} actions - Acciones a realizar
     * @param {Array<string>} actions.write - Símbolos a escribir (uno por cinta)
     * @param {Array<string>} actions.move - Movimientos (uno por cinta: 'L', 'R', 'S')
     */
    constructor(fromState, toState, readSymbols, actions) {
        this.id = generateUUID();
        this.fromState = fromState;
        this.toState = toState;
        this.readSymbols = Array.isArray(readSymbols) ? readSymbols : [readSymbols];
        this.writeSymbols = Array.isArray(actions.write) ? actions.write : [actions.write];
        this.movements = Array.isArray(actions.move) ? actions.move : [actions.move];

        this.probability = actions.probability || 1.0;
        this.metadata = {
            description: '',
            createdAt: new Date().toISOString()
        };

        Logger.debug('Transition', `Transición creada: ${fromState} → ${toState}`, {
            read: this.readSymbols,
            write: this.writeSymbols,
            move: this.movements
        });
    }

    /**
     * Verifica si la transición se puede aplicar
     * @param {string} currentState - Estado actual de la máquina
     * @param {Array<string>} currentSymbols - Símbolos actuales en las cintas
     * @returns {boolean} true si la transición es aplicable
     */
    matches(currentState, currentSymbols) {
        if (this.fromState !== currentState) {
            return false;
        }

        if (this.readSymbols.length !== currentSymbols.length) {
            Logger.warn('Transition', 'Número de símbolos no coincide', {
                expected: this.readSymbols.length,
                received: currentSymbols.length
            });
            return false;
        }

        return this.readSymbols.every((symbol, index) => {
            return symbol === currentSymbols[index];
        });
    }

    /**
     * Valida que la transición sea correcta
     * @param {number} numberOfTapes - Número de cintas esperado
     * @returns {boolean} true si es válida
     * @throws {Error} Si la transición no es válida
     */
    validate(numberOfTapes) {
        if (!this.fromState || typeof this.fromState !== 'string') {
            throw new Error('Estado origen inválido');
        }

        if (!this.toState || typeof this.toState !== 'string') {
            throw new Error('Estado destino inválido');
        }

        if (this.readSymbols.length !== numberOfTapes) {
            throw new Error(Constants.ERRORS.TAPE_COUNT_MISMATCH +
                          ` (read: expected ${numberOfTapes}, got ${this.readSymbols.length})`);
        }

        if (this.writeSymbols.length !== numberOfTapes) {
            throw new Error(Constants.ERRORS.TAPE_COUNT_MISMATCH +
                          ` (write: expected ${numberOfTapes}, got ${this.writeSymbols.length})`);
        }

        if (this.movements.length !== numberOfTapes) {
            throw new Error(Constants.ERRORS.TAPE_COUNT_MISMATCH +
                          ` (move: expected ${numberOfTapes}, got ${this.movements.length})`);
        }

        const validMovements = [
            Constants.MOVE_LEFT,
            Constants.MOVE_RIGHT,
            Constants.MOVE_STAY
        ];

        this.movements.forEach((move, index) => {
            if (!validMovements.includes(move)) {
                throw new Error(`${Constants.ERRORS.INVALID_MOVEMENT} en cinta ${index}: ${move}`);
            }
        });

        return true;
    }

    /**
     * Valida que los símbolos estén en el alfabeto
     * @param {Array<string>} tapeAlphabet - Alfabeto de cinta
     * @returns {boolean} true si todos los símbolos son válidos
     * @throws {Error} Si algún símbolo no está en el alfabeto
     */
    validateSymbols(tapeAlphabet) {
        this.readSymbols.forEach((symbol, index) => {
            if (!tapeAlphabet.includes(symbol)) {
                throw new Error(`${Constants.ERRORS.INVALID_SYMBOL} (read[${index}]: ${symbol})`);
            }
        });

        this.writeSymbols.forEach((symbol, index) => {
            if (!tapeAlphabet.includes(symbol)) {
                throw new Error(`${Constants.ERRORS.INVALID_SYMBOL} (write[${index}]: ${symbol})`);
            }
        });

        return true;
    }

    /**
     * Establece una descripción para la transición
     * @param {string} description - Descripción de la transición
     */
    setDescription(description) {
        this.metadata.description = description;
    }

    /**
     * Obtiene una representación legible de la transición
     * @returns {string} Representación en formato estándar
     */
    getLabel() {
        const reads = this.readSymbols.join(',');
        const writes = this.writeSymbols.join(',');
        const moves = this.movements.join(',');
        return `${reads} → ${writes}, ${moves}`;
    }

    /**
     * Obtiene una representación extendida para mostrar
     * @returns {string} Representación detallada
     */
    getDetailedLabel() {
        return `δ(${this.fromState}, ${this.readSymbols.join(',')}) = ` +
               `(${this.toState}, ${this.writeSymbols.join(',')}, ${this.movements.join(',')})`;
    }

    /**
     * Clona la transición
     * @returns {Transition} Nueva instancia de la transición
     */
    clone() {
        const cloned = new Transition(
            this.fromState,
            this.toState,
            [...this.readSymbols],
            {
                write: [...this.writeSymbols],
                move: [...this.movements],
                probability: this.probability
            }
        );
        cloned.metadata = { ...this.metadata };
        return cloned;
    }

    /**
     * Convierte la transición a objeto JSON
     * @returns {Object} Representación JSON
     */
    toJSON() {
        return {
            id: this.id,
            fromState: this.fromState,
            toState: this.toState,
            readSymbols: [...this.readSymbols],
            writeSymbols: [...this.writeSymbols],
            movements: [...this.movements],
            probability: this.probability,
            metadata: { ...this.metadata }
        };
    }

    /**
     * Crea una transición desde un objeto JSON
     * @param {Object} json - Objeto JSON con datos de la transición
     * @returns {Transition} Nueva instancia de Transition
     */
    static fromJSON(json) {
        const transition = new Transition(
            json.fromState,
            json.toState,
            json.readSymbols,
            {
                write: json.writeSymbols,
                move: json.movements,
                probability: json.probability
            }
        );

        if (json.id) {
            transition.id = json.id;
        }

        if (json.metadata) {
            transition.metadata = { ...json.metadata };
        }

        return transition;
    }

    /**
     * Compara dos transiciones para verificar si son iguales
     * @param {Transition} other - Otra transición para comparar
     * @returns {boolean} true si son iguales
     */
    equals(other) {
        if (!(other instanceof Transition)) {
            return false;
        }

        return this.fromState === other.fromState &&
               this.toState === other.toState &&
               this.arraysEqual(this.readSymbols, other.readSymbols) &&
               this.arraysEqual(this.writeSymbols, other.writeSymbols) &&
               this.arraysEqual(this.movements, other.movements);
    }

    /**
     * Compara dos arrays para verificar si son iguales
     * @param {Array} arr1 - Primer array
     * @param {Array} arr2 - Segundo array
     * @returns {boolean} true si son iguales
     */
    arraysEqual(arr1, arr2) {
        if (arr1.length !== arr2.length) {
            return false;
        }
        return arr1.every((val, index) => val === arr2[index]);
    }

    /**
     * Verifica si esta transición crea un conflicto con otra (para determinismo)
     * @param {Transition} other - Otra transición
     * @returns {boolean} true si hay conflicto (ambas pueden aplicarse desde el mismo estado)
     */
    conflictsWith(other) {
        if (this.fromState !== other.fromState) {
            return false;
        }

        return this.arraysEqual(this.readSymbols, other.readSymbols);
    }

    /**
     * Representación en string de la transición
     * @returns {string}
     */
    toString() {
        return `Transition(${this.fromState} → ${this.toState}: ${this.getLabel()})`;
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Transition;
}

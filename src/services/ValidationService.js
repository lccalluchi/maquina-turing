// ValidationService.js - Servicio para validar configuraciones de máquinas de Turing

class ValidationService {
    /**
     * Valida una configuración completa
     * @param {Object} config - Configuración a validar
     * @throws {Error} Si la configuración no es válida
     * @returns {boolean} true si es válida
     */
    static validateConfiguration(config) {
        if (!config || typeof config !== 'object') {
            throw new Error('La configuración debe ser un objeto');
        }

        // Validar campos requeridos
        this.validateRequiredFields(config);

        // Validar número de cintas
        this.validateNumberOfTapes(config.numberOfTapes);

        // Validar alfabetos
        this.validateAlphabets(config.alphabet, config.tapeAlphabet, config.blankSymbol);

        // Validar estados
        this.validateStates(config.states, config.initialState,
                          config.acceptStates, config.rejectStates);

        // Validar transiciones
        this.validateTransitions(config.transitions, config.states,
                               config.numberOfTapes, config.tapeAlphabet);

        Logger.info('ValidationService', 'Configuración válida', {
            name: config.name,
            tapes: config.numberOfTapes
        });

        return true;
    }

    /**
     * Valida que existan los campos requeridos
     * @param {Object} config - Configuración
     */
    static validateRequiredFields(config) {
        const required = [
            'numberOfTapes',
            'alphabet',
            'tapeAlphabet',
            'blankSymbol',
            'states',
            'initialState',
            'acceptStates',
            'rejectStates',
            'transitions'
        ];

        required.forEach(field => {
            if (config[field] === undefined) {
                throw new Error(`Campo requerido faltante: ${field}`);
            }
        });
    }

    /**
     * Valida el número de cintas
     * @param {number} numberOfTapes - Número de cintas
     */
    static validateNumberOfTapes(numberOfTapes) {
        if (!Number.isInteger(numberOfTapes)) {
            throw new Error('El número de cintas debe ser un entero');
        }

        if (numberOfTapes < 1) {
            throw new Error('El número de cintas debe ser al menos 1');
        }

        if (numberOfTapes > 10) {
            throw new Error('El número de cintas no puede exceder 10');
        }
    }

    /**
     * Valida los alfabetos
     * @param {Array} alphabet - Alfabeto de entrada
     * @param {Array} tapeAlphabet - Alfabeto de cinta
     * @param {string} blankSymbol - Símbolo blanco
     */
    static validateAlphabets(alphabet, tapeAlphabet, blankSymbol) {
        // Validar alfabeto de entrada
        if (!Array.isArray(alphabet) || alphabet.length === 0) {
            throw new Error('El alfabeto de entrada debe ser un array no vacío');
        }

        // Validar símbolos únicos
        const uniqueAlphabet = new Set(alphabet);
        if (uniqueAlphabet.size !== alphabet.length) {
            throw new Error('El alfabeto de entrada contiene símbolos duplicados');
        }

        // Validar alfabeto de cinta
        if (!Array.isArray(tapeAlphabet) || tapeAlphabet.length === 0) {
            throw new Error('El alfabeto de cinta debe ser un array no vacío');
        }

        const uniqueTapeAlphabet = new Set(tapeAlphabet);
        if (uniqueTapeAlphabet.size !== tapeAlphabet.length) {
            throw new Error('El alfabeto de cinta contiene símbolos duplicados');
        }

        // Validar símbolo blanco
        if (!blankSymbol || typeof blankSymbol !== 'string') {
            throw new Error('El símbolo blanco debe ser una cadena no vacía');
        }

        if (!tapeAlphabet.includes(blankSymbol)) {
            throw new Error('El símbolo blanco debe estar en el alfabeto de cinta');
        }

        // Validar que el alfabeto de entrada esté incluido en el alfabeto de cinta
        const notIncluded = alphabet.filter(s => !tapeAlphabet.includes(s));
        if (notIncluded.length > 0) {
            throw new Error(`Los siguientes símbolos del alfabeto de entrada no están en el alfabeto de cinta: ${notIncluded.join(', ')}`);
        }
    }

    /**
     * Valida los estados
     * @param {Array} states - Array de estados
     * @param {string} initialState - Estado inicial
     * @param {Array} acceptStates - Estados de aceptación
     * @param {Array} rejectStates - Estados de rechazo
     */
    static validateStates(states, initialState, acceptStates, rejectStates) {
        if (!Array.isArray(states) || states.length === 0) {
            throw new Error('Debe haber al menos un estado');
        }

        // Validar que no haya estados duplicados
        const stateIds = states.map(s => s.id || s);
        const uniqueStateIds = new Set(stateIds);
        if (uniqueStateIds.size !== stateIds.length) {
            throw new Error('Hay estados con IDs duplicados');
        }

        // Validar estado inicial
        if (!initialState || typeof initialState !== 'string') {
            throw new Error('El estado inicial debe ser una cadena no vacía');
        }

        if (!stateIds.includes(initialState)) {
            throw new Error(`El estado inicial "${initialState}" no existe en los estados definidos`);
        }

        // Validar estados de aceptación
        if (!Array.isArray(acceptStates)) {
            throw new Error('Los estados de aceptación deben ser un array');
        }

        acceptStates.forEach(state => {
            if (!stateIds.includes(state)) {
                throw new Error(`El estado de aceptación "${state}" no existe en los estados definidos`);
            }
        });

        // Validar estados de rechazo
        if (!Array.isArray(rejectStates)) {
            throw new Error('Los estados de rechazo deben ser un array');
        }

        rejectStates.forEach(state => {
            if (!stateIds.includes(state)) {
                throw new Error(`El estado de rechazo "${state}" no existe en los estados definidos`);
            }
        });

        // Validar que no haya overlap entre accept y reject
        const overlap = acceptStates.filter(s => rejectStates.includes(s));
        if (overlap.length > 0) {
            throw new Error(`Los siguientes estados están marcados como aceptación y rechazo: ${overlap.join(', ')}`);
        }
    }

    /**
     * Valida las transiciones
     * @param {Array} transitions - Array de transiciones
     * @param {Array} states - Array de estados
     * @param {number} numberOfTapes - Número de cintas
     * @param {Array} tapeAlphabet - Alfabeto de cinta
     */
    static validateTransitions(transitions, states, numberOfTapes, tapeAlphabet) {
        if (!Array.isArray(transitions)) {
            throw new Error('Las transiciones deben ser un array');
        }

        const stateIds = states.map(s => s.id || s);

        transitions.forEach((transition, index) => {
            try {
                this.validateTransition(transition, stateIds, numberOfTapes, tapeAlphabet);
            } catch (error) {
                throw new Error(`Transición ${index + 1}: ${error.message}`);
            }
        });
    }

    /**
     * Valida una transición individual
     * @param {Object} transition - Transición a validar
     * @param {Array} stateIds - IDs de estados válidos
     * @param {number} numberOfTapes - Número de cintas
     * @param {Array} tapeAlphabet - Alfabeto de cinta
     */
    static validateTransition(transition, stateIds, numberOfTapes, tapeAlphabet) {
        // Validar campos requeridos
        if (!transition.fromState || !transition.toState) {
            throw new Error('La transición debe tener fromState y toState');
        }

        if (!transition.readSymbols || !transition.writeSymbols || !transition.movements) {
            throw new Error('La transición debe tener readSymbols, writeSymbols y movements');
        }

        // Validar que los estados existan
        if (!stateIds.includes(transition.fromState)) {
            throw new Error(`Estado origen "${transition.fromState}" no existe`);
        }

        if (!stateIds.includes(transition.toState)) {
            throw new Error(`Estado destino "${transition.toState}" no existe`);
        }

        // Validar arrays
        if (!Array.isArray(transition.readSymbols) ||
            !Array.isArray(transition.writeSymbols) ||
            !Array.isArray(transition.movements)) {
            throw new Error('readSymbols, writeSymbols y movements deben ser arrays');
        }

        // Validar longitud de arrays
        if (transition.readSymbols.length !== numberOfTapes) {
            throw new Error(`readSymbols debe tener ${numberOfTapes} elementos (tiene ${transition.readSymbols.length})`);
        }

        if (transition.writeSymbols.length !== numberOfTapes) {
            throw new Error(`writeSymbols debe tener ${numberOfTapes} elementos (tiene ${transition.writeSymbols.length})`);
        }

        if (transition.movements.length !== numberOfTapes) {
            throw new Error(`movements debe tener ${numberOfTapes} elementos (tiene ${transition.movements.length})`);
        }

        // Validar símbolos
        transition.readSymbols.forEach((symbol, i) => {
            if (!tapeAlphabet.includes(symbol)) {
                throw new Error(`Símbolo de lectura "${symbol}" (cinta ${i + 1}) no está en el alfabeto de cinta`);
            }
        });

        transition.writeSymbols.forEach((symbol, i) => {
            if (!tapeAlphabet.includes(symbol)) {
                throw new Error(`Símbolo de escritura "${symbol}" (cinta ${i + 1}) no está en el alfabeto de cinta`);
            }
        });

        // Validar movimientos
        const validMovements = ['L', 'R', 'S'];
        transition.movements.forEach((movement, i) => {
            if (!validMovements.includes(movement)) {
                throw new Error(`Movimiento "${movement}" (cinta ${i + 1}) no es válido (debe ser L, R o S)`);
            }
        });
    }

    /**
     * Valida el determinismo de la máquina
     * @param {Array} transitions - Array de transiciones
     * @returns {Object} Resultado de la validación
     */
    static validateDeterminism(transitions) {
        const conflicts = [];
        const transitionMap = new Map();

        transitions.forEach((transition, index) => {
            const key = `${transition.fromState}:${transition.readSymbols.join(',')}`;

            if (transitionMap.has(key)) {
                const conflictingIndex = transitionMap.get(key);
                conflicts.push({
                    transition1: conflictingIndex,
                    transition2: index,
                    state: transition.fromState,
                    symbols: transition.readSymbols
                });
            } else {
                transitionMap.set(key, index);
            }
        });

        return {
            isDeterministic: conflicts.length === 0,
            conflicts
        };
    }

    /**
     * Valida que una entrada sea válida para un alfabeto
     * @param {string} input - Entrada a validar
     * @param {Array} alphabet - Alfabeto válido
     * @returns {Object} Resultado de la validación
     */
    static validateInput(input, alphabet) {
        if (typeof input !== 'string') {
            return {
                valid: false,
                errors: ['La entrada debe ser una cadena']
            };
        }

        const invalidSymbols = [...input].filter(s => !alphabet.includes(s));

        if (invalidSymbols.length > 0) {
            const unique = [...new Set(invalidSymbols)];
            return {
                valid: false,
                errors: [`Los siguientes símbolos no están en el alfabeto: ${unique.join(', ')}`]
            };
        }

        return {
            valid: true,
            errors: []
        };
    }

    /**
     * Verifica si una configuración tiene estados inalcanzables
     * @param {Array} states - Estados
     * @param {Array} transitions - Transiciones
     * @param {string} initialState - Estado inicial
     * @returns {Array} Estados inalcanzables
     */
    static findUnreachableStates(states, transitions, initialState) {
        const reachable = new Set([initialState]);
        let changed = true;

        while (changed) {
            changed = false;
            transitions.forEach(t => {
                if (reachable.has(t.fromState) && !reachable.has(t.toState)) {
                    reachable.add(t.toState);
                    changed = true;
                }
            });
        }

        const stateIds = states.map(s => s.id || s);
        return stateIds.filter(id => !reachable.has(id));
    }

    /**
     * Genera un reporte completo de validación
     * @param {Object} config - Configuración a validar
     * @returns {Object} Reporte completo
     */
    static generateValidationReport(config) {
        const report = {
            valid: true,
            errors: [],
            warnings: [],
            info: {}
        };

        try {
            this.validateConfiguration(config);
        } catch (error) {
            report.valid = false;
            report.errors.push(error.message);
            return report;
        }

        // Verificar determinismo
        const determinismCheck = this.validateDeterminism(config.transitions);
        if (!determinismCheck.isDeterministic) {
            if (config.isDeterministic) {
                report.warnings.push(`La máquina está marcada como determinista pero tiene ${determinismCheck.conflicts.length} conflictos`);
            }
            report.info.conflicts = determinismCheck.conflicts;
        }

        // Verificar estados inalcanzables
        const unreachable = this.findUnreachableStates(
            config.states,
            config.transitions,
            config.initialState
        );

        if (unreachable.length > 0) {
            report.warnings.push(`Hay ${unreachable.length} estado(s) inalcanzable(s): ${unreachable.join(', ')}`);
            report.info.unreachableStates = unreachable;
        }

        // Estadísticas
        report.info.statistics = {
            numberOfStates: config.states.length,
            numberOfTransitions: config.transitions.length,
            numberOfTapes: config.numberOfTapes,
            alphabetSize: config.alphabet.length,
            tapeAlphabetSize: config.tapeAlphabet.length
        };

        return report;
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ValidationService;
}

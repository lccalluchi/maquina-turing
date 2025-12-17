// ExampleLoader.js - Servicio para cargar ejemplos predefinidos

class ExampleLoader {
    /**
     * Carga un ejemplo predefinido
     * @param {string} exampleName - Nombre del ejemplo
     * @returns {Promise<Object>} Datos del ejemplo
     */
    static async loadExample(exampleName) {
        try {
            Logger.info('ExampleLoader', 'Cargando ejemplo', { exampleName });

            const response = await fetch(`assets/examples/${exampleName}.json`);

            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }

            const data = await response.json();

            // Validar el ejemplo cargado
            ValidationService.validateConfiguration(data.configuration);

            Logger.info('ExampleLoader', 'Ejemplo cargado exitosamente', {
                name: data.configuration.name
            });

            return data;

        } catch (error) {
            Logger.error('ExampleLoader', 'Error al cargar ejemplo', {
                exampleName,
                error: error.message
            });
            throw new Error(`Error al cargar ejemplo "${exampleName}": ${error.message}`);
        }
    }

    /**
     * Obtiene la lista de ejemplos disponibles
     * @returns {Array<Object>} Lista de ejemplos
     */
    static getAvailableExamples() {
        return [
            {
                id: 'binary-addition',
                name: 'Suma Binaria',
                description: 'Suma dos números binarios en una sola cinta',
                numberOfTapes: 1,
                difficulty: 'Básico',
                topics: ['Aritmética', 'Binario'],
                example: '101+11'
            },
            {
                id: 'palindrome',
                name: 'Verificador de Palíndromo',
                description: 'Verifica si una cadena es un palíndromo usando dos cintas',
                numberOfTapes: 2,
                difficulty: 'Intermedio',
                topics: ['Cadenas', 'Verificación'],
                example: 'aba'
            },
            {
                id: 'multiplication',
                name: 'Multiplicación',
                description: 'Multiplica dos números en notación unaria usando tres cintas',
                numberOfTapes: 3,
                difficulty: 'Avanzado',
                topics: ['Aritmética', 'Unario'],
                example: '111*11'
            }
        ];
    }

    /**
     * Obtiene información de un ejemplo específico
     * @param {string} exampleId - ID del ejemplo
     * @returns {Object|null} Información del ejemplo
     */
    static getExampleInfo(exampleId) {
        const examples = this.getAvailableExamples();
        return examples.find(ex => ex.id === exampleId) || null;
    }

    /**
     * Verifica si un ejemplo existe
     * @param {string} exampleId - ID del ejemplo
     * @returns {boolean} true si existe
     */
    static exampleExists(exampleId) {
        return this.getExampleInfo(exampleId) !== null;
    }

    /**
     * Carga todos los ejemplos disponibles
     * @returns {Promise<Array<Object>>} Array de ejemplos cargados
     */
    static async loadAllExamples() {
        const examples = this.getAvailableExamples();
        const promises = examples.map(ex => this.loadExample(ex.id));

        try {
            const results = await Promise.all(promises);
            Logger.info('ExampleLoader', 'Todos los ejemplos cargados', {
                count: results.length
            });
            return results;
        } catch (error) {
            Logger.error('ExampleLoader', 'Error al cargar todos los ejemplos', error);
            throw error;
        }
    }

    /**
     * Obtiene ejemplos filtrados por criterios
     * @param {Object} filters - Filtros a aplicar
     * @returns {Array<Object>} Ejemplos filtrados
     */
    static getFilteredExamples(filters = {}) {
        let examples = this.getAvailableExamples();

        if (filters.numberOfTapes) {
            examples = examples.filter(ex => ex.numberOfTapes === filters.numberOfTapes);
        }

        if (filters.difficulty) {
            examples = examples.filter(ex => ex.difficulty === filters.difficulty);
        }

        if (filters.topic) {
            examples = examples.filter(ex => ex.topics.includes(filters.topic));
        }

        return examples;
    }

    /**
     * Carga un ejemplo y lo aplica a una máquina
     * @param {string} exampleName - Nombre del ejemplo
     * @param {TuringMachine} machine - Máquina a configurar
     * @returns {Promise<Object>} Configuración aplicada
     */
    static async loadAndApply(exampleName, machine) {
        try {
            const data = await this.loadExample(exampleName);

            // Actualizar configuración de la máquina
            machine.config = {
                ...machine.config,
                ...data.configuration
            };

            // Reinicializar máquina
            machine.initialize();

            // Cargar entrada de ejemplo si existe
            if (data.exampleInput) {
                machine.loadInput(data.exampleInput);
            }

            Logger.info('ExampleLoader', 'Ejemplo aplicado a la máquina', {
                name: data.configuration.name
            });

            EventBus.emit(Constants.EVENTS.CONFIG_LOADED, data.configuration);

            return data;

        } catch (error) {
            Logger.error('ExampleLoader', 'Error al aplicar ejemplo', error);
            throw error;
        }
    }

    /**
     * Genera un ejemplo simple para pruebas
     * @param {number} numberOfTapes - Número de cintas
     * @returns {Object} Ejemplo simple
     */
    static generateSimpleExample(numberOfTapes = 1) {
        const readSymbols = Array(numberOfTapes).fill('0');
        const writeSymbols = Array(numberOfTapes).fill('1');
        const movements = Array(numberOfTapes).fill('R');

        return {
            version: '1.0',
            configuration: {
                name: 'Ejemplo Simple',
                description: 'Máquina simple para pruebas',
                numberOfTapes: numberOfTapes,
                alphabet: ['0', '1'],
                tapeAlphabet: ['0', '1', '_'],
                blankSymbol: '_',
                states: [
                    {
                        id: 'q0',
                        name: 'Inicio',
                        type: 'initial',
                        position: { x: 100, y: 200 }
                    },
                    {
                        id: 'q_accept',
                        name: 'Aceptar',
                        type: 'accept',
                        position: { x: 300, y: 200 }
                    }
                ],
                initialState: 'q0',
                acceptStates: ['q_accept'],
                rejectStates: [],
                transitions: [
                    {
                        fromState: 'q0',
                        toState: 'q0',
                        readSymbols,
                        writeSymbols,
                        movements
                    },
                    {
                        fromState: 'q0',
                        toState: 'q_accept',
                        readSymbols: Array(numberOfTapes).fill('_'),
                        writeSymbols: Array(numberOfTapes).fill('_'),
                        movements: Array(numberOfTapes).fill('S')
                    }
                ],
                isDeterministic: true
            },
            exampleInput: Array(numberOfTapes).fill('000')
        };
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExampleLoader;
}

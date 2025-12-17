// ImportExportService.js - Servicio para importar/exportar configuraciones

class ImportExportService {
    /**
     * Exporta la configuración de la máquina a JSON
     * @param {TuringMachine} machine - Máquina a exportar
     * @param {boolean} includeHistory - Si debe incluir el historial de ejecución
     * @returns {string} JSON string
     */
    static export(machine, includeHistory = false) {
        try {
            const data = {
                version: '1.0',
                timestamp: new Date().toISOString(),
                configuration: {
                    name: machine.config.name,
                    description: machine.config.description || '',
                    numberOfTapes: machine.config.numberOfTapes,
                    alphabet: [...machine.config.alphabet],
                    tapeAlphabet: [...machine.config.tapeAlphabet],
                    blankSymbol: machine.config.blankSymbol,
                    states: Array.from(machine.states.values()).map(s => s.toJSON()),
                    initialState: machine.config.initialState,
                    acceptStates: [...machine.config.acceptStates],
                    rejectStates: [...machine.config.rejectStates],
                    transitions: machine.transitions.map(t => t.toJSON()),
                    isDeterministic: machine.config.isDeterministic
                }
            };

            if (includeHistory && machine.history.steps.length > 0) {
                data.executionHistory = {
                    steps: machine.history.steps,
                    currentIndex: machine.history.currentIndex,
                    totalSteps: machine.stepCount
                };
            }

            const jsonString = JSON.stringify(data, null, 2);

            Logger.info('ImportExportService', 'Configuración exportada', {
                name: machine.config.name,
                includeHistory,
                size: jsonString.length
            });

            EventBus.emit(Constants.EVENTS.EXPORT_SUCCESS, data);

            return jsonString;

        } catch (error) {
            Logger.error('ImportExportService', 'Error al exportar', error);
            throw new Error(`Error al exportar: ${error.message}`);
        }
    }

    /**
     * Importa una configuración desde JSON
     * @param {string} jsonString - JSON string a importar
     * @returns {Object} Datos importados
     */
    static import(jsonString) {
        try {
            const data = JSON.parse(jsonString);

            // Validar estructura básica
            if (!data.configuration) {
                throw new Error('El JSON no contiene una configuración válida');
            }

            // Validar versión
            if (data.version !== '1.0') {
                Logger.warn('ImportExportService', 'Versión diferente detectada', {
                    expected: '1.0',
                    found: data.version
                });
            }

            // Validar configuración
            ValidationService.validateConfiguration(data.configuration);

            Logger.info('ImportExportService', 'Configuración importada', {
                name: data.configuration.name,
                version: data.version
            });

            EventBus.emit(Constants.EVENTS.IMPORT_SUCCESS, data);

            return data;

        } catch (error) {
            Logger.error('ImportExportService', 'Error al importar', error);
            EventBus.emit(Constants.EVENTS.IMPORT_ERROR, error);
            throw new Error(`Error al importar: ${error.message}`);
        }
    }

    /**
     * Descarga la configuración como archivo JSON
     * @param {string} content - Contenido JSON
     * @param {string} filename - Nombre del archivo
     */
    static downloadAsFile(content, filename = 'turing-machine.json') {
        try {
            const blob = new Blob([content], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            Logger.info('ImportExportService', 'Archivo descargado', { filename });

        } catch (error) {
            Logger.error('ImportExportService', 'Error al descargar archivo', error);
            throw new Error(`Error al descargar: ${error.message}`);
        }
    }

    /**
     * Lee un archivo JSON
     * @param {File} file - Archivo a leer
     * @returns {Promise<Object>} Datos del archivo
     */
    static readFile(file) {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error('No se proporcionó un archivo'));
                return;
            }

            if (!file.name.endsWith('.json')) {
                reject(new Error('El archivo debe ser JSON (.json)'));
                return;
            }

            const reader = new FileReader();

            reader.onload = (event) => {
                try {
                    const content = event.target.result;
                    const data = ImportExportService.import(content);
                    resolve(data);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => {
                reject(new Error('Error al leer el archivo'));
            };

            reader.readAsText(file);
        });
    }

    /**
     * Copia texto al portapapeles
     * @param {string} text - Texto a copiar
     * @returns {Promise<void>}
     */
    static async copyToClipboard(text) {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                // Fallback para navegadores antiguos
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }

            Logger.info('ImportExportService', 'Texto copiado al portapapeles');

        } catch (error) {
            Logger.error('ImportExportService', 'Error al copiar al portapapeles', error);
            throw new Error('Error al copiar al portapapeles');
        }
    }

    /**
     * Genera un nombre de archivo basado en la fecha y nombre de la máquina
     * @param {string} machineName - Nombre de la máquina
     * @param {boolean} includeHistory - Si incluye historial
     * @returns {string} Nombre del archivo
     */
    static generateFilename(machineName, includeHistory = false) {
        const sanitized = machineName.toLowerCase()
                                    .replace(/[^a-z0-9]/g, '-')
                                    .replace(/-+/g, '-')
                                    .replace(/^-|-$/g, '');

        const timestamp = new Date().toISOString().split('T')[0];
        const suffix = includeHistory ? '-with-history' : '';

        return `${sanitized}-${timestamp}${suffix}.json`;
    }

    /**
     * Exporta solo los estados y transiciones (sin configuración completa)
     * @param {TuringMachine} machine - Máquina a exportar
     * @returns {string} JSON string
     */
    static exportStatesAndTransitions(machine) {
        const data = {
            states: Array.from(machine.states.values()).map(s => s.toJSON()),
            transitions: machine.transitions.map(t => t.toJSON())
        };

        return JSON.stringify(data, null, 2);
    }

    /**
     * Crea una plantilla de configuración vacía
     * @param {number} numberOfTapes - Número de cintas
     * @returns {string} JSON string de la plantilla
     */
    static createTemplate(numberOfTapes = 1) {
        const template = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            configuration: {
                name: 'Nueva Máquina de Turing',
                description: '',
                numberOfTapes: numberOfTapes,
                alphabet: ['0', '1'],
                tapeAlphabet: ['0', '1', '_'],
                blankSymbol: '_',
                states: [
                    {
                        id: 'q0',
                        name: 'Estado Inicial',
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
                transitions: [],
                isDeterministic: true
            }
        };

        return JSON.stringify(template, null, 2);
    }

    /**
     * Valida que un JSON sea una configuración válida
     * @param {string} jsonString - JSON string a validar
     * @returns {Object} Resultado de la validación
     */
    static validate(jsonString) {
        try {
            const data = JSON.parse(jsonString);

            const errors = [];
            const warnings = [];

            if (!data.configuration) {
                errors.push('Falta la propiedad "configuration"');
            }

            if (data.version !== '1.0') {
                warnings.push(`Versión ${data.version || 'desconocida'} (esperada: 1.0)`);
            }

            if (data.configuration) {
                try {
                    ValidationService.validateConfiguration(data.configuration);
                } catch (error) {
                    errors.push(error.message);
                }
            }

            return {
                valid: errors.length === 0,
                errors,
                warnings
            };

        } catch (error) {
            return {
                valid: false,
                errors: [`JSON inválido: ${error.message}`],
                warnings: []
            };
        }
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ImportExportService;
}

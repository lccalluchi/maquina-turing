// ConfigurationPanel.js - Panel de configuración de la máquina

class ConfigurationPanel {
    /**
     * Constructor del panel de configuración
     * @param {TuringMachine} machine - Instancia de la máquina de Turing
     */
    constructor(machine) {
        this.machine = machine;

        this.initializeElements();
        this.setupEventListeners();
        this.updateInputs();

        Logger.info('ConfigurationPanel', 'Panel de configuración inicializado');
    }

    /**
     * Inicializa las referencias a elementos DOM
     */
    initializeElements() {
        // Configuración
        this.machineName = document.getElementById('machine-name');
        this.numTapes = document.getElementById('num-tapes');
        this.inputAlphabet = document.getElementById('input-alphabet');
        this.tapeAlphabet = document.getElementById('tape-alphabet');
        this.blankSymbol = document.getElementById('blank-symbol');
        this.isDeterministic = document.getElementById('is-deterministic');
        this.btnApplyConfig = document.getElementById('btn-apply-config');

        // Entradas de cintas
        this.tapeInputsContainer = document.getElementById('tape-inputs');
        this.btnLoadInput = document.getElementById('btn-load-input');
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        // Aplicar configuración
        this.btnApplyConfig.addEventListener('click', () => this.handleApplyConfig());

        // Cambio en número de cintas
        this.numTapes.addEventListener('change', () => this.updateTapeInputs());

        // Cargar entrada
        this.btnLoadInput.addEventListener('click', () => this.handleLoadInput());

        // Eventos de la máquina
        EventBus.on(Constants.EVENTS.MACHINE_INITIALIZED, () => this.updateInputs());
        EventBus.on(Constants.EVENTS.CONFIG_LOADED, () => this.updateInputs());
    }

    /**
     * Maneja la aplicación de configuración
     */
    handleApplyConfig() {
        try {
            const config = this.getConfiguration();

            Logger.info('ConfigurationPanel', 'Aplicando configuración', config);

            // Actualizar configuración de la máquina
            this.machine.config = {
                ...this.machine.config,
                ...config
            };

            // Reinicializar máquina con nueva configuración
            this.machine.initialize();

            this.updateTapeInputs();

            EventBus.emit(Constants.EVENTS.CONFIG_UPDATED, config);

            this.showMessage('Configuración aplicada correctamente', 'success');

            Logger.info('ConfigurationPanel', 'Configuración aplicada exitosamente');

        } catch (error) {
            Logger.error('ConfigurationPanel', 'Error al aplicar configuración', error);
            this.showMessage(`Error: ${error.message}`, 'error');
        }
    }

    /**
     * Obtiene la configuración actual de los inputs
     * @returns {Object} Configuración
     */
    getConfiguration() {
        const name = this.machineName.value.trim() || 'Mi Máquina de Turing';
        const numberOfTapes = parseInt(this.numTapes.value);
        const alphabet = this.parseSymbols(this.inputAlphabet.value);
        const tapeAlphabet = this.parseSymbols(this.tapeAlphabet.value);
        const blankSymbol = this.blankSymbol.value || '_';
        const isDeterministic = this.isDeterministic.checked;

        // Validaciones
        if (numberOfTapes < 1 || numberOfTapes > 5) {
            throw new Error('El número de cintas debe estar entre 1 y 5');
        }

        if (alphabet.length === 0) {
            throw new Error('El alfabeto de entrada no puede estar vacío');
        }

        if (tapeAlphabet.length === 0) {
            throw new Error('El alfabeto de cinta no puede estar vacío');
        }

        if (!tapeAlphabet.includes(blankSymbol)) {
            tapeAlphabet.push(blankSymbol);
        }

        // Verificar que el alfabeto de entrada esté incluido en el alfabeto de cinta
        const notIncluded = alphabet.filter(s => !tapeAlphabet.includes(s));
        if (notIncluded.length > 0) {
            throw new Error(`Los siguientes símbolos del alfabeto de entrada no están en el alfabeto de cinta: ${notIncluded.join(', ')}`);
        }

        return {
            name,
            numberOfTapes,
            alphabet,
            tapeAlphabet,
            blankSymbol,
            isDeterministic
        };
    }

    /**
     * Parsea una cadena de símbolos separados por comas
     * @param {string} input - Cadena de símbolos
     * @returns {Array<string>} Array de símbolos
     */
    parseSymbols(input) {
        return input.split(',')
                   .map(s => s.trim())
                   .filter(s => s.length > 0);
    }

    /**
     * Actualiza los inputs de configuración con los valores de la máquina
     */
    updateInputs() {
        this.machineName.value = this.machine.config.name;
        this.numTapes.value = this.machine.config.numberOfTapes;
        this.inputAlphabet.value = this.machine.config.alphabet.join(',');
        this.tapeAlphabet.value = this.machine.config.tapeAlphabet.join(',');
        this.blankSymbol.value = this.machine.config.blankSymbol;
        this.isDeterministic.checked = this.machine.config.isDeterministic;

        this.updateTapeInputs();
    }

    /**
     * Actualiza los inputs de las cintas según el número configurado
     */
    updateTapeInputs() {
        const numberOfTapes = parseInt(this.numTapes.value);

        this.tapeInputsContainer.innerHTML = '';

        for (let i = 0; i < numberOfTapes; i++) {
            const inputGroup = document.createElement('div');
            inputGroup.className = 'tape-input-group';

            const label = document.createElement('label');
            label.setAttribute('for', `tape-input-${i}`);
            label.textContent = `Cinta ${i + 1}:`;

            const input = document.createElement('input');
            input.type = 'text';
            input.id = `tape-input-${i}`;
            input.className = 'tape-input';
            input.placeholder = i === 0 ? 'Ej: 101' : 'Ej: 010';

            // Si ya hay datos en la cinta, mostrarlos
            if (this.machine.tapes[i]) {
                input.value = this.machine.tapes[i].getContent();
            }

            inputGroup.appendChild(label);
            inputGroup.appendChild(input);
            this.tapeInputsContainer.appendChild(inputGroup);
        }

        Logger.debug('ConfigurationPanel', 'Inputs de cintas actualizados', {
            numberOfTapes
        });
    }

    /**
     * Maneja la carga de entrada en las cintas
     */
    handleLoadInput() {
        try {
            const inputs = this.getTapeInputs();

            Logger.info('ConfigurationPanel', 'Cargando entrada en cintas', { inputs });

            // Validar símbolos de entrada
            inputs.forEach((input, index) => {
                const invalidSymbols = [...input].filter(s =>
                    !this.machine.config.tapeAlphabet.includes(s)
                );

                if (invalidSymbols.length > 0) {
                    throw new Error(`Cinta ${index + 1}: Los siguientes símbolos no están en el alfabeto: ${invalidSymbols.join(', ')}`);
                }
            });

            // Cargar entrada
            this.machine.loadInput(inputs);

            this.showMessage('Entrada cargada correctamente', 'success');

            Logger.info('ConfigurationPanel', 'Entrada cargada exitosamente');

        } catch (error) {
            Logger.error('ConfigurationPanel', 'Error al cargar entrada', error);
            this.showMessage(`Error: ${error.message}`, 'error');
        }
    }

    /**
     * Obtiene los valores de entrada de las cintas
     * @returns {Array<string>} Array de strings de entrada
     */
    getTapeInputs() {
        const inputs = [];
        const numberOfTapes = parseInt(this.numTapes.value);

        for (let i = 0; i < numberOfTapes; i++) {
            const input = document.getElementById(`tape-input-${i}`);
            inputs.push(input ? input.value.trim() : '');
        }

        return inputs;
    }

    /**
     * Establece los valores de entrada de las cintas
     * @param {Array<string>} inputs - Array de strings de entrada
     */
    setTapeInputs(inputs) {
        inputs.forEach((input, index) => {
            const inputElement = document.getElementById(`tape-input-${index}`);
            if (inputElement) {
                inputElement.value = input;
            }
        });
    }

    /**
     * Limpia los inputs de las cintas
     */
    clearTapeInputs() {
        const inputs = this.tapeInputsContainer.querySelectorAll('.tape-input');
        inputs.forEach(input => {
            input.value = '';
        });
    }

    /**
     * Carga una configuración completa
     * @param {Object} config - Configuración a cargar
     */
    loadConfiguration(config) {
        this.machineName.value = config.name || '';
        this.numTapes.value = config.numberOfTapes || 1;
        this.inputAlphabet.value = (config.alphabet || []).join(',');
        this.tapeAlphabet.value = (config.tapeAlphabet || []).join(',');
        this.blankSymbol.value = config.blankSymbol || '_';
        this.isDeterministic.checked = config.isDeterministic !== false;

        this.updateTapeInputs();

        Logger.info('ConfigurationPanel', 'Configuración cargada en panel', config);
    }

    /**
     * Valida la configuración actual
     * @returns {boolean} true si es válida
     */
    validateConfiguration() {
        try {
            this.getConfiguration();
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Muestra un mensaje temporal
     */
    showMessage(message, type = 'info') {
        // TODO: Implementar sistema de notificaciones
        console.log(`[${type.toUpperCase()}] ${message}`);

        // Mostrar en consola del navegador
        if (type === 'error') {
            alert(message);
        }
    }

    /**
     * Obtiene el estado del panel
     * @returns {Object} Estado actual
     */
    getState() {
        return {
            configuration: this.getConfiguration(),
            tapeInputs: this.getTapeInputs()
        };
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConfigurationPanel;
}

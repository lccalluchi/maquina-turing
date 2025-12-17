// ControlPanel.js - Panel de control para la ejecución de la máquina

class ControlPanel {
    /**
     * Constructor del panel de control
     * @param {TuringMachine} machine - Instancia de la máquina de Turing
     */
    constructor(machine) {
        this.machine = machine;
        this.speed = Constants.ANIMATION_SPEED_DEFAULT;
        this.executionMode = 'auto';

        this.initializeElements();
        this.setupEventListeners();
        this.updateUI();

        Logger.info('ControlPanel', 'Panel de control inicializado');
    }

    /**
     * Inicializa las referencias a elementos DOM
     */
    initializeElements() {
        this.btnStep = document.getElementById('btn-step');
        this.btnRun = document.getElementById('btn-run');
        this.btnPause = document.getElementById('btn-pause');
        this.btnReset = document.getElementById('btn-reset');

        this.speedSlider = document.getElementById('speed-slider');
        this.speedValue = document.getElementById('speed-value');
        this.executionModeSelect = document.getElementById('execution-mode-select');

        this.currentStateDisplay = document.getElementById('current-state');
        this.stepCountDisplay = document.getElementById('step-count');
        this.machineStatusDisplay = document.getElementById('machine-status');
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        // Botones de control
        this.btnStep.addEventListener('click', () => this.handleStep());
        this.btnRun.addEventListener('click', () => this.handleRun());
        this.btnPause.addEventListener('click', () => this.handlePause());
        this.btnReset.addEventListener('click', () => this.handleReset());

        // Control de velocidad
        this.speedSlider.addEventListener('input', (e) => this.handleSpeedChange(e));

        // Modo de ejecución
        this.executionModeSelect.addEventListener('change', (e) => {
            this.executionMode = e.target.value;
            Logger.debug('ControlPanel', 'Modo de ejecución cambiado', {
                mode: this.executionMode
            });
        });

        // Eventos de la máquina
        EventBus.on(Constants.EVENTS.EXECUTION_STARTED, () => this.onExecutionStarted());
        EventBus.on(Constants.EVENTS.EXECUTION_STEP, (data) => this.onExecutionStep(data));
        EventBus.on(Constants.EVENTS.EXECUTION_PAUSED, () => this.onExecutionPaused());
        EventBus.on(Constants.EVENTS.EXECUTION_COMPLETE, (result) => this.onExecutionComplete(result));
        EventBus.on(Constants.EVENTS.MACHINE_HALTED, (data) => this.onMachineHalted(data));
        EventBus.on(Constants.EVENTS.MACHINE_RESET, () => this.onMachineReset());
        EventBus.on(Constants.EVENTS.MACHINE_INITIALIZED, () => this.updateUI());

        // Atajos de teclado
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    /**
     * Maneja el botón de paso
     */
    handleStep() {
        if (this.machine.isHalted()) {
            this.showMessage('La máquina ya está detenida', 'warning');
            return;
        }

        Logger.info('ControlPanel', 'Ejecutando paso');
        const result = this.machine.step();

        if (!result) {
            Logger.warn('ControlPanel', 'No se pudo ejecutar el paso');
        }

        this.updateUI();
    }

    /**
     * Maneja el botón de ejecutar
     */
    handleRun() {
        if (this.machine.isHalted()) {
            this.showMessage('La máquina ya está detenida', 'warning');
            return;
        }

        if (this.machine.status === Constants.MACHINE_STATUS_RUNNING) {
            this.showMessage('La máquina ya está en ejecución', 'info');
            return;
        }

        Logger.info('ControlPanel', 'Iniciando ejecución', {
            mode: this.executionMode,
            speed: this.speed
        });

        this.machine.run(this.executionMode, this.speed);
        this.updateUI();
    }

    /**
     * Maneja el botón de pausa
     */
    handlePause() {
        if (this.machine.status !== Constants.MACHINE_STATUS_RUNNING) {
            return;
        }

        Logger.info('ControlPanel', 'Pausando ejecución');
        this.machine.pause();
        this.updateUI();
    }

    /**
     * Maneja el botón de reinicio
     */
    handleReset() {
        Logger.info('ControlPanel', 'Reiniciando máquina');
        this.machine.reset();
        this.updateUI();
        this.showMessage('Máquina reiniciada', 'success');
    }

    /**
     * Maneja el cambio de velocidad
     */
    handleSpeedChange(event) {
        this.speed = parseInt(event.target.value);
        this.speedValue.textContent = `${this.speed}ms`;

        EventBus.emit(Constants.EVENTS.ANIMATION_SPEED_CHANGED, this.speed);

        Logger.debug('ControlPanel', 'Velocidad actualizada', { speed: this.speed });
    }

    /**
     * Maneja atajos de teclado
     */
    handleKeyboard(event) {
        // Evitar atajos si hay un modal abierto o un input enfocado
        if (event.target.tagName === 'INPUT' ||
            event.target.tagName === 'TEXTAREA' ||
            document.querySelector('.modal[style*="display: flex"]')) {
            return;
        }

        switch(event.key) {
            case ' ':
            case 'Enter':
                event.preventDefault();
                if (this.machine.status === Constants.MACHINE_STATUS_RUNNING) {
                    this.handlePause();
                } else {
                    this.handleStep();
                }
                break;
            case 'r':
            case 'R':
                if (this.machine.status !== Constants.MACHINE_STATUS_RUNNING) {
                    this.handleRun();
                }
                break;
            case 'p':
            case 'P':
                this.handlePause();
                break;
            case 'Escape':
                this.handleReset();
                break;
        }
    }

    /**
     * Callback cuando la ejecución inicia
     */
    onExecutionStarted() {
        Logger.debug('ControlPanel', 'Ejecución iniciada');
        this.updateUI();
    }

    /**
     * Callback cuando se ejecuta un paso
     */
    onExecutionStep(data) {
        this.updateUI();
    }

    /**
     * Callback cuando la ejecución se pausa
     */
    onExecutionPaused() {
        Logger.debug('ControlPanel', 'Ejecución pausada');
        this.updateUI();
    }

    /**
     * Callback cuando la ejecución se completa
     */
    onExecutionComplete(result) {
        Logger.info('ControlPanel', 'Ejecución completada', result);
        this.updateUI();

        const message = result.accepted ?
                       '¡Entrada aceptada!' :
                       'Entrada rechazada';
        this.showMessage(message, result.accepted ? 'success' : 'error');
    }

    /**
     * Callback cuando la máquina se detiene
     */
    onMachineHalted(data) {
        Logger.info('ControlPanel', 'Máquina detenida', data);
        this.updateUI();
    }

    /**
     * Callback cuando la máquina se reinicia
     */
    onMachineReset() {
        Logger.debug('ControlPanel', 'Máquina reiniciada');
        this.updateUI();
    }

    /**
     * Actualiza la interfaz de usuario
     */
    updateUI() {
        this.updateButtons();
        this.updateStatus();
    }

    /**
     * Actualiza el estado de los botones
     */
    updateButtons() {
        const isRunning = this.machine.status === Constants.MACHINE_STATUS_RUNNING;
        const isHalted = this.machine.isHalted();
        const isPaused = this.machine.status === Constants.MACHINE_STATUS_PAUSED;

        // Botón de paso
        this.btnStep.disabled = isRunning || isHalted;

        // Botón de ejecutar
        this.btnRun.disabled = isRunning || isHalted;

        // Botón de pausa
        this.btnPause.disabled = !isRunning;

        // Botón de reset siempre habilitado
        this.btnReset.disabled = false;
    }

    /**
     * Actualiza la visualización del estado
     */
    updateStatus() {
        // Estado actual
        this.currentStateDisplay.textContent = this.machine.currentState || '-';

        // Contador de pasos
        this.stepCountDisplay.textContent = this.machine.stepCount;

        // Estado de la máquina
        const statusMap = {
            [Constants.MACHINE_STATUS_IDLE]: { text: 'Inactiva', class: 'badge-idle' },
            [Constants.MACHINE_STATUS_RUNNING]: { text: 'Ejecutando', class: 'badge-running' },
            [Constants.MACHINE_STATUS_PAUSED]: { text: 'Pausada', class: 'badge-paused' },
            [Constants.MACHINE_STATUS_ACCEPTED]: { text: 'Aceptada', class: 'badge-accepted' },
            [Constants.MACHINE_STATUS_REJECTED]: { text: 'Rechazada', class: 'badge-rejected' },
            [Constants.MACHINE_STATUS_HALTED]: { text: 'Detenida', class: 'badge-idle' }
        };

        const status = statusMap[this.machine.status] || { text: 'Desconocida', class: 'badge-idle' };

        this.machineStatusDisplay.textContent = status.text;
        this.machineStatusDisplay.className = `value badge ${status.class}`;
    }

    /**
     * Muestra un mensaje temporal
     */
    showMessage(message, type = 'info') {
        // TODO: Implementar sistema de notificaciones
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    /**
     * Establece la velocidad de ejecución
     * @param {number} speed - Velocidad en milisegundos
     */
    setSpeed(speed) {
        this.speed = speed;
        this.speedSlider.value = speed;
        this.speedValue.textContent = `${speed}ms`;
    }

    /**
     * Obtiene el estado del panel
     * @returns {Object} Estado actual
     */
    getState() {
        return {
            speed: this.speed,
            executionMode: this.executionMode
        };
    }

    /**
     * Destructor - limpia event listeners
     */
    destroy() {
        document.removeEventListener('keydown', this.handleKeyboard);
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ControlPanel;
}

// TuringMachine.js - Motor principal de la Máquina de Turing

class TuringMachine {
    /**
     * Constructor de la Máquina de Turing
     * @param {Object} configuration - Configuración de la máquina
     */
    constructor(configuration) {
        this.config = this.validateConfig(configuration);
        this.states = new Map();
        this.transitions = [];
        this.tapes = [];
        this.currentState = null;
        this.executionTree = null;
        this.history = new ExecutionHistory();
        this.status = Constants.MACHINE_STATUS_IDLE;
        this.stepCount = 0;
        this.runInterval = null;

        this.initialize();
        Logger.info('TuringMachine', 'Máquina de Turing creada', {
            name: this.config.name,
            tapes: this.config.numberOfTapes,
            deterministic: this.config.isDeterministic
        });
    }

    /**
     * Valida y completa la configuración
     */
    validateConfig(config) {
        const defaultConfig = Constants.DEFAULT_CONFIG;
        return {
            name: config.name || defaultConfig.name,
            numberOfTapes: config.numberOfTapes || defaultConfig.numberOfTapes,
            alphabet: config.alphabet || defaultConfig.alphabet,
            tapeAlphabet: config.tapeAlphabet || defaultConfig.tapeAlphabet,
            blankSymbol: config.blankSymbol || defaultConfig.blankSymbol,
            states: config.states || [],
            initialState: config.initialState || 'q0',
            acceptStates: config.acceptStates || [],
            rejectStates: config.rejectStates || [],
            transitions: config.transitions || [],
            isDeterministic: config.isDeterministic !== undefined ?
                            config.isDeterministic : defaultConfig.isDeterministic
        };
    }

    /**
     * Inicializa la máquina
     */
    initialize() {
        this.states.clear();
        this.transitions = [];
        this.tapes = [];

        this.config.states.forEach(stateData => {
            const state = stateData instanceof State ?
                         stateData : State.fromJSON(stateData);
            this.states.set(state.id, state);
        });

        this.config.transitions.forEach(transData => {
            const transition = transData instanceof Transition ?
                              transData : Transition.fromJSON(transData);
            this.transitions.push(transition);
        });

        this.currentState = this.config.initialState;

        for (let i = 0; i < this.config.numberOfTapes; i++) {
            this.tapes.push(new Tape(i, this.config.blankSymbol));
        }

        if (!this.config.isDeterministic) {
            this.executionTree = new ExecutionTree();
        }

        this.history = new ExecutionHistory();
        this.stepCount = 0;
        this.status = Constants.MACHINE_STATUS_IDLE;

        EventBus.emit(Constants.EVENTS.MACHINE_INITIALIZED, this);
        Logger.info('TuringMachine', 'Máquina inicializada');
    }

    /**
     * Carga entrada en las cintas
     * @param {Array<string>} inputs - Array de strings, uno por cinta
     */
    loadInput(inputs) {
        if (!Array.isArray(inputs)) {
            inputs = [inputs];
        }

        inputs.forEach((input, index) => {
            if (this.tapes[index]) {
                this.tapes[index].loadInput(input);
            }
        });

        Logger.info('TuringMachine', 'Entrada cargada', { inputs });
        EventBus.emit(Constants.EVENTS.UI_TAPE_UPDATE, this.tapes);
    }

    /**
     * Ejecuta un paso de la máquina
     * @returns {Object|null} Resultado del paso o null si no puede continuar
     */
    step() {
        if (this.isHalted()) {
            Logger.warn('TuringMachine', 'Intento de ejecutar paso en máquina detenida');
            return null;
        }

        Logger.startTimer('step');

        const currentSymbols = this.tapes.map(tape => tape.read());
        const applicableTransitions = this.findTransitions(this.currentState, currentSymbols);

        if (applicableTransitions.length === 0) {
            Logger.warn('TuringMachine', 'No hay transiciones aplicables', {
                state: this.currentState,
                symbols: currentSymbols
            });
            this.halt(Constants.MACHINE_STATUS_REJECTED, Constants.ERRORS.NO_TRANSITION);
            return null;
        }

        let result;
        if (this.config.isDeterministic) {
            if (applicableTransitions.length > 1) {
                Logger.error('TuringMachine', 'Múltiples transiciones en modo determinista', {
                    count: applicableTransitions.length
                });
            }
            result = this.applyTransition(applicableTransitions[0]);
        } else {
            result = this.handleNonDeterminism(applicableTransitions);
        }

        this.stepCount++;
        Logger.endTimer('step');

        EventBus.emit(Constants.EVENTS.EXECUTION_STEP, result);
        return result;
    }

    /**
     * Encuentra transiciones aplicables
     * @param {string} state - Estado actual
     * @param {Array<string>} symbols - Símbolos actuales
     * @returns {Array<Transition>} Array de transiciones aplicables
     */
    findTransitions(state, symbols) {
        return this.transitions.filter(t => t.matches(state, symbols));
    }

    /**
     * Aplica una transición específica
     * @param {Transition} transition - Transición a aplicar
     * @returns {Object} Estado de ejecución después de aplicar la transición
     */
    applyTransition(transition) {
        Logger.debug('TuringMachine', 'Aplicando transición', {
            from: transition.fromState,
            to: transition.toState,
            transition: transition.getLabel()
        });

        transition.writeSymbols.forEach((symbol, i) => {
            this.tapes[i].write(symbol);
        });

        transition.movements.forEach((move, i) => {
            this.tapes[i].move(move);
        });

        this.currentState = transition.toState;

        const executionState = {
            stepNumber: this.stepCount,
            currentState: this.currentState,
            tapes: this.tapes.map(t => t.clone()),
            transition: transition,
            timestamp: Date.now()
        };

        this.history.addStep(executionState);

        this.checkHaltingConditions();

        EventBus.emit(Constants.EVENTS.UI_TAPE_UPDATE, this.tapes);
        EventBus.emit(Constants.EVENTS.UI_DIAGRAM_UPDATE, this.currentState);

        return executionState;
    }

    /**
     * Maneja no determinismo (múltiples transiciones posibles)
     * @param {Array<Transition>} transitions - Transiciones aplicables
     * @returns {Object} Resultado de la ramificación
     */
    handleNonDeterminism(transitions) {
        Logger.info('TuringMachine', 'Ramificación no determinista', {
            branches: transitions.length
        });

        const currentSnapshot = {
            currentState: this.currentState,
            tapes: this.tapes.map(t => t.clone()),
            stepNumber: this.stepCount
        };

        const branches = transitions.map(transition => {
            const branchMachine = this.cloneForBranch();
            branchMachine.applyTransition(transition);

            return {
                machine: branchMachine,
                transition: transition,
                state: branchMachine.currentState
            };
        });

        if (this.executionTree) {
            branches.forEach(branch => {
                this.executionTree.addNode(branch.machine.currentState, branch.transition);
            });
        }

        return {
            branches,
            snapshot: currentSnapshot
        };
    }

    /**
     * Clona la máquina para ramificación
     * @returns {TuringMachine} Clon de la máquina
     */
    cloneForBranch() {
        const clonedConfig = {
            ...this.config,
            states: Array.from(this.states.values()).map(s => s.clone()),
            transitions: this.transitions.map(t => t.clone())
        };

        const cloned = new TuringMachine(clonedConfig);
        cloned.currentState = this.currentState;
        cloned.tapes = this.tapes.map(t => t.clone());
        cloned.stepCount = this.stepCount;

        return cloned;
    }

    /**
     * Verifica condiciones de parada
     */
    checkHaltingConditions() {
        if (this.config.acceptStates.includes(this.currentState)) {
            this.halt(Constants.MACHINE_STATUS_ACCEPTED, 'Estado de aceptación alcanzado');
        } else if (this.config.rejectStates.includes(this.currentState)) {
            this.halt(Constants.MACHINE_STATUS_REJECTED, 'Estado de rechazo alcanzado');
        }
    }

    /**
     * Detiene la máquina
     * @param {string} finalStatus - Estado final de la máquina
     * @param {string} reason - Razón de la detención
     */
    halt(finalStatus, reason) {
        this.status = finalStatus;
        this.stopExecution();

        Logger.info('TuringMachine', 'Máquina detenida', {
            status: finalStatus,
            reason,
            steps: this.stepCount
        });

        EventBus.emit(Constants.EVENTS.MACHINE_HALTED, {
            status: finalStatus,
            reason,
            steps: this.stepCount,
            result: this.getResult()
        });
    }

    /**
     * Verifica si la máquina está detenida
     * @returns {boolean} true si está detenida
     */
    isHalted() {
        return this.status === Constants.MACHINE_STATUS_ACCEPTED ||
               this.status === Constants.MACHINE_STATUS_REJECTED ||
               this.status === Constants.MACHINE_STATUS_HALTED;
    }

    /**
     * Ejecuta la máquina automáticamente
     * @param {string} mode - Modo de ejecución ('auto', 'fast')
     * @param {number} speed - Velocidad en milisegundos
     */
    run(mode = 'auto', speed = Constants.ANIMATION_SPEED_DEFAULT) {
        if (this.isHalted()) {
            Logger.warn('TuringMachine', 'Intento de ejecutar máquina detenida');
            return;
        }

        this.status = Constants.MACHINE_STATUS_RUNNING;
        EventBus.emit(Constants.EVENTS.EXECUTION_STARTED);

        Logger.info('TuringMachine', 'Ejecución iniciada', { mode, speed });

        const executeStep = () => {
            if (this.status !== Constants.MACHINE_STATUS_RUNNING) {
                return;
            }

            if (this.isHalted()) {
                this.status = Constants.MACHINE_STATUS_HALTED;
                EventBus.emit(Constants.EVENTS.EXECUTION_COMPLETE, this.getResult());
                return;
            }

            const result = this.step();

            if (result && mode === 'auto') {
                this.runInterval = setTimeout(executeStep, speed);
            } else if (result && mode === 'fast') {
                executeStep();
            }
        };

        if (mode === 'fast') {
            executeStep();
        } else {
            this.runInterval = setTimeout(executeStep, speed);
        }
    }

    /**
     * Pausa la ejecución
     */
    pause() {
        if (this.status === Constants.MACHINE_STATUS_RUNNING) {
            this.status = Constants.MACHINE_STATUS_PAUSED;
            this.stopExecution();
            Logger.info('TuringMachine', 'Ejecución pausada');
            EventBus.emit(Constants.EVENTS.EXECUTION_PAUSED);
        }
    }

    /**
     * Reanuda la ejecución
     * @param {number} speed - Velocidad en milisegundos
     */
    resume(speed = Constants.ANIMATION_SPEED_DEFAULT) {
        if (this.status === Constants.MACHINE_STATUS_PAUSED) {
            Logger.info('TuringMachine', 'Ejecución reanudada');
            EventBus.emit(Constants.EVENTS.EXECUTION_RESUMED);
            this.run('auto', speed);
        }
    }

    /**
     * Detiene la ejecución automática
     */
    stopExecution() {
        if (this.runInterval) {
            clearTimeout(this.runInterval);
            this.runInterval = null;
        }
    }

    /**
     * Reinicia la máquina
     */
    reset() {
        this.stopExecution();
        this.initialize();
        Logger.info('TuringMachine', 'Máquina reiniciada');
        EventBus.emit(Constants.EVENTS.MACHINE_RESET);
    }

    /**
     * Obtiene el resultado de la ejecución
     * @returns {Object} Resultado completo
     */
    getResult() {
        return {
            accepted: this.status === Constants.MACHINE_STATUS_ACCEPTED,
            finalState: this.currentState,
            finalStatus: this.status,
            tapes: this.tapes.map(t => ({
                id: t.id,
                content: t.getContent(),
                headPosition: t.headPosition
            })),
            steps: this.stepCount,
            history: this.history.steps,
            executionTree: this.executionTree
        };
    }

    /**
     * Agrega un estado a la máquina
     * @param {State} state - Estado a agregar
     */
    addState(state) {
        this.states.set(state.id, state);
        this.config.states.push(state);
        Logger.info('TuringMachine', 'Estado agregado', { id: state.id });
        EventBus.emit(Constants.EVENTS.STATE_ADDED, state);
    }

    /**
     * Elimina un estado de la máquina
     * @param {string} stateId - ID del estado a eliminar
     */
    removeState(stateId) {
        this.states.delete(stateId);
        this.config.states = this.config.states.filter(s => s.id !== stateId);
        this.transitions = this.transitions.filter(t =>
            t.fromState !== stateId && t.toState !== stateId
        );
        Logger.info('TuringMachine', 'Estado eliminado', { id: stateId });
        EventBus.emit(Constants.EVENTS.STATE_REMOVED, stateId);
    }

    /**
     * Agrega una transición a la máquina
     * @param {Transition} transition - Transición a agregar
     */
    addTransition(transition) {
        transition.validate(this.config.numberOfTapes);
        transition.validateSymbols(this.config.tapeAlphabet);

        if (this.config.isDeterministic) {
            const conflict = this.transitions.find(t => t.conflictsWith(transition));
            if (conflict) {
                throw new Error('Conflicto de determinismo detectado');
            }
        }

        this.transitions.push(transition);
        this.config.transitions.push(transition);
        Logger.info('TuringMachine', 'Transición agregada', {
            from: transition.fromState,
            to: transition.toState
        });
        EventBus.emit(Constants.EVENTS.TRANSITION_ADDED, transition);
    }

    /**
     * Elimina una transición de la máquina
     * @param {string} transitionId - ID de la transición a eliminar
     */
    removeTransition(transitionId) {
        this.transitions = this.transitions.filter(t => t.id !== transitionId);
        this.config.transitions = this.config.transitions.filter(t => t.id !== transitionId);
        Logger.info('TuringMachine', 'Transición eliminada', { id: transitionId });
        EventBus.emit(Constants.EVENTS.TRANSITION_REMOVED, transitionId);
    }

    /**
     * Convierte la máquina a JSON
     * @returns {Object} Representación JSON
     */
    toJSON() {
        return {
            config: {
                name: this.config.name,
                numberOfTapes: this.config.numberOfTapes,
                alphabet: [...this.config.alphabet],
                tapeAlphabet: [...this.config.tapeAlphabet],
                blankSymbol: this.config.blankSymbol,
                states: Array.from(this.states.values()).map(s => s.toJSON()),
                initialState: this.config.initialState,
                acceptStates: [...this.config.acceptStates],
                rejectStates: [...this.config.rejectStates],
                transitions: this.transitions.map(t => t.toJSON()),
                isDeterministic: this.config.isDeterministic
            },
            currentState: this.currentState,
            tapes: this.tapes.map(t => t.toJSON()),
            stepCount: this.stepCount,
            status: this.status
        };
    }
}

/**
 * Clase para manejar el historial de ejecución
 */
class ExecutionHistory {
    constructor() {
        this.steps = [];
        this.currentIndex = -1;
    }

    addStep(step) {
        this.steps.push({
            ...step,
            tapeSnapshots: step.tapes.map(t => ({
                id: t.id,
                headPosition: t.headPosition,
                content: t.getContent(),
                visibleCells: t.getVisibleRange()
            }))
        });
        this.currentIndex = this.steps.length - 1;
        EventBus.emit(Constants.EVENTS.UI_HISTORY_UPDATE, {
            step,
            index: this.currentIndex,
            total: this.steps.length
        });
    }

    getStep(index) {
        return this.steps[index];
    }

    getCurrentStep() {
        return this.steps[this.currentIndex];
    }

    hasNext() {
        return this.currentIndex < this.steps.length - 1;
    }

    hasPrevious() {
        return this.currentIndex > 0;
    }

    next() {
        if (this.hasNext()) {
            this.currentIndex++;
            return this.getCurrentStep();
        }
        return null;
    }

    previous() {
        if (this.hasPrevious()) {
            this.currentIndex--;
            return this.getCurrentStep();
        }
        return null;
    }

    clear() {
        this.steps = [];
        this.currentIndex = -1;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TuringMachine, ExecutionHistory };
}

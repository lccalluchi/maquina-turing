// State.js - Clase para representar un estado de la Máquina de Turing

class State {
    /**
     * Constructor de un estado
     * @param {string} id - Identificador único del estado (ej: 'q0', 'q1', 'q_accept')
     * @param {string} name - Nombre descriptivo del estado
     * @param {string} type - Tipo de estado: 'initial' | 'normal' | 'accept' | 'reject'
     */
    constructor(id, name, type = Constants.STATE_NORMAL) {
        this.id = id;
        this.name = name || id;
        this.type = type;
        this.position = { x: 0, y: 0 };
        this.metadata = {
            description: '',
            color: this.getDefaultColor(),
            createdAt: new Date().toISOString()
        };

        Logger.debug('State', `Estado creado: ${this.id}`, { name, type });
    }

    /**
     * Obtiene el color por defecto según el tipo de estado
     * @returns {string} Color hexadecimal
     */
    getDefaultColor() {
        switch (this.type) {
            case Constants.STATE_INITIAL:
                return Constants.COLORS.stateInitial;
            case Constants.STATE_ACCEPT:
                return Constants.COLORS.stateAccept;
            case Constants.STATE_REJECT:
                return Constants.COLORS.stateReject;
            case Constants.STATE_NORMAL:
            default:
                return Constants.COLORS.stateNormal;
        }
    }

    /**
     * Establece la posición del estado en el diagrama
     * @param {number} x - Coordenada X
     * @param {number} y - Coordenada Y
     */
    setPosition(x, y) {
        this.position.x = x;
        this.position.y = y;
        Logger.debug('State', `Posición actualizada para ${this.id}`, { x, y });
    }

    /**
     * Verifica si el estado es inicial
     * @returns {boolean}
     */
    isInitial() {
        return this.type === Constants.STATE_INITIAL;
    }

    /**
     * Verifica si el estado es de aceptación
     * @returns {boolean}
     */
    isAccept() {
        return this.type === Constants.STATE_ACCEPT;
    }

    /**
     * Verifica si el estado es de rechazo
     * @returns {boolean}
     */
    isReject() {
        return this.type === Constants.STATE_REJECT;
    }

    /**
     * Verifica si el estado es terminal (aceptación o rechazo)
     * @returns {boolean}
     */
    isTerminal() {
        return this.isAccept() || this.isReject();
    }

    /**
     * Actualiza el tipo de estado
     * @param {string} newType - Nuevo tipo de estado
     */
    setType(newType) {
        if ([Constants.STATE_INITIAL, Constants.STATE_NORMAL,
             Constants.STATE_ACCEPT, Constants.STATE_REJECT].includes(newType)) {
            this.type = newType;
            this.metadata.color = this.getDefaultColor();
            Logger.info('State', `Tipo actualizado para ${this.id}`, { newType });
            EventBus.emit(Constants.EVENTS.STATE_UPDATED, this);
        } else {
            Logger.error('State', `Tipo de estado inválido: ${newType}`);
        }
    }

    /**
     * Establece una descripción para el estado
     * @param {string} description - Descripción del estado
     */
    setDescription(description) {
        this.metadata.description = description;
    }

    /**
     * Establece un color personalizado
     * @param {string} color - Color hexadecimal
     */
    setColor(color) {
        this.metadata.color = color;
    }

    /**
     * Clona el estado
     * @returns {State} Nueva instancia del estado
     */
    clone() {
        const clonedState = new State(this.id, this.name, this.type);
        clonedState.position = { ...this.position };
        clonedState.metadata = { ...this.metadata };
        return clonedState;
    }

    /**
     * Convierte el estado a objeto JSON
     * @returns {Object} Representación JSON del estado
     */
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            type: this.type,
            position: { ...this.position },
            metadata: { ...this.metadata }
        };
    }

    /**
     * Crea un estado desde un objeto JSON
     * @param {Object} json - Objeto JSON con datos del estado
     * @returns {State} Nueva instancia de State
     */
    static fromJSON(json) {
        const state = new State(json.id, json.name, json.type);
        if (json.position) {
            state.position = { ...json.position };
        }
        if (json.metadata) {
            state.metadata = { ...json.metadata };
        }
        return state;
    }

    /**
     * Valida que el estado sea válido
     * @returns {boolean} true si es válido
     * @throws {Error} Si el estado no es válido
     */
    validate() {
        if (!this.id || typeof this.id !== 'string') {
            throw new Error('El ID del estado es inválido');
        }

        const validTypes = [
            Constants.STATE_INITIAL,
            Constants.STATE_NORMAL,
            Constants.STATE_ACCEPT,
            Constants.STATE_REJECT
        ];

        if (!validTypes.includes(this.type)) {
            throw new Error(`Tipo de estado inválido: ${this.type}`);
        }

        return true;
    }

    /**
     * Representación en string del estado
     * @returns {string}
     */
    toString() {
        return `State(${this.id}, ${this.name}, ${this.type})`;
    }
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = State;
}

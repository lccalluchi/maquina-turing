// Constants.js - Constantes globales para el simulador

const Constants = {
    // Símbolos especiales
    BLANK_SYMBOL: '_',
    SEPARATOR_SYMBOL: '#',

    // Movimientos de la cinta
    MOVE_LEFT: 'L',
    MOVE_RIGHT: 'R',
    MOVE_STAY: 'S',

    // Tipos de estado
    STATE_INITIAL: 'initial',
    STATE_NORMAL: 'normal',
    STATE_ACCEPT: 'accept',
    STATE_REJECT: 'reject',

    // Estados de la máquina
    MACHINE_STATUS_IDLE: 'idle',
    MACHINE_STATUS_RUNNING: 'running',
    MACHINE_STATUS_PAUSED: 'paused',
    MACHINE_STATUS_HALTED: 'halted',
    MACHINE_STATUS_ACCEPTED: 'accepted',
    MACHINE_STATUS_REJECTED: 'rejected',

    // Modos de ejecución
    EXECUTION_MODE_STEP: 'step',
    EXECUTION_MODE_AUTO: 'auto',
    EXECUTION_MODE_FAST: 'fast',

    // Configuración de visualización
    VISIBLE_CELLS: 21,
    CELL_WIDTH: 40,
    CELL_HEIGHT: 40,

    // Configuración de animación
    ANIMATION_SPEED_DEFAULT: 500,
    ANIMATION_SPEED_MIN: 100,
    ANIMATION_SPEED_MAX: 2000,
    ANIMATION_DURATION: 300,

    // Límites para no determinismo
    MAX_BRANCHES: 1000,
    MAX_DEPTH: 500,

    // Configuración del diagrama de estados
    STATE_RADIUS: 30,
    STATE_RADIUS_INNER: 25,
    STATE_SPACING: 150,

    // Colores
    COLORS: {
        primary: '#2563eb',
        secondary: '#7c3aed',
        accent: '#10b981',
        danger: '#ef4444',
        warning: '#f59e0b',

        stateInitial: '#3b82f6',
        stateNormal: '#6b7280',
        stateAccept: '#10b981',
        stateReject: '#ef4444',

        bgPrimary: '#ffffff',
        bgSecondary: '#f3f4f6',
        bgDark: '#1f2937',

        textPrimary: '#111827',
        textSecondary: '#6b7280',

        borderColor: '#d1d5db'
    },

    // Configuración por defecto de máquina
    DEFAULT_CONFIG: {
        name: 'Nueva Máquina de Turing',
        numberOfTapes: 1,
        alphabet: ['0', '1'],
        tapeAlphabet: ['0', '1', '_'],
        blankSymbol: '_',
        isDeterministic: true
    },

    // Eventos del EventBus
    EVENTS: {
        // Máquina
        MACHINE_INITIALIZED: 'machine:initialized',
        MACHINE_RESET: 'machine:reset',
        MACHINE_STEP: 'machine:step',
        MACHINE_HALTED: 'machine:halted',

        // Ejecución
        EXECUTION_STARTED: 'execution:started',
        EXECUTION_STEP: 'execution:step',
        EXECUTION_PAUSED: 'execution:paused',
        EXECUTION_RESUMED: 'execution:resumed',
        EXECUTION_COMPLETE: 'execution:complete',

        // Configuración
        CONFIG_UPDATED: 'config:updated',
        CONFIG_LOADED: 'config:loaded',

        // Estados y transiciones
        STATE_ADDED: 'state:added',
        STATE_REMOVED: 'state:removed',
        STATE_UPDATED: 'state:updated',

        TRANSITION_ADDED: 'transition:added',
        TRANSITION_REMOVED: 'transition:removed',
        TRANSITION_UPDATED: 'transition:updated',

        // UI
        UI_TAPE_UPDATE: 'ui:tape-update',
        UI_DIAGRAM_UPDATE: 'ui:diagram-update',
        UI_TABLE_UPDATE: 'ui:table-update',
        UI_HISTORY_UPDATE: 'ui:history-update',

        // Animación
        ANIMATION_SPEED_CHANGED: 'animation:speed-changed',
        ANIMATION_STARTED: 'animation:started',
        ANIMATION_COMPLETE: 'animation:complete',

        // Import/Export
        IMPORT_SUCCESS: 'import:success',
        IMPORT_ERROR: 'import:error',
        EXPORT_SUCCESS: 'export:success',

        // Validación
        VALIDATION_ERROR: 'validation:error',
        VALIDATION_SUCCESS: 'validation:success'
    },

    // Mensajes de error
    ERRORS: {
        NO_TRANSITION: 'No hay transición aplicable para el estado y símbolos actuales',
        INVALID_CONFIG: 'Configuración inválida',
        INVALID_TRANSITION: 'Transición inválida',
        INVALID_STATE: 'Estado inválido',
        MAX_DEPTH_EXCEEDED: 'Profundidad máxima excedida',
        MAX_BRANCHES_EXCEEDED: 'Número máximo de ramas excedido',
        INVALID_MOVEMENT: 'Movimiento inválido (debe ser L, R o S)',
        INVALID_SYMBOL: 'Símbolo no está en el alfabeto de cinta',
        TAPE_COUNT_MISMATCH: 'El número de símbolos no coincide con el número de cintas'
    }
};

// Función auxiliar para generar UUID
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Constants, generateUUID };
}

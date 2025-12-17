// EventBus.js - Sistema de eventos centralizado (Patrón Observer)

class EventBusClass {
    constructor() {
        this.events = new Map();
        this.debugMode = false;
    }

    /**
     * Suscribe un callback a un evento específico
     * @param {string} event - Nombre del evento
     * @param {Function} callback - Función a ejecutar cuando ocurra el evento
     * @returns {Function} Función para desuscribirse
     */
    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }

        this.events.get(event).push(callback);

        if (this.debugMode) {
            console.log(`[EventBus] Suscripción añadida: ${event}`);
        }

        return () => this.off(event, callback);
    }

    /**
     * Desuscribe un callback de un evento
     * @param {string} event - Nombre del evento
     * @param {Function} callback - Función a desuscribir
     */
    off(event, callback) {
        if (!this.events.has(event)) return;

        const callbacks = this.events.get(event);
        const index = callbacks.indexOf(callback);

        if (index > -1) {
            callbacks.splice(index, 1);

            if (this.debugMode) {
                console.log(`[EventBus] Suscripción eliminada: ${event}`);
            }
        }

        if (callbacks.length === 0) {
            this.events.delete(event);
        }
    }

    /**
     * Emite un evento con datos opcionales
     * @param {string} event - Nombre del evento
     * @param {*} data - Datos a pasar a los callbacks
     */
    emit(event, data) {
        if (!this.events.has(event)) {
            if (this.debugMode) {
                console.log(`[EventBus] Evento emitido sin suscriptores: ${event}`);
            }
            return;
        }

        if (this.debugMode) {
            console.log(`[EventBus] Emitiendo evento: ${event}`, data);
        }

        const callbacks = this.events.get(event);
        callbacks.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`[EventBus] Error en callback para evento ${event}:`, error);
            }
        });
    }

    /**
     * Suscribe un callback que se ejecutará solo una vez
     * @param {string} event - Nombre del evento
     * @param {Function} callback - Función a ejecutar
     */
    once(event, callback) {
        const wrappedCallback = (data) => {
            callback(data);
            this.off(event, wrappedCallback);
        };

        this.on(event, wrappedCallback);
    }

    /**
     * Elimina todos los listeners de un evento o de todos los eventos
     * @param {string} [event] - Nombre del evento (opcional)
     */
    clear(event) {
        if (event) {
            this.events.delete(event);
            if (this.debugMode) {
                console.log(`[EventBus] Listeners eliminados para: ${event}`);
            }
        } else {
            this.events.clear();
            if (this.debugMode) {
                console.log(`[EventBus] Todos los listeners eliminados`);
            }
        }
    }

    /**
     * Obtiene el número de listeners para un evento
     * @param {string} event - Nombre del evento
     * @returns {number} Número de listeners
     */
    listenerCount(event) {
        return this.events.has(event) ? this.events.get(event).length : 0;
    }

    /**
     * Obtiene todos los eventos registrados
     * @returns {Array<string>} Array de nombres de eventos
     */
    getEvents() {
        return Array.from(this.events.keys());
    }

    /**
     * Habilita o deshabilita el modo debug
     * @param {boolean} enabled - true para habilitar, false para deshabilitar
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`[EventBus] Modo debug ${enabled ? 'habilitado' : 'deshabilitado'}`);
    }

    /**
     * Muestra estadísticas del EventBus
     */
    getStats() {
        const stats = {
            totalEvents: this.events.size,
            events: {}
        };

        this.events.forEach((callbacks, event) => {
            stats.events[event] = callbacks.length;
        });

        return stats;
    }
}

// Instancia global del EventBus
const EventBus = new EventBusClass();

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EventBus, EventBusClass };
}

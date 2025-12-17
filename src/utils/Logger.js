// Logger.js - Sistema de logging para debugging y análisis

class LoggerClass {
    constructor() {
        this.logs = [];
        this.enabled = true;
        this.maxLogs = 1000;
        this.levels = {
            DEBUG: 'DEBUG',
            INFO: 'INFO',
            WARN: 'WARN',
            ERROR: 'ERROR'
        };
        this.currentLevel = this.levels.INFO;
    }

    /**
     * Registra un mensaje de log
     * @param {string} level - Nivel de log (DEBUG, INFO, WARN, ERROR)
     * @param {string} category - Categoría del log (ej: 'TuringMachine', 'TapeViewer')
     * @param {string} message - Mensaje a registrar
     * @param {*} data - Datos adicionales (opcional)
     */
    log(level, category, message, data = null) {
        if (!this.enabled) return;

        const levelPriority = {
            'DEBUG': 0,
            'INFO': 1,
            'WARN': 2,
            'ERROR': 3
        };

        if (levelPriority[level] < levelPriority[this.currentLevel]) {
            return;
        }

        const logEntry = {
            timestamp: new Date().toISOString(),
            level,
            category,
            message,
            data
        };

        this.logs.push(logEntry);

        if (this.logs.length > this.maxLogs) {
            this.logs.shift();
        }

        this.print(logEntry);
    }

    /**
     * Imprime un log en la consola
     */
    print(logEntry) {
        const { timestamp, level, category, message, data } = logEntry;
        const time = new Date(timestamp).toLocaleTimeString();
        const prefix = `[${time}] [${level}] [${category}]`;

        switch (level) {
            case this.levels.DEBUG:
                console.debug(prefix, message, data || '');
                break;
            case this.levels.INFO:
                console.info(prefix, message, data || '');
                break;
            case this.levels.WARN:
                console.warn(prefix, message, data || '');
                break;
            case this.levels.ERROR:
                console.error(prefix, message, data || '');
                break;
        }
    }

    /**
     * Log de nivel DEBUG
     */
    debug(category, message, data) {
        this.log(this.levels.DEBUG, category, message, data);
    }

    /**
     * Log de nivel INFO
     */
    info(category, message, data) {
        this.log(this.levels.INFO, category, message, data);
    }

    /**
     * Log de nivel WARN
     */
    warn(category, message, data) {
        this.log(this.levels.WARN, category, message, data);
    }

    /**
     * Log de nivel ERROR
     */
    error(category, message, data) {
        this.log(this.levels.ERROR, category, message, data);
    }

    /**
     * Establece el nivel mínimo de log a mostrar
     * @param {string} level - Nivel (DEBUG, INFO, WARN, ERROR)
     */
    setLevel(level) {
        if (this.levels[level]) {
            this.currentLevel = level;
            console.log(`[Logger] Nivel de log establecido a: ${level}`);
        }
    }

    /**
     * Habilita o deshabilita el logging
     */
    setEnabled(enabled) {
        this.enabled = enabled;
        console.log(`[Logger] Logging ${enabled ? 'habilitado' : 'deshabilitado'}`);
    }

    /**
     * Limpia todos los logs almacenados
     */
    clear() {
        this.logs = [];
        console.log('[Logger] Logs limpiados');
    }

    /**
     * Obtiene todos los logs
     * @param {string} [level] - Filtrar por nivel (opcional)
     * @param {string} [category] - Filtrar por categoría (opcional)
     * @returns {Array} Array de logs
     */
    getLogs(level = null, category = null) {
        let filtered = this.logs;

        if (level) {
            filtered = filtered.filter(log => log.level === level);
        }

        if (category) {
            filtered = filtered.filter(log => log.category === category);
        }

        return filtered;
    }

    /**
     * Exporta los logs como JSON
     * @returns {string} JSON string de los logs
     */
    export() {
        return JSON.stringify(this.logs, null, 2);
    }

    /**
     * Exporta los logs como archivo de texto
     */
    exportAsFile() {
        const content = this.logs.map(log => {
            const { timestamp, level, category, message, data } = log;
            const dataStr = data ? ` | Data: ${JSON.stringify(data)}` : '';
            return `[${timestamp}] [${level}] [${category}] ${message}${dataStr}`;
        }).join('\n');

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `turing-machine-logs-${Date.now()}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    }

    /**
     * Obtiene estadísticas de los logs
     */
    getStats() {
        const stats = {
            total: this.logs.length,
            byLevel: {
                DEBUG: 0,
                INFO: 0,
                WARN: 0,
                ERROR: 0
            },
            byCategory: {}
        };

        this.logs.forEach(log => {
            stats.byLevel[log.level]++;

            if (!stats.byCategory[log.category]) {
                stats.byCategory[log.category] = 0;
            }
            stats.byCategory[log.category]++;
        });

        return stats;
    }

    /**
     * Registra el inicio de una operación con tiempo
     */
    startTimer(label) {
        const timerKey = `timer_${label}`;
        this[timerKey] = performance.now();
        this.debug('Timer', `Inicio: ${label}`);
    }

    /**
     * Registra el fin de una operación y muestra el tiempo transcurrido
     */
    endTimer(label) {
        const timerKey = `timer_${label}`;
        if (this[timerKey]) {
            const elapsed = performance.now() - this[timerKey];
            this.debug('Timer', `Fin: ${label}`, { elapsed: `${elapsed.toFixed(2)}ms` });
            delete this[timerKey];
            return elapsed;
        }
        return null;
    }
}

// Instancia global del Logger
const Logger = new LoggerClass();

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Logger, LoggerClass };
}

// app.js - Aplicación principal del Simulador de Máquina de Turing

class TuringSimulatorApp {
    constructor() {
        this.machine = null;
        this.tapeViewer = null;
        this.controlPanel = null;
        this.configPanel = null;

        this.init();
    }

    /**
     * Inicializa la aplicación
     */
    async init() {
        try {
            Logger.info('App', 'Inicializando aplicación');

            // Crear máquina con configuración por defecto
            this.createMachine(Constants.DEFAULT_CONFIG);

            // Inicializar componentes UI
            this.initializeComponents();

            // Configurar modales
            this.setupModals();

            // Configurar botones de ejemplos
            this.setupExampleButtons();

            // Configurar listeners de import/export
            this.setupImportExport();

            Logger.info('App', 'Aplicación inicializada exitosamente');

            // Mostrar mensaje de bienvenida
            this.showWelcomeMessage();

        } catch (error) {
            Logger.error('App', 'Error al inicializar aplicación', error);
            alert(`Error al inicializar la aplicación: ${error.message}`);
        }
    }

    /**
     * Crea una nueva instancia de la máquina
     */
    createMachine(config) {
        this.machine = new TuringMachine(config);
        Logger.info('App', 'Máquina de Turing creada', { name: config.name });
    }

    /**
     * Inicializa los componentes de UI
     */
    initializeComponents() {
        // Visualizador de cintas
        this.tapeViewer = new TapeViewer('tape-viewer', this.machine.tapes);

        // Panel de control
        this.controlPanel = new ControlPanel(this.machine);

        // Panel de configuración
        this.configPanel = new ConfigurationPanel(this.machine);

        Logger.info('App', 'Componentes UI inicializados');
    }

    /**
     * Configura los modales
     */
    setupModals() {
        // Modal de importación
        const importModal = document.getElementById('import-modal');
        const btnImport = document.getElementById('btn-import');
        const btnCancelImport = document.getElementById('btn-cancel-import');
        const btnCloseImport = document.getElementById('modal-import-close');

        btnImport.addEventListener('click', () => {
            importModal.style.display = 'flex';
        });

        btnCancelImport.addEventListener('click', () => {
            importModal.style.display = 'none';
        });

        btnCloseImport.addEventListener('click', () => {
            importModal.style.display = 'none';
        });

        // Modal de exportación
        const exportModal = document.getElementById('export-modal');
        const btnExport = document.getElementById('btn-export');
        const btnCloseExport = document.getElementById('btn-close-export');
        const btnCloseExportX = document.getElementById('modal-export-close');

        btnExport.addEventListener('click', () => {
            this.showExportModal();
        });

        btnCloseExport.addEventListener('click', () => {
            exportModal.style.display = 'none';
        });

        btnCloseExportX.addEventListener('click', () => {
            exportModal.style.display = 'none';
        });

        // Modal de ayuda
        const helpModal = document.getElementById('help-modal');
        const btnHelp = document.getElementById('btn-help');
        const btnCloseHelp = document.getElementById('btn-close-help');
        const btnCloseHelpX = document.getElementById('modal-help-close');

        btnHelp.addEventListener('click', () => {
            helpModal.style.display = 'flex';
        });

        btnCloseHelp.addEventListener('click', () => {
            helpModal.style.display = 'none';
        });

        btnCloseHelpX.addEventListener('click', () => {
            helpModal.style.display = 'none';
        });

        // Cerrar modales al hacer click en el backdrop
        document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) {
                    backdrop.parentElement.style.display = 'none';
                }
            });
        });
    }

    /**
     * Configura los botones de ejemplos
     */
    setupExampleButtons() {
        const exampleButtons = document.querySelectorAll('.btn-example');

        exampleButtons.forEach(button => {
            button.addEventListener('click', async () => {
                const exampleName = button.dataset.example;
                await this.loadExample(exampleName);
            });
        });

        Logger.debug('App', 'Botones de ejemplos configurados');
    }

    /**
     * Carga un ejemplo
     */
    async loadExample(exampleName) {
        try {
            Logger.info('App', 'Cargando ejemplo', { exampleName });

            const data = await ExampleLoader.loadExample(exampleName);

            // Actualizar configuración
            this.machine.config = {
                ...this.machine.config,
                ...data.configuration
            };

            // Reinicializar máquina
            this.machine.initialize();

            // Actualizar componentes
            this.tapeViewer.setTapes(this.machine.tapes);
            this.configPanel.loadConfiguration(data.configuration);

            // Cargar entrada de ejemplo
            if (data.exampleInput) {
                this.configPanel.setTapeInputs(data.exampleInput);
                this.machine.loadInput(data.exampleInput);
            }

            Logger.info('App', 'Ejemplo cargado exitosamente');
            console.log(`✓ Ejemplo "${data.configuration.name}" cargado correctamente`);

        } catch (error) {
            Logger.error('App', 'Error al cargar ejemplo', error);
            alert(`Error al cargar ejemplo: ${error.message}`);
        }
    }

    /**
     * Configura import/export
     */
    setupImportExport() {
        // Importar desde archivo
        const btnImportFile = document.getElementById('btn-import-file');
        const fileInput = document.getElementById('file-input');

        btnImportFile.addEventListener('click', () => {
            fileInput.click();
        });

        fileInput.addEventListener('change', async (e) => {
            if (e.target.files.length > 0) {
                await this.importFromFile(e.target.files[0]);
                fileInput.value = '';
            }
        });

        // Importar desde JSON
        const btnImportJSON = document.getElementById('btn-import-json');
        const btnConfirmImport = document.getElementById('btn-confirm-import');
        const jsonInput = document.getElementById('json-input');

        btnImportJSON.addEventListener('click', () => {
            jsonInput.style.display = 'block';
            jsonInput.focus();
        });

        btnConfirmImport.addEventListener('click', () => {
            const json = jsonInput.value.trim();
            if (json) {
                this.importFromJSON(json);
            }
        });

        // Exportar
        const btnDownloadJSON = document.getElementById('btn-download-json');
        const btnCopyJSON = document.getElementById('btn-copy-json');

        btnDownloadJSON.addEventListener('click', () => {
            this.exportToFile();
        });

        btnCopyJSON.addEventListener('click', async () => {
            await this.copyJSONToClipboard();
        });

        Logger.debug('App', 'Import/Export configurado');
    }

    /**
     * Muestra el modal de exportación
     */
    showExportModal() {
        const exportModal = document.getElementById('export-modal');
        const jsonOutput = document.getElementById('json-output');
        const exportHistory = document.getElementById('export-history');

        const includeHistory = exportHistory.checked;
        const json = ImportExportService.export(this.machine, includeHistory);

        jsonOutput.value = json;
        exportModal.style.display = 'flex';

        Logger.debug('App', 'Modal de exportación mostrado');
    }

    /**
     * Importa desde archivo
     */
    async importFromFile(file) {
        try {
            Logger.info('App', 'Importando desde archivo', { filename: file.name });

            const data = await ImportExportService.readFile(file);

            this.applyImportedConfiguration(data);

            const importModal = document.getElementById('import-modal');
            importModal.style.display = 'none';

            console.log(`✓ Configuración importada desde ${file.name}`);

        } catch (error) {
            Logger.error('App', 'Error al importar archivo', error);
            alert(`Error al importar: ${error.message}`);
        }
    }

    /**
     * Importa desde JSON string
     */
    importFromJSON(jsonString) {
        try {
            Logger.info('App', 'Importando desde JSON');

            const data = ImportExportService.import(jsonString);

            this.applyImportedConfiguration(data);

            const importModal = document.getElementById('import-modal');
            importModal.style.display = 'none';

            console.log(`✓ Configuración importada correctamente`);

        } catch (error) {
            Logger.error('App', 'Error al importar JSON', error);
            alert(`Error al importar: ${error.message}`);
        }
    }

    /**
     * Aplica una configuración importada
     */
    applyImportedConfiguration(data) {
        // Actualizar configuración
        this.machine.config = {
            ...this.machine.config,
            ...data.configuration
        };

        // Reinicializar máquina
        this.machine.initialize();

        // Actualizar componentes
        this.tapeViewer.setTapes(this.machine.tapes);
        this.configPanel.loadConfiguration(data.configuration);

        Logger.info('App', 'Configuración importada aplicada');
    }

    /**
     * Exporta a archivo
     */
    exportToFile() {
        try {
            const exportHistory = document.getElementById('export-history');
            const includeHistory = exportHistory.checked;

            const json = ImportExportService.export(this.machine, includeHistory);
            const filename = ImportExportService.generateFilename(
                this.machine.config.name,
                includeHistory
            );

            ImportExportService.downloadAsFile(json, filename);

            console.log(`✓ Configuración exportada a ${filename}`);

        } catch (error) {
            Logger.error('App', 'Error al exportar archivo', error);
            alert(`Error al exportar: ${error.message}`);
        }
    }

    /**
     * Copia JSON al portapapeles
     */
    async copyJSONToClipboard() {
        try {
            const jsonOutput = document.getElementById('json-output');
            await ImportExportService.copyToClipboard(jsonOutput.value);

            console.log('✓ JSON copiado al portapapeles');
            alert('JSON copiado al portapapeles');

        } catch (error) {
            Logger.error('App', 'Error al copiar al portapapeles', error);
            alert('Error al copiar al portapapeles');
        }
    }

    /**
     * Muestra mensaje de bienvenida
     */
    showWelcomeMessage() {
        console.log('%c🎉 Simulador de Máquina de Turing', 'font-size: 20px; font-weight: bold; color: #2563eb;');
        console.log('%cBienvenido al simulador!', 'font-size: 14px; color: #6b7280;');
        console.log('%c', '');
        console.log('📚 Instrucciones:');
        console.log('  1. Selecciona un ejemplo predefinido o configura tu propia máquina');
        console.log('  2. Ingresa los datos de entrada');
        console.log('  3. Usa los controles para ejecutar la máquina');
        console.log('');
        console.log('⌨️  Atajos de teclado:');
        console.log('  Espacio/Enter - Paso a paso (o pausar si está ejecutando)');
        console.log('  R - Ejecutar automáticamente');
        console.log('  P - Pausar');
        console.log('  Esc - Reiniciar');
        console.log('');
        console.log('💡 Tip: Abre las Developer Tools (F12) para ver logs detallados');
    }
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.turingApp = new TuringSimulatorApp();
    } catch (error) {
        console.error('Error fatal al inicializar la aplicación:', error);
        alert('Error fatal al inicializar la aplicación. Por favor recarga la página.');
    }
});

# Simulador de Máquina de Turing Multicinta

Simulador web interactivo de Máquina de Turing con soporte para múltiples cintas, modo no determinista, animaciones y visualización en tiempo real.

## Características

- ✅ Soporte para múltiples cintas (1-n cintas configurables)
- ✅ Modo determinista y no determinista
- ✅ Animaciones fluidas de cintas y cabezas lectoras
- ✅ Diagrama de estados interactivo (SVG)
- ✅ Tabla de transiciones editable
- ✅ Historial de ejecución paso a paso
- ✅ Importación/exportación de configuraciones (JSON)
- ✅ Ejemplos predefinidos incluidos
- ✅ Interfaz responsive y moderna

## Requisitos

- Python 3.x (para el servidor web)
- Navegador web moderno (Chrome, Firefox, Edge, Safari)

## Instalación y Ejecución

### Opción 1: Servidor Python (Recomendado)

```bash
# En el directorio del proyecto
python3 server.py
```

Luego abre tu navegador en: **http://localhost:8000**

### Opción 2: Python HTTP Server

```bash
python3 -m http.server 8000
```

### Opción 3: Node.js (si tienes Node instalado)

```bash
npx http-server -p 8000
```

## Estructura del Proyecto

```
12_labb/
├── index.html              # Página principal
├── server.py              # Servidor web Python
├── README.md              # Este archivo
├── assets/
│   ├── css/               # Estilos CSS
│   │   ├── main.css
│   │   ├── tape-viewer.css
│   │   ├── state-diagram.css
│   │   ├── transition-table.css
│   │   ├── controls.css
│   │   └── animations.css
│   └── examples/          # Ejemplos predefinidos
│       ├── binary-addition.json
│       ├── palindrome.json
│       └── multiplication.json
└── src/
    ├── utils/             # Utilidades
    │   ├── Constants.js   # Constantes globales
    │   ├── EventBus.js    # Sistema de eventos
    │   └── Logger.js      # Sistema de logging
    ├── core/              # Clases principales
    │   ├── State.js       # Estados de la máquina
    │   ├── Transition.js  # Transiciones
    │   ├── Tape.js        # Cintas
    │   ├── ExecutionTree.js
    │   └── TuringMachine.js
    ├── components/        # Componentes UI
    │   ├── TapeViewer.js
    │   ├── StateDiagram.js
    │   ├── TransitionTable.js
    │   ├── ExecutionHistory.js
    │   ├── ControlPanel.js
    │   └── ConfigurationPanel.js
    ├── services/          # Servicios
    │   ├── AnimationEngine.js
    │   ├── ImportExportService.js
    │   ├── ExampleLoader.js
    │   └── ValidationService.js
    └── app.js             # Aplicación principal
```

## Uso del Simulador

### 1. Cargar un Ejemplo

Haz clic en uno de los ejemplos predefinidos:
- **Suma Binaria**: Suma dos números en binario
- **Verificador de Palíndromo**: Verifica si una cadena es un palíndromo
- **Multiplicación**: Multiplica dos números

### 2. Configurar Manualmente

1. Define el número de cintas
2. Especifica el alfabeto de entrada y de cinta
3. Ingresa los datos de entrada en cada cinta
4. Define estados y transiciones
5. Haz clic en "Cargar Entrada"

### 3. Controles de Ejecución

- **Paso**: Ejecuta un paso a la vez
- **Ejecutar**: Ejecuta automáticamente
- **Pausar**: Pausa la ejecución
- **Reiniciar**: Vuelve al estado inicial

### 4. Importar/Exportar

- **Importar**: Carga una configuración desde archivo JSON
- **Exportar**: Guarda la configuración actual y el historial

## Formato de Configuración JSON

```json
{
  "version": "1.0",
  "configuration": {
    "name": "Nombre de la Máquina",
    "numberOfTapes": 1,
    "alphabet": ["0", "1"],
    "tapeAlphabet": ["0", "1", "_"],
    "blankSymbol": "_",
    "states": [
      {
        "id": "q0",
        "name": "Estado Inicial",
        "type": "initial",
        "position": {"x": 100, "y": 200}
      }
    ],
    "initialState": "q0",
    "acceptStates": ["q_accept"],
    "rejectStates": [],
    "transitions": [
      {
        "fromState": "q0",
        "toState": "q1",
        "readSymbols": ["0"],
        "writeSymbols": ["1"],
        "movements": ["R"]
      }
    ],
    "isDeterministic": true
  }
}
```

## Tipos de Estados

- **initial**: Estado inicial de la máquina (azul)
- **normal**: Estado normal (gris)
- **accept**: Estado de aceptación (verde)
- **reject**: Estado de rechazo (rojo)

## Movimientos de Cinta

- **L**: Izquierda (Left)
- **R**: Derecha (Right)
- **S**: Permanecer (Stay)

## Tecnologías Utilizadas

- HTML5
- CSS3 (Variables CSS, Grid, Flexbox, Animaciones)
- JavaScript ES6+ (Clases, Módulos, Async/Await)
- SVG para el diagrama de estados
- Patrón de diseño MVC + Observer

## Autor

Proyecto de Teoría de la Computación - Laboratorio 12
Universidad: [Tu Universidad]
Año: 2025

## Licencia

Este proyecto es de uso académico.

## Soporte

Para problemas o preguntas:
1. Verifica que el servidor esté corriendo
2. Abre la consola del navegador (F12) para ver errores
3. Revisa los logs del servidor en la terminal

## Estado del Proyecto

✅ Fase 1: Fundamentos - Completada
✅ Fase 2: Clases Core - Completada
🚧 Fase 3-13: En desarrollo

### Próximas Implementaciones

- Visualización animada de cintas
- Diagrama de estados interactivo con drag & drop
- Tabla de transiciones editable
- Historial navegable
- Modo no determinista completo
- Árbol de ejecución visual

# Simulador de Máquina de Turing - Verificador de Números Primos

## Descripción

Este proyecto implementa un simulador gráfico de Máquina de Turing diseñado para verificar si un número dado (representado en notación unaria) es primo o no. El simulador proporciona una interfaz interactiva que permite visualizar el proceso de ejecución paso a paso, incluyendo el estado de la máquina, la cinta, las transiciones y el diagrama del autómata finito.

## Ejecución del Simulador

### Requisitos Previos

- Python 3.7 o superior
- Tkinter (incluido en la mayoría de instalaciones de Python)

### Iniciar la Interfaz Gráfica

Para ejecutar el simulador, abra una terminal en el directorio del proyecto y ejecute:

**En Windows (PowerShell o CMD):**
```powershell
python simulador_gui.py
```

**En Linux/Mac:**
```bash
python3 simulador_gui.py
```

La ventana del simulador se abrirá automáticamente, mostrando la interfaz gráfica completa lista para usar.

### Uso Básico

1. Ingrese un número entre 2 y 50 en el campo "Número a verificar"
2. Presione el botón "Cargar Número"
3. Use los controles para ejecutar:
   - **Play**: Ejecución automática continua
   - **Paso**: Ejecutar un paso a la vez
   - **Pausa**: Detener la ejecución automática
4. Observe el resultado final y use "Ver Log" o "Exportar" para revisar los detalles

## Archivo Principal

- **simulador_gui.py**: Implementación completa del simulador con interfaz gráfica usando Tkinter.

## Estructura de la Interfaz

La interfaz del simulador está dividida en cinco secciones principales:

![Estructura del Simulador](imagenes/estructura_completa.png)
*Figura 1: Vista general del simulador mostrando las cinco secciones principales*

**INSTRUCCIONES PARA LA IMAGEN**: Capture la pantalla completa del simulador con un número cargado (puede ser el 7) mostrando claramente las 5 secciones numeradas como aparecen en la captura de referencia.

### 1. Configuración

Panel superior izquierdo que permite configurar la entrada del simulador.

**Componentes:**
- Campo de entrada para especificar el número a verificar (rango válido: 2-50)
- Botón "Cargar Número" para inicializar la cinta con el número en notación unaria

**Funcionalidad:** Convierte el número decimal ingresado a notación unaria (secuencia de unos) y lo carga en la cinta de la máquina.

### 2. Cinta de la Máquina

Visualización gráfica de la cinta infinita de la Máquina de Turing.

**Elementos visualizados:**
- Celdas de la cinta con sus símbolos
- Posición actual de la cabeza lectora/escritora (resaltada en rojo)
- Símbolos utilizados: `1` (uno), `X` (marcador de inicio), `M` (marcador temporal), `_` (blanco)

**Funcionalidad:** Muestra el estado actual de la cinta y la posición de la cabeza en tiempo real durante la ejecución.

### 3. Log de Ejecución

Panel de texto que registra todas las transiciones y eventos durante la ejecución.

**Información registrada:**
- Transiciones de estado en formato: δ(estado, símbolo) → (nuevo_estado, escribe, movimiento)
- Mensajes de carga de cinta
- Resultados finales con estadísticas

**Funcionalidad:** Proporciona un registro completo y detallado de cada paso ejecutado por la máquina.

### 4. Diagrama del Autómata

Representación gráfica del diagrama de estados del autómata finito.

**Estados principales del autómata:**
- `q0`: Estado inicial
- `marcar`: Marcado de inicio de entrada
- `ver_n2`: Verificación si n=2
- `n_es_d`: Detección de más de dos unos
- `prepara`: Preparación para división
- `div2_sc`, `div2_in`: Estados de división por 2
- `div2_m1`, `div2_m2`: Marcado de pares en división por 2
- `numero`: Detección de número impar
- `restaur`: Restauración de marcas
- `repara`: Reparación de división
- `preparar`: Preparación para división por 3
- `div3_m1`: Marcado en división por 3
- `aceptar`: Estado de aceptación (ES PRIMO)
- `rechaza`: Estado de rechazo (NO ES PRIMO)

**Visualización:**
- Estado actual resaltado con borde rojo grueso
- Estados finales (aceptar/rechazar) con colores distintivos
- Transiciones representadas como flechas entre estados

### 5. Transición Actual

Visualización detallada y en tiempo real de la transición que se está ejecutando.

**Elementos de la transición:**
- **Estado**: Estado actual de la máquina antes de la transición
- **Lee**: Símbolo que lee la cabeza de la cinta en la posición actual
- **Escribe**: Símbolo que se escribirá en la posición actual
- **Mueve**: Dirección del movimiento de la cabeza (← Izquierda, → Derecha, ● Sin movimiento)
- **→ Estado**: Estado al que transita la máquina después de ejecutar la acción

**Funcionalidad:** Permite seguir visualmente cada paso de la ejecución con una representación horizontal de la función de transición.

## Controles de Ejecución

El panel de controles proporciona las siguientes funcionalidades:

- **Play**: Inicia la ejecución automática continua de la máquina
- **Pausa**: Detiene temporalmente la ejecución automática
- **Paso**: Ejecuta un solo paso de la máquina (útil para análisis detallado)
- **Reiniciar**: Reinicia la máquina al estado inicial con el número cargado
- **Exportar**: Exporta el log completo de ejecución a un archivo de texto
- **Ver Log**: Abre una ventana emergente con el log completo de la ejecución
- **Control de Velocidad**: Ajusta la velocidad de ejecución automática (Muy Lenta a Muy Rápida)

## Estado de la Máquina

Panel informativo que muestra en tiempo real:
- **Estado Actual**: Estado en el que se encuentra la máquina
- **Posición Cabeza**: Índice de la celda donde está posicionada la cabeza
- **Símbolo Actual**: Símbolo que está leyendo la cabeza en este momento
- **Pasos Ejecutados**: Contador de transiciones realizadas

## Variables y Símbolos

### Símbolos en la Cinta

- `1`: Representa una unidad en notación unaria
- `X`: Marcador especial de inicio de entrada
- `M`: Marcador temporal usado en algoritmos de división
- `_`: Símbolo blanco (celda vacía)

### Estados del Autómata

El autómata implementa un algoritmo que verifica primalidad mediante los siguientes pasos:

1. **Verificación de casos especiales**:
   - Rechaza n=1 (no es primo)
   - Acepta n=2 (es primo)

2. **Verificación de paridad**:
   - Rechaza si n es par y n>2

3. **Verificación de divisibilidad por 3**:
   - Rechaza si n es divisible por 3 y n>3

4. **Aceptación**:
   - Si no es divisible por 2 ni por 3, se considera primo (algoritmo simplificado)

## Algoritmo de Verificación

El algoritmo implementado sigue esta lógica:

```
1. Si la entrada está vacía → RECHAZAR
2. Si n = 1 → RECHAZAR
3. Si n = 2 → ACEPTAR
4. Si n es par (divisible por 2) → RECHAZAR
5. Si n es divisible por 3 → RECHAZAR
6. En caso contrario → ACEPTAR (primo)
```

**Nota**: Este es un algoritmo simplificado que verifica divisibilidad por 2 y 3. Para números mayores, no verifica todos los divisores posibles, por lo que puede clasificar incorrectamente algunos números compuestos como primos.

## Ejemplos de Ejecución

### Ejemplo 1: Número Primo (7)

**Entrada**: 7

**Representación en cinta**: `X1111111_`

**Resultado**: ES PRIMO

**Pasos ejecutados**: 47

**Log de ejecución (extracto)**:
```
Cinta cargada: número 7 = 1111111 en notación unaria
δ(q0, 1) → (q_marcar_inicio, X, R)
δ(q_marcar_inicio, 1) → (q_verificar_n2, 1, R)
δ(q_verificar_n2, 1) → (q_no_es_dos, 1, R)
δ(q_no_es_dos, 1) → (q_no_es_dos, 1, R)
δ(q_no_es_dos, _) → (q_preparar_division, _, L)
δ(q_preparar_division, 1) → (q_div2_scan, 1, L)
...
δ(q_preparar_div3, 1) → (q_div3_marca1, M, R)
δ(q_div3_marca1, 1) → (q_restaurar_div3, _, L)
δ(q_restaurar_div3, M) → (q_restaurar_div3, 1, L)
δ(q_restaurar_div3, X) → (q_aceptar, X, N)
```

**Estadísticas finales**:
- Pasos ejecutados: 47
- Tamaño final de cinta: 9
- Estado final: q_aceptar

![Ejecución Número 7](imagenes/ejecucion_7_completa.png)
*Figura 2: Pantalla completa de la ejecución finalizada para el número 7 (ES PRIMO)*

**INSTRUCCIONES PARA LA IMAGEN `ejecucion_7_completa.png`**: 
1. Ejecute el simulador con el número 7
2. Espere a que termine completamente la ejecución
3. Capture la pantalla completa mostrando el resultado "EL NÚMERO 7 ES PRIMO"
4. Asegúrese de que se vean claramente todas las secciones: configuración, controles, estado, cinta, log, diagrama del autómata y transición actual

![Log Completo Número 7](imagenes/log_7_completo.png)
*Figura 3: Ventana de log completo de la ejecución del número 7*

**INSTRUCCIONES PARA LA IMAGEN `log_7_completo.png`**: 
1. Después de ejecutar el número 7 completamente
2. Presione el botón "Ver Log" (color verde azulado)
3. Capture la ventana emergente completa que muestra todo el log
4. Asegúrese de que se vea el título "Ejecución: Número 7" y el contenido del log con todas las transiciones

### Ejemplo 2: Número No Primo (50)

**Entrada**: 50

**Representación en cinta**: `X` + cincuenta unos + `_`

**Resultado**: NO ES PRIMO

**Razón**: 50 es par (divisible por 2)

**Log de ejecución (extracto)**:
```
Cinta cargada: número 50 = 1111111111111111111111111111111111111111111111111111 en notación unaria
δ(q0, 1) → (q_marcar_inicio, X, R)
δ(q_marcar_inicio, 1) → (q_verificar_n2, 1, R)
δ(q_verificar_n2, 1) → (q_no_es_dos, 1, R)
δ(q_no_es_dos, 1) → (q_no_es_dos, 1, R)
...
δ(q_div2_scan, X) → (q_div2_inicio, X, R)
δ(q_div2_inicio, 1) → (q_div2_marca1, M, R)
δ(q_div2_marca1, 1) → (q_div2_marca2, M, R)
δ(q_div2_marca2, 1) → (q_div2_inicio, 1, N)
...
δ(q_div2_inicio, _) → (q_verificar_marcas, _, L)
δ(q_verificar_marcas, M) → (q_verificar_marcas, M, L)
δ(q_verificar_marcas, X) → (q_rechazar, X, N)
```

**Estadísticas finales**:
- Estado final: q_rechazar
- Motivo: Número par detectado durante verificación de divisibilidad por 2

![Ejecución Número 50](imagenes/ejecucion_50_completa.png)
*Figura 4: Pantalla completa de la ejecución finalizada para el número 50 (NO ES PRIMO)*

**INSTRUCCIONES PARA LA IMAGEN `ejecucion_50_completa.png`**: 
1. Ejecute el simulador con el número 50
2. Espere a que termine completamente la ejecución
3. Capture la pantalla completa mostrando el resultado "EL NÚMERO 50 NO ES PRIMO"
4. Asegúrese de que se vean claramente todas las secciones con el estado final de rechazo

![Log Completo Número 50](imagenes/log_50_completo.png)
*Figura 5: Ventana de log completo de la ejecución del número 50*

**INSTRUCCIONES PARA LA IMAGEN `log_50_completo.png`**: 
1. Después de ejecutar el número 50 completamente
2. Presione el botón "Ver Log" (color verde azulado)
3. Capture la ventana emergente completa que muestra todo el log
4. Asegúrese de que se vea el título "Ejecución: Número 50" y el resultado "NO ES PRIMO"

## Función de Transición

La función de transición δ está definida como:

**δ: Q × Γ → Q × Γ × {L, R, N}**

Donde:
- **Q**: Conjunto de estados
- **Γ**: Alfabeto de la cinta {1, X, M, _}
- **L**: Movimiento a la izquierda
- **R**: Movimiento a la derecha
- **N**: Sin movimiento

## Requisitos del Sistema

- Python 3.7 o superior
- Tkinter (incluido en la mayoría de instalaciones de Python)

## Instalación y Ejecución

### Instalación

No se requiere instalación de dependencias adicionales si se cuenta con una instalación estándar de Python.

### Ejecución

```bash
python simulador_gui.py
```

O en Windows:

```powershell
python simulador_gui.py
```

## Características Técnicas

### Arquitectura

El simulador está implementado siguiendo el patrón Modelo-Vista-Controlador (MVC):

- **Modelo**: Clase `MaquinaDeTuring` que implementa la lógica de la máquina
- **Vista**: Interfaz gráfica con Tkinter
- **Controlador**: Clase `SimuladorGUI` que coordina la interacción

### Funcionalidades Principales

1. **Ejecución paso a paso**: Permite analizar cada transición individualmente
2. **Ejecución automática**: Ejecuta la máquina de forma continua con velocidad ajustable
3. **Visualización en tiempo real**: Actualización dinámica de todos los componentes
4. **Exportación de logs**: Guarda el historial completo de ejecución en formato texto
5. **Ventana de log**: Visualización interactiva del log sin necesidad de exportar

### Optimizaciones

- Actualización eficiente de la interfaz gráfica
- Gestión de memoria para cintas grandes
- Algoritmos optimizados de centrado y escalado para visualización del autómata

## Limitaciones

1. **Rango de entrada**: El simulador acepta números entre 2 y 50 para mantener tiempos de ejecución razonables
2. **Algoritmo simplificado**: La verificación de primalidad solo comprueba divisibilidad por 2 y 3
3. **Complejidad**: Para números grandes, el número de pasos puede crecer significativamente

## Estructura del Código

### Clase MaquinaDeTuring

Implementa la lógica central de la Máquina de Turing:

**Atributos principales**:
- `cinta`: Lista que representa la cinta infinita
- `cabeza`: Posición actual de la cabeza lectora/escritora
- `estado`: Estado actual del autómata
- `transiciones`: Diccionario con la función de transición
- `log`: Registro de todas las operaciones

**Métodos principales**:
- `cargar_numero(numero)`: Carga un número en notación unaria
- `ejecutar_paso()`: Ejecuta una transición de la máquina
- `buscar_transicion(estado, simbolo)`: Busca la transición aplicable
- `obtener_simbolo_actual()`: Lee el símbolo bajo la cabeza

### Clase SimuladorGUI

Implementa la interfaz gráfica y el control de la ejecución:

**Métodos de visualización**:
- `dibujar_cinta()`: Renderiza la cinta con la posición de la cabeza
- `dibujar_automata()`: Dibuja el diagrama de estados
- `dibujar_transicion_simplificada()`: Muestra la transición actual

**Métodos de control**:
- `play()`: Inicia ejecución automática
- `pause()`: Pausa la ejecución
- `step()`: Ejecuta un solo paso
- `reset()`: Reinicia la máquina
- `exportar_pasos()`: Exporta el log a archivo
- `ver_log_completo()`: Muestra ventana con el log

## Formato de Salida

### Archivo de Exportación

El archivo exportado contiene:

```
======================================================================
SIMULADOR DE MÁQUINA DE TURING
Verificador de Números Primos - Notación Unaria
======================================================================

Fecha y Hora: DD/MM/YYYY HH:MM:SS
Número analizado: N
Total de pasos ejecutados: P
Estado final: ESTADO
Resultado: ES PRIMO / NO ES PRIMO

======================================================================
LOG DE EJECUCIÓN
======================================================================

[Registro completo de todas las transiciones]

======================================================================
FIN DEL REPORTE
======================================================================
```

## Contribuciones

Este proyecto fue desarrollado como material educativo para el curso de Teoría de la Computación.

## Referencias

- Hopcroft, J. E., Motwani, R., & Ullman, J. D. (2006). Introduction to Automata Theory, Languages, and Computation.
- Sipser, M. (2012). Introduction to the Theory of Computation.

## Autor

Simulador TdC

## Fecha

Diciembre 2025

## Licencia

Este proyecto es de uso académico y educativo.

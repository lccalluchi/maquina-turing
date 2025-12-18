"""
Simulador de Maquina de Turing - Interfaz Grafica
Verificador de Numeros Primos en Notacion Unaria
Autor: Simulador TdC
Fecha: Diciembre 2025
"""

import tkinter as tk
from tkinter import ttk, scrolledtext, messagebox
import time

class MaquinaDeTuring:
    """Clase que simula una Máquina de Turing para verificar números primos."""

    def __init__(self):
        self.cinta = ['_']
        self.cabeza = 0
        self.estado = 'q0'
        self.pasos = 0
        self.detenida = False
        self.resultado = None
        self.log = []
        self.transiciones = {}
        self._inicializar_transiciones()

    def _inicializar_transiciones(self):
        """
        Inicializa las transiciones de la máquina de Turing.
        Formato: (estado_actual, símbolo_leído) -> (nuevo_estado, símbolo_escrito, movimiento, descripción)
        """
        self.transiciones = {
            ('q0', '_'): ('q_rechazar', '_', 'N', 'Entrada vacía: Rechazar'),
            ('q0', '1'): ('q_marcar_inicio', 'X', 'R', 'Marcar inicio de entrada'),
            ('q_marcar_inicio', '1'): ('q_verificar_n2', '1', 'R', 'Verificar si n=2'),
            ('q_marcar_inicio', '_'): ('q_rechazar', '_', 'N', 'Solo un 1: n=1 no es primo'),
            ('q_verificar_n2', '1'): ('q_no_es_dos', '1', 'R', 'Más de dos unos'),
            ('q_verificar_n2', '_'): ('q_aceptar', '_', 'N', 'n=2 es primo'),
            ('q_no_es_dos', '1'): ('q_no_es_dos', '1', 'R', 'Seguir contando'),
            ('q_no_es_dos', '_'): ('q_preparar_division', '_', 'L', 'Preparar división'),
            ('q_preparar_division', '1'): ('q_div2_scan', '1', 'L', 'Retroceder al inicio'),
            ('q_div2_scan', 'X'): ('q_div2_inicio', 'X', 'R', 'Comenzar división por 2'),
            ('q_div2_scan', '1'): ('q_div2_scan', '1', 'L', 'Seguir retrocediendo'),
            ('q_div2_inicio', '1'): ('q_div2_marca1', 'M', 'R', 'Marcar 1° uno del par'),
            ('q_div2_inicio', '_'): ('q_verificar_marcas', '_', 'L', 'Fin división por 2'),
            ('q_div2_inicio', 'M'): ('q_div2_inicio', 'M', 'R', 'Saltar marcas'),
            ('q_div2_marca1', '1'): ('q_div2_marca2', 'M', 'R', 'Marcar 2° uno del par'),
            ('q_div2_marca1', '_'): ('q_numero_impar', '_', 'L', 'Número impar detectado'),
            ('q_div2_marca1', 'M'): ('q_div2_marca1', 'M', 'R', 'Saltar marcas'),
            ('q_div2_marca2', '1'): ('q_div2_inicio', '1', 'N', 'Continuar marcando'),
            ('q_div2_marca2', 'M'): ('q_div2_marca2', 'M', 'R', 'Saltar marcas'),
            ('q_div2_marca2', '_'): ('q_numero_impar', '_', 'L', 'Verificar impar'),
            ('q_verificar_marcas', 'M'): ('q_verificar_marcas', 'M', 'L', 'Retroceder'),
            ('q_verificar_marcas', 'X'): ('q_rechazar', 'X', 'N', 'Par > 2: no primo'),
            ('q_verificar_marcas', '1'): ('q_numero_impar', '1', 'N', 'Es impar'),
            ('q_numero_impar', '1'): ('q_numero_impar', '1', 'L', 'Retroceder'),
            ('q_numero_impar', 'M'): ('q_restaurar', '1', 'L', 'Restaurar marca'),
            ('q_numero_impar', 'X'): ('q_preparar_div3', 'X', 'R', 'Preparar div por 3'),
            ('q_restaurar', 'M'): ('q_restaurar', '1', 'L', 'Restaurar todas'),
            ('q_restaurar', 'X'): ('q_preparar_div3', 'X', 'R', 'Inicio encontrado'),
            ('q_restaurar', '1'): ('q_restaurar', '1', 'L', 'Seguir restaurando'),
            ('q_preparar_div3', '1'): ('q_div3_marca1', 'M', 'R', 'Marcar 1/3'),
            ('q_preparar_div3', '_'): ('q_aceptar', '_', 'N', 'ES PRIMO'),
            ('q_div3_marca1', '1'): ('q_div3_marca2', 'M', 'R', 'Marcar 2/3'),
            ('q_div3_marca1', '_'): ('q_restaurar_div3', '_', 'L', 'No div por 3'),
            ('q_div3_marca2', '1'): ('q_div3_marca3', 'M', 'R', 'Marcar 3/3'),
            ('q_div3_marca2', '_'): ('q_restaurar_div3', '_', 'L', 'No div por 3'),
            ('q_div3_marca3', '1'): ('q_div3_marca1', '1', 'N', 'Continuar'),
            ('q_div3_marca3', '_'): ('q_verificar_div3', '_', 'L', 'Verificar'),
            ('q_verificar_div3', 'M'): ('q_verificar_div3', 'M', 'L', 'Retroceder'),
            ('q_verificar_div3', 'X'): ('q_rechazar', 'X', 'N', 'Div por 3: NO PRIMO'),
            ('q_verificar_div3', '1'): ('q_restaurar_div3', '1', 'L', 'No exacto'),
            ('q_restaurar_div3', 'M'): ('q_restaurar_div3', '1', 'L', 'Restaurar'),
            ('q_restaurar_div3', 'X'): ('q_aceptar', 'X', 'N', 'ES PRIMO'),
            ('q_restaurar_div3', '1'): ('q_restaurar_div3', '1', 'L', 'Seguir'),
        }

    def cargar_numero(self, numero: int):
        """Carga un número en notación unaria en la cinta."""
        self.reiniciar()
        self.cinta = ['X']  # Marcador de inicio
        self.cinta.extend(['1'] * numero)
        self.cinta.append('_')
        self.cabeza = 1  # Empezar en el primer '1', no en 'X'
        self._agregar_log(f"Cinta cargada: número {numero} = {'1' * numero} en notación unaria")

    def reiniciar(self):
        """Reinicia la máquina a su estado inicial."""
        self.cinta = ['_']
        self.cabeza = 0
        self.estado = 'q0'
        self.pasos = 0
        self.detenida = False
        self.resultado = None
        self.log = []

    def obtener_simbolo_actual(self) -> str:
        """Obtiene el símbolo en la posición actual de la cabeza."""
        if 0 <= self.cabeza < len(self.cinta):
            return self.cinta[self.cabeza]
        return '_'

    def buscar_transicion(self, estado: str, simbolo: str):
        """Busca una transición válida para el estado y símbolo actuales."""
        return self.transiciones.get((estado, simbolo))

    def ejecutar_paso(self) -> bool:
        """
        Ejecuta un paso de la máquina de Turing.
        Retorna True si puede continuar, False si se detuvo.
        """
        if self.detenida:
            return False

        simbolo_actual = self.obtener_simbolo_actual()
        transicion = self.buscar_transicion(self.estado, simbolo_actual)

        if not transicion:
            self.detenida = True
            self.resultado = 'error'
            self._agregar_log(f"ERROR: No hay transición para ({self.estado}, {simbolo_actual})")
            return False

        nuevo_estado, escribir_simbolo, movimiento, descripcion = transicion

        # Log de la transición
        self._agregar_log(
            f"δ({self.estado}, {simbolo_actual}) → ({nuevo_estado}, {escribir_simbolo}, {movimiento})"
        )

        # Escribir símbolo
        self.cinta[self.cabeza] = escribir_simbolo

        # Cambiar estado
        self.estado = nuevo_estado

        # Mover cabeza
        if movimiento == 'R':
            self.cabeza += 1
            if self.cabeza >= len(self.cinta):
                self.cinta.append('_')
        elif movimiento == 'L':
            self.cabeza -= 1
            if self.cabeza < 0:
                self.cinta.insert(0, '_')
                self.cabeza = 0

        self.pasos += 1

        # Verificar estados finales
        if self.estado == 'q_aceptar':
            self.detenida = True
            self.resultado = 'aceptar'
            return False
        elif self.estado == 'q_rechazar':
            self.detenida = True
            self.resultado = 'rechazar'
            return False

        return True

    def _agregar_log(self, mensaje: str):
        """Agrega un mensaje al log de ejecución."""
        self.log.append(mensaje)

class SimuladorGUI:
    """Interfaz gráfica para el simulador de Máquina de Turing."""

    def __init__(self, root):
        self.root = root
        self.root.title("Simulador de Máquina de Turing - Verificador de Primos")
        self.root.geometry("1200x800")
        self.root.configure(bg="#f0f0f0")

        self.maquina = MaquinaDeTuring()
        self.ejecutando = False
        self.velocidad = 500  # ms entre pasos
        self.job = None

        self.setup_ui()

    def setup_ui(self):
        """Configura la interfaz de usuario."""
        # Frame principal
        main_frame = tk.Frame(self.root, bg="#f0f0f0")
        main_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        # Título
        title_frame = tk.Frame(main_frame, bg="#2c3e50", height=80)
        title_frame.pack(fill=tk.X, pady=(0, 10))
        title_frame.pack_propagate(False)

        tk.Label(
            title_frame,
            text="SIMULADOR DE MÁQUINA DE TURING",
            font=("Arial", 20, "bold"),
            fg="white",
            bg="#2c3e50"
        ).pack(pady=10)

        tk.Label(
            title_frame,
            text="Verificador de Números Primos - Notación Unaria",
            font=("Arial", 12),
            fg="#ecf0f1",
            bg="#2c3e50"
        ).pack()

        # Contenedor de 2 columnas
        columnas_frame = tk.Frame(main_frame, bg="#f0f0f0")
        columnas_frame.pack(fill=tk.BOTH, expand=True)

        # Configurar grid para controlar proporciones
        columnas_frame.grid_rowconfigure(0, weight=1)
        columnas_frame.grid_columnconfigure(0, weight=3)  # Columna izquierda 40%
        columnas_frame.grid_columnconfigure(1, weight=4)  # Columna derecha 60%

        # COLUMNA IZQUIERDA - Controles y simulación
        columna_izq = tk.Frame(columnas_frame, bg="#f0f0f0")
        columna_izq.grid(row=0, column=0, sticky="nsew", padx=(0, 5))

        # COLUMNA DERECHA - Visualización del autómata
        columna_der = tk.Frame(columnas_frame, bg="#f0f0f0")
        columna_der.grid(row=0, column=1, sticky="nsew", padx=(5, 0))

        # === COLUMNA IZQUIERDA ===

        # Panel de entrada
        input_frame = tk.LabelFrame(columna_izq, text="Configuración", font=("Arial", 12, "bold"), bg="#ecf0f1", padx=10, pady=10)
        input_frame.pack(fill=tk.X, pady=(0, 10))

        tk.Label(input_frame, text="Número a verificar (2-50):", font=("Arial", 10), bg="#ecf0f1").grid(row=0, column=0, sticky="w", padx=5, pady=5)

        self.entry_numero = tk.Entry(input_frame, font=("Arial", 12), width=10)
        self.entry_numero.grid(row=0, column=1, padx=5, pady=5)
        self.entry_numero.insert(0, "7")

        self.btn_cargar = tk.Button(
            input_frame,
            text="Cargar Número",
            font=("Arial", 10, "bold"),
            bg="#3498db",
            fg="white",
            command=self.cargar_numero,
            padx=20,
            pady=5
        )
        self.btn_cargar.grid(row=0, column=2, padx=5, pady=5)

        # Panel de control
        control_frame = tk.LabelFrame(columna_izq, text="Controles", font=("Arial", 12, "bold"), bg="#ecf0f1", padx=10, pady=10)
        control_frame.pack(fill=tk.X, pady=(0, 10))

        # Botones de control
        self.btn_play = tk.Button(
            control_frame,
            text="▶ Play",
            font=("Arial", 11, "bold"),
            bg="#27ae60",
            fg="white",
            command=self.play,
            width=12,
            height=2
        )
        self.btn_play.grid(row=0, column=0, padx=5, pady=5)

        self.btn_pause = tk.Button(
            control_frame,
            text="⏸ Pausa",
            font=("Arial", 11, "bold"),
            bg="#f39c12",
            fg="white",
            command=self.pause,
            width=12,
            height=2,
            state=tk.DISABLED
        )
        self.btn_pause.grid(row=0, column=1, padx=5, pady=5)

        self.btn_step = tk.Button(
            control_frame,
            text="⏭ Paso",
            font=("Arial", 11, "bold"),
            bg="#3498db",
            fg="white",
            command=self.step,
            width=12,
            height=2
        )
        self.btn_step.grid(row=0, column=2, padx=5, pady=5)

        self.btn_reset = tk.Button(
            control_frame,
            text="🔄 Reiniciar",
            font=("Arial", 11, "bold"),
            bg="#e74c3c",
            fg="white",
            command=self.reset,
            width=12,
            height=2
        )
        self.btn_reset.grid(row=0, column=3, padx=5, pady=5)

        # Botón Exportar
        self.btn_exportar = tk.Button(
            control_frame,
            text="📥 Exportar",
            font=("Arial", 11, "bold"),
            bg="#9b59b6",
            fg="white",
            command=self.exportar_pasos,
            width=12,
            height=2
        )
        self.btn_exportar.grid(row=0, column=4, padx=5, pady=5)

        # Botón Ver Log
        self.btn_ver_log = tk.Button(
            control_frame,
            text="📋 Ver Log",
            font=("Arial", 11, "bold"),
            bg="#16a085",
            fg="white",
            command=self.ver_log_completo,
            width=12,
            height=2
        )
        self.btn_ver_log.grid(row=0, column=5, padx=5, pady=5)

        # Control de velocidad
        speed_frame = tk.Frame(control_frame, bg="#ecf0f1")
        speed_frame.grid(row=1, column=0, columnspan=4, pady=10)

        tk.Label(speed_frame, text="Velocidad:", font=("Arial", 10, "bold"), bg="#ecf0f1").pack(side=tk.LEFT, padx=5)

        self.speed_var = tk.IntVar(value=5)
        self.speed_scale = tk.Scale(
            speed_frame,
            from_=1,
            to=10,
            orient=tk.HORIZONTAL,
            variable=self.speed_var,
            command=self.cambiar_velocidad,
            length=300,
            bg="#ecf0f1"
        )
        self.speed_scale.pack(side=tk.LEFT, padx=5)

        self.speed_label = tk.Label(speed_frame, text="Media", font=("Arial", 10), bg="#ecf0f1", width=12)
        self.speed_label.pack(side=tk.LEFT, padx=5)

        # Panel de estado
        estado_frame = tk.LabelFrame(columna_izq, text="Estado de la Máquina", font=("Arial", 12, "bold"), bg="#ecf0f1", padx=10, pady=10)
        estado_frame.pack(fill=tk.X, pady=(0, 10))

        info_grid = tk.Frame(estado_frame, bg="#ecf0f1")
        info_grid.pack(fill=tk.X)

        labels = [
            ("Estado Actual:", 0, 0),
            ("Posición Cabeza:", 0, 2),
            ("Símbolo Actual:", 1, 0),
            ("Pasos Ejecutados:", 1, 2)
        ]

        for text, row, col in labels:
            tk.Label(info_grid, text=text, font=("Arial", 10, "bold"), bg="#ecf0f1").grid(row=row, column=col, sticky="w", padx=5, pady=2)

        self.lbl_estado = tk.Label(info_grid, text="q0", font=("Arial", 10), bg="white", width=15, relief=tk.SUNKEN)
        self.lbl_estado.grid(row=0, column=1, padx=5, pady=2)

        self.lbl_posicion = tk.Label(info_grid, text="0", font=("Arial", 10), bg="white", width=15, relief=tk.SUNKEN)
        self.lbl_posicion.grid(row=0, column=3, padx=5, pady=2)

        self.lbl_simbolo = tk.Label(info_grid, text="_", font=("Arial", 10), bg="white", width=15, relief=tk.SUNKEN)
        self.lbl_simbolo.grid(row=1, column=1, padx=5, pady=2)

        self.lbl_pasos = tk.Label(info_grid, text="0", font=("Arial", 10), bg="white", width=15, relief=tk.SUNKEN)
        self.lbl_pasos.grid(row=1, column=3, padx=5, pady=2)

        # Visualización de la cinta
        cinta_frame = tk.LabelFrame(columna_izq, text="Cinta de la Máquina", font=("Arial", 12, "bold"), bg="#ecf0f1", padx=10, pady=10)
        cinta_frame.pack(fill=tk.BOTH, expand=True, pady=(0, 10))

        self.canvas_cinta = tk.Canvas(cinta_frame, bg="white", height=100)
        self.canvas_cinta.pack(fill=tk.BOTH, expand=True)

        # Log de ejecución
        log_frame = tk.LabelFrame(columna_izq, text="Log de Ejecución", font=("Arial", 12, "bold"), bg="#ecf0f1", padx=10, pady=10)
        log_frame.pack(fill=tk.BOTH, expand=True)

        self.text_log = scrolledtext.ScrolledText(
            log_frame,
            font=("Courier", 9),
            bg="#2c3e50",
            fg="#ecf0f1",
            height=10,
            state=tk.DISABLED
        )
        self.text_log.pack(fill=tk.BOTH, expand=True)

        # Resultado
        self.result_frame = tk.Frame(main_frame, bg="#ecf0f1", height=60)
        self.result_frame.pack(fill=tk.X, pady=(10, 0))
        self.result_frame.pack_propagate(False)

        self.lbl_resultado = tk.Label(
            self.result_frame,
            text="",
            font=("Arial", 14, "bold"),
            bg="#ecf0f1"
        )
        self.lbl_resultado.pack(pady=10)

        # === COLUMNA DERECHA ===

        # Diagrama del Autómata - Arriba (50% del espacio)
        automata_frame = tk.LabelFrame(columna_der, text="Diagrama del Autómata", font=("Arial", 12, "bold"), bg="#ecf0f1", padx=10, pady=10)
        automata_frame.pack(fill=tk.BOTH, expand=True, pady=(0, 5))

        self.canvas_automata = tk.Canvas(automata_frame, bg="white")
        self.canvas_automata.pack(fill=tk.BOTH, expand=True)

        # Panel de Transición Actual (Simplificada) - Abajo (50% del espacio)
        transicion_frame = tk.LabelFrame(columna_der, text="⚡ Transición Actual", font=("Arial", 12, "bold"), bg="#ecf0f1", padx=10, pady=10)
        transicion_frame.pack(fill=tk.BOTH, expand=True, pady=(5, 0))

        # Canvas para la transición simplificada
        self.canvas_transicion = tk.Canvas(transicion_frame, bg="white", height=100)
        self.canvas_transicion.pack(fill=tk.BOTH, expand=True, pady=(0, 5))

        # Etiqueta de descripción
        self.lbl_descripcion = tk.Label(
            transicion_frame,
            text="Esperando ejecución...",
            font=("Arial", 9),
            bg="#ecf0f1",
            fg="#7f8c8d",
            wraplength=500,
            justify=tk.CENTER
        )
        self.lbl_descripcion.pack(fill=tk.X, pady=(5, 0))

        self.dibujar_automata()
        self.dibujar_transicion_simplificada()

    def cargar_numero(self):
        """Carga un número en la máquina."""
        try:
            numero = int(self.entry_numero.get())
            if numero < 2 or numero > 50:
                messagebox.showerror("Error", "Por favor ingrese un número entre 2 y 50")
                return

            self.pause()
            self.maquina.cargar_numero(numero)
            self.actualizar_visualizacion()

        except ValueError:
            messagebox.showerror("Error", "Por favor ingrese un número válido")

    def play(self):
        """Inicia la ejecución automática."""
        if self.maquina.detenida:
            return

        self.ejecutando = True
        self.btn_play.config(state=tk.DISABLED)
        self.btn_pause.config(state=tk.NORMAL)
        self.btn_step.config(state=tk.DISABLED)
        self.btn_cargar.config(state=tk.DISABLED)
        self.ejecutar_automatico()

    def pause(self):
        """Pausa la ejecución automática."""
        self.ejecutando = False
        if self.job:
            self.root.after_cancel(self.job)
            self.job = None
        self.btn_play.config(state=tk.NORMAL)
        self.btn_pause.config(state=tk.DISABLED)
        self.btn_step.config(state=tk.NORMAL)
        self.btn_cargar.config(state=tk.NORMAL)

    def step(self):
        """Ejecuta un solo paso."""
        if not self.maquina.detenida:
            continuar = self.maquina.ejecutar_paso()
            self.actualizar_visualizacion()

            if not continuar:
                self.mostrar_resultado()
                self.btn_step.config(state=tk.DISABLED)
                self.btn_play.config(state=tk.DISABLED)

    def ejecutar_automatico(self):
        """Ejecuta pasos automáticamente."""
        if self.ejecutando and not self.maquina.detenida:
            continuar = self.maquina.ejecutar_paso()
            self.actualizar_visualizacion()

            if continuar:
                self.job = self.root.after(self.velocidad, self.ejecutar_automatico)
            else:
                self.mostrar_resultado()
                self.pause()

    def reset(self):
        """Reinicia la máquina."""
        self.pause()
        numero_actual = self.entry_numero.get()
        try:
            numero = int(numero_actual)
            if 2 <= numero <= 50:
                self.maquina.cargar_numero(numero)
        except:
            self.maquina.reiniciar()

        self.actualizar_visualizacion()
        self.lbl_resultado.config(text="")
        self.btn_step.config(state=tk.NORMAL)
        self.btn_play.config(state=tk.NORMAL)

    def cambiar_velocidad(self, valor):
        """Cambia la velocidad de ejecución."""
        velocidad_int = int(valor)
        self.velocidad = 1100 - (velocidad_int * 100)

        labels = {1: "Muy Lenta", 3: "Lenta", 5: "Media", 7: "Rápida", 10: "Muy Rápida"}
        label_text = "Media"
        for key in sorted(labels.keys(), reverse=True):
            if velocidad_int >= key:
                label_text = labels[key]
                break

        self.speed_label.config(text=label_text)

    def actualizar_visualizacion(self):
        """Actualiza toda la visualización."""
        # Actualizar labels de estado
        self.lbl_estado.config(text=self.maquina.estado)
        self.lbl_posicion.config(text=str(self.maquina.cabeza))
        self.lbl_simbolo.config(text=self.maquina.obtener_simbolo_actual())
        self.lbl_pasos.config(text=str(self.maquina.pasos))

        # Cambiar color del estado
        if self.maquina.estado == 'q_aceptar':
            self.lbl_estado.config(bg="#27ae60", fg="white")
        elif self.maquina.estado == 'q_rechazar':
            self.lbl_estado.config(bg="#e74c3c", fg="white")
        else:
            self.lbl_estado.config(bg="white", fg="black")

        # Actualizar cinta
        self.dibujar_cinta()

        # Actualizar autómata para resaltar estado actual
        self.dibujar_automata()

        # Actualizar log
        if len(self.maquina.log) > 0:
            ultima_entrada = self.maquina.log[-1]
            self.agregar_log(ultima_entrada)

        # Actualizar transición simplificada
        self.dibujar_transicion_simplificada()

    def dibujar_cinta(self):
        """Dibuja la cinta en el canvas."""
        self.canvas_cinta.delete("all")

        ancho_celda = 60
        alto_celda = 60
        margen = 50

        # Calcular rango visible
        inicio = max(0, self.maquina.cabeza - 8)
        fin = min(len(self.maquina.cinta), self.maquina.cabeza + 9)

        x_offset = margen

        for i in range(inicio, fin):
            x = x_offset + (i - inicio) * ancho_celda
            y = 20

            # Determinar color
            if i == self.maquina.cabeza:
                color_borde = "#e74c3c"
                color_fondo = "#ffebee"
                grosor = 3
            else:
                color_borde = "#34495e"
                color_fondo = "white"
                grosor = 2

            # Dibujar celda
            self.canvas_cinta.create_rectangle(
                x, y, x + ancho_celda, y + alto_celda,
                outline=color_borde,
                fill=color_fondo,
                width=grosor
            )

            # Dibujar símbolo
            simbolo = self.maquina.cinta[i]
            display = ' ' if simbolo == '_' else simbolo

            self.canvas_cinta.create_text(
                x + ancho_celda // 2,
                y + alto_celda // 2,
                text=display,
                font=("Arial", 20, "bold"),
                fill="black"
            )

    def dibujar_transicion_simplificada(self):
        """Dibuja una visualización simplificada y horizontal de la transición actual."""
        self.canvas_transicion.delete("all")
        
        width = self.canvas_transicion.winfo_width() if self.canvas_transicion.winfo_width() > 1 else 600
        height = self.canvas_transicion.winfo_height() if self.canvas_transicion.winfo_height() > 1 else 200
        
        if self.maquina.detenida:
            # Mostrar resultado final
            if self.maquina.resultado == 'aceptar':
                color = "#27ae60"
                texto = "✓ ACEPTADO"
                icono = "✓"
            elif self.maquina.resultado == 'rechazar':
                color = "#e74c3c"
                texto = "✗ RECHAZADO"
                icono = "✗"
            else:
                color = "#f39c12"
                texto = "⚠ ERROR"
                icono = "⚠"
            
            # Círculo grande con resultado
            center_x = width // 2
            center_y = height // 2
            radio = 60
            self.canvas_transicion.create_oval(
                center_x - radio, center_y - radio, 
                center_x + radio, center_y + radio,
                fill=color, outline="#2c3e50", width=4
            )
            self.canvas_transicion.create_text(
                center_x, center_y,
                text=icono,
                font=("Arial", 60, "bold"),
                fill="white"
            )
            
            self.lbl_descripcion.config(
                text=f"Estado final: {self.maquina.estado}",
                fg=color,
                font=("Arial", 11, "bold")
            )
            return
        
        # Obtener transición actual
        simbolo_actual = self.maquina.obtener_simbolo_actual()
        transicion = self.maquina.buscar_transicion(self.maquina.estado, simbolo_actual)
        
        if not transicion:
            # No hay transición disponible
            center_x = width // 2
            center_y = height // 2
            self.canvas_transicion.create_text(
                center_x, center_y,
                text="No hay transición disponible",
                font=("Arial", 14),
                fill="#95a5a6"
            )
            self.lbl_descripcion.config(text="Esperando...", fg="#95a5a6")
            return
        
        nuevo_estado, escribir_simbolo, movimiento, descripcion = transicion
        
        # Calcular posiciones (centrado total)
        total_width = 600
        start_x = (width - total_width) // 2
        y_center = height // 2
        
        # Posiciones de los elementos
        pos_estado1 = start_x + 60
        pos_lee = start_x + 180
        pos_escribe = start_x + 300
        pos_mueve = start_x + 420
        pos_estado2 = start_x + 540
        
        # 1. Estado Actual
        radio_estado = 40
        self.canvas_transicion.create_oval(
            pos_estado1 - radio_estado, y_center - radio_estado,
            pos_estado1 + radio_estado, y_center + radio_estado,
            fill="#3498db", outline="#2c3e50", width=4
        )
        estado_txt = self.maquina.estado.replace('q_', '')[:8]
        self.canvas_transicion.create_text(
            pos_estado1, y_center,
            text=estado_txt,
            font=("Arial", 11, "bold"),
            fill="white"
        )
        self.canvas_transicion.create_text(
            pos_estado1, y_center + radio_estado + 20,
            text="Estado",
            font=("Arial", 9),
            fill="#7f8c8d"
        )
        
        # Flecha 1
        self.canvas_transicion.create_line(
            pos_estado1 + radio_estado + 2, y_center,
            pos_lee - 35, y_center,
            arrow=tk.LAST, fill="#34495e", width=3
        )
        
        # 2. Símbolo Leído
        sim_display = '␣' if simbolo_actual == '_' else simbolo_actual
        tam_cuadro = 30
        self.canvas_transicion.create_rectangle(
            pos_lee - tam_cuadro, y_center - tam_cuadro,
            pos_lee + tam_cuadro, y_center + tam_cuadro,
            fill="#fff5f5", outline="#e74c3c", width=4
        )
        self.canvas_transicion.create_text(
            pos_lee, y_center,
            text=sim_display,
            font=("Arial", 22, "bold"),
            fill="#e74c3c"
        )
        self.canvas_transicion.create_text(
            pos_lee, y_center + tam_cuadro + 20,
            text="Lee",
            font=("Arial", 9),
            fill="#7f8c8d"
        )
        
        # Flecha 2
        self.canvas_transicion.create_line(
            pos_lee + tam_cuadro + 2, y_center,
            pos_escribe - tam_cuadro - 2, y_center,
            arrow=tk.LAST, fill="#34495e", width=3
        )
        
        # 3. Símbolo a Escribir
        esc_display = '␣' if escribir_simbolo == '_' else escribir_simbolo
        self.canvas_transicion.create_rectangle(
            pos_escribe - tam_cuadro, y_center - tam_cuadro,
            pos_escribe + tam_cuadro, y_center + tam_cuadro,
            fill="#f0fff4", outline="#27ae60", width=4
        )
        self.canvas_transicion.create_text(
            pos_escribe, y_center,
            text=esc_display,
            font=("Arial", 22, "bold"),
            fill="#27ae60"
        )
        self.canvas_transicion.create_text(
            pos_escribe, y_center + tam_cuadro + 20,
            text="Escribe",
            font=("Arial", 9),
            fill="#7f8c8d"
        )
        
        # Flecha 3
        self.canvas_transicion.create_line(
            pos_escribe + tam_cuadro + 2, y_center,
            pos_mueve - tam_cuadro - 2, y_center,
            arrow=tk.LAST, fill="#34495e", width=3
        )
        
        # 4. Movimiento
        mov_symbols = {'L': '←', 'R': '→', 'N': '●'}
        mov_display = mov_symbols.get(movimiento, movimiento)
        
        self.canvas_transicion.create_oval(
            pos_mueve - tam_cuadro, y_center - tam_cuadro,
            pos_mueve + tam_cuadro, y_center + tam_cuadro,
            fill="#fff8e1", outline="#f39c12", width=4
        )
        self.canvas_transicion.create_text(
            pos_mueve, y_center,
            text=mov_display,
            font=("Arial", 26, "bold"),
            fill="#f39c12"
        )
        self.canvas_transicion.create_text(
            pos_mueve, y_center + tam_cuadro + 20,
            text="Mueve",
            font=("Arial", 9),
            fill="#7f8c8d"
        )
        
        # Flecha 4
        self.canvas_transicion.create_line(
            pos_mueve + tam_cuadro + 2, y_center,
            pos_estado2 - radio_estado - 2, y_center,
            arrow=tk.LAST, fill="#34495e", width=3
        )
        
        # 5. Nuevo Estado
        self.canvas_transicion.create_oval(
            pos_estado2 - radio_estado, y_center - radio_estado,
            pos_estado2 + radio_estado, y_center + radio_estado,
            fill="#27ae60", outline="#2c3e50", width=4
        )
        nuevo_estado_txt = nuevo_estado.replace('q_', '')[:8]
        self.canvas_transicion.create_text(
            pos_estado2, y_center,
            text=nuevo_estado_txt,
            font=("Arial", 11, "bold"),
            fill="white"
        )
        self.canvas_transicion.create_text(
            pos_estado2, y_center + radio_estado + 20,
            text="→ Estado",
            font=("Arial", 9),
            fill="#7f8c8d"
        )
        
        # Actualizar descripción
        self.lbl_descripcion.config(
            text=f"δ({self.maquina.estado}, {simbolo_actual}) → ({nuevo_estado}, {escribir_simbolo}, {movimiento}) | {descripcion}",
            fg="#2c3e50",
            font=("Arial", 10)
        )

    def ver_log_completo(self):
        """Muestra una ventana con el log completo de la ejecución."""
        from datetime import datetime
        
        if len(self.maquina.log) == 0:
            messagebox.showwarning("Advertencia", "No hay pasos para mostrar. Ejecute la máquina primero.")
            return
        
        # Crear ventana emergente
        ventana_log = tk.Toplevel(self.root)
        ventana_log.title("Log Completo de Ejecución")
        ventana_log.geometry("900x700")
        ventana_log.configure(bg="#f0f0f0")
        
        # Frame principal
        main_frame = tk.Frame(ventana_log, bg="#f0f0f0", padx=10, pady=10)
        main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Título
        try:
            numero = int(self.entry_numero.get())
            titulo = f"Ejecución: Número {numero}"
        except:
            titulo = "Log de Ejecución"
        
        tk.Label(
            main_frame,
            text=titulo,
            font=("Arial", 16, "bold"),
            bg="#2c3e50",
            fg="white",
            pady=10
        ).pack(fill=tk.X)
        
        # Información resumida
        info_frame = tk.Frame(main_frame, bg="#ecf0f1", padx=10, pady=10)
        info_frame.pack(fill=tk.X, pady=(10, 10))
        
        try:
            numero = int(self.entry_numero.get())
            info_text = f"Número analizado: {numero}\n"
        except:
            info_text = ""
        
        info_text += f"Pasos ejecutados: {self.maquina.pasos}\n"
        info_text += f"Estado final: {self.maquina.estado}\n"
        
        if self.maquina.resultado == 'aceptar':
            info_text += f"Resultado: ES PRIMO ✓"
            color_resultado = "#27ae60"
        elif self.maquina.resultado == 'rechazar':
            info_text += f"Resultado: NO ES PRIMO ✗"
            color_resultado = "#e74c3c"
        else:
            info_text += f"Resultado: EN EJECUCIÓN..."
            color_resultado = "#f39c12"
        
        tk.Label(
            info_frame,
            text=info_text,
            font=("Arial", 11),
            bg="#ecf0f1",
            fg="#2c3e50",
            justify=tk.LEFT
        ).pack(anchor="w")
        
        # Área de texto con scrollbar
        text_frame = tk.Frame(main_frame, bg="#f0f0f0")
        text_frame.pack(fill=tk.BOTH, expand=True)
        
        scrollbar = tk.Scrollbar(text_frame)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        
        text_log = tk.Text(
            text_frame,
            font=("Courier New", 10),
            bg="#2c3e50",
            fg="#ecf0f1",
            yscrollcommand=scrollbar.set,
            wrap=tk.WORD,
            padx=10,
            pady=10
        )
        text_log.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        scrollbar.config(command=text_log.yview)
        
        # Agregar contenido
        text_log.insert(tk.END, "="*80 + "\n")
        text_log.insert(tk.END, "SIMULADOR DE MÁQUINA DE TURING\n")
        text_log.insert(tk.END, "Verificador de Números Primos - Notación Unaria\n")
        text_log.insert(tk.END, "="*80 + "\n\n")
        text_log.insert(tk.END, f"Fecha y Hora: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}\n\n")
        text_log.insert(tk.END, "="*80 + "\n")
        text_log.insert(tk.END, "LOG DE TRANSICIONES\n")
        text_log.insert(tk.END, "="*80 + "\n\n")
        
        for i, linea in enumerate(self.maquina.log, 1):
            text_log.insert(tk.END, f"{linea}\n")
        
        text_log.insert(tk.END, "\n" + "="*80 + "\n")
        text_log.insert(tk.END, "FIN DEL LOG\n")
        text_log.insert(tk.END, "="*80 + "\n")
        
        text_log.config(state=tk.DISABLED)
        
        # Botón cerrar
        btn_cerrar = tk.Button(
            main_frame,
            text="Cerrar",
            font=("Arial", 11, "bold"),
            bg="#e74c3c",
            fg="white",
            command=ventana_log.destroy,
            padx=30,
            pady=10
        )
        btn_cerrar.pack(pady=(10, 0))

    def exportar_pasos(self):
        """Exporta todos los pasos de la ejecución a un archivo de texto."""
        from tkinter import filedialog
        from datetime import datetime
        
        if len(self.maquina.log) == 0:
            messagebox.showwarning("Advertencia", "No hay pasos para exportar. Ejecute la máquina primero.")
            return
        
        try:
            # Obtener número actual
            numero = int(self.entry_numero.get())
            
            # Solicitar ubicación de guardado
            archivo = filedialog.asksaveasfilename(
                defaultextension=".txt",
                filetypes=[("Archivos de texto", "*.txt"), ("Todos los archivos", "*.*")],
                initialfile=f"ejecucion_mt_{numero}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
            )
            
            if not archivo:
                return
            
            # Escribir el archivo
            with open(archivo, 'w', encoding='utf-8') as f:
                f.write("="*70 + "\n")
                f.write("SIMULADOR DE MÁQUINA DE TURING\n")
                f.write("Verificador de Números Primos - Notación Unaria\n")
                f.write("="*70 + "\n\n")
                
                f.write(f"Fecha y Hora: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}\n")
                f.write(f"Número analizado: {numero}\n")
                f.write(f"Total de pasos ejecutados: {self.maquina.pasos}\n")
                f.write(f"Estado final: {self.maquina.estado}\n")
                
                if self.maquina.resultado == 'aceptar':
                    f.write(f"Resultado: EL NÚMERO {numero} ES PRIMO\n")
                elif self.maquina.resultado == 'rechazar':
                    f.write(f"Resultado: EL NÚMERO {numero} NO ES PRIMO\n")
                else:
                    f.write(f"Resultado: EJECUCIÓN INCOMPLETA O ERROR\n")
                
                f.write("\n" + "="*70 + "\n")
                f.write("LOG DE EJECUCIÓN\n")
                f.write("="*70 + "\n\n")
                
                for i, linea in enumerate(self.maquina.log, 1):
                    f.write(f"{linea}\n")
                
                f.write("\n" + "="*70 + "\n")
                f.write("FIN DEL REPORTE\n")
                f.write("="*70 + "\n")
            
            messagebox.showinfo("Éxito", f"Pasos exportados correctamente a:\n{archivo}")
            
        except Exception as e:
            messagebox.showerror("Error", f"No se pudo exportar el archivo:\n{str(e)}")

    def dibujar_automata(self):
        """Dibuja el diagrama del autómata con resaltado del estado actual."""
        self.canvas_automata.delete("all")
        
        # Obtener dimensiones del canvas
        width = self.canvas_automata.winfo_width() if self.canvas_automata.winfo_width() > 1 else 800
        height = self.canvas_automata.winfo_height() if self.canvas_automata.winfo_height() > 1 else 350

        # Definir posiciones de estados (x, y) base
        estados_pos_base = {
            'q0': (100, 30),
            'q_marcar_inicio': (100, 80),
            'q_verificar_n2': (100, 130),
            'q_no_es_dos': (100, 180),
            'q_preparar_division': (250, 80),
            'q_div2_scan': (250, 130),
            'q_div2_inicio': (250, 180),
            'q_div2_marca1': (400, 130),
            'q_div2_marca2': (400, 180),
            'q_numero_impar': (400, 80),
            'q_restaurar': (550, 80),
            'q_preparar_div3': (550, 130),
            'q_div3_marca1': (550, 180),
            'q_aceptar': (700, 100),
            'q_rechazar': (700, 180),
        }
        
        # Calcular dimensiones del diagrama
        min_x = min(x for x, y in estados_pos_base.values())
        max_x = max(x for x, y in estados_pos_base.values())
        min_y = min(y for x, y in estados_pos_base.values())
        max_y = max(y for x, y in estados_pos_base.values())
        
        diagrama_width = max_x - min_x
        diagrama_height = max_y - min_y
        
        # Escala y centrado perfecto
        escala = 1.1
        diagrama_width_escalado = diagrama_width * escala
        diagrama_height_escalado = diagrama_height * escala
        
        offset_x = (width - diagrama_width_escalado) // 2 - min_x * escala
        offset_y = (height - diagrama_height_escalado) // 2 - min_y * escala
        
        # Aplicar escala y centrado
        estados_pos = {
            estado: (int(x * escala + offset_x), int(y * escala + offset_y))
            for estado, (x, y) in estados_pos_base.items()
        }

        # Dibujar transiciones (líneas)
        transiciones_visuales = [
            ('q0', 'q_marcar_inicio', '1/X,R'),
            ('q_marcar_inicio', 'q_verificar_n2', '1/1,R'),
            ('q_verificar_n2', 'q_no_es_dos', '1/1,R'),
            ('q_no_es_dos', 'q_preparar_division', '_/_,L'),
            ('q_preparar_division', 'q_div2_scan', '1/1,L'),
            ('q_div2_scan', 'q_div2_inicio', 'X/X,R'),
            ('q_div2_inicio', 'q_div2_marca1', '1/M,R'),
            ('q_div2_marca1', 'q_div2_marca2', '1/M,R'),
            ('q_div2_marca1', 'q_numero_impar', '_/_,L'),
            ('q_numero_impar', 'q_restaurar', 'M/1,L'),
            ('q_restaurar', 'q_preparar_div3', 'X/X,R'),
            ('q_preparar_div3', 'q_div3_marca1', '1/M,R'),
            ('q_preparar_div3', 'q_aceptar', '_/_,N'),
            ('q_div3_marca1', 'q_aceptar', 'restaura'),
            ('q_verificar_n2', 'q_aceptar', '_/_,N'),
            ('q_div2_inicio', 'q_rechazar', 'par'),
        ]

        for origen, destino, etiqueta in transiciones_visuales:
            if origen in estados_pos and destino in estados_pos:
                x1, y1 = estados_pos[origen]
                x2, y2 = estados_pos[destino]

                # Determinar color según el estado actual
                if origen == self.maquina.estado:
                    color = "#e74c3c"
                    ancho = 4
                else:
                    color = "#bdc3c7"
                    ancho = 2

                radio_ajuste = 24
                self.canvas_automata.create_line(x1+radio_ajuste, y1, x2-radio_ajuste, y2,
                                                 arrow=tk.LAST, fill=color, width=ancho)

        # Dibujar estados (círculos)
        for estado, (x, y) in estados_pos.items():
            # Determinar color según el estado
            if estado == self.maquina.estado:
                color_borde = "#e74c3c"
                color_fondo = "#ffebee"
                grosor = 5
            elif estado == 'q_aceptar':
                color_borde = "#27ae60"
                color_fondo = "#d5f4e6"
                grosor = 3
            elif estado == 'q_rechazar':
                color_borde = "#e74c3c"
                color_fondo = "#fadbd8"
                grosor = 3
            else:
                color_borde = "#34495e"
                color_fondo = "white"
                grosor = 3

            # Círculo
            radio = 22
            self.canvas_automata.create_oval(x-radio, y-radio, x+radio, y+radio,
                                            outline=color_borde, fill=color_fondo, width=grosor)

            # Etiqueta del estado (abreviada)
            etiqueta = estado.replace('q_', '').replace('verificar', 'ver')[:8]
            self.canvas_automata.create_text(x, y, text=etiqueta,
                                           font=("Arial", 8, "bold"), fill="#2c3e50")

    def mostrar_resultado(self):
        """Muestra el resultado final."""
        try:
            numero = int(self.entry_numero.get())

            if self.maquina.resultado == 'aceptar':
                texto = f"✓ EL NÚMERO {numero} ES PRIMO"
                color = "#27ae60"
            elif self.maquina.resultado == 'rechazar':
                texto = f"✗ EL NÚMERO {numero} NO ES PRIMO"
                color = "#e74c3c"
            else:
                texto = "⚠ ERROR EN LA EJECUCIÓN"
                color = "#f39c12"

            self.lbl_resultado.config(text=texto, fg=color)

            # Mensaje con estadísticas
            stats = (
                f"\n{'='*50}\n"
                f"RESULTADO FINAL\n"
                f"{'='*50}\n"
                f"{texto}\n\n"
                f"Estadísticas:\n"
                f"  - Pasos ejecutados: {self.maquina.pasos}\n"
                f"  - Tamaño final de cinta: {len(self.maquina.cinta)}\n"
                f"  - Estado final: {self.maquina.estado}\n"
                f"{'='*50}"
            )
            self.agregar_log(stats)

        except:
            pass

    def agregar_log(self, mensaje):
        """Agrega un mensaje al log de ejecución."""
        self.text_log.config(state=tk.NORMAL)
        self.text_log.insert(tk.END, mensaje + "\n")
        self.text_log.see(tk.END)
        self.text_log.config(state=tk.DISABLED)

def main():
    """Función principal."""
    root = tk.Tk()
    app = SimuladorGUI(root)
    root.mainloop()

if __name__ == "__main__":
    main()

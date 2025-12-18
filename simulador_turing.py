"""
Simulador de Maquina de Turing - Verificador de Numeros Primos
Notacion Unaria con visualizacion paso a paso en consola
Autor: Simulador TdC
Fecha: Diciembre 2025
"""

import time
import os
from typing import Optional, Tuple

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
        # Estado inicial
        self.transiciones[('q0', '_')] = ('q_verificar_vacio', '_', 'R', 'Verificar si la cinta está vacía')
        self.transiciones[('q0', '1')] = ('q_marcar_inicio', 'X', 'R', 'Marcar inicio de entrada')

        # Verificar casos especiales
        self.transiciones[('q_verificar_vacio', '_')] = ('q_rechazar', '_', 'N', 'Entrada vacía: Rechazar')
        self.transiciones[('q_verificar_vacio', '1')] = ('q_contar', '1', 'R', 'Comenzar conteo')

        self.transiciones[('q_marcar_inicio', '1')] = ('q_verificar_n2', '1', 'R', 'Verificar si n=2')
        self.transiciones[('q_marcar_inicio', '_')] = ('q_rechazar', '_', 'N', 'Solo un 1: n=1 no es primo')

        # Verificar n = 2
        self.transiciones[('q_verificar_n2', '1')] = ('q_no_es_dos', '1', 'R', 'Más de dos unos')
        self.transiciones[('q_verificar_n2', '_')] = ('q_aceptar', '_', 'N', 'n=2 es primo')

        self.transiciones[('q_no_es_dos', '1')] = ('q_no_es_dos', '1', 'R', 'Seguir contando')
        self.transiciones[('q_no_es_dos', '_')] = ('q_preparar_division', '_', 'L', 'Preparar división')

        # División por 2
        self.transiciones[('q_preparar_division', '1')] = ('q_div2_scan', '1', 'L', 'Retroceder al inicio')
        self.transiciones[('q_div2_scan', 'X')] = ('q_div2_inicio', 'X', 'R', 'Comenzar división por 2')
        self.transiciones[('q_div2_scan', '1')] = ('q_div2_scan', '1', 'L', 'Seguir retrocediendo')

        self.transiciones[('q_div2_inicio', '1')] = ('q_div2_marca1', 'M', 'R', 'Marcar 1° uno del par')
        self.transiciones[('q_div2_inicio', '_')] = ('q_verificar_marcas', '_', 'L', 'Fin división por 2')
        self.transiciones[('q_div2_inicio', 'M')] = ('q_div2_inicio', 'M', 'R', 'Saltar marcas')

        self.transiciones[('q_div2_marca1', '1')] = ('q_div2_marca2', 'M', 'R', 'Marcar 2° uno del par')
        self.transiciones[('q_div2_marca1', '_')] = ('q_numero_impar', '_', 'L', 'Número impar detectado')
        self.transiciones[('q_div2_marca1', 'M')] = ('q_div2_marca1', 'M', 'R', 'Saltar marcas')

        self.transiciones[('q_div2_marca2', '1')] = ('q_div2_inicio', '1', 'N', 'Continuar marcando')
        self.transiciones[('q_div2_marca2', 'M')] = ('q_div2_marca2', 'M', 'R', 'Saltar marcas')
        self.transiciones[('q_div2_marca2', '_')] = ('q_numero_impar', '_', 'L', 'Verificar impar')

        # Verificar si es par (todos marcados)
        self.transiciones[('q_verificar_marcas', 'M')] = ('q_verificar_marcas', 'M', 'L', 'Retroceder')
        self.transiciones[('q_verificar_marcas', 'X')] = ('q_rechazar', 'X', 'N', 'Par > 2: no primo')
        self.transiciones[('q_verificar_marcas', '1')] = ('q_numero_impar', '1', 'N', 'Es impar')

        # Restaurar cinta y probar división por 3
        self.transiciones[('q_numero_impar', '1')] = ('q_numero_impar', '1', 'L', 'Retroceder')
        self.transiciones[('q_numero_impar', 'M')] = ('q_restaurar', '1', 'L', 'Restaurar marca')
        self.transiciones[('q_numero_impar', 'X')] = ('q_preparar_div3', 'X', 'R', 'Preparar div por 3')

        self.transiciones[('q_restaurar', 'M')] = ('q_restaurar', '1', 'L', 'Restaurar todas')
        self.transiciones[('q_restaurar', 'X')] = ('q_preparar_div3', 'X', 'R', 'Inicio encontrado')
        self.transiciones[('q_restaurar', '1')] = ('q_restaurar', '1', 'L', 'Seguir restaurando')

        # División por 3
        self.transiciones[('q_preparar_div3', '1')] = ('q_div3_marca1', 'M', 'R', 'Marcar 1/3')
        self.transiciones[('q_preparar_div3', '_')] = ('q_aceptar', '_', 'N', 'ES PRIMO')

        self.transiciones[('q_div3_marca1', '1')] = ('q_div3_marca2', 'M', 'R', 'Marcar 2/3')
        self.transiciones[('q_div3_marca1', '_')] = ('q_restaurar_div3', '_', 'L', 'No div por 3')

        self.transiciones[('q_div3_marca2', '1')] = ('q_div3_marca3', 'M', 'R', 'Marcar 3/3')
        self.transiciones[('q_div3_marca2', '_')] = ('q_restaurar_div3', '_', 'L', 'No div por 3')

        self.transiciones[('q_div3_marca3', '1')] = ('q_div3_marca1', '1', 'N', 'Continuar')
        self.transiciones[('q_div3_marca3', '_')] = ('q_verificar_div3', '_', 'L', 'Verificar')

        self.transiciones[('q_verificar_div3', 'M')] = ('q_verificar_div3', 'M', 'L', 'Retroceder')
        self.transiciones[('q_verificar_div3', 'X')] = ('q_rechazar', 'X', 'N', 'Div por 3: NO PRIMO')
        self.transiciones[('q_verificar_div3', '1')] = ('q_restaurar_div3', '1', 'L', 'No exacto')

        self.transiciones[('q_restaurar_div3', 'M')] = ('q_restaurar_div3', '1', 'L', 'Restaurar')
        self.transiciones[('q_restaurar_div3', 'X')] = ('q_aceptar', 'X', 'N', 'ES PRIMO')
        self.transiciones[('q_restaurar_div3', '1')] = ('q_restaurar_div3', '1', 'L', 'Seguir')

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

    def buscar_transicion(self, estado: str, simbolo: str) -> Optional[Tuple]:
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

    def obtener_cinta_string(self, ancho: int = 60) -> str:
        """
        Retorna una representación visual de la cinta con la cabeza marcada.
        """
        inicio = max(0, self.cabeza - ancho // 2)
        fin = min(len(self.cinta), inicio + ancho)

        # Ajustar inicio si estamos cerca del final
        if fin - inicio < ancho and inicio > 0:
            inicio = max(0, fin - ancho)

        cinta_vista = self.cinta[inicio:fin]
        posicion_relativa = self.cabeza - inicio

        # Línea superior
        linea_superior = "┌" + "─" * (len(cinta_vista) * 3 - 1) + "┐"

        # Símbolos de la cinta
        simbolos = "│"
        for simbolo in cinta_vista:
            display = '□' if simbolo == '_' else simbolo
            simbolos += f" {display} "
        simbolos = simbolos[:-1] + "│"

        # Línea inferior
        linea_inferior = "└" + "─" * (len(cinta_vista) * 3 - 1) + "┘"

        # Indicador de cabeza
        indicador = " " * (posicion_relativa * 3 + 1) + "▲"

        return f"{linea_superior}\n{simbolos}\n{linea_inferior}\n{indicador}"

class VisualizadorConsola:
    """Clase para manejar la visualización mejorada en consola."""

    # Códigos de color ANSI
    COLORES = {
        'RESET': '\033[0m',
        'BOLD': '\033[1m',
        'CYAN': '\033[96m',
        'VERDE': '\033[92m',
        'AMARILLO': '\033[93m',
        'ROJO': '\033[91m',
        'MAGENTA': '\033[95m',
        'AZUL': '\033[94m',
    }

    @staticmethod
    def limpiar_pantalla():
        """Limpia la pantalla de la consola."""
        os.system('cls' if os.name == 'nt' else 'clear')

    @staticmethod
    def color(texto: str, color: str) -> str:
        """Aplica color a un texto."""
        return f"{VisualizadorConsola.COLORES.get(color, '')}{texto}{VisualizadorConsola.COLORES['RESET']}"

    @staticmethod
    def imprimir_encabezado():
        """Imprime el encabezado del simulador."""
        print(VisualizadorConsola.color("═" * 80, 'CYAN'))
        print(VisualizadorConsola.color("          SIMULADOR DE MÁQUINA DE TURING", 'BOLD'))
        print(VisualizadorConsola.color("      Verificador de Números Primos - Notación Unaria", 'AZUL'))
        print(VisualizadorConsola.color("═" * 80, 'CYAN'))
        print()

    @staticmethod
    def mostrar_estado(maquina: MaquinaDeTuring, numero: int):
        """Muestra el estado actual de la máquina."""
        VisualizadorConsola.limpiar_pantalla()
        VisualizadorConsola.imprimir_encabezado()

        # Información del número
        print(VisualizadorConsola.color(f"Numero a verificar: {numero}", 'BOLD'))
        print(VisualizadorConsola.color(f"Notacion unaria: {'1' * min(numero, 20)}{'...' if numero > 20 else ''}", 'AZUL'))
        print()

        # Estado de la máquina
        estado_color = 'VERDE' if maquina.estado == 'q_aceptar' else 'ROJO' if maquina.estado == 'q_rechazar' else 'AMARILLO'
        print(VisualizadorConsola.color(f"Estado actual: {maquina.estado}", estado_color))
        print(VisualizadorConsola.color(f"Posicion cabeza: {maquina.cabeza}", 'CYAN'))
        print(VisualizadorConsola.color(f"Simbolo actual: {maquina.obtener_simbolo_actual()}", 'MAGENTA'))
        print(VisualizadorConsola.color(f"Pasos ejecutados: {maquina.pasos}", 'AZUL'))
        print()

        # Visualización de la cinta
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
        print(VisualizadorConsola.color("                          CINTA DE LA MAQUINA", 'BOLD'))
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
        print(maquina.obtener_cinta_string(25))
        print()

        # Última acción (últimas 3 entradas del log)
        if maquina.log:
            print(VisualizadorConsola.color("-" * 80, 'CYAN'))
            print(VisualizadorConsola.color("ULTIMAS ACCIONES:", 'BOLD'))
            for entrada in maquina.log[-3:]:
                print(VisualizadorConsola.color(f"  > {entrada}", 'AZUL'))
            print()

    @staticmethod
    def mostrar_resultado_final(maquina: MaquinaDeTuring, numero: int):
        """Muestra el resultado final de la verificación."""
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
        print(VisualizadorConsola.color("                       RESULTADO FINAL", 'BOLD'))
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
        print()

        if maquina.resultado == 'aceptar':
            print(VisualizadorConsola.color(f"[ACEPTADO] EL NUMERO {numero} ES PRIMO", 'VERDE'))
        elif maquina.resultado == 'rechazar':
            print(VisualizadorConsola.color(f"[RECHAZADO] EL NUMERO {numero} NO ES PRIMO", 'ROJO'))
        else:
            print(VisualizadorConsola.color(f"[ERROR] ERROR EN LA EJECUCION", 'ROJO'))

        print()
        print(VisualizadorConsola.color(f"Estadisticas:", 'BOLD'))
        print(f"   - Pasos ejecutados: {maquina.pasos}")
        print(f"   - Tamaño final de cinta: {len(maquina.cinta)}")
        print(f"   - Estado final: {maquina.estado}")
        print()
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))

def mostrar_diagrama_automata():
    """Muestra el diagrama del autómata de estados."""
    print(VisualizadorConsola.color("=" * 80, 'CYAN'))
    print(VisualizadorConsola.color("                    DIAGRAMA DEL AUTOMATA", 'BOLD'))
    print(VisualizadorConsola.color("=" * 80, 'CYAN'))
    print()
    
    diagrama = """
                                    [INICIO]
                                       |
                                      q0
                                       |
                        +--------------+---------------+
                        |                              |
                    1/X,R                            _/_,R
                        |                              |
                 q_marcar_inicio              q_verificar_vacio
                        |                              |
                    1/1,R                            _/_,N
                        |                              |
                 q_verificar_n2                  q_rechazar
                   /          \\
              1/1,R            _/_,N
                 /              \\
          q_no_es_dos      [q_aceptar] (n=2 es primo)
                |
            1/1,R | _/_,L
                |
        q_preparar_division
                |
    +-----------+----------+
    |                      |
    |         DIVISION POR 2
    |                      |
    |     q_div2_scan --> q_div2_inicio
    |         |               |
    |      X/X,R          1/M,R
    |         |               |
    |     q_div2_marca1 --> q_div2_marca2
    |         |               |
    |      _/_,L           1/1,N (volver a inicio)
    |         |
    |   q_numero_impar
    |         |
    |    M/1,L (restaurar)
    |         |
    |    q_restaurar
    |         |
    |    X/X,R
    |         |
    +--> q_preparar_div3
              |
              |     DIVISION POR 3
              |
         1/M,R | _/_,N
              |      \\
        q_div3_marca1 --> [q_aceptar]
              |
         1/M,R
              |
        q_div3_marca2
              |
         1/M,R
              |
        q_div3_marca3
              |
         _/_,L
              |
        q_verificar_div3
         /           \\
    X/X,N          1/1,L
       |               |
  [q_rechazar]   q_restaurar_div3
  (div por 3)          |
                    X/X,N
                       |
                  [q_aceptar]
    """
    
    print(VisualizadorConsola.color(diagrama, 'AZUL'))
    print(VisualizadorConsola.color("=" * 80, 'CYAN'))
    print()

def mostrar_tabla_transiciones():
    """Muestra la tabla de transiciones de la máquina."""
    print(VisualizadorConsola.color("=" * 80, 'CYAN'))
    print(VisualizadorConsola.color("                  TABLA DE TRANSICIONES δ", 'BOLD'))
    print(VisualizadorConsola.color("=" * 80, 'CYAN'))
    print()
    
    # Crear una máquina temporal para obtener las transiciones
    maquina_temp = MaquinaDeTuring()
    
    print(VisualizadorConsola.color("Formato: δ(estado, símbolo) = (nuevo_estado, escribir, mover) - Descripción", 'AMARILLO'))
    print()
    
    # Agrupar transiciones por estado
    estados_agrupados = {}
    for (estado, simbolo), (nuevo_estado, escribir, mover, desc) in maquina_temp.transiciones.items():
        if estado not in estados_agrupados:
            estados_agrupados[estado] = []
        estados_agrupados[estado].append((simbolo, nuevo_estado, escribir, mover, desc))
    
    # Mostrar por grupos
    for estado in sorted(estados_agrupados.keys()):
        print(VisualizadorConsola.color(f"Estado: {estado}", 'VERDE'))
        print(VisualizadorConsola.color("-" * 80, 'CYAN'))
        
        for simbolo, nuevo_estado, escribir, mover, desc in estados_agrupados[estado]:
            simbolo_display = '□' if simbolo == '_' else simbolo
            escribir_display = '□' if escribir == '_' else escribir
            
            print(f"  δ({estado}, {simbolo_display}) = ({nuevo_estado}, {escribir_display}, {mover})")
            print(VisualizadorConsola.color(f"    → {desc}", 'AZUL'))
        print()
    
    print(VisualizadorConsola.color("=" * 80, 'CYAN'))
    print()
    
    # Leyenda
    print(VisualizadorConsola.color("LEYENDA:", 'BOLD'))
    print("  □ = Espacio en blanco (_)")
    print("  X = Marcador de inicio")
    print("  M = Marcador temporal")
    print("  1 = Símbolo unario")
    print("  R = Mover derecha | L = Mover izquierda | N = No mover")
    print()
    print(VisualizadorConsola.color("=" * 80, 'CYAN'))
    print()

def ejecutar_simulador():
    """Función principal del simulador."""
    visualizador = VisualizadorConsola()

    try:
        # Solicitar número
        visualizador.limpiar_pantalla()
        visualizador.imprimir_encabezado()

        print("Este simulador verifica si un número es primo usando una Máquina de Turing.")
        print("El número se representa en notación unaria (n se representa con n unos).")
        print()
        
        # Menú inicial
        print(VisualizadorConsola.color("Opciones:", 'AMARILLO'))
        print("  1. Ver diagrama del autómata")
        print("  2. Ver tabla de transiciones")
        print("  3. Iniciar simulación")
        print()
        
        opcion_menu = input(VisualizadorConsola.color("Seleccione opción (1-3) o Enter para continuar: ", 'AMARILLO'))
        
        if opcion_menu == '1':
            visualizador.limpiar_pantalla()
            visualizador.imprimir_encabezado()
            mostrar_diagrama_automata()
            input(VisualizadorConsola.color("Presione Enter para continuar...", 'AMARILLO'))
            visualizador.limpiar_pantalla()
            visualizador.imprimir_encabezado()
        elif opcion_menu == '2':
            visualizador.limpiar_pantalla()
            visualizador.imprimir_encabezado()
            mostrar_tabla_transiciones()
            input(VisualizadorConsola.color("Presione Enter para continuar...", 'AMARILLO'))
            visualizador.limpiar_pantalla()
            visualizador.imprimir_encabezado()
        
        print()
        numero = int(input(visualizador.color("Ingrese un número (2-50): ", 'AMARILLO')))

        if numero < 2 or numero > 50:
            print(visualizador.color("Error: Ingrese un número entre 2 y 50", 'ROJO'))
            input("\nPresione Enter para salir...")
            return

        # Crear y cargar la máquina
        maquina = MaquinaDeTuring()
        maquina.cargar_numero(numero)

        print()
        print(visualizador.color(f"Verificando si {numero} es primo...", 'CYAN'))
        print()

        # Opciones de ejecución
        print("Opciones de ejecución:")
        print("  1. Paso a paso manual (presiona Enter en cada paso)")
        print("  2. Automático lento (0.5s por paso)")
        print("  3. Automático rápido (0.1s por paso)")
        print("  4. Instantáneo (solo resultado)")
        print()

        opcion = input(visualizador.color("Seleccione modo (1-4): ", 'AMARILLO'))

        # Configurar velocidad
        delays = {'1': -1, '2': 0.5, '3': 0.1, '4': 0}
        delay = delays.get(opcion, -1)

        paso_a_paso_manual = (delay == -1)

        if not paso_a_paso_manual:
            print()
            print(visualizador.color("Iniciando ejecución...", 'VERDE'))
            if delay > 0:
                time.sleep(1)
        else:
            input("\nPresione Enter para comenzar...")

        # Ejecutar la máquina
        continuar = True

        while continuar and not maquina.detenida:
            if delay >= 0:
                visualizador.mostrar_estado(maquina, numero)

                if delay > 0:
                    time.sleep(delay)

            if paso_a_paso_manual:
                visualizador.mostrar_estado(maquina, numero)
                comando = input(visualizador.color("\n[Enter]=Siguiente | [c]=Continuar auto | [q]=Salir: ", 'AMARILLO')).lower()

                if comando == 'q':
                    print(visualizador.color("\nEjecución cancelada por el usuario.", 'AMARILLO'))
                    break
                elif comando == 'c':
                    paso_a_paso_manual = False
                    delay = 0.2
                    print(visualizador.color("Modo automático activado...", 'VERDE'))
                    time.sleep(1)

            continuar = maquina.ejecutar_paso()

        # Mostrar resultado final
        if maquina.detenida:
            visualizador.mostrar_estado(maquina, numero)
            visualizador.mostrar_resultado_final(maquina, numero)

            # Preguntar si quiere ver log completo
            print()
            ver_log = input(visualizador.color("Ver log completo de ejecución? (s/n): ", 'AMARILLO')).lower()

            if ver_log == 's':
                for entrada in maquina.log:
                    print(entrada)

        print()
        input(visualizador.color("Presione Enter para salir...", 'AMARILLO'))

    except ValueError:
        print(visualizador.color("\nError: Por favor ingrese un número válido", 'ROJO'))
        input("\nPresione Enter para salir...")
    except KeyboardInterrupt:
        print(visualizador.color("\n\nPrograma interrumpido por el usuario\n", 'AMARILLO'))
    except Exception as e:
        print(visualizador.color(f"\nError inesperado: {e}\n", 'ROJO'))

if __name__ == "__main__":
    ejecutar_simulador()

"""
Módulo: Visualizador
Maneja la visualización en consola del simulador de Máquina de Turing.
"""

import os
from maquina_turing import MaquinaDeTuring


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
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
        print(VisualizadorConsola.color("          SIMULADOR DE MAQUINA DE TURING", 'BOLD'))
        print(VisualizadorConsola.color("      Verificador de Numeros Primos - Notacion Unaria", 'AZUL'))
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
        print()
    
    @staticmethod
    def mostrar_estado(maquina: MaquinaDeTuring, numero: int):
        """Muestra el estado actual de la máquina."""
        VisualizadorConsola.limpiar_pantalla()
        VisualizadorConsola.imprimir_encabezado()
        
        # Información del número
        print(VisualizadorConsola.color(f"Numero a verificar: {numero}", 'BOLD'))
        notacion = '1' * min(numero, 20)
        if numero > 20:
            notacion += '...'
        print(VisualizadorConsola.color(f"Notacion unaria: {notacion}", 'AZUL'))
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
            print(VisualizadorConsola.color(f"[ACEPTADO] El numero {numero} ES PRIMO", 'VERDE'))
        elif maquina.resultado == 'rechazar':
            print(VisualizadorConsola.color(f"[RECHAZADO] El numero {numero} NO ES PRIMO", 'ROJO'))
        else:
            print(VisualizadorConsola.color(f"[ERROR] Error en la ejecucion", 'ROJO'))
        
        print()
        print(VisualizadorConsola.color(f"Estadisticas:", 'BOLD'))
        print(f"   - Pasos ejecutados: {maquina.pasos}")
        print(f"   - Tamaño final de cinta: {len(maquina.cinta)}")
        print(f"   - Estado final: {maquina.estado}")
        print()
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
    
    @staticmethod
    def mostrar_log_completo(maquina: MaquinaDeTuring):
        """Muestra el log completo de ejecución."""
        print()
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
        print(VisualizadorConsola.color("                    LOG COMPLETO DE EJECUCION", 'BOLD'))
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))
        print()
        
        for i, entrada in enumerate(maquina.log, 1):
            if "ERROR" in entrada:
                print(VisualizadorConsola.color(f"{i:3d}. {entrada}", 'ROJO'))
            elif "RESULTADO" in entrada:
                color = 'VERDE' if 'ES PRIMO' in entrada else 'ROJO'
                print(VisualizadorConsola.color(f"{i:3d}. {entrada}", color))
            else:
                print(f"{i:3d}. {entrada}")
        
        print()
        print(VisualizadorConsola.color("=" * 80, 'CYAN'))

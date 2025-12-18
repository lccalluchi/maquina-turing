"""
Módulo: Máquina de Turing
Implementación de la máquina de Turing para verificación de primalidad
en notación unaria.
"""

from typing import List, Tuple, Optional


class MaquinaDeTuring:
    """
    Implementación de una Máquina de Turing para verificación de primalidad
    en notación unaria.
    """
    
    def __init__(self):
        self.cinta: List[str] = []
        self.cabeza: int = 0
        self.estado: str = 'q0'
        self.pasos: int = 0
        self.detenida: bool = False
        self.resultado: Optional[str] = None
        self.transiciones: dict = {}
        self.log: List[str] = []
        self._inicializar_transiciones()
    
    def _inicializar_transiciones(self):
        """
        Define la tabla de transiciones de la máquina de Turing.
        Formato: (estado_actual, símbolo_leído) -> (nuevo_estado, símbolo_escrito, movimiento, descripción)
        """
        # Estado inicial
        self.transiciones[('q0', '_')] = ('q_verificar_vacio', '_', 'R', 'Verificar si la cinta esta vacia')
        self.transiciones[('q0', '1')] = ('q_marcar_inicio', 'X', 'R', 'Marcar inicio de entrada')
        
        # Verificar casos especiales
        self.transiciones[('q_verificar_vacio', '_')] = ('q_rechazar', '_', 'N', 'Entrada vacia: Rechazar')
        self.transiciones[('q_verificar_vacio', '1')] = ('q_contar', '1', 'R', 'Comenzar conteo')
        
        self.transiciones[('q_marcar_inicio', '1')] = ('q_verificar_n2', '1', 'R', 'Verificar si n=2')
        self.transiciones[('q_marcar_inicio', '_')] = ('q_rechazar', '_', 'N', 'Solo un 1: n=1 no es primo')
        
        # Verificar n = 2
        self.transiciones[('q_verificar_n2', '1')] = ('q_no_es_dos', '1', 'R', 'Mas de dos unos')
        self.transiciones[('q_verificar_n2', '_')] = ('q_aceptar', '_', 'N', 'n=2 es primo')
        
        self.transiciones[('q_no_es_dos', '1')] = ('q_no_es_dos', '1', 'R', 'Seguir contando')
        self.transiciones[('q_no_es_dos', '_')] = ('q_preparar_division', '_', 'L', 'Preparar division')
        
        # División por 2
        self.transiciones[('q_preparar_division', '1')] = ('q_div2_scan', '1', 'L', 'Retroceder al inicio')
        self.transiciones[('q_div2_scan', 'X')] = ('q_div2_inicio', 'X', 'R', 'Comenzar division por 2')
        self.transiciones[('q_div2_scan', '1')] = ('q_div2_scan', '1', 'L', 'Seguir retrocediendo')
        
        self.transiciones[('q_div2_inicio', '1')] = ('q_div2_marca1', 'M', 'R', 'Marcar 1er uno del par')
        self.transiciones[('q_div2_inicio', '_')] = ('q_verificar_marcas', '_', 'L', 'Fin division por 2')
        self.transiciones[('q_div2_inicio', 'M')] = ('q_div2_inicio', 'M', 'R', 'Saltar marcas')
        
        self.transiciones[('q_div2_marca1', '1')] = ('q_div2_marca2', 'M', 'R', 'Marcar 2do uno del par')
        self.transiciones[('q_div2_marca1', '_')] = ('q_numero_impar', '_', 'L', 'Numero impar detectado')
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
        self._agregar_log(f"Cinta cargada: numero {numero} = {'1' * numero} en notacion unaria")
    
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
            self._agregar_log(f"ERROR: No hay transicion para ({self.estado}, {simbolo_actual})")
            return False
        
        nuevo_estado, escribir_simbolo, movimiento, descripcion = transicion
        
        # Log de la transición
        self._agregar_log(
            f"Transicion: ({self.estado}, {simbolo_actual}) -> ({nuevo_estado}, {escribir_simbolo}, {movimiento})"
        )
        self._agregar_log(f"  Descripcion: {descripcion}")
        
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
            self._agregar_log("RESULTADO: El numero ES PRIMO")
            return False
        elif self.estado == 'q_rechazar':
            self.detenida = True
            self.resultado = 'rechazar'
            self._agregar_log("RESULTADO: El numero NO ES PRIMO")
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
        linea_superior = "+" + "-" * (len(cinta_vista) * 3 - 1) + "+"
        
        # Símbolos de la cinta
        simbolos = "|"
        for simbolo in cinta_vista:
            display = ' ' if simbolo == '_' else simbolo
            simbolos += f" {display} "
        simbolos = simbolos[:-1] + "|"
        
        # Línea inferior
        linea_inferior = "+" + "-" * (len(cinta_vista) * 3 - 1) + "+"
        
        # Indicador de cabeza
        indicador = " " * (posicion_relativa * 3 + 1) + "^"
        
        return f"{linea_superior}\n{simbolos}\n{linea_inferior}\n{indicador}"

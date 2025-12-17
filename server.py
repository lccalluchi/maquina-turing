#!/usr/bin/env python3
"""
Servidor HTTP simple para el Simulador de Máquina de Turing
Ejecuta este script para servir la aplicación localmente
"""

import http.server
import socketserver
import os
import sys

# Puerto del servidor
PORT = 8000

# Cambiar al directorio del script
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# Handler con soporte para CORS
class CORSRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Agregar headers CORS para evitar problemas de seguridad
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

    def log_message(self, format, *args):
        # Personalizar mensajes de log
        print(f"[{self.log_date_time_string()}] {format % args}")

def run_server():
    """Inicia el servidor HTTP"""
    try:
        with socketserver.TCPServer(("", PORT), CORSRequestHandler) as httpd:
            print("=" * 70)
            print("  SIMULADOR DE MÁQUINA DE TURING - Servidor Web")
            print("=" * 70)
            print(f"\n✓ Servidor corriendo en: http://localhost:{PORT}")
            print(f"✓ Directorio: {os.getcwd()}")
            print(f"\n  Abre tu navegador en: http://localhost:{PORT}")
            print(f"\n  Presiona Ctrl+C para detener el servidor\n")
            print("=" * 70)
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n✓ Servidor detenido correctamente")
        sys.exit(0)
    except OSError as e:
        if e.errno == 48 or e.errno == 98:  # Puerto ya en uso
            print(f"\n✗ Error: El puerto {PORT} ya está en uso")
            print(f"  Intenta cerrar otras aplicaciones o usar otro puerto\n")
            sys.exit(1)
        else:
            raise

if __name__ == "__main__":
    run_server()

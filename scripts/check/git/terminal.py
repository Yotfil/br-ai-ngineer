"""Ejecuta un comando dentro de una pseudoterminal de 80 columnas y vuelca lo que se vería en ella.

Lo usa scripts/check/git/historia.ts: Git cambia su salida cuando escribe en una terminal (las etiquetas de
`git log --oneline`, los avisos de progreso de `push`), y el contenido muestra lo que el lector ve en la suya.
Uso: python3 -I terminal.py <comando> [<argumento>...]. Termina con el código de salida del comando.
Solo usa la biblioteca estándar de Python.
"""
import errno
import fcntl
import os
import struct
import subprocess
import sys
import termios

master, slave = os.openpty()
# 24 filas y 80 columnas: `git diff --stat` y los avisos de progreso dependen del ancho de la terminal.
fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", 24, 80, 0, 0))
proc = subprocess.Popen(sys.argv[1:], stdin=slave, stdout=slave, stderr=slave, close_fds=True)
os.close(slave)
salida = bytearray()
while True:
    try:
        datos = os.read(master, 65536)
    except OSError as e:
        if e.errno == errno.EIO:  # el otro extremo se cerró: el comando terminó
            break
        raise
    if not datos:
        break
    salida += datos
proc.wait()
os.close(master)
sys.stdout.buffer.write(bytes(salida))
sys.exit(proc.returncode)

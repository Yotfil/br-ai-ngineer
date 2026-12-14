"""Editor preparado del comprobador de Git (design.md de pista-git, decisión 4, punto 4).

Git lo abre en lugar del editor del lector, en los bloques ```bash editor. Cada vez que se abre guarda una copia
de lo que Git le pasó (vista-<n>) y, si hay un texto preparado para esa vez (guardar-<n>), lo escribe en el
archivo, como si el lector lo hubiera editado y guardado; si no, lo deja como estaba, como quien guarda y cierra
sin tocar nada. <n> cuenta desde 1. La carpeta la da la variable PISTA_GIT_EDITOR. Solo biblioteca estándar.
"""
import os
import shutil
import sys

carpeta = os.environ['PISTA_GIT_EDITOR']
archivo = sys.argv[-1]
n = sum(1 for f in os.listdir(carpeta) if f.startswith('vista-')) + 1
shutil.copyfile(archivo, os.path.join(carpeta, f'vista-{n}'))
guardado = os.path.join(carpeta, f'guardar-{n}')
if os.path.exists(guardado):
    shutil.copyfile(guardado, archivo)

---
title: Módulos, paquetes e imports
short: Módulos y paquetes
summary: Un módulo es un archivo .py, y un paquete, una carpeta de módulos. import usa lo que definen; __name__ dice si se ejecuta o se importa.
concepts:
  modulo:
    name: módulo
    aliases:
      - module
  paquete:
    name: paquete
    aliases:
      - package
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Cuándo corre el código dentro de `if __name__ == "__main__":`?
        options:
          - Siempre
          - Cuando el archivo se ejecuta directamente, no cuando se importa
          - Solo en producción
          - Cuando se importa por primera vez
        answer: 1
        why: "Cuando un módulo se importa, su `__name__` vale el nombre del módulo, así que la condición es falsa y el bloque no corre, ni siquiera la primera vez. `__name__` solo vale `\"__main__\"` en el archivo que ejecutas directamente."
---

## definition

Un **módulo** es un archivo `.py`: lo que defines en él (funciones, variables, clases) se puede usar desde otro archivo con `import`. Un **paquete** es una carpeta que agrupa módulos, y te deja escribir rutas como `app.pedidos.service`: el paquete `app`, su subpaquete `pedidos` y el módulo `service.py`.

Así se reparte el código de un proyecto en archivos pequeños, cada uno con su tema, en lugar de uno solo de miles de líneas.

## analogy

Un archivador de recetas. Cada hoja es un módulo (un archivo con funciones), cada separador es un paquete (agrupa las hojas de un mismo tema) e `import` es sacar una receta para usarla en tu cocina. `app.pedidos.service` es como decir "separador `app`, sección `pedidos`, hoja `service`".

## problem

Sin módulos, todo el código de la tienda viviría en un archivo enorme, y dos funciones con el mismo nombre chocarían. Mal usado da sorpresas: si llamas a tu archivo `json.py`, `import json` trae tu archivo en lugar del módulo de Python.

## code:example

### Paso 1. Un archivo es un módulo, e `import` lo trae

`import precios` busca el archivo `precios.py`, ejecuta su código y te deja usar lo que definió con el prefijo `precios.`.

```python
# precios.py
CAFE = 38000

def total(cantidad, precio):
    return cantidad * precio
```

```python
# tienda.py
import precios                            # busca precios.py en la misma carpeta y lo ejecuta

print(precios.total(2, precios.CAFE))     # lo de precios.py se usa con el prefijo "precios."
```

Se ejecuta en la terminal, desde la carpeta de los dos archivos:

```bash
python3 tienda.py
# 76000
```

### Paso 2. `from ... import` trae solo algunos nombres

`from precios import CAFE, total` trae esos dos nombres, y los usas sin prefijo. El nombre `precios` no queda definido.

```python
# tienda.py
from precios import CAFE, total

print(total(2, CAFE))
```

```bash
python3 tienda.py
# 76000
```

### Paso 3. Un paquete es una carpeta de módulos

Una carpeta con un archivo `__init__.py` es un paquete. Ese archivo puede estar vacío: basta con que exista.

```bash
mkdir catalogo                    # la carpeta del paquete
touch catalogo/__init__.py        # crea el archivo, vacío
mv precios.py catalogo/           # el módulo del paso 1 pasa a estar dentro
```

Los nombres con punto dicen dónde está cada módulo: `catalogo.precios` es el archivo `precios.py` de la carpeta `catalogo`.

```python
# tienda.py
from catalogo.precios import CAFE, total

print(total(2, CAFE))
```

```bash
python3 tienda.py
# 76000
```

### Paso 4. `__name__` dice si el archivo se ejecuta o se importa

Cada módulo tiene una variable `__name__` con su nombre. Si el archivo se importa, vale el nombre del módulo; si lo ejecutas directamente, vale `"__main__"`.

```python
# catalogo/precios.py
CAFE = 38000

def total(cantidad, precio):
    return cantidad * precio

print(f"__name__ vale {__name__}")      # una línea nueva, al final
```

```bash
python3 catalogo/precios.py             # se ejecuta directamente
# __name__ vale __main__
python3 -c "import catalogo.precios"    # -c ejecuta el código entre comillas: aquí, un import
# __name__ vale catalogo.precios
```

### Paso 5. `if __name__ == "__main__":` corre solo al ejecutar el archivo

Con esa condición, un módulo sirve para las dos cosas: se puede importar sin que pase nada y, ejecutado directamente, hace su trabajo.

```python
# catalogo/precios.py
CAFE = 38000

def total(cantidad, precio):
    return cantidad * precio

if __name__ == "__main__":      # falso cuando otro archivo lo importa
    print(total(3, CAFE))       # una prueba rápida, solo al ejecutarlo
```

```bash
python3 catalogo/precios.py
# 114000
python3 tienda.py               # importa catalogo.precios: la prueba no se ejecuta
# 76000
```

### Paso 6. En el proyecto: el script que importa el catálogo

```python
# scripts/importar_catalogo.py (el final del archivo)
if __name__ == "__main__":                  # al ejecutar el script, no al importarlo
    filas = leer_catalogo("catalogo.csv")   # se da por hecho: el archivo del proveedor, ya descargado
    productos = validar_filas(filas)
    print(f"productos listos para guardar: {len(productos)}")
```

`leer_catalogo` y `validar_filas` son las funciones de [[context-managers]] y [[excepciones]], definidas más arriba en el mismo archivo. El script se ejecuta desde la carpeta `tienda-api/` cada vez que llega el archivo del proveedor. Con el archivo de dos filas de [[context-managers]], la de la taza se descarta:

```bash
python3 scripts/importar_catalogo.py
# descartada: taza
# productos listos para guardar: 1
```

Si un test importa el archivo para probar `validar_filas`, ese bloque no se ejecuta: el catálogo no se carga.

## bad

```python
# tienda.py
from precios import *         # trae todo lo que define precios.py, sin decir qué
from descuentos import *      # y todo lo de descuentos.py, que también define total()
```

El segundo import tapa el `total` del primero sin avisar, y `total(2, CAFE)` llama al de `descuentos`. Quien lee `tienda.py` no puede saber de qué archivo sale cada nombre.

## good

```python
# tienda.py
from precios import CAFE, total   # cada nombre dice de qué módulo sale
import descuentos                 # lo suyo se usa con su prefijo: descuentos.total()
```

Cada nombre dice de dónde viene, y los dos `total` conviven: `total` es el de `precios`, y `descuentos.total`, el otro.

## bridge:typescript

`from precios import total` se parece a `import { total } from "./precios"` de TypeScript. La diferencia que más confunde: en TypeScript solo puedes importar lo que el archivo marca con `export`; en Python no hay `export`, y cualquier nombre definido en el nivel de arriba del módulo se puede importar. Además, Python no busca el archivo por una ruta como `"./precios"`, sino por nombre de módulo, empezando por la carpeta del script que ejecutas.

## interview

Un módulo es un archivo `.py` y un paquete es una carpeta de módulos, con un `__init__.py` que puede estar vacío. Con `import modulo` uso sus nombres con prefijo, y con `from modulo import nombre` traigo nombres sueltos; evito `import *`, porque no deja ver de dónde sale cada nombre. Python ejecuta el código de un módulo solo la primera vez que se importa. Y `if __name__ == "__main__":` separa lo que debe correr al ejecutar el archivo de lo que se define para importarlo, como en el script de la tienda que importa el catálogo.

## myths

- **"Puedo llamar a mi archivo `json.py` o `csv.py` sin problema."** Python busca los módulos primero en la carpeta del script que ejecutas, antes que en su biblioteca estándar. `import json` trae tu archivo, y `json.dumps(...)` falla con `AttributeError: module 'json' has no attribute 'dumps'`, porque tu archivo no lo tiene.
- **"`from precios import CAFE` no ejecuta `precios.py`: solo trae `CAFE`."** Ejecuta el archivo entero, como `import precios`; la diferencia es qué nombres quedan disponibles después. Si `precios.py` imprime algo al cargarse, también lo imprime con `from`.
- **"Cada `import` vuelve a ejecutar el módulo."** Solo la primera vez que se importa mientras el programa corre. Los `import` siguientes reutilizan el módulo ya cargado: si cambias `precios.py` con el programa abierto, no verás el cambio hasta volver a arrancarlo.
- **"Si dos módulos se importan el uno al otro, Python entra en un bucle."** No hay bucle: el segundo `import` recibe el primer módulo a medio cargar, con lo que haya definido hasta ese momento. Si le pide con `from ... import` un nombre que todavía no existe, Python se detiene con un `ImportError`, y dentro de un paquete el mensaje dice `most likely due to a circular import`: es un *import circular*. Con `import modulo`, usando sus nombres con el prefijo dentro de las funciones, no falla, porque el nombre se busca al llamar a la función, cuando los dos ya terminaron de cargarse.

---
title: Context managers y with
short: Context managers y with
summary: Un context manager prepara algo al entrar en un with y lo limpia al salir, aunque haya un error. Así se cierra un archivo sin olvidarlo.
concepts:
  context-manager:
    name: context manager
    aliases: []
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué garantiza `with open("pedidos.csv") as f:`?
        options:
          - Que el archivo existe
          - Que se cierra al salir del bloque, incluso con error
          - Que la lectura es async
          - Que no hay excepciones
        answer: 1
        why: "Al salir del bloque, termine bien o con un error, `with` llama al `__exit__` del archivo, y ese `__exit__` lo cierra. No comprueba nada antes ni evita los errores: si el bloque falla, el error sigue saliendo."
---

## definition

Un **context manager** es un objeto que prepara algo al entrar en un bloque `with` y lo limpia al salir, pase lo que pase dentro. El caso de siempre es un archivo: `with open(...)` lo abre y lo cierra solo, aunque haya un error en medio.

Hace lo mismo que un `try` con `finally` ([[excepciones]]), pero la limpieza está escrita una vez, dentro del objeto, y no puedes olvidarla.

## analogy

Pedir las llaves de la bodega en la recepción de un edificio. Al entrar firmas y te las dan (lo que se prepara al entrar en el `with`), haces lo tuyo dentro (el bloque) y al salir las devuelves, hayas encontrado lo que buscabas o no (la limpieza al salir). La recepción (el context manager) se encarga de que nadie se vaya con las llaves.

## problem

Sin `with`, si entre abrir un archivo y cerrarlo salta un error, el `close()` nunca se ejecuta y el archivo queda abierto. Y lo que escribiste puede no llegar entero al disco, aunque el programa termine bien.

## code:example

### Paso 1. Abrir y cerrar un archivo a mano

`open()` abre un archivo y devuelve un objeto para leerlo o escribirlo, y `close()` lo cierra. Hasta que no se cierra, lo escrito puede no estar en el disco.

```python
archivo = open("notas.txt", "w")   # "w": para escribir; si ya existe, se borra lo que tenía
archivo.write("café")
archivo.close()                    # sin esta línea, el archivo se queda abierto
print(archivo.closed)              # closed dice si ya está cerrado
# True
```

### Paso 2. `with` lo cierra solo al terminar el bloque

`with` abre el archivo, le da el nombre que va después de `as` y lo cierra al salir del bloque, sin llamar a `close()`.

```python
with open("notas.txt") as archivo:   # sin modo, open() abre para leer
    print(archivo.read())
print(archivo.closed)                # fuera del bloque: ya está cerrado
# café
# True
```

### Paso 3. Lo cierra aunque haya un error dentro

`with` no atrapa el error: lo deja salir, como si no estuviera. Pero antes de que salga del bloque, cierra el archivo.

```python
try:
    with open("notas.txt") as archivo:
        int(archivo.read())              # "café" no es un número: ValueError
except ValueError:
    print("falló dentro del with")
print(archivo.closed)                    # el with lo cerró antes de que el error llegara al except
# falló dentro del with
# True
```

### Paso 4. Por dentro: `__enter__` y `__exit__`

Un context manager es un objeto con dos métodos: `__enter__`, que `with` llama al entrar, y `__exit__`, que llama al salir, haya habido error o no. El objeto que devuelve `open()` es un context manager: su `__exit__` cierra el archivo.

```python
class Aviso:
    def __enter__(self):                        # 1. al entrar en el with
        print("entrando")
        return self                             # lo que devuelve es lo que recibe "as"
    def __exit__(self, tipo, valor, traza):     # 3. al salir; si no hubo error, los tres son None
        print("saliendo")

with Aviso():
    print("dentro del bloque")                  # 2. el bloque
# entrando
# dentro del bloque
# saliendo
```

Para código asíncrono ([[async-await]]) hay una versión aparte, `async with`, que usa `__aenter__` y `__aexit__`. El `with` normal no tiene nada de asíncrono.

### Paso 5. Lo mismo con una función: `@contextmanager`

El decorador `@contextmanager`, de la biblioteca estándar ([[decoradores]]), convierte una función con `yield` ([[generadores]]) en un context manager. El `yield` marca el momento en que se ejecuta el bloque.

```python
from contextlib import contextmanager

@contextmanager
def aviso():
    print("entrando")            # lo de antes del yield hace de __enter__
    try:
        yield                    # aquí se ejecuta el bloque del with
    finally:
        print("saliendo")        # en un finally: se ejecuta aunque el bloque falle

with aviso():
    print("dentro del bloque")
# entrando
# dentro del bloque
# saliendo
```

### Paso 6. En el proyecto: leer el archivo del catálogo

```python
# scripts/importar_catalogo.py
import csv

def leer_catalogo(ruta: str) -> list[dict]:
    with open(ruta, newline="", encoding="utf-8") as archivo:   # newline="": lo pide el módulo csv
        return list(csv.DictReader(archivo))   # al salir con este return, el with cierra el archivo
```

El script de la tienda que importa el catálogo la llama con el archivo que envía el proveedor. `csv.DictReader` convierte cada fila en un diccionario, con los nombres de la primera fila como claves. Si el archivo es este:

```text
nombre,precio
café,38000
taza,25.000
```

`leer_catalogo` devuelve `[{'nombre': 'café', 'precio': '38000'}, {'nombre': 'taza', 'precio': '25.000'}]`. Los valores llegan como texto, y por eso `validar_filas` los convierte con `int()` ([[excepciones]]). En la tienda hay otro `with` que ya viste: `get_session`, en `app/db.py`, abre la sesión de base de datos con `with` y la cierra cuando la respuesta ya salió ([[inyeccion-con-depends]]).

## bad

```python
archivo = open("notas.txt", "w")
archivo.write("café")
precio = int("25.000")                 # un error antes de cerrar...
archivo.close()                        # ...y esta línea nunca se ejecuta
# ValueError: invalid literal for int() with base 10: '25.000'
```

El error salta antes de `close()`: el archivo queda abierto, y lo escrito puede no llegar al disco. Se nota después, cuando otro programa abre el archivo y lo encuentra vacío o a medias.

## good

```python
with open("notas.txt", "w") as archivo:
    archivo.write("café")
    precio = int("25.000")             # el mismo error
# ValueError: invalid literal for int() with base 10: '25.000'
```

El error sigue saliendo, pero antes el `with` cierra el archivo, y cerrarlo guarda en el disco lo que ya se había escrito.

## bridge:typescript

Lo más parecido en TypeScript es `using` (desde TypeScript 5.2): al terminar el bloque, se llama al método `[Symbol.dispose]()` del objeto, igual que `with` llama a `__exit__`. La diferencia que más confunde: una variable declarada con `using` solo existe dentro de su bloque, como una con `const`. En Python, el nombre que va después de `as` sigue existiendo al salir del `with`; lo que cambia es que el archivo ya está cerrado.

## interview

Un context manager prepara un recurso al entrar en un `with` y lo libera al salir, pase lo que pase dentro: Python llama a su `__enter__` al empezar el bloque y a su `__exit__` al terminar, también si hubo un error. Es lo mismo que un `try` con `finally`, pero la limpieza queda escrita una vez, dentro del objeto. Lo uso con archivos, para que se cierren siempre, y en FastAPI la dependencia `get_session` abre la sesión de base de datos con `with`. Para escribir uno propio, lo más corto es `@contextmanager`, con el `yield` dentro de un `try` y un `finally`.

## myths

- **"`with` atrapa los errores del bloque."** No los atrapa: el error sigue saliendo, como en el paso 3, y para tratarlo necesitas tu propio `try`. Lo único que garantiza `with` es que la limpieza se haga antes de que el error salga.
- **"Al salir del `with`, la variable desaparece."** Sigue existiendo, como `archivo` en el paso 2; lo que pasa es que el archivo ya está cerrado. Si intentas leerlo, Python lanza `ValueError: I/O operation on closed file.`
- **"Con `@contextmanager`, lo que va después del `yield` se ejecuta siempre."** Solo si va en un `finally`. Si el bloque del `with` falla, el error aparece en el `yield`, y sin `try` y `finally` lo que venía detrás no se ejecuta: la limpieza no se hace.

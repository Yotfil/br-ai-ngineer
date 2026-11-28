---
title: Hilos, procesos y el GIL
short: Hilos, procesos y GIL
summary: Los hilos sirven para esperar, pero el GIL deja calcular a uno solo a la vez. Para repartir un cálculo se usan procesos.
concepts:
  gil:
    name: GIL
    aliases:
      - Global Interpreter Lock
  hilos-vs-procesos:
    name: hilos vs. procesos
    aliases:
      - threads vs. processes
exercises:
  - type: classify
    prompt: ¿Qué herramienta de concurrencia usarías?
    categories:
      - async
      - hilos
      - procesos
    items:
      - text: Llamar a 50 APIs de proveedores con httpx.AsyncClient
        category: async
        why: "Son esperas de red y la librería ya es asíncrona: un solo event loop tiene las 50 en curso a la vez, sin crear un hilo para cada una."
      - text: Redimensionar 10.000 fotos de productos
        category: procesos
        why: "Es cálculo, no espera: el GIL turnaría a los hilos y no se ganaría tiempo. Los procesos reparten las fotos entre los núcleos."
      - text: Usar un SDK legacy bloqueante sin versión async
        category: hilos
        why: "La librería espera sin `await`: llamada desde una corrutina, pararía el event loop. Con `asyncio.to_thread` espera en otro hilo y el resto sigue."
      - text: Calcular estadísticas de ventas en Python puro con millones de filas
        category: procesos
        why: "Python puro haciendo cuentas necesita el GIL todo el tiempo, así que dos hilos no calculan a la vez. Dos procesos, cada uno con su GIL, sí."
---

## definition

Un **hilo** es una línea de ejecución dentro de un programa: con varios, el programa hace varias cosas a la vez, y todos comparten la misma memoria. Un **proceso** es un programa en marcha, con su propia memoria: varios procesos de Python son como varios Python independientes.

En Python, el **GIL** deja que un solo hilo ejecute código Python en cada momento. Por eso los hilos sirven para esperar, pero no para calcular más rápido; para eso se usan procesos.

## analogy

Una cocina con varios cocineros (los hilos) y un solo cuchillo (el GIL): solo corta quien lo tiene. Si un cocinero espera a que hierva el agua (una espera de red o de disco), suelta el cuchillo y otro sigue cortando: esperar a la vez funciona. Pero si todo el trabajo es cortar (un cálculo), más cocineros no lo acortan. Varias cocinas, cada una con su cuchillo (los procesos), sí cortan a la vez.

## problem

Si repartes un cálculo pesado entre varios hilos para que vaya más rápido, tarda lo mismo que con uno: el GIL los turna. Y al revés, si descartas los hilos por culpa del GIL, pierdes una herramienta que sí funciona para esperar, por ejemplo cuando tu código asíncrono tiene que usar una librería que no lo es.

## code:example

### Paso 1. Un hilo ejecuta una función mientras el programa sigue

`threading.Thread` crea un hilo que ejecutará la función que le pasas en `target`, con los argumentos de `args`. `start()` lo pone en marcha y `join()` espera a que termine.

```python
import threading
import time

def descargar(nombre: str):
    time.sleep(1)                      # simula una espera de red
    print(f"listo: {nombre}")

hilo = threading.Thread(target=descargar, args=("catálogo",))   # args es una tupla: la coma hace falta
hilo.start()                           # el hilo empieza y el programa sigue sin esperarlo
print("sigo con otra cosa")            # sale primero: el hilo todavía está esperando
hilo.join()                            # aquí sí: espera a que el hilo termine
# sigo con otra cosa
# listo: catálogo
```

### Paso 2. Varios hilos esperan a la vez

`map(funcion, lista)` llama a la función con cada elemento de la lista, uno detrás de otro. `ThreadPoolExecutor`, del módulo `concurrent.futures`, crea un grupo de hilos (un *pool*), y su `pool.map` hace lo mismo que `map`, pero reparte las llamadas entre esos hilos. `list()` recoge los resultados, en el orden de la lista.

```python
from concurrent.futures import ThreadPoolExecutor

PRECIOS = {"café": 38000, "taza": 25000, "molinillo": 120000}

def consultar_precio(producto: str) -> int:
    time.sleep(1)                                  # simula la espera de una respuesta por la red
    return PRECIOS[producto]

inicio = time.perf_counter()
with ThreadPoolExecutor() as pool:                 # al salir del with, espera a que terminen todos
    precios = list(pool.map(consultar_precio, ["café", "taza", "molinillo"]))
print(precios, f"{time.perf_counter() - inicio:.0f} s")
# [38000, 25000, 120000] 1 s
```

Las tres esperas de un segundo van juntas y el total es un segundo. Si la librería que espera ya es asíncrona, como `httpx.AsyncClient`, no hace falta ningún hilo: basta el event loop ([[async-await]]).

### Paso 3. Con cálculo, los hilos no ganan tiempo: el GIL

`calcular` solo hace cuentas: suma los cuadrados de los números de 0 a n - 1, sin ninguna espera. `30_000_000` es treinta millones: los guiones bajos solo separan las cifras. `round()` redondea al entero más cercano.

```python
def calcular(n: int) -> int:
    return sum(i * i for i in range(n))

inicio = time.perf_counter()
list(map(calcular, [30_000_000, 30_000_000]))            # uno detrás de otro, sin hilos
uno_tras_otro = time.perf_counter() - inicio

inicio = time.perf_counter()
with ThreadPoolExecutor() as pool:
    list(pool.map(calcular, [30_000_000, 30_000_000]))   # cada cálculo en su hilo
con_hilos = time.perf_counter() - inicio
print(round(uno_tras_otro / con_hilos))                  # cuántas veces más rápido con dos hilos
# 1
```

Con dos hilos tarda lo mismo. Es el **GIL** (*Global Interpreter Lock*, el candado global del intérprete): solo el hilo que lo tiene ejecuta código Python, y los demás esperan su turno. Esperar a la red o al disco lo suelta, y por eso en el paso 2 los hilos sí ganaron tiempo.

### Paso 4. Con procesos, el cálculo sí se reparte

`ProcessPoolExecutor` se usa igual que `ThreadPoolExecutor`, pero reparte el trabajo entre procesos. Cada proceso es un Python aparte, con su propio GIL, así que los dos cálculos van a la vez en dos núcleos del procesador (las partes que ejecutan instrucciones al mismo tiempo; hoy casi todos los procesadores tienen varios). Cada proceso nuevo importa el archivo del programa, y por eso va en un archivo, con el arranque dentro de `if __name__ == "__main__":` ([[modulos-y-paquetes]]).

```python
# calculo.py
import time
from concurrent.futures import ProcessPoolExecutor

def calcular(n: int) -> int:
    return sum(i * i for i in range(n))

if __name__ == "__main__":         # sin el if, cada proceso nuevo lanzaría otros al importar el archivo
    inicio = time.perf_counter()
    list(map(calcular, [30_000_000, 30_000_000]))
    uno_tras_otro = time.perf_counter() - inicio
    inicio = time.perf_counter()
    with ProcessPoolExecutor() as pool:
        list(pool.map(calcular, [30_000_000, 30_000_000]))
    print(round(uno_tras_otro / (time.perf_counter() - inicio)))
```

```bash
python3 calculo.py
# 2
```

Con dos procesos tarda casi la mitad. En un procesador con un solo núcleo libre no habría ganancia.

### Paso 5. En el proyecto: FastAPI ejecuta los endpoints `def` en hilos

```python
# app/productos/router.py
from fastapi import APIRouter

from app.productos import repository     # se da por hecho: las consultas de productos

router = APIRouter()

@router.get("/v1/productos")
def listar_productos(pagina: int = 1, tamano: int = 20):   # def, no async def: FastAPI la ejecuta en un hilo
    return repository.listar(pagina, tamano)                # espera a la base de datos sin frenar al servidor
```

Es el endpoint que ya viste en [[funciones-y-parametros]]. Cada vez que llega `GET /v1/productos`, FastAPI no llama a esta función directamente, porque al ser `def` y no `async def` bloquearía el servidor: la manda a uno de los hilos de su *threadpool* (un grupo de hilos preparado de antemano, como el `ThreadPoolExecutor` del paso 2) y espera el resultado. Así, mientras `repository.listar` espera a la base de datos, el servidor sigue atendiendo otras peticiones. Cuándo conviene `def` y cuándo `async def` está en [[endpoints-async-vs-sync]].

## bad

```python
import asyncio
import time

def consultar_proveedor(producto: str) -> int:    # una librería bloqueante: espera sin await
    time.sleep(1)
    return 38000

async def consultar(producto: str) -> int:
    return consultar_proveedor(producto)          # llamada tal cual: el event loop se para mientras espera
async def main():
    inicio = time.perf_counter()
    await asyncio.gather(consultar("café"), consultar("taza"))
    print(f"{time.perf_counter() - inicio:.0f} s")
asyncio.run(main())
# 2 s
```

`consultar_proveedor` es una librería **bloqueante**: espera sin `await`, y llamada tal cual desde una corrutina para el event loop, así que las dos consultas van una detrás de otra. Pasa con librerías antiguas (*legacy*), como el SDK de un proveedor (la librería que publica para usar su servicio) que no tiene versión asíncrona. Se nota en que el programa tarda la suma de todas las esperas.

## good

```python
import asyncio
import time

def consultar_proveedor(producto: str) -> int:    # la misma librería bloqueante
    time.sleep(1)
    return 38000

async def consultar(producto: str) -> int:
    return await asyncio.to_thread(consultar_proveedor, producto)   # en otro hilo: el event loop sigue libre
async def main():
    inicio = time.perf_counter()
    await asyncio.gather(consultar("café"), consultar("taza"))
    print(f"{time.perf_counter() - inicio:.0f} s")
asyncio.run(main())
# 1 s
```

`asyncio.to_thread()` ejecuta la función en otro hilo y devuelve algo que se espera con `await`. La espera ocurre en ese hilo, el event loop queda libre y las dos consultas van juntas.

## bridge:typescript

En Node, tu JavaScript corre por defecto en un solo hilo, con un event loop, como asyncio. Para cálculo pesado, Node tiene los *worker threads* (`worker_threads`), que según su documentación sirven para operaciones de JavaScript que usan mucha CPU. La diferencia que más confunde: en Python los hilos existen y comparten memoria, pero el GIL los turna para ejecutar código; por eso, para calcular a la vez, Python usa procesos.

## interview

En Python, el GIL deja que un solo hilo ejecute código Python a la vez. Por eso uso hilos para esperar, por ejemplo con `ThreadPoolExecutor`, o con `asyncio.to_thread` cuando tengo que llamar a una librería bloqueante desde código async: esperar a la red o al disco suelta el GIL. Para cálculo pesado uso procesos, con `ProcessPoolExecutor`: cada proceso es un Python aparte con su propio GIL, así que sí reparten el trabajo entre núcleos. Y en FastAPI, un endpoint `def` se ejecuta en un hilo de su threadpool, para no bloquear el servidor.

## myths

- **"Con más hilos, un cálculo va más rápido."** En el paso 3, dos hilos tardan lo mismo que uno: el GIL deja ejecutar Python a uno solo a la vez. Para repartir un cálculo hacen falta procesos, como en el paso 4.
- **"Por culpa del GIL, los hilos no sirven para nada en Python."** Sirven para esperar, como en el paso 2: mientras un hilo espera a la red o al disco, suelta el GIL y otro avanza. La documentación de `threading` lo dice: siguen siendo adecuados para varias tareas de entrada y salida a la vez.
- **"Python ya no tiene GIL."** Desde Python 3.13 existe una versión aparte sin GIL (*free-threaded*), y en Python 3.14 tiene soporte oficial. Pero es una instalación opcional: la normal lo sigue teniendo, como la 3.14.7 con la que se ejecutó este tema.

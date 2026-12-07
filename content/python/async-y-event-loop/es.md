---
title: async/await y el event loop
short: async/await
summary: Una función async se pausa en cada await mientras espera. El event loop aprovecha esas pausas para avanzar otras tareas.
concepts:
  async-await:
    name: async/await
    aliases:
      - async await
  event-loop:
    name: event loop
    aliases: []
exercises:
  - type: choice
    prompt: ¿Qué imprime este código?
    items:
      - q: ¿Qué imprime?
        code: |-
          async def f():
              return 1

          print(f())
        options:
          - "1"
          - "&lt;coroutine object f at 0x...> y un RuntimeWarning"
          - Promise { 1 }
          - None
        answer: 1
        why: "Llamar a una función `async` no ejecuta su cuerpo: devuelve una corrutina, y eso es lo que recibe `print`. Como nadie la espera con `await`, Python avisa además de que nunca se ejecutó. El `1` solo saldría con `print(asyncio.run(f()))`."
---

## definition

Una **función asíncrona**, escrita con `async def`, puede pausarse a mitad mientras espera algo que tarda, como una respuesta por la red, y seguir después en el mismo punto. `await` marca dónde se pausa. El **event loop** es el bucle que decide qué función asíncrona avanza en cada momento: mientras una espera, adelanta otra.

Así, un programa puede tener muchas esperas en curso a la vez. Sirve para esperar mejor, no para calcular más rápido.

## analogy

Un mesero que atiende varias mesas (el event loop). Toma el pedido de una mesa y, mientras la cocina lo prepara (el `await`: esa función espera), atiende otra en lugar de quedarse parado. Cuando el plato está listo, vuelve a esa mesa y sigue donde lo dejó (la función continúa después del `await`). Hay un solo mesero: si se pone a cocinar él (un cálculo largo), ninguna mesa avanza.

## problem

Si una función asíncrona espera sin `await`, por ejemplo con `time.sleep()` o con una librería que no es asíncrona, el event loop se queda parado con ella y ninguna otra tarea avanza. Un programa que debía hacer diez consultas a la vez las hace una detrás de otra. No salta ningún error: solo se nota que va lento.

## code:example

### Paso 1. `async def` crea una corrutina: llamarla no ejecuta nada

Al llamar a una función con `async def` no se ejecuta su cuerpo. Devuelve una **corrutina**: un objeto que guarda ese trabajo pendiente hasta que alguien lo ejecute.

```python
async def saludar():
    return "hola"

print(saludar())     # no imprime "hola": imprime la corrutina
# <coroutine object saludar at 0x...>
```

`0x...` es la dirección en memoria del objeto, que cambia en cada ejecución. Como la corrutina se descarta sin ejecutarse, Python escribe además en la terminal un aviso, `RuntimeWarning: coroutine 'saludar' was never awaited` ("nunca se esperó con `await`"). Es un aviso, no un error: el programa sigue.

### Paso 2. `asyncio.run` crea el event loop y la ejecuta

`asyncio` es el módulo de la biblioteca estándar para el código asíncrono. `asyncio.run()` crea un event loop, ejecuta en él la corrutina hasta el final, devuelve lo que ella devuelve y cierra el event loop. Es la puerta de entrada de un programa asíncrono: se llama una vez, al empezar.

```python
import asyncio

print(asyncio.run(saludar()))   # ahora sí se ejecuta el cuerpo de saludar
# hola
```

### Paso 3. `await` espera el resultado de otra corrutina

Dentro de una función asíncrona, `await` ejecuta otra corrutina y espera su resultado. `asyncio.sleep(1)` es una corrutina que solo espera un segundo: aquí hace de respuesta que tarda en llegar por la red. `time.perf_counter()` es un reloj para medir cuánto tarda algo, y `:.0f` redondea los segundos a un número entero.

```python
import time

PRECIOS = {"café": 38000, "taza": 25000}
async def consultar_precio(producto: str) -> int:
    await asyncio.sleep(1)                     # simula la espera de una respuesta por la red
    return PRECIOS[producto]

async def main():
    inicio = time.perf_counter()
    cafe = await consultar_precio("café")      # 1. espera 1 s
    taza = await consultar_precio("taza")      # 2. empieza solo cuando terminó la primera
    print(cafe, taza, f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(main())
# 38000 25000 2 s
```

Con dos `await` seguidos, las esperas se suman: 2 segundos.

### Paso 4. `asyncio.gather` las espera a la vez

`asyncio.gather()` ejecuta varias corrutinas a la vez y devuelve una lista con sus resultados, en el mismo orden en que se las pasaste. Cuando la consulta del café llega a su `await`, el event loop no se queda esperando: arranca la de la taza. Las dos esperas van juntas, y el total baja a un segundo.

```python
async def main():
    inicio = time.perf_counter()
    precios = await asyncio.gather(consultar_precio("café"), consultar_precio("taza"))
    print(precios, f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(main())
# [38000, 25000] 1 s
```

Esto se llama **concurrencia**: varias tareas en curso al mismo tiempo, que avanzan por turnos. Nunca se ejecutan dos líneas de Python a la vez; lo que se solapa son las esperas.

### Paso 5. En el proyecto: descargar el catálogo del proveedor

`httpx` es una librería para hacer peticiones HTTP, y `httpx.AsyncClient` es su cliente asíncrono. Se abre con `async with`, la versión asíncrona de `with` ([[context-managers]]), y `await cliente.get(url)` pide la dirección y espera la respuesta sin parar el event loop.

```python
# scripts/importar_catalogo.py
import httpx

async def descargar_catalogo(url: str, ruta: str) -> None:
    async with httpx.AsyncClient() as cliente:   # lo cierra al salir, aunque algo falle
        respuesta = await cliente.get(url)       # mientras llega, el event loop queda libre
        respuesta.raise_for_status()             # 404 o 500: error, en vez de guardar esa página
    with open(ruta, "w", encoding="utf-8") as archivo:
        archivo.write(respuesta.text)            # text: el cuerpo de la respuesta, como texto
```

El script de la tienda la ejecuta al empezar, con `asyncio.run(descargar_catalogo(URL_CATALOGO, "catalogo.csv"))`, y después lee el archivo con `leer_catalogo` ([[context-managers]]). `raise_for_status()` lanza un error si la respuesta no tiene un código de éxito, de la familia 2xx ([[codigos-de-estado]]). Aquí hay una sola descarga, así que todavía no se gana tiempo: si el script tuviera que descargar varios archivos, `asyncio.gather` esperaría todas las respuestas a la vez, como en el paso 4.

## bad

```python
import asyncio
import time

async def consultar_precio(producto: str) -> int:
    time.sleep(1)                  # espera sin await: el event loop no puede atender nada más
    return 38000

async def main():
    inicio = time.perf_counter()
    await asyncio.gather(consultar_precio("café"), consultar_precio("taza"))
    print(f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(main())
# 2 s
```

Es el `gather` del paso 4, pero tarda 2 segundos: `time.sleep()` detiene el programa entero, también el event loop, y la taza no empieza hasta que termina el café. No hay ningún error ni aviso; solo se nota en que va lento.

## good

```python
import asyncio
import time

async def consultar_precio(producto: str) -> int:
    await asyncio.sleep(1)         # espera lo mismo, pero devuelve el control al event loop
    return 38000

async def main():
    inicio = time.perf_counter()
    await asyncio.gather(consultar_precio("café"), consultar_precio("taza"))
    print(f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(main())
# 1 s
```

Con `await asyncio.sleep(1)`, mientras una consulta espera, el event loop arranca la otra, y las dos esperas van juntas.

## bridge:typescript

La sintaxis es casi la misma, y `asyncio.gather` hace el papel de `Promise.all`, que espera varias promesas y devuelve sus resultados juntos. La diferencia que más confunde: en JavaScript, llamar a una función `async` devuelve una `Promise` y su cuerpo empieza a ejecutarse en ese momento, hasta el primer `await`. En Python, llamarla solo crea la corrutina, que no hace nada hasta que la esperas con `await` o la ejecutas con `asyncio.run()`. Lo que más se parece a una `Promise` es una **Task**: `asyncio.create_task()` entrega la corrutina al event loop, que la arranca en cuanto tu función llega a su siguiente `await` aunque nadie la esté esperando, y `tarea.cancel()` la detiene lanzando dentro de ella un `CancelledError`.

## interview

Una función `async def` devuelve una corrutina, que no se ejecuta hasta que la esperas con `await` o la lanzas con `asyncio.run()`. El event loop va alternando entre corrutinas: cada vez que una llega a un `await` y tiene que esperar, avanza otra. Por eso async sirve para tener muchas esperas de red en curso a la vez, por ejemplo con `asyncio.gather`, pero no acelera los cálculos: nunca se ejecutan dos cosas a la vez. Lo que hay que evitar es una espera sin `await`, como `time.sleep()`, porque detiene el event loop y con él todas las tareas.

## myths

- **"Llamar a una función `async` la ejecuta."** Solo crea la corrutina, como en el paso 1. Si nadie la espera con `await`, su cuerpo nunca se ejecuta: Python deja el aviso de que no se esperó y el programa sigue como si nada.
- **"Con `async def`, el código ya no bloquea."** `async def` solo permite pausar en los `await`. Una espera sin `await`, como `time.sleep()` o una librería que no es asíncrona, para el event loop entero, como en el ejemplo riesgoso: las tareas que debían ir a la vez van una detrás de otra.
- **"async hace que los cálculos vayan más rápido."** El event loop ejecuta una sola cosa a la vez, así que solo gana tiempo cuando hay esperas. Un cálculo largo dentro de una corrutina, además, frena a todas las demás mientras dura. Para repartir un cálculo se usan procesos ([[hilos-procesos-y-gil]]).

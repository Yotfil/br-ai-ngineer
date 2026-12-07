---
title: Endpoints async vs sync
short: async def vs def
summary: "FastAPI ejecuta un endpoint async def en el event loop y uno def en un hilo aparte. Se elige según cómo espera lo de dentro."
concepts:
  threadpool:
    name: threadpool
    aliases: []
exercises:
  - type: classify
    prompt: ¿Declararías el endpoint con async def o con def?
    categories:
      - async def
      - def
    items:
      - text: Usa httpx.AsyncClient para consultar un proveedor
        category: async def
        why: "Su cliente se espera con `await`: mientras llega la respuesta del proveedor, el event loop atiende otras peticiones sin ocupar ningún hilo."
      - text: Usa requests para consultar un proveedor
        category: def
        why: "`requests` espera la respuesta sin `await`. Dentro de un `async def` pararía el event loop; con `def`, esa espera ocurre en un hilo del threadpool."
      - text: Usa la Session síncrona de SQLModel
        category: def
        why: "Sus consultas esperan a la base de datos sin `await`. Con `def`, la espera ocurre en un hilo y no frena a las demás peticiones."
      - text: Usa AsyncSession con asyncpg
        category: async def
        why: "Sus consultas se esperan con `await`, así que mientras la base de datos responde el event loop puede atender otras peticiones."
      - text: No sabes si la librería es async
        category: def
        why: "Si resulta ser síncrona, con `def` su espera ocupa solo un hilo; con `async def` pararía el servidor entero. Por eso, en la duda, la documentación de FastAPI recomienda `def`."
---

## definition

Un endpoint de FastAPI se puede declarar con `async def` o con `def`, y FastAPI no ejecuta igual los dos. Uno `async def` lo ejecuta en el event loop: sirve cuando todo lo que espera, lo espera con `await`. Uno `def` lo manda a un hilo de su **threadpool**, un grupo de hilos preparado de antemano, para que sus esperas no frenen al servidor.

Te sirve recordar dos ideas. El event loop es el bucle que va turnando las funciones asíncronas mientras esperan ([[event-loop]]), y un hilo es otra línea de ejecución dentro del mismo programa ([[hilos-vs-procesos]]).

## analogy

Un restaurante con un mesero (el event loop) y varios ayudantes (los hilos del threadpool). El mesero toma un pedido, lo pasa a la cocina y, mientras se prepara (un `await`), atiende otra mesa: así trabaja un endpoint `async def`. Si hay un encargo en el que toca esperar de pie, como hacer una fila en el banco (una librería que espera sin `await`), se lo da a un ayudante y sigue atendiendo: así trata FastAPI un endpoint `def`. Lo que no puede hacer es ir él mismo a la fila (una espera sin `await` dentro de `async def`): mientras tanto, ninguna mesa avanza.

## problem

Si declaras con `async def` un endpoint que usa una librería que espera sin `await`, mientras espera el event loop se queda parado y el servidor no atiende ninguna otra petición: las que llegan van en fila. No salta ningún error, y con un solo usuario ni se nota. Con diez peticiones a la vez, la última tarda lo que tardan las diez juntas.

## code:example

### Paso 1. El mismo endpoint, con `async def` o con `def`

FastAPI acepta las dos formas, y puedes mezclarlas en la misma aplicación. Lo que escribes dentro puede ser igual; lo que cambia es quién lo ejecuta.

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/v1/productos/{id}")
async def obtener_producto(id: int):    # async def: FastAPI la ejecuta en el event loop
    return {"id": id}

@app.get("/v1/productos")
def listar_productos(pagina: int = 1, tamano: int = 20):   # def: la manda a un hilo
    return {"pagina": pagina, "tamano": tamano}

# GET /v1/productos/42
# {"id":42}
```

Con `async def` (una función asíncrona, [[async-await]]), FastAPI llama a la función él mismo, dentro del event loop. Con `def`, no la llama directamente: la envía a un hilo de su threadpool y espera a que termine, porque llamarla en el event loop bloquearía el servidor.

### Paso 2. Lo que hace FastAPI con cada endpoint

Por dentro, FastAPI mira si el endpoint se definió con `async def`, con `inspect.iscoroutinefunction()`. Si es así, lo espera con `await`. Si no, lo ejecuta con `anyio.to_thread.run_sync()`: AnyIO es una librería que se instala con FastAPI, y `run_sync` hace lo mismo que `asyncio.to_thread()` de [[hilos-procesos-y-gil]], ejecutar una función normal en otro hilo y devolver algo que se espera con `await`. Esta es una versión reducida de ese código, que puedes ejecutar:

```python
import asyncio
import inspect
import threading

import anyio.to_thread

async def atender(endpoint):                          # lo que hace FastAPI con cada petición, reducido
    if inspect.iscoroutinefunction(endpoint):         # ¿se definió con async def?
        return await endpoint()                       # 1. sí: lo espera en el event loop
    return await anyio.to_thread.run_sync(endpoint)   # 2. no: lo ejecuta en un hilo del threadpool
```

```python
async def con_async():
    return threading.current_thread().name   # el nombre del hilo que ejecuta esta línea

def con_def():
    return threading.current_thread().name

async def main():
    print(await atender(con_async))
    print(await atender(con_def))

asyncio.run(main())
# MainThread
# AnyIO worker thread
```

`MainThread` es el hilo principal del programa, donde corre el event loop. `AnyIO worker thread` es uno de los hilos del threadpool.

### Paso 3. Con `def`, una espera no frena a las demás peticiones

Aquí `time.sleep(1)` hace de librería que espera sin `await`, como una consulta a la base de datos. `asyncio.gather()` ([[async-y-event-loop]]) atiende dos peticiones a la vez, y `time.perf_counter()` mide cuánto tardan entre las dos.

```python
import time

def obtener_con_def():
    time.sleep(1)                      # espera sin await, como una consulta a la base de datos
    return "listo"

async def dos_peticiones(endpoint):
    inicio = time.perf_counter()
    await asyncio.gather(atender(endpoint), atender(endpoint))   # llegan dos a la vez
    print(f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(dos_peticiones(obtener_con_def))
# 1 s
```

Cada petición espera en su propio hilo, así que las dos esperas van juntas: 1 segundo, no 2.

### Paso 4. Con `async def`, una espera sin `await` frena a todas

```python
async def obtener_con_async():
    time.sleep(1)                      # la misma espera, ahora dentro del event loop
    return "listo"

async def obtener_con_await():
    await asyncio.sleep(1)             # una espera con await: suelta el event loop
    return "listo"

asyncio.run(dos_peticiones(obtener_con_async))
# 2 s
asyncio.run(dos_peticiones(obtener_con_await))
# 1 s
```

FastAPI espera el endpoint `async def` en el event loop, y `time.sleep()` lo detiene entero: la segunda petición no empieza hasta que termina la primera. Es el endpoint del paso 3 con una palabra más, `async`, y tarda el doble. Con `await asyncio.sleep(1)`, que sí suelta el event loop, las dos esperas vuelven a ir juntas.

### Paso 5. En el proyecto: los endpoints que usan la sesión van con `def`

La documentación de FastAPI lo resume así. Si todo lo que el endpoint espera se espera con `await`, va con `async def`: por ejemplo, con `httpx.AsyncClient` para consultar a un proveedor ([[async-y-event-loop]]), o con `AsyncSession`, la sesión asíncrona de SQLAlchemy (la librería sobre la que está hecho SQLModel), junto con `asyncpg`, una librería para hablar con PostgreSQL desde asyncio. Si usa una librería que espera sin `await`, va con `def`: por ejemplo, con `requests`, otra librería para hacer peticiones HTTP, que según su documentación no ofrece ninguna forma de esperar sin bloquear, o con la `Session` de SQLModel, que es **síncrona** (sus métodos se llaman sin `await` y esperan sin soltar el hilo). Y si no sabes cuál es, `def`. Un cálculo largo, que no espera sino que ocupa la CPU, no va bien en ninguno de los dos, porque el GIL deja ejecutar Python a un solo hilo a la vez, también al del event loop ([[hilos-procesos-y-gil]]): la documentación de FastAPI propone repartirlo entre varios procesos y, si puede hacerse después de responder, llevarlo a una herramienta con una cola de trabajos, como Celery ([[tareas-en-segundo-plano]]).

```python
# app/pedidos/router.py
from sqlmodel import select

from app.deps import ClienteActual, SessionDep
from app.pedidos.models import Pedido

@router.get("/v1/pedidos")
def listar_pedidos(cliente: ClienteActual, session: SessionDep):   # def: la sesión es síncrona
    consulta = select(Pedido).where(Pedido.cliente_id == cliente.id)
    return session.exec(consulta).all()   # la espera a la base de datos ocurre en un hilo
```

Es el endpoint de [[inyeccion-con-depends]], y `router` es el `APIRouter` del archivo. Con cada `GET /v1/pedidos`, FastAPI lo manda a un hilo del threadpool, y lo mismo hace con `get_session`, la dependencia que abre la sesión, porque también es `def`: la documentación dice que con las dependencias pasa igual. Mientras ese hilo espera a la base de datos, el event loop sigue atendiendo otras peticiones.

## bad

```python
@router.get("/v1/pedidos")
async def listar_pedidos(cliente: ClienteActual, session: SessionDep):   # async def con una sesión síncrona
    consulta = select(Pedido).where(Pedido.cliente_id == cliente.id)
    return session.exec(consulta).all()   # espera sin await: el event loop se queda parado
```

Es el paso 4 dentro de la tienda: mientras la base de datos responde, el servidor no atiende ninguna otra petición. No da error; se nota cuando llegan varias a la vez, porque van una detrás de otra.

## good

```python
@router.get("/v1/pedidos")
def listar_pedidos(cliente: ClienteActual, session: SessionDep):   # def: FastAPI lo manda a un hilo
    consulta = select(Pedido).where(Pedido.cliente_id == cliente.id)
    return session.exec(consulta).all()
```

Solo cambia `async def` por `def`: FastAPI ejecuta el endpoint en un hilo del threadpool, como en el paso 3, y la espera ya no frena a las demás peticiones. La otra salida sería una sesión asíncrona, `AsyncSession`, con `await` en cada consulta.

## bridge:typescript

En Node, el código de tus handlers se ejecuta en el event loop, como un endpoint `async def`. Node también tiene un grupo de hilos, el *Worker Pool*, pero lo usa para tareas como leer archivos, no para ejecutar tu handler: si el handler bloquea, ningún otro cliente es atendido mientras tanto. La diferencia que más confunde: en FastAPI basta con declarar el endpoint con `def` para que se ejecute en un hilo aparte.

## interview

FastAPI ejecuta un endpoint `async def` directamente en el event loop, y uno `def` en un hilo de su threadpool, que espera con `await` para no bloquear el servidor; con las dependencias hace lo mismo. Uso `async def` cuando todo lo que el endpoint espera se espera con `await`, como `httpx.AsyncClient` o una `AsyncSession`. Si uso una librería síncrona, como la `Session` de SQLModel o `requests`, lo declaro con `def`. El error grave es una espera sin `await` dentro de un `async def`: para el event loop y las peticiones se atienden una detrás de otra, sin ningún error. Y si no sé si la librería es asíncrona, uso `def`, que es lo que recomienda la documentación.

## myths

- **"`async def` siempre es más rápido que `def`."** Solo lo es si lo de dentro espera con `await`. Con una librería síncrona es lo más lento: en el paso 4, dos peticiones tardan el doble que con `def`, porque van una detrás de otra.
- **"Un endpoint `def` bloquea el servidor."** FastAPI no lo ejecuta en el event loop: lo manda a un hilo del threadpool y sigue atendiendo, como en el paso 3. Lo que bloquea el servidor es esperar sin `await` dentro de un `async def`.
- **"El threadpool no tiene límite."** AnyIO lo limita a 40 hilos por defecto: si 40 peticiones están esperando en endpoints `def`, la siguiente espera a que se libere un hilo. Lo puedes ver con `anyio.to_thread.current_default_thread_limiter().total_tokens`, que da 40.

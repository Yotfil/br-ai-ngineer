---
title: Async vs sync endpoints
short: async def vs def
summary: "FastAPI runs an async def endpoint on the event loop and a def one in a separate thread. Choose by how the code inside waits."
concepts:
  threadpool:
    name: threadpool
    aliases: []
exercises:
  - type: classify
    prompt: Would you declare the endpoint with async def or with def?
    categories:
      - async def
      - def
    items:
      - text: Uses httpx.AsyncClient to query a provider
        category: async def
        why: "Its client is awaited with `await`: while the provider's response is on its way, the event loop serves other requests without tying up any thread."
      - text: Uses requests to query a provider
        category: def
        why: "`requests` waits for the response without `await`. Inside an `async def` it would stop the event loop; with `def`, that wait happens in a threadpool thread."
      - text: Uses SQLModel's synchronous Session
        category: def
        why: "Its queries wait for the database without `await`. With `def`, the wait happens in a thread and does not slow down the other requests."
      - text: Uses AsyncSession with asyncpg
        category: async def
        why: "Its queries are awaited with `await`, so while the database responds the event loop can serve other requests."
      - text: You don't know whether the library is async
        category: def
        why: "If it turns out to be synchronous, with `def` its wait ties up just one thread; with `async def` it would stop the whole server. That is why, when in doubt, the FastAPI documentation recommends `def`."
---

## definition

A FastAPI endpoint can be declared with `async def` or with `def`, and FastAPI does not run the two the same way. It runs an `async def` endpoint on the event loop, which works when everything the endpoint waits for is awaited with `await`. It sends a `def` endpoint to a thread of its **threadpool**, a group of threads prepared in advance, so that its waits do not slow down the server.

It helps to recall two ideas. The event loop is the loop that takes turns among the asynchronous functions while they wait ([[event-loop]]), and a thread is another line of execution inside the same program ([[hilos-vs-procesos]]).

## analogy

A restaurant with one waiter (the event loop) and several helpers (the threadpool threads). The waiter takes an order, passes it to the kitchen and, while it is being prepared (an `await`), serves another table: that is how an `async def` endpoint works. If there is an errand where you have to wait standing up, like a line at the bank (a library that waits without `await`), he hands it to a helper and keeps serving: that is how FastAPI treats a `def` endpoint. What he cannot do is go stand in the line himself (a wait without `await` inside `async def`): meanwhile, no table moves forward.

## problem

If you declare with `async def` an endpoint that uses a library that waits without `await`, while it waits the event loop is stuck and the server serves no other request: the ones that arrive queue up. No error is raised, and with a single user you do not even notice. With ten requests at once, the last one takes as long as all ten together.

## code:example

### Step 1. The same endpoint, with `async def` or with `def`

FastAPI accepts both forms, and you can mix them in the same application. What you write inside can be the same; what changes is who runs it.

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/v1/productos/{id}")
async def obtener_producto(id: int):    # async def: FastAPI runs it on the event loop
    return {"id": id}

@app.get("/v1/productos")
def listar_productos(pagina: int = 1, tamano: int = 20):   # def: it sends it to a thread
    return {"pagina": pagina, "tamano": tamano}

# GET /v1/productos/42
# {"id":42}
```

With `async def` (an asynchronous function, [[async-await]]), FastAPI calls the function itself, inside the event loop. With `def`, it does not call it directly: it sends it to a thread of its threadpool and waits for it to finish, because calling it on the event loop would block the server.

### Step 2. What FastAPI does with each endpoint

Internally, FastAPI checks whether the endpoint was defined with `async def`, using `inspect.iscoroutinefunction()`. If so, it awaits it with `await`. If not, it runs it with `anyio.to_thread.run_sync()`: AnyIO is a library that is installed with FastAPI, and `run_sync` does the same as `asyncio.to_thread()` from [[hilos-procesos-y-gil]]: run a normal function in another thread and return something you can await with `await`. This is a reduced version of that code, which you can run:

```python
import asyncio
import inspect
import threading

import anyio.to_thread

async def atender(endpoint):                          # what FastAPI does with each request, reduced
    if inspect.iscoroutinefunction(endpoint):         # was it defined with async def?
        return await endpoint()                       # 1. yes: it awaits it on the event loop
    return await anyio.to_thread.run_sync(endpoint)   # 2. no: it runs it in a threadpool thread
```

```python
async def con_async():
    return threading.current_thread().name   # the name of the thread running this line

def con_def():
    return threading.current_thread().name

async def main():
    print(await atender(con_async))
    print(await atender(con_def))

asyncio.run(main())
# MainThread
# AnyIO worker thread
```

`MainThread` is the program's main thread, where the event loop runs. `AnyIO worker thread` is one of the threadpool threads.

### Step 3. With `def`, one wait does not slow down the other requests

Here `time.sleep(1)` stands in for a library that waits without `await`, like a database query. `asyncio.gather()` ([[async-y-event-loop]]) serves two requests at once, and `time.perf_counter()` measures how long the two take together.

```python
import time

def obtener_con_def():
    time.sleep(1)                      # a wait without await, like a database query
    return "done"

async def dos_peticiones(endpoint):
    inicio = time.perf_counter()
    await asyncio.gather(atender(endpoint), atender(endpoint))   # two arrive at once
    print(f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(dos_peticiones(obtener_con_def))
# 1 s
```

Each request waits in its own thread, so the two waits overlap: 1 second, not 2.

### Step 4. With `async def`, a wait without `await` slows down all of them

```python
async def obtener_con_async():
    time.sleep(1)                      # the same wait, now inside the event loop
    return "done"

async def obtener_con_await():
    await asyncio.sleep(1)             # a wait with await: it releases the event loop
    return "done"

asyncio.run(dos_peticiones(obtener_con_async))
# 2 s
asyncio.run(dos_peticiones(obtener_con_await))
# 1 s
```

FastAPI awaits the `async def` endpoint on the event loop, and `time.sleep()` stops all of it: the second request does not start until the first one finishes. It is the endpoint from step 3 with one more word, `async`, and it takes twice as long. With `await asyncio.sleep(1)`, which does release the event loop, the two waits overlap again.

### Step 5. In the project: the endpoints that use the session are `def`

The FastAPI documentation sums it up like this. If everything the endpoint waits for is awaited with `await`, declare it with `async def`: for example, with `httpx.AsyncClient` to query a provider ([[async-y-event-loop]]), or with `AsyncSession`, SQLAlchemy's asynchronous session (the library SQLModel is built on), together with `asyncpg`, a library for talking to PostgreSQL from asyncio. If it uses a library that waits without `await`, declare it with `def`: for example, with `requests`, another library for making HTTP requests, which according to its documentation offers no way to wait without blocking, or with SQLModel's `Session`, which is **synchronous** (its methods are called without `await` and wait without releasing the thread). And if you do not know which it is, `def`. A long calculation, which does not wait but keeps the CPU busy, does not fit well in either, because the GIL lets only one thread run Python at a time, the event loop's one included ([[hilos-procesos-y-gil]]): the FastAPI documentation proposes spreading it across several processes and, if it can be done after responding, sending it to a tool with a job queue, such as Celery ([[tareas-en-segundo-plano]]).

```python
# app/pedidos/router.py
from sqlmodel import select

from app.deps import ClienteActual, SessionDep
from app.pedidos.models import Pedido

@router.get("/v1/pedidos")
def listar_pedidos(cliente: ClienteActual, session: SessionDep):   # def: the session is synchronous
    consulta = select(Pedido).where(Pedido.cliente_id == cliente.id)
    return session.exec(consulta).all()   # the wait for the database happens in a thread
```

It is the endpoint from [[inyeccion-con-depends]], and `router` is the file's `APIRouter`. On every `GET /v1/pedidos`, FastAPI sends it to a threadpool thread, and it does the same with `get_session`, the dependency that opens the session, because it is also `def`: the documentation says dependencies work the same way. While that thread waits for the database, the event loop keeps serving other requests.

## bad

```python
@router.get("/v1/pedidos")
async def listar_pedidos(cliente: ClienteActual, session: SessionDep):   # async def with a synchronous session
    consulta = select(Pedido).where(Pedido.cliente_id == cliente.id)
    return session.exec(consulta).all()   # a wait without await: the event loop is stuck
```

It is step 4 inside the store: while the database responds, the server serves no other request. It raises no error; you notice it when several arrive at once, because they go one after another.

## good

```python
@router.get("/v1/pedidos")
def listar_pedidos(cliente: ClienteActual, session: SessionDep):   # def: FastAPI sends it to a thread
    consulta = select(Pedido).where(Pedido.cliente_id == cliente.id)
    return session.exec(consulta).all()
```

Only `async def` changes to `def`: FastAPI runs the endpoint in a threadpool thread, as in step 3, and the wait no longer slows down the other requests. The other way out would be an asynchronous session, `AsyncSession`, with `await` on every query.

## bridge:typescript

In Node, your handlers' code runs on the event loop, like an `async def` endpoint. Node also has a group of threads, the *Worker Pool*, but it uses it for tasks like reading files, not to run your handler: if the handler blocks, no other client is served in the meantime. The difference that confuses most: in FastAPI it is enough to declare the endpoint with `def` for it to run in a separate thread.

## interview

FastAPI runs an `async def` endpoint directly on the event loop, and a `def` one in a thread of its threadpool, which it awaits with `await` so as not to block the server; it does the same with dependencies. I use `async def` when everything the endpoint waits for is awaited with `await`, like `httpx.AsyncClient` or an `AsyncSession`. If I use a synchronous library, like SQLModel's `Session` or `requests`, I declare it with `def`. The serious mistake is a wait without `await` inside an `async def`: it stops the event loop and the requests are served one after another, with no error at all. And if I do not know whether the library is asynchronous, I use `def`, which is what the documentation recommends.

## myths

- **"`async def` is always faster than `def`."** It is only faster if what is inside waits with `await`. With a synchronous library it is the slowest option: in step 4, two requests take twice as long as with `def`, because they go one after another.
- **"A `def` endpoint blocks the server."** FastAPI does not run it on the event loop: it sends it to a threadpool thread and keeps serving, as in step 3. What blocks the server is waiting without `await` inside an `async def`.
- **"The threadpool has no limit."** AnyIO limits it to 40 threads by default: if 40 requests are waiting in `def` endpoints, the next one waits for a thread to be freed. You can see it with `anyio.to_thread.current_default_thread_limiter().total_tokens`, which gives 40.

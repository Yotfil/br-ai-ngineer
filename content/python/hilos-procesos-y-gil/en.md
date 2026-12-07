---
title: Threads, processes and the GIL
short: Threads, processes, GIL
summary: Threads are good for waiting, but the GIL lets only one of them compute at a time. To split a calculation, use processes.
concepts:
  gil:
    name: GIL
    aliases:
      - Global Interpreter Lock
  hilos-vs-procesos:
    name: threads vs. processes
    aliases:
      - hilos vs. procesos
exercises:
  - type: classify
    prompt: Which concurrency tool would you use?
    categories:
      - async
      - threads
      - processes
    items:
      - text: Calling 50 supplier APIs with httpx.AsyncClient
        category: async
        why: "They are network waits and the library is already asynchronous: a single event loop keeps all 50 in progress at once, without creating a thread for each one."
      - text: Resizing 10,000 product photos
        category: processes
        why: "It is computing, not waiting: the GIL would make the threads take turns and no time would be saved. Processes split the photos among the CPU cores."
      - text: Using a blocking legacy SDK with no async version
        category: threads
        why: "The library waits without `await`: called from a coroutine, it would stop the event loop. With `asyncio.to_thread` it waits in another thread and everything else carries on."
      - text: Computing sales statistics in pure Python over millions of rows
        category: processes
        why: "Pure Python doing calculations needs the GIL all the time, so two threads do not compute at once. Two processes, each with its own GIL, do."
---

## definition

A **thread** is a line of execution inside a program: with several, the program does several things at once, and they all share the same memory. A **process** is a running program, with its own memory: several Python processes are like several independent Pythons.

In Python, the **GIL** lets only one thread run Python code at any given moment. That is why threads are good for waiting, but not for computing faster; for that you use processes.

## analogy

A kitchen with several cooks (the threads) and a single knife (the GIL): only whoever holds it can cut. If a cook is waiting for the water to boil (a network or disk wait), they put the knife down and another one keeps cutting: waiting at the same time works. But if all the work is cutting (a calculation), more cooks do not make it shorter. Several kitchens, each with its own knife (the processes), do cut at the same time.

## problem

If you split a heavy calculation among several threads to make it faster, it takes the same as with one: the GIL makes them take turns. And the other way around, if you rule out threads because of the GIL, you lose a tool that does work for waiting, for example when your asynchronous code has to use a library that is not.

## code:example

### Step 1. A thread runs a function while the program carries on

`threading.Thread` creates a thread that will run the function you pass in `target`, with the arguments from `args`. `start()` starts it and `join()` waits for it to finish.

```python
import threading
import time

def descargar(nombre: str):
    time.sleep(1)                      # simulates a network wait
    print(f"done: {nombre}")

hilo = threading.Thread(target=descargar, args=("catalog",))   # args is a tuple: the comma is needed
hilo.start()                           # the thread starts and the program carries on without waiting for it
print("doing something else")         # comes out first: the thread is still waiting
hilo.join()                            # here it does wait: until the thread finishes
# doing something else
# done: catalog
```

### Step 2. Several threads wait at the same time

`map(funcion, lista)` calls the function with each element of the list, one after the other. `ThreadPoolExecutor`, from the `concurrent.futures` module, creates a group of threads (a *pool*), and its `pool.map` does the same as `map`, but spreads the calls among those threads. `list()` collects the results, in the order of the list.

```python
from concurrent.futures import ThreadPoolExecutor

PRECIOS = {"café": 38000, "taza": 25000, "molinillo": 120000}

def consultar_precio(producto: str) -> int:
    time.sleep(1)                                  # simulates waiting for a response over the network
    return PRECIOS[producto]

inicio = time.perf_counter()
with ThreadPoolExecutor() as pool:                 # on leaving the with, it waits for all of them to finish
    precios = list(pool.map(consultar_precio, ["café", "taza", "molinillo"]))
print(precios, f"{time.perf_counter() - inicio:.0f} s")
# [38000, 25000, 120000] 1 s
```

The three one-second waits go together and the total is one second. If the library that waits is already asynchronous, like `httpx.AsyncClient`, no thread is needed: the event loop is enough ([[async-await]]).

### Step 3. With calculation, threads do not save time: the GIL

`calcular` only does calculations: it adds up the squares of the numbers from 0 to n - 1, with no waiting at all. `30_000_000` is thirty million: the underscores only separate the digits. `round()` rounds to the nearest integer.

```python
def calcular(n: int) -> int:
    return sum(i * i for i in range(n))

inicio = time.perf_counter()
list(map(calcular, [30_000_000, 30_000_000]))            # one after the other, without threads
uno_tras_otro = time.perf_counter() - inicio

inicio = time.perf_counter()
with ThreadPoolExecutor() as pool:
    list(pool.map(calcular, [30_000_000, 30_000_000]))   # each calculation in its own thread
con_hilos = time.perf_counter() - inicio
print(round(uno_tras_otro / con_hilos))                  # how many times faster with two threads
# 1
```

With two threads it takes the same. That is the **GIL** (*Global Interpreter Lock*, the interpreter's global lock): only the thread that holds it runs Python code, and the others wait for their turn. Waiting for the network or the disk releases it, and that is why in step 2 the threads did save time.

### Step 4. With processes, the calculation does get split

`ProcessPoolExecutor` is used the same way as `ThreadPoolExecutor`, but it spreads the work among processes. Each process is a separate Python, with its own GIL, so the two calculations run at the same time on two CPU cores (the parts of the processor that run instructions at the same time; today almost all processors have several). Each new process imports the program's file, and that is why this goes in a file, with the start inside `if __name__ == "__main__":` ([[modulos-y-paquetes]]).

```python
# calculo.py
import time
from concurrent.futures import ProcessPoolExecutor

def calcular(n: int) -> int:
    return sum(i * i for i in range(n))

if __name__ == "__main__":         # without the if, each new process would launch others when importing the file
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

With two processes it takes almost half. On a processor with only one free core there would be no gain.

### Step 5. In the project: FastAPI runs `def` endpoints in threads

```python
# app/productos/router.py
from fastapi import APIRouter

from app.productos import repository     # taken for granted: the product queries

router = APIRouter()

@router.get("/v1/productos")
def listar_productos(pagina: int = 1, tamano: int = 20):   # def, not async def: FastAPI runs it in a thread
    return repository.listar(pagina, tamano)                # waits for the database without slowing down the server
```

This is the endpoint you already saw in [[funciones-y-parametros]]. Each time `GET /v1/productos` arrives, FastAPI does not call this function directly, because being `def` and not `async def` it would block the server: it sends it to one of the threads of its *threadpool* (a group of threads prepared in advance, like the `ThreadPoolExecutor` from step 2) and waits for the result. That way, while `repository.listar` waits for the database, the server keeps handling other requests. When to use `def` and when `async def` is covered in [[endpoints-async-vs-sync]].

## bad

```python
import asyncio
import time

def consultar_proveedor(producto: str) -> int:    # a blocking library: it waits without await
    time.sleep(1)
    return 38000

async def consultar(producto: str) -> int:
    return consultar_proveedor(producto)          # called as is: the event loop stops while it waits
async def main():
    inicio = time.perf_counter()
    await asyncio.gather(consultar("café"), consultar("taza"))
    print(f"{time.perf_counter() - inicio:.0f} s")
asyncio.run(main())
# 2 s
```

`consultar_proveedor` is a **blocking** library: it waits without `await`, and called as is from a coroutine it stops the event loop, so the two queries run one after the other. It happens with old (*legacy*) libraries, like a supplier's SDK (the library it publishes so you can use its service) that has no asynchronous version. You can tell because the program takes the sum of all the waits.

## good

```python
import asyncio
import time

def consultar_proveedor(producto: str) -> int:    # the same blocking library
    time.sleep(1)
    return 38000

async def consultar(producto: str) -> int:
    return await asyncio.to_thread(consultar_proveedor, producto)   # in another thread: the event loop stays free
async def main():
    inicio = time.perf_counter()
    await asyncio.gather(consultar("café"), consultar("taza"))
    print(f"{time.perf_counter() - inicio:.0f} s")
asyncio.run(main())
# 1 s
```

`asyncio.to_thread()` runs the function in another thread and returns something you wait for with `await`. The wait happens in that thread, the event loop stays free, and the two queries run together.

## bridge:typescript

In Node, your JavaScript runs on a single thread by default, with an event loop, like asyncio. For heavy calculation, Node has *worker threads* (`worker_threads`), which according to its documentation are useful for CPU-intensive JavaScript operations. The difference that confuses people most: in Python threads exist and share memory, but the GIL makes them take turns to run code; that is why, to compute at the same time, Python uses processes.

## interview

In Python, the GIL lets only one thread run Python code at a time. That is why I use threads for waiting, for example with `ThreadPoolExecutor`, or with `asyncio.to_thread` when I have to call a blocking library from async code: waiting for the network or the disk releases the GIL. For heavy calculation I use processes, with `ProcessPoolExecutor`: each process is a separate Python with its own GIL, so they do split the work among cores. And in FastAPI, a `def` endpoint runs in a thread of its threadpool, so it does not block the server.

## myths

- **"With more threads, a calculation goes faster."** In step 3, two threads take the same as one: the GIL lets only one of them run Python at a time. To split a calculation you need processes, as in step 4.
- **"Because of the GIL, threads are useless in Python."** They are good for waiting, as in step 2: while a thread waits for the network or the disk, it releases the GIL and another one moves forward. The `threading` documentation says so: they are still appropriate for running several I/O-bound tasks at once.
- **"Python no longer has a GIL."** Since Python 3.13 there is a separate version without a GIL (*free-threaded*), and in Python 3.14 it has official support. But it is an optional installation: the normal one still has it, like 3.14.7, which this topic was run with.

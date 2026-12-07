---
title: async/await and the event loop
short: async/await
summary: An async function pauses at each await while it waits. The event loop uses those pauses to move other tasks forward.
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
    prompt: What does this code print?
    items:
      - q: What does it print?
        code: |-
          async def f():
              return 1

          print(f())
        options:
          - "1"
          - "&lt;coroutine object f at 0x...> and a RuntimeWarning"
          - Promise { 1 }
          - None
        answer: 1
        why: "Calling an `async` function does not run its body: it returns a coroutine, and that is what `print` receives. Since nobody awaits it with `await`, Python also warns that it never ran. The `1` would only appear with `print(asyncio.run(f()))`."
---

## definition

An **asynchronous function**, written with `async def`, can pause midway while it waits for something slow, like a response over the network, and then carry on at the same point. `await` marks where it pauses. The **event loop** is the loop that decides which asynchronous function moves forward at each moment: while one waits, it advances another.

That way, a program can have many waits in progress at once. It is for waiting better, not for computing faster.

## analogy

A waiter serving several tables (the event loop). He takes the order at one table and, while the kitchen prepares it (the `await`: that function is waiting), serves another table instead of standing around. When the dish is ready, he goes back to that table and picks up where he left off (the function continues after the `await`). There is only one waiter: if he starts cooking himself (a long calculation), no table moves forward.

## problem

If an asynchronous function waits without `await`, for example with `time.sleep()` or with a library that is not asynchronous, the event loop stays stuck with it and no other task moves forward. A program that was supposed to make ten queries at once makes them one after another. No error is raised: you only notice that it is slow.

## code:example

### Step 1. `async def` creates a coroutine: calling it runs nothing

Calling a function defined with `async def` does not run its body. It returns a **coroutine**: an object that holds that pending work until someone runs it.

```python
async def saludar():
    return "hello"

print(saludar())     # does not print "hello": it prints the coroutine
# <coroutine object saludar at 0x...>
```

`0x...` is the object's address in memory, which changes on every run. Since the coroutine is discarded without running, Python also writes a warning in the terminal, `RuntimeWarning: coroutine 'saludar' was never awaited`. It is a warning, not an error: the program carries on.

### Step 2. `asyncio.run` creates the event loop and runs the coroutine

`asyncio` is the standard library module for asynchronous code. `asyncio.run()` creates an event loop, runs the coroutine in it until the end, returns what it returns and closes the event loop. It is the entry point of an asynchronous program: you call it once, at the start.

```python
import asyncio

print(asyncio.run(saludar()))   # now the body of saludar does run
# hello
```

### Step 3. `await` waits for the result of another coroutine

Inside an asynchronous function, `await` runs another coroutine and waits for its result. `asyncio.sleep(1)` is a coroutine that just waits one second: here it stands in for a response that takes time to arrive over the network. `time.perf_counter()` is a clock for measuring how long something takes, and `:.0f` rounds the seconds to a whole number.

```python
import time

PRECIOS = {"café": 38000, "taza": 25000}
async def consultar_precio(producto: str) -> int:
    await asyncio.sleep(1)                     # simulates waiting for a response over the network
    return PRECIOS[producto]

async def main():
    inicio = time.perf_counter()
    cafe = await consultar_precio("café")      # 1. waits 1 s
    taza = await consultar_precio("taza")      # 2. starts only when the first one has finished
    print(cafe, taza, f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(main())
# 38000 25000 2 s
```

With two `await` in a row, the waits add up: 2 seconds.

### Step 4. `asyncio.gather` waits for them at the same time

`asyncio.gather()` runs several coroutines at once and returns a list with their results, in the same order you passed them. When the `café` query reaches its `await`, the event loop does not sit waiting: it starts the `taza` one. Both waits run together, and the total drops to one second.

```python
async def main():
    inicio = time.perf_counter()
    precios = await asyncio.gather(consultar_precio("café"), consultar_precio("taza"))
    print(precios, f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(main())
# [38000, 25000] 1 s
```

This is called **concurrency**: several tasks in progress at the same time, advancing by turns. Two lines of Python never run at the same time; what overlaps are the waits.

### Step 5. In the project: download the supplier's catalog

`httpx` is a library for making HTTP requests, and `httpx.AsyncClient` is its asynchronous client. It is opened with `async with`, the asynchronous version of `with` ([[context-managers]]), and `await cliente.get(url)` requests the address and waits for the response without stopping the event loop.

```python
# scripts/importar_catalogo.py
import httpx

async def descargar_catalogo(url: str, ruta: str) -> None:
    async with httpx.AsyncClient() as cliente:   # closes it on exit, even if something fails
        respuesta = await cliente.get(url)       # while it arrives, the event loop is free
        respuesta.raise_for_status()             # 404 or 500: an error, instead of saving that page
    with open(ruta, "w", encoding="utf-8") as archivo:
        archivo.write(respuesta.text)            # text: the body of the response, as text
```

The store's script runs it at the start, with `asyncio.run(descargar_catalogo(URL_CATALOGO, "catalogo.csv"))`, and then reads the file with `leer_catalogo` ([[context-managers]]). `raise_for_status()` raises an error if the response does not have a success code, from the 2xx family ([[codigos-de-estado]]). Here there is a single download, so no time is saved yet: if the script had to download several files, `asyncio.gather` would wait for all the responses at once, as in step 4.

## bad

```python
import asyncio
import time

async def consultar_precio(producto: str) -> int:
    time.sleep(1)                  # waits without await: the event loop cannot handle anything else
    return 38000

async def main():
    inicio = time.perf_counter()
    await asyncio.gather(consultar_precio("café"), consultar_precio("taza"))
    print(f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(main())
# 2 s
```

It is the `gather` from step 4, but it takes 2 seconds: `time.sleep()` stops the whole program, the event loop included, and the `taza` query does not start until the `café` one finishes. There is no error or warning; you only notice it because it is slow.

## good

```python
import asyncio
import time

async def consultar_precio(producto: str) -> int:
    await asyncio.sleep(1)         # waits the same, but hands control back to the event loop
    return 38000

async def main():
    inicio = time.perf_counter()
    await asyncio.gather(consultar_precio("café"), consultar_precio("taza"))
    print(f"{time.perf_counter() - inicio:.0f} s")

asyncio.run(main())
# 1 s
```

With `await asyncio.sleep(1)`, while one query waits, the event loop starts the other, and the two waits run together.

## bridge:typescript

The syntax is almost the same, and `asyncio.gather` plays the role of `Promise.all`, which waits for several promises and returns their results together. The difference that confuses people most: in JavaScript, calling an `async` function returns a `Promise` and its body starts running at that moment, up to the first `await`. In Python, calling it only creates the coroutine, which does nothing until you await it with `await` or run it with `asyncio.run()`. What looks most like a `Promise` is a **Task**: `asyncio.create_task()` hands the coroutine to the event loop, which starts it as soon as your function reaches its next `await`, even if nobody is awaiting it, and `tarea.cancel()` stops it by raising a `CancelledError` inside it.

## interview

An `async def` function returns a coroutine, which does not run until you await it with `await` or launch it with `asyncio.run()`. The event loop alternates between coroutines: each time one reaches an `await` and has to wait, another advances. That is why async is useful for having many network waits in progress at once, for example with `asyncio.gather`, but it does not speed up calculations: two things never run at the same time. What you have to avoid is a wait without `await`, like `time.sleep()`, because it stops the event loop and with it all the tasks.

## myths

- **"Calling an `async` function runs it."** It only creates the coroutine, as in step 1. If nobody awaits it with `await`, its body never runs: Python leaves the warning that it was not awaited and the program carries on as if nothing happened.
- **"With `async def`, the code no longer blocks."** `async def` only allows pausing at the `await`s. A wait without `await`, like `time.sleep()` or a library that is not asynchronous, stops the whole event loop, as in the Risky example: the tasks that were supposed to run at once run one after another.
- **"async makes calculations go faster."** The event loop runs one thing at a time, so it only saves time when there are waits. A long calculation inside a coroutine, moreover, slows down all the others while it lasts. To split a calculation up you use processes ([[hilos-procesos-y-gil]]).

---
title: Context managers and with
short: Context managers and with
summary: A context manager sets something up on entering a with and cleans up on exit, even after an error. That is how a file gets closed.
concepts:
  context-manager:
    name: context manager
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: What does `with open("pedidos.csv") as f:` guarantee?
        options:
          - That the file exists
          - That it's closed when leaving the block, even on error
          - That the read is async
          - That there are no exceptions
        answer: 1
        why: "When leaving the block, whether it finished fine or with an error, `with` calls the file's `__exit__`, and that `__exit__` closes it. It checks nothing beforehand and does not prevent errors: if the block fails, the error still comes out."
---

## definition

A **context manager** is an object that sets something up when entering a `with` block and cleans it up when leaving, no matter what happens inside. The usual case is a file: `with open(...)` opens it and closes it by itself, even if there is an error in the middle.

It does the same as a `try` with `finally` ([[excepciones]]), but the cleanup is written once, inside the object, and you cannot forget it.

## analogy

Asking for the storeroom keys at a building's front desk. When you go in you sign and they hand them over (what is set up on entering the `with`), you do your thing inside (the block) and when you leave you return them, whether you found what you were looking for or not (the cleanup on exit). The front desk (the context manager) makes sure nobody walks away with the keys.

## problem

Without `with`, if an error happens between opening a file and closing it, the `close()` never runs and the file stays open. And what you wrote may not reach the disk in full, even if the program finishes fine.

## code:example

### Step 1. Opening and closing a file by hand

`open()` opens a file and returns an object to read or write it, and `close()` closes it. Until it is closed, what was written may not be on the disk.

```python
archivo = open("notas.txt", "w")   # "w": for writing; if it already exists, its contents are erased
archivo.write("café")
archivo.close()                    # without this line, the file stays open
print(archivo.closed)              # closed says whether it is already closed
# True
```

### Step 2. `with` closes it by itself at the end of the block

`with` opens the file, gives it the name that comes after `as` and closes it when leaving the block, without calling `close()`.

```python
with open("notas.txt") as archivo:   # with no mode, open() opens for reading
    print(archivo.read())
print(archivo.closed)                # outside the block: it is already closed
# café
# True
```

### Step 3. It closes it even if there is an error inside

`with` does not catch the error: it lets it out, as if it were not there. But before it leaves the block, it closes the file.

```python
try:
    with open("notas.txt") as archivo:
        int(archivo.read())              # "café" is not a number: ValueError
except ValueError:
    print("failed inside the with")
print(archivo.closed)                    # the with closed it before the error reached the except
# failed inside the with
# True
```

### Step 4. Under the hood: `__enter__` and `__exit__`

A context manager is an object with two methods: `__enter__`, which `with` calls on entering, and `__exit__`, which it calls on leaving, whether there was an error or not. The object that `open()` returns is a context manager: its `__exit__` closes the file.

```python
class Aviso:
    def __enter__(self):                        # 1. on entering the with
        print("entering")
        return self                             # what it returns is what "as" receives
    def __exit__(self, tipo, valor, traza):     # 3. on leaving; if there was no error, all three are None
        print("leaving")

with Aviso():
    print("inside the block")                   # 2. the block
# entering
# inside the block
# leaving
```

For asynchronous code ([[async-await]]) there is a separate version, `async with`, which uses `__aenter__` and `__aexit__`. The regular `with` has nothing asynchronous about it.

### Step 5. The same with a function: `@contextmanager`

The `@contextmanager` decorator, from the standard library ([[decoradores]]), turns a function with `yield` ([[generadores]]) into a context manager. The `yield` marks the moment when the block runs.

```python
from contextlib import contextmanager

@contextmanager
def aviso():
    print("entering")            # what comes before the yield acts as __enter__
    try:
        yield                    # here the with block runs
    finally:
        print("leaving")         # in a finally: it runs even if the block fails

with aviso():
    print("inside the block")
# entering
# inside the block
# leaving
```

### Step 6. In the project: reading the catalog file

```python
# scripts/importar_catalogo.py
import csv

def leer_catalogo(ruta: str) -> list[dict]:
    with open(ruta, newline="", encoding="utf-8") as archivo:   # newline="": required by the csv module
        return list(csv.DictReader(archivo))   # on leaving with this return, the with closes the file
```

The store script that imports the catalog calls it with the file the supplier sends. `csv.DictReader` turns each row into a dictionary, with the names in the first row as keys. If the file is this one:

```text
nombre,precio
café,38000
taza,25.000
```

`leer_catalogo` returns `[{'nombre': 'café', 'precio': '38000'}, {'nombre': 'taza', 'precio': '25.000'}]`. The values arrive as text, and that is why `validar_filas` converts them with `int()` ([[excepciones]]). In the store there is another `with` you have already seen: `get_session`, in `app/db.py`, opens the database session with `with` and closes it once the response has gone out ([[inyeccion-con-depends]]).

## bad

```python
archivo = open("notas.txt", "w")
archivo.write("café")
precio = int("25.000")                 # an error before closing...
archivo.close()                        # ...and this line never runs
# ValueError: invalid literal for int() with base 10: '25.000'
```

The error happens before `close()`: the file stays open, and what was written may not reach the disk. You notice it later, when another program opens the file and finds it empty or half-written.

## good

```python
with open("notas.txt", "w") as archivo:
    archivo.write("café")
    precio = int("25.000")             # the same error
# ValueError: invalid literal for int() with base 10: '25.000'
```

The error still comes out, but first the `with` closes the file, and closing it saves to the disk what had already been written.

## bridge:typescript

The closest thing in TypeScript is `using` (since TypeScript 5.2): when the block ends, the object's `[Symbol.dispose]()` method is called, just as `with` calls `__exit__`. The difference that confuses most: a variable declared with `using` only exists inside its block, like one declared with `const`. In Python, the name after `as` still exists when leaving the `with`; what changes is that the file is already closed.

## interview

A context manager sets up a resource when entering a `with` and releases it when leaving, no matter what happens inside: Python calls its `__enter__` when the block starts and its `__exit__` when it ends, also if there was an error. It is the same as a `try` with `finally`, but the cleanup is written once, inside the object. I use it with files, so they always get closed, and in FastAPI the `get_session` dependency opens the database session with `with`. To write my own, the shortest way is `@contextmanager`, with the `yield` inside a `try` and a `finally`.

## myths

- **"`with` catches the block's errors."** It does not catch them: the error still comes out, as in step 3, and to handle it you need your own `try`. The only thing `with` guarantees is that the cleanup is done before the error comes out.
- **"When leaving the `with`, the variable disappears."** It still exists, like `archivo` in step 2; what happens is that the file is already closed. If you try to read it, Python raises `ValueError: I/O operation on closed file.`
- **"With `@contextmanager`, what comes after the `yield` always runs."** Only if it is in a `finally`. If the `with` block fails, the error shows up at the `yield`, and without a `try` and a `finally` what came after it does not run: the cleanup is not done.

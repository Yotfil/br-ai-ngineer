---
title: "Exceptions: try, except, finally and EAFP"
short: Exceptions
summary: An exception warns that something went wrong. try and except catch it, finally always runs, and in Python you try instead of checking first.
concepts:
  try-except:
    name: try/except/finally
    aliases:
      - try except
      - try except finally
  eafp:
    name: EAFP
    aliases: []
exercises:
  - type: choice
    prompt: What does this code print?
    items:
      - q: What does it print?
        code: |-
          try:
              print(1)
              x = 1 / 0
              print(2)
          except ZeroDivisionError:
              print(3)
          else:
              print(4)
          finally:
              print(5)
        options:
          - 1 2 3 5
          - 1 3 5
          - 1 3 4 5
          - 1 5
        answer: 1
        why: "`1 / 0` raises the error before reaching `print(2)`: Python skips the rest of the `try` and runs the `except` that names that error. `else` only runs when the `try` finishes without an error, and `finally` runs in both cases."
---

## definition

An **exception** is the warning Python gives when something goes wrong while the program runs: a text that is not a number, a division by zero, a key that does not exist. If nobody catches it, it stops the program and shows the error. With **`try` and `except`** you catch it and decide what to do, and with `finally` you run something no matter what happens.

In Python the usual approach is to try the operation and catch the error if it fails, instead of checking everything beforehand. That style is called **EAFP**: "easier to ask for forgiveness than permission".

## analogy

Paying by card in a store. You try to pay (`try`); if the reader rejects the card (the exception), the cashier does not close the store: she asks you for another way to pay (`except`). If the payment goes through, she hands you the receipt (`else`), and whatever happens she gives you your card back (`finally`). And you do not call the bank beforehand to ask whether you have enough balance: you try and react if it fails (EAFP).

## problem

Without `try` and `except`, a single badly written price in the supplier's file, like `25.000`, stops the import of the whole catalog. Misused, it is worse: an `except` that catches any error and does nothing turns that price into 0, and the taza is sold for free without anyone noticing.

## code:example

### Step 1. An error stops the program

`int()` converts a text into an integer. If the text is not a number, it raises a `ValueError`, and nothing that follows runs.

```python
print("before")
cantidad = int("three")     # int() does not know how to convert this text
print("after")              # never runs: the program stopped on the line above
# before
# ValueError: invalid literal for int() with base 10: 'three'
```

### Step 2. `try` and `except` catch the error, and the program goes on

If something fails inside the `try`, Python skips the rest of that block and runs the `except` that names that type of error.

```python
try:
    cantidad = int("three")
    print("converted")       # skipped: the error was raised on the line above
except ValueError:           # only catches ValueError; any other error goes on its way
    cantidad = 1
    print("invalid quantity, using 1")
print(cantidad)              # the program continues after the try
# invalid quantity, using 1
# 1
```

### Step 3. `else` runs if there was no error, and `finally`, always

Dividing by zero, with `/` or with `//`, raises `ZeroDivisionError`.

```python
def precio_por_unidad(total, unidades):
    try:
        precio = total // unidades
    except ZeroDivisionError:      # unidades is 0
        print("no units")
    else:                          # only if the try finished without an error
        print(precio)
    finally:                       # always, whether there was an error or not
        print("calculation finished")
```

With 2 units there is no error; with 0, there is. `finally` runs in both cases.

```python
precio_por_unidad(76000, 2)
# 38000
# calculation finished
precio_por_unidad(76000, 0)
# no units
# calculation finished
```

### Step 4. Your own errors: a class that inherits from `Exception` and `raise`

For your program's errors you create a class that inherits from `Exception`, the base class of normal errors. `raise` raises the error on purpose, and `except ... as error` stores the error in a variable so you can read its message.

```python
class ProductoNoEncontrado(Exception):   # an error of your own: it needs nothing more than the name
    pass

precios = {"café": 38000, "taza": 25000}

def precio_de(nombre):
    if nombre not in precios:
        raise ProductoNoEncontrado(f"product {nombre} does not exist")   # the function stops here
    return precios[nombre]

try:
    precio_de("tetera")
except ProductoNoEncontrado as error:
    print(error)                         # the message it was given when it was created
# product tetera does not exist
```

### Step 5. EAFP: try it and catch the error, instead of checking first

`precio_de` looks before it leaps: it checks with `if` that the product is there and then looks it up. That style is called LBYL ("look before you leap"):

```python
if "tetera" in precios:
    print(precios["tetera"])
else:
    print("not there")
# not there
```

The usual style in Python is EAFP: look it up directly and catch the `KeyError`, the error a dictionary raises when the key does not exist ([[estructuras-de-datos]]).

```python
try:
    print(precios["tetera"])
except KeyError:
    print("not there")
# not there
```

### Step 6. In the project: discard the badly written rows of the catalog

```python
# scripts/importar_catalogo.py
def validar_filas(filas: list[dict]) -> list[dict]:
    productos = []
    for fila in filas:
        try:
            precio = int(fila["precio"])       # EAFP: it tries to convert, without checking the text first
        except ValueError:                     # "25.000" is not an integer: that row is not saved
            print(f"discarded: {fila['nombre']}")
            continue                           # moves on to the next row without stopping the import
        productos.append({"nombre": fila["nombre"], "precio": precio})
    return productos
```

The store's script that imports the supplier's catalog calls it every time the file arrives, with its rows just as they come: everything is text. How those rows are read from the file is in [[context-managers]].

```python
filas = [
    {"nombre": "café", "precio": "38000"},
    {"nombre": "taza", "precio": "25.000"},    # a dot as the thousands separator: int() does not accept it
]
print(validar_filas(filas))
# discarded: taza
# [{'nombre': 'café', 'precio': 38000}]
```

## bad

```python
def leer_precio(texto):
    try:
        return int(texto)
    except:                  # no type: it catches any error, also the ones you did not expect
        return 0

print(leer_precio("38000"))
print(leer_precio("25.000"))
# 38000
# 0
```

The taza ends up with a price of 0 and nothing warns you: it would be sold for free. Besides, an `except` without a type catches any error, also a misspelled name inside the `try` or the Ctrl+C you use to try to stop the program.

## good

```python
def leer_precio(texto):
    try:
        return int(texto)
    except ValueError:       # only the error you expect: a text that is not a number
        return None          # None says "there is no price"; 0 would look like a real price

print(leer_precio("38000"))
print(leer_precio("25.000"))
# 38000
# None
```

It catches only `ValueError` and returns `None`, which the caller can tell apart from a price. Any other error comes out and is seen.

## bridge:typescript

TypeScript's `try`/`catch`/`finally` is Python's `try`/`except`/`finally`, and `throw` is `raise`. The difference that confuses most: in TypeScript a `catch` catches any error, its variable is `unknown` (or `any`, without `strict`), and to handle only one type you check inside with `instanceof`. In Python each `except` names the type it catches, and the other errors go on their way. Python also has `else`, which does not exist in TypeScript.

## interview

An exception interrupts execution until an `except` of its type catches it; if none does, the program stops. I catch only the errors I know how to handle, never with an `except` without a type, which hides failures and even catches Ctrl+C. I use `else` for what should only run if there was no error and `finally` for what must always run. For my program's errors I create classes that inherit from `Exception` and raise them with `raise`, with `from error` if they come from another error, so that the traceback shows the original as its cause. And I follow the EAFP style: I try the operation and catch the error, instead of checking everything beforehand with `if`.

## myths

- **"An `except` without a type is the safest way to keep the program from crashing."** It does not crash, but it carries on with wrong data, like the price of 0 in the Risky example. It catches any error, also the ones you did not expect: a misspelled name or the Ctrl+C (`KeyboardInterrupt`) you use to try to stop the program. Catch only the types you know how to handle.
- **"`finally` only runs if there was an error."** It always runs, whether there is an error or not, and also when the `try` ends with a `return`: it runs right before the function returns its value. That is why it is the place for what cannot be left undone.
- **"My errors must inherit from `BaseException`, the class at the top of everything."** Python's documentation asks you to inherit from `Exception`. `BaseException` is the base of `KeyboardInterrupt` and `SystemExit`, which exist to stop the program, and that is why an `except Exception` does not catch them. If your error inherits from `BaseException`, `except Exception` does not catch yours either.
- **"If you raise your own error inside an `except`, the original is lost."** It is not lost: if nobody catches yours, the traceback, the report that Python prints when it stops, shows both, joined by "During handling of the above exception, another exception occurred", as if the `except` had failed by accident. With `raise ProductoNoEncontrado(nombre) from error`, inside an `except KeyError as error`, you say that the original is the cause of yours, and the traceback joins them with "The above exception was the direct cause of the following exception".

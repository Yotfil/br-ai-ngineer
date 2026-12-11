---
title: 'Patterns: Observer and Singleton'
short: Observer & Singleton
summary: Observer notifies several interested parties without knowing them; Singleton keeps one instance of something, and should be used sparingly.
concepts:
  observer:
    name: Observer
    aliases:
      - publicar y suscribir
      - publish-subscribe
  singleton:
    name: Singleton
    aliases:
      - instancia única
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: '`boton.addEventListener("click", guardar)` makes the browser call `guardar` every time someone presses the button. Which pattern is it?'
        options:
          - Observer
          - Singleton
          - Dependency injection
        answer: 0
        why: 'The button publishes the click and notifies each function it points to, without knowing what it does, like `publicar` with the subscribers of `Evento`. Singleton is a single instance, and dependency injection is receiving from outside what is needed: neither of them notifies anyone.'
      - q: Why is it recommended to use the Singleton sparingly?
        options:
          - Because Python does not allow a class to have a single instance
          - 'Because it is global state: it hides dependencies and makes testing harder'
          - Because with `__new__` every call creates a new object
        answer: 1
        why: 'Any part of the program can read it and change it without its signature saying so, and a test that changes it changes it for everyone. Python does allow a single instance, with `__new__` or with a module, and the `__new__` of `Config` always returns the same object.'
---

## definition

A design pattern is a named solution to a problem that keeps coming up ([[strategy-y-factory]]). **Observer** is for when, as something happens, several interested parties must find out: whoever notifies does not know them, because they are the ones who sign up to receive the notice. **Singleton** is for when there must be a single instance of something in the whole application, such as the configuration or a pool of database connections; it is used sparingly, for reasons seen in step 5.

## analogy

A video channel (the publisher) uploads a video and notifies all its subscribers (the interested parties), without knowing who they are or what each one will do with the notice. An airport control tower is unique (the single instance): all the planes talk to the same one, because two towers giving different orders would be a disaster.

## problem

Without Observer, whoever does something calls all the interested parties one by one: it has to know them, and every new interested party forces you to touch it. With a Singleton used inside, a function depends on a piece of data that any part of the program can change, without its signature saying so, and in a test it cannot be swapped for another.

## code:example

### Step 1. Observer, the problem: whoever does something notifies each interested party

When a sold-out product is back in stock, two parts of the program want to find out: the one that notifies by email and the one that shows it again in the catalog. Without Observer, the function that restocks calls them one by one:

```python
def avisar_por_correo(producto):
    print("email: back in stock", producto)

def actualizar_catalogo(producto):
    print("catalog: now showing", producto)

def reponer(producto):
    print("restocked:", producto)
    avisar_por_correo(producto)                 # reponer has to know each interested party
    actualizar_catalogo(producto)

reponer("molinillo")
# restocked: molinillo
# email: back in stock molinillo
# catalog: now showing molinillo
```

Each new interested party forces you to open `reponer` and add a line: the function that restocks knows about emails and catalogs, which are none of its business, and its [[acoplamiento]] with them grows with each one.

### Step 2. An `Evento`: whoever publishes does not know who listens

With **Observer**, the notice goes through an `Evento` object. The interested parties **subscribe**, that is, they sign up to receive the notice; whoever does something **publishes** it, and the event notifies everyone signed up:

```python
class Evento:
    def __init__(self):
        self.suscriptores = []                  # the functions that want to find out

    def suscribir(self, funcion):
        self.suscriptores.append(funcion)

    def publicar(self, dato):
        for funcion in self.suscriptores:       # notifies each one, without knowing what it does
            funcion(dato)
```

Each function signed up is a **subscriber**. The restock is published only once, and the event calls each subscriber with the product:

```python
repuesto = Evento()
repuesto.suscribir(avisar_por_correo)           # each interested party signs up
repuesto.suscribir(actualizar_catalogo)
repuesto.publicar("molinillo")                  # whoever restocks only publishes
# email: back in stock molinillo
# catalog: now showing molinillo
```

`suscribir` receives the function itself, without parentheses, and stores it in a list; `publicar` calls them one by one with the data. Whoever publishes does not know who listens or what each one does.

### Step 3. A new interested party does not touch whoever publishes, and with none it does not fail

The analytics log, which counts which products people are interested in, also wants to find out. It subscribes, and nothing else changes:

```python
def registrar_analitica(producto):
    print("analytics:", producto)

repuesto.suscribir(registrar_analitica)         # a new one: Evento does not change
repuesto.publicar("taza")
# email: back in stock taza
# catalog: now showing taza
# analytics: taza

sin_nadie = Evento()
sin_nadie.publicar("taza")                      # no subscribers: the for does not loop at all
print("published without error")
# published without error
```

And if nobody has subscribed, publishing does not fail: the `for` goes over an empty list.

### Step 4. Singleton: a single instance, with `__new__`

Each call to a class normally creates a new object. A **Singleton** is a class that always returns the same one. In Python it can be done with `__new__`, the method that creates the object: Python calls it before `__init__`, which only fills it in.

```python
class Config:
    _instancia = None                           # class attribute: one for the whole class

    def __new__(cls):                           # creates the object; runs before __init__
        if cls._instancia is None:
            cls._instancia = super().__new__(cls)   # the first time, it really creates it
        return cls._instancia                   # the other times, it returns the same one

a = Config()
b = Config()
print(a is b)                                   # the same object?
# True
```

`cls` is the class, as in a class method ([[atributos-y-metodos-de-clase]]), and `_instancia` is a [[atributo-de-clase]]: all the calls share it. `super().__new__(cls)` creates the object the normal way, the one Python would use without this `__new__` (`super()` is explained in [[herencia]]). From the second call on, `Config()` returns the same object: `is` says that `a` and `b` are one and the same.

### Step 5. Why use it sparingly, and why in Python it is almost never needed

A Singleton is **global state**: a piece of data that any part of the program can read and change. A function that uses it inside depends on it without its signature saying so, and a test cannot change it without changing it for the whole program, as seen below, in the risky example. Besides, in Python a module already gives a single instance: the file runs only the first time someone imports it, and the others receive the same objects ([[modulos-y-paquetes]]). You can see it with three files:

```python
# config.py
print("config.py runs")                         # it will be seen only once
ajustes = {"moneda": "COP"}
```

```python
# precios.py
import config

def moneda():
    return config.ajustes["moneda"]
```

```python
# main.py
import config
import precios                                  # precios imports config again

config.ajustes["moneda"] = "USD"                # it is changed here...
print(precios.moneda())                         # ...and precios sees it: it is the same dictionary
```

```bash
python3 main.py
# config.py runs
# USD
```

`config.py` ran only once, even though two files import it, and both see the same `ajustes`: it is a single instance without `__new__`. And it is also global state: the change in `main.py` is seen by `precios.py` without anyone passing it along.

### Step 6. If the store did it: notifying several interested parties when an order is paid {fuera}

The store has no events. When a payment is approved, `crear_pago` directly queues the confirmation email with `tareas.add_task(enviar_confirmacion, ...)`, because there is only one interested party ([[tareas-en-segundo-plano]]). If there were several, an `Evento` `pedido_pagado` would gather them:

```python
def enviar_correo(pedido_id):
    print("confirmation email for order", pedido_id)

def avisar_a_bodega(pedido_id):
    print("warehouse: prepare order", pedido_id)

pedido_pagado = Evento()
pedido_pagado.suscribir(enviar_correo)
pedido_pagado.suscribir(avisar_a_bodega)
pedido_pagado.publicar(1201)                    # crear_pago would do it when the charge is approved
# confirmation email for order 1201
# warehouse: prepare order 1201
```

`crear_pago` would only publish the event, and a new interested party, such as the warehouse, would subscribe without touching the payment.

### Step 7. In the project: `settings` is the single instance of the configuration

The store has its single instance, and without `__new__`: the configuration.

```python
# app/core/config.py
settings = Settings()             # once, at startup; the other files import this object
```

The `Settings` class is right above, in the same file, and it reads the values from the `.env` file and from the environment variables ([[estructura-del-proyecto]]). `settings = Settings()` is written in the module, outside any function, so it runs only once: when the application starts and someone imports `app/core/config.py` for the first time. The other files do not create another one, but import this one with `from app.core.config import settings`: `app/db.py` to connect, `app/core/security.py` to sign the tokens and `app/main.py` for CORS. It is the module from step 5, in the store.

## bad

```python
class Config:
    def __init__(self):
        self.moneda = "COP"

configuracion = Config()                        # the only one, created in the module

def mostrar_precio(precio):
    return f"{precio} {configuracion.moneda}"   # it uses it inside: the signature does not say so

configuracion.moneda = "USD"                    # a test changes it to test in dollars...
print(mostrar_precio(38000))                    # ...and it stays changed for the whole program
# 38000 USD
```

Here `Config` is a normal class, and the single instance is the module's, as in step 5. Nothing in `mostrar_precio(precio)` says it depends on `configuracion`: to test it in dollars, the test changes the object the whole program uses, and everything that runs afterwards sees the price in dollars.

## good

```python
class Config:
    def __init__(self, moneda="COP"):
        self.moneda = moneda

configuracion = Config()                        # the only one, for the program

def mostrar_precio(precio, config):             # it receives it: the dependency is visible
    return f"{precio} {config.moneda}"

print(mostrar_precio(38000, Config("USD")))     # a test passes its own...
# 38000 USD
print(mostrar_precio(38000, configuracion))     # ...and the program's stays the same
# 38000 COP
```

`mostrar_precio` receives the configuration as a parameter ([[inyeccion-de-dependencias]]): its signature says what it depends on, and a test passes its own without touching the program's. The single instance still exists, but it is created once and handed in from outside.

## bridge:typescript

`addEventListener` is Observer: `boton.addEventListener("click", guardar)` subscribes the function `guardar` to the click, and the button does not know what each function that listens does. An object exported from a TypeScript module is, as in Python, a single instance for everyone who imports it: the module is evaluated only once, and everyone receives the same object.

## interview

Observer solves the problem of several interested parties finding out when something happens without whoever emits it knowing them: they subscribe and whoever publishes notifies them all, so adding a new one does not touch it. Singleton guarantees a single instance of something in the whole application, such as the configuration or a connection pool, but I use it sparingly: it is global state in disguise, it makes testing harder and hides dependencies. In Python a module already behaves like a singleton, because it runs only once, and I prefer to create the single instance once and hand it as a parameter to whoever needs it. And if they ask me for one I have used, I first tell the problem: for example, several parts had to find out about a payment and the payment code called them one by one; with an event, each one subscribes and the payment only publishes.

## myths

- **"If nobody is subscribed, publishing gives an error."** `publicar` goes over the list of subscribers, and if it is empty the `for` does not loop at all. Whoever publishes does not need to know whether anyone is listening.
- **"In Python, to have a single instance you have to write a Singleton with `__new__`."** A module runs only the first time it is imported, so an object created in it is already the same for everyone: it is what the store does with `settings = Settings()`.
- **"A Singleton does not affect the rest of the code: it is just a class with one object."** It is global state. The functions that use it inside hide that dependency, and a test that changes it changes it for the whole program.

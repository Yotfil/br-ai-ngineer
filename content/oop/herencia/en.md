---
title: "Inheritance, super() and overriding"
short: Inheritance
summary: "A child class takes what its parent has and changes only what differs; super() calls the parent's version, and the relation is \"is a\"."
concepts:
  super:
    name: super()
    aliases:
      - clase padre
      - clase hija
      - parent class
      - subclass
      - subclase
  sobrescritura:
    name: overriding
    aliases:
      - sobrescritura
      - override
      - sobrescribir
exercises:
  - type: choice
    prompt: What does this code print?
    items:
      - q: What does the last line print?
        code: |-
          class Envio:
              def costo(self):
                  return 10000

          class EnvioExpress(Envio):
              def costo(self):
                  return super().costo() + 5000

          print(Envio().costo(), EnvioExpress().costo())
        options:
          - '10000 10000'
          - '15000 15000'
          - '10000 15000'
          - '5000 15000'
        answer: 2
        why: '`Envio().costo()` uses the parent''s method: 10000. `EnvioExpress` overrides `costo`, and its version calls the parent''s with `super().costo()` and adds 5000: 15000.'
  - type: choice
    prompt: Quick question
    items:
      - q: '`EmailYaRegistrado` inherits from `ErrorDeTienda`, as in the example of the common parent for errors. If an `EmailYaRegistrado` is raised, what catches it?'
        options:
          - Only `except EmailYaRegistrado`
          - Only `except ErrorDeTienda`
          - '`except EmailYaRegistrado` and also `except ErrorDeTienda`'
          - 'Neither: you need `except Exception`'
        answer: 2
        why: 'An `except` with a class catches the errors of that class and of all its child classes. `EmailYaRegistrado` is an `ErrorDeTienda`, so both catch it; and so does `except Exception`, because `ErrorDeTienda` inherits from `Exception`.'
---

## definition

**Inheritance** lets you write a class from another one: the **child class** takes everything the **parent class** has, its data and its methods, and only adds or changes what is different. An express shipment, for example, is a shipment that costs more: it inherits everything from `Envio` and only changes the cost. The child can **override** a parent's method, writing it again with the same name, and call the parent's version with `super()`. It is useful when the relation is "is a", and it is so always: an express shipment is a shipment.

## analogy

An express shipping form is the normal shipping form with one more box, the delivery time (the child inherits all the parent's fields and adds its own). Its rate is calculated with the normal rate, and then doubled (overriding the cost using the parent's version, with `super()`). And everything that works for a normal shipment, like the waybill with the destination, works for the express one too (the "is a" relation).

## problem

Without inheritance, an express shipment is written by copying the whole `Envio` class and changing the cost. If tomorrow how the destination is stored changes, you have to change it in both copies, and the one you forget starts failing on its own. And the other way around: inheriting when the relation is not "is a" passes the child data and methods that make no sense in it.

## code:example

### Step 1. A child class takes everything from its parent

```python
class Envio:
    def __init__(self, destino, peso_kg):
        self.destino = destino
        self.peso_kg = peso_kg

    def costo(self):
        return 8000 + 2000 * self.peso_kg     # base rate plus an amount per kilo

class EnvioExpress(Envio):                    # EnvioExpress inherits from Envio
    pass                                      # nothing of its own, for now

rapido = EnvioExpress("Medellín", 3)
print(rapido.destino, rapido.costo())
# Medellín 14000
```

In `class EnvioExpress(Envio)`, the class in parentheses is the **parent class** (also called base class), and `EnvioExpress` is the **child class** (or subclass). The child **inherits** everything from the parent: without writing anything, it has its `__init__`, its `destino` and its `costo`. When Python does not find an attribute or a method in the object's class, it looks for it in its parent.

### Step 2. The child changes what is different: it overrides a method

```python
class EnvioExpress(Envio):
    def costo(self):                              # overrides the parent's cost
        return 2 * (8000 + 2000 * self.peso_kg)   # double, with the formula copied

normal = Envio("Medellín", 3)
rapido = EnvioExpress("Medellín", 3)
print(normal.costo(), rapido.costo())
# 14000 28000
```

The child defines `costo` again, with the same name and the same parameters: this is **overriding**. Python chooses at run time, according to the object's real class: `normal.costo()` uses the parent's method and `rapido.costo()`, the child's. But the child copied the parent's formula: if the base rate changes, you have to change it in two places.

### Step 3. `super()` calls the parent's version so you do not copy it

`super()` gives access to the parent's methods from the child. It works in any method and also in `__init__`:

```python
class EnvioExpress(Envio):
    def __init__(self, destino, peso_kg, horas):
        super().__init__(destino, peso_kg)    # the parent stores destino and weight
        self.horas = horas                    # the child adds its own

    def costo(self):
        return 2 * super().costo()            # the parent's formula, without copying it

rapido = EnvioExpress("Medellín", 3, horas=24)
print(rapido.horas, rapido.costo())
# 24 28000
```

`super().costo()` runs `Envio`'s `costo`, and the child only says its own part: double. In `__init__` the same happens: the child receives one more piece of data, `horas`, lets the parent store its own with `super().__init__(...)` and adds the one that is missing. If the base rate changes, it is changed only in `Envio`.

### Step 4. The relation has to be "is a", and always true

```python
print(isinstance(rapido, EnvioExpress), isinstance(rapido, Envio))
# True True
print(isinstance(normal, EnvioExpress))
# False
```

`isinstance(objeto, Clase)` asks whether an object is of that class or of a child of it. An express shipment **is a** shipment, and that is why the code that works with an `Envio` also works with an `EnvioExpress`; not the other way around: a normal shipment is not express. That is the condition for inheriting: the "is a" relation has to be true and stable. That a child can always take its parent's place without breaking anything has a name, [[sustitucion-de-liskov]], and it is explained with its example in [[solid]], later in the track.

A cart, on the other hand, has shipments, but is not a shipment: if `Carrito` inherited from `Envio` to reuse `costo`, it would have a `destino` and a `peso_kg` that make no sense in a cart. When the relation is "has a", composition is used, which is storing one object inside another; it is explained, with its example, in a later topic of the track ([[composicion-vs-herencia]]).

### Step 5. If the store did it: a common parent for its errors {fuera}

Errors are classes too, and an error of your own inherits from `Exception`, the class that Python's errors inherit from ([[excepciones]]). This is how the store's two errors would look with a common parent, which keeps in a class attribute the HTTP code to respond with:

```python
class ErrorDeTienda(Exception):           # the common parent of the errors
    codigo_http = 400                      # class attribute: the default value

class StockInsuficiente(ErrorDeTienda):
    codigo_http = 409                      # the child only changes what is different

class EmailYaRegistrado(ErrorDeTienda):
    codigo_http = 409

try:
    raise EmailYaRegistrado()
except ErrorDeTienda as error:             # the parent catches any of its children
    print(type(error).__name__, error.codigo_http)
# EmailYaRegistrado 409
```

An `except` with the parent class also catches the errors of all its child classes: a single `except ErrorDeTienda` catches both. `type(error).__name__` is the name of the class of the error that arrived. The store does not do it this way: its two errors, `StockInsuficiente` and `EmailYaRegistrado`, each inherit directly from `Exception`, and each has its own handler, which responds 409.

### Step 6. In the project: two models that inherit the common fields

In a real backend, much more is inherited from library classes than between your own classes: the store's tables inherit from `SQLModel`, its input and output models from Pydantic's `BaseModel`, and its errors from `Exception`. In `app/clientes/schemas.py` there is also an inheritance of its own:

```python
# app/clientes/schemas.py
from pydantic import BaseModel, EmailStr, Field

class ClienteBase(BaseModel):               # what the input and the output share
    nombre: str = Field(min_length=2)
    email: EmailStr

class ClienteCrear(ClienteBase):            # inherits nombre and email, and adds the password
    password: str = Field(min_length=8)

class ClientePublico(ClienteBase):          # inherits nombre and email, and adds the id
    id: int
```

`ClienteCrear` is what whoever signs up sends with `POST /v1/clientes`, and `ClientePublico`, what the API returns for a customer. Both inherit `nombre` and `email` from `ClienteBase`, and each adds its own: a rule for the email is changed in a single place and applies to the input and to the output. They are explained in the Python track ([[modelos-y-response-model]]).

### Advanced. A class can have more than one parent

```python
class Rastreable:
    def rastrear(self):
        return "tracking " + self.destino

class EnvioRastreado(Envio, Rastreable):      # two parents, separated by a comma
    pass

envio = EnvioRastreado("Cali", 1)
print(envio.rastrear(), envio.costo())
# tracking Cali 10000
print([clase.__name__ for clase in EnvioRastreado.__mro__])
# ['EnvioRastreado', 'Envio', 'Rastreable', 'object']
```

To look for a method, Python goes through the classes in a fixed order, which it keeps in `__mro__` (*method resolution order*): first the class itself, then its parents from left to right and at the end `object`, the class that all classes inherit from. Python's documentation summarizes it like this for the simple cases, and warns that the real order is somewhat more complex. In Java and in C#, a class can only have one direct parent.

## bad

```python
class Envio:
    def __init__(self, destino, peso_kg):
        self.destino = destino
        self.peso_kg = peso_kg

class EnvioExpress(Envio):
    def __init__(self, destino, peso_kg, horas):
        self.horas = horas                # does not call super().__init__

rapido = EnvioExpress("Medellín", 3, horas=24)
print(rapido.destino)
# AttributeError: 'EnvioExpress' object has no attribute 'destino'
```

The child's `__init__` replaces the parent's, and since it does not call it, nobody stores `destino` or `peso_kg`. The object is created without an error: the failure appears later, when reading a piece of the parent's data, far from the omission.

## good

```python
class Envio:
    def __init__(self, destino, peso_kg):
        self.destino = destino
        self.peso_kg = peso_kg

class EnvioExpress(Envio):
    def __init__(self, destino, peso_kg, horas):
        super().__init__(destino, peso_kg)   # the parent stores its own
        self.horas = horas

rapido = EnvioExpress("Medellín", 3, horas=24)
print(rapido.destino)
# Medellín
```

One more line: `super().__init__(destino, peso_kg)` lets the parent store its data before the child adds its own.

## bridge:typescript

`class EnvioExpress extends Envio` is Python's `class EnvioExpress(Envio)`, and `super.costo()` is `super().costo()`. The difference that confuses the most is in the constructor: in TypeScript, a child class's constructor has to call `super(...)`, and before using `this`, or the compiler gives an error. In Python nobody forces you, and forgetting it gives the error of the risky example, when reading the data, not when creating the object.

## interview

Inheritance lets a class take what another one already has and add or change its own, with an "is a" relation: an express shipment is a shipment. It avoids copying the same code in similar classes. The child can override a method, with the same name and the same parameters, and Python decides at run time which version to use according to the object's real class; with `super()` it calls the parent's without copying it. In a real backend I inherit much more from library classes than between my own classes: errors of my own that inherit from `Exception`, input and output models with common fields, ORM tables or `BaseModel`; and an `except` with the parent class also catches the children. I use it only when the "is a" is true and stable; if it is "has a", I use composition.

## myths

- **"If the child defines its `__init__`, the parent's runs anyway."** The child's replaces it. If it does not call `super().__init__(...)`, the data the parent stored does not exist, and the error appears when reading it, far from where the omission is.
- **"An `except` with the parent class only catches errors of that class."** It also catches those of all its child classes: in the example of the common parent, `except ErrorDeTienda` catches an `EmailYaRegistrado`. Not the other way around: an `except` with the child class does not catch a parent's error.
- **"Inheriting is for reusing another class's code, even if they have nothing to do with each other."** If the relation is not "is a", the child receives data and methods that do not belong to it, like a cart with `peso_kg`. To reuse what another class does without being one, you store an object of that class inside: composition.

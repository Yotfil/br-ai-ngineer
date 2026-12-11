---
title: Coupling and cohesion
summary: Coupling is how much a class depends on the others; cohesion, how focused it is. You want little of the first and a lot of the second.
concepts:
  acoplamiento:
    name: coupling
    aliases:
      - acoplamiento
  cohesion:
    name: cohesion
    aliases:
      - cohesión
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: High cohesion means that…
        options:
          - The class depends on many others
          - Everything in the class serves a single purpose
          - The class has many methods
        answer: 1
        why: 'Cohesion looks inside the class: if its methods serve the same purpose, like those of `Carrito`. Depending on many others is coupling, and the number of methods says nothing by itself.'
  - type: classify
    prompt: A coupling problem or a cohesion problem?
    categories:
      - Coupling
      - Cohesion
    items:
      - text: A `Caja` class adds up the prices by reading the internal list of each cart directly.
        category: Coupling
        why: 'It depends on an internal piece of data of another class: if the cart changes how it stores its products, the till breaks without anyone having touched it.'
      - text: A class gathers methods to validate emails, name invoices and count words.
        category: Cohesion
        why: 'Its methods do not serve a single purpose: it is a catch-all that changes for reasons that have nothing to do with each other.'
      - text: The function that checks the stock imports FastAPI and raises an HTTP error.
        category: Coupling
        why: 'The rule is tied to the web framework: it cannot be used outside a request, and changing framework forces you to rewrite it.'
      - text: A cart class also sends emails and builds the PDF name of each invoice.
        category: Cohesion
        why: 'The cart does things that are not the cart''s: changing how an email is sent would force you to touch the cart class.'
---

## definition

**Coupling** is how much a class, or a module, depends on the others: if changing one forces you to change three others, they are highly coupled, and what you want is for it to be low. **Cohesion** is how related what is inside a class is: if all its methods serve a single purpose, cohesion is high, and that is what you want.

Almost everything this track teaches points at that goal: low coupling and high cohesion. A **module** is a Python file, which others import ([[modulos-y-paquetes]]).

## analogy

Each Lego piece does a single thing (high cohesion) and joins any other through a standard connector (low coupling: each piece only knows the connector, not how the other one is made). The opposite is a piece of furniture glued together: to change one board you have to break the ones next to it (high coupling).

## problem

A class that gathers different topics changes for any reason, and whoever opens it does not know what they will find. A class that reads the internal data of another breaks when that other one changes inside, even if nobody touched it: the error shows up far from the change that caused it.

## code:example

### Step 1. Cohesion: how related what is inside a class is

A class with low cohesion is a catch-all: it puts together methods that have nothing to do with each other.

```python
class Utilidades:                               # six topics in a single class
    def sumar_precios(self, precios):
        return sum(precios)
    def es_email_valido(self, email):
        return "@" in email
    def nombre_de_factura(self, factura_id):
        return f"factura-{factura_id}.pdf"
    def contar_palabras(self, texto):
        return len(texto.split())
    def inicial(self, nombre):
        return nombre[0]
    def es_fin_de_semana(self, dia):
        return dia in ("saturday", "sunday")
```

Each method changes for a different reason: the prices, the emails, the invoices, the texts. In a class with high cohesion, on the other hand, everything revolves around a single thing:

```python
class Carrito:                                  # everything is about the cart
    def __init__(self, cliente):
        self.cliente = cliente
        self.items = []

    def agregar_item(self, precio):
        self.items.append(precio)

    def quitar_item(self, precio):
        self.items.remove(precio)

    def total(self):
        return sum(self.items)
```

Whoever opens `Carrito` knows what they will find, and the class only changes if how a cart works changes.

### Step 2. Coupling: how much a class knows about the others

`Caja` charges a cart by adding up its list of prices, and it reads the list directly; the `Carrito` is the one from the previous step, reduced to that list:

```python
class Carrito:
    def __init__(self):
        self.items = []                         # a list of prices

class Caja:
    def cobrar(self, carrito):
        return sum(carrito.items)               # reads the cart's internal data

carrito = Carrito()
carrito.items.append(38000)
print(Caja().cobrar(carrito))
# 38000
```

It works, but `Caja` knows how the cart stores its data. If the cart changes inside and starts storing, for each product, its name and its price, `Caja` breaks without anyone having touched it:

```python
class Carrito:
    def __init__(self):
        self.items = []                         # now, (producto, precio)

carrito = Carrito()
carrito.items.append(("café", 38000))
Caja().cobrar(carrito)                          # Caja did not change, and it fails
# TypeError: unsupported operand type(s) for +: 'int' and 'tuple'
```

The two classes are highly coupled: a change in one forces a change in the other.

### Step 3. Lowering it: depend on what is public, not on the data inside

If `Caja` uses a method of the cart, the cart can store its data however it wants:

```python
class Carrito:
    def __init__(self):
        self._items = []                        # (producto, precio): only Carrito knows

    def agregar(self, producto, precio):
        self._items.append((producto, precio))

    def total(self):                            # the public part: what Caja uses
        return sum(precio for _, precio in self._items)

class Caja:
    def cobrar(self, carrito):
        return carrito.total()                  # depends on the method, not on the data
```

```python
carrito = Carrito()
carrito.agregar("café", 38000)
carrito.agregar("taza", 25000)
print(Caja().cobrar(carrito))
# 63000
```

In `total`, `_` is the name given to a value that is not used: of each pair, only the price matters. Now `Caja` only knows `total()`. The cart can change its list for a dictionary and `Caja` does not find out. The same is achieved by depending on a contract, the list of methods an object has to have ([[protocol]]): then it does not even matter which class the cart is.

### Step 4. What each tool of the track improves

Almost everything in the track serves to raise cohesion or lower coupling:

- **Single responsibility** raises cohesion: one class, one reason to change ([[responsabilidad-unica]]).
- **Contracts** and **dependency inversion** lower coupling: you depend on which methods something has, not on a concrete tool ([[protocol]], [[inversion-de-dependencias]]).
- **Composition** and **dependency injection** lower coupling: the pieces arrive from outside and are swapped without touching the class ([[composicion]], [[inyeccion-de-dependencias]]).
- **Encapsulation** lowers coupling: nobody depends on your internal data, like `Caja` in step 3 ([[encapsulamiento]]).

### Step 5. In the project: the stock rule knows nothing about HTTP

```python
# app/pedidos/service.py
from app.productos.models import Producto

class StockInsuficiente(Exception):          # a store error, with nothing about HTTP
    def __init__(self, producto_id: int, disponible: int):
        self.producto_id = producto_id       # which product is short
        self.disponible = disponible         # how many units are left

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # asks for more than there are
        raise StockInsuficiente(producto.id, producto.stock)
```

`crear_pedido` calls `comprobar_stock` once for each line of the order. The function raises `StockInsuficiente`, an error of its own, and imports nothing from FastAPI: the one that knows about HTTP is the handler in `app/main.py`, which turns that error into a 409 ([[errores-y-httpexception]]). The other `import`s that the Python track shows for this file are `registrar` and `LineaPedido`, those of `calcular_total`: none of them is from FastAPI. That is why the rule has low coupling with the web framework. And the folders have high cohesion: `pedidos/`, `clientes/`, `productos/` and `pagos/` each gather what belongs to their subject ([[estructura-del-proyecto]]).

## bad

```python
# app/pedidos/service.py, if comprobar_stock responded with HTTP itself
from fastapi import HTTPException            # the rule already depends on the web framework
from app.productos.models import Producto

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:
        raise HTTPException(status_code=409,
                            detail=f"Only {producto.stock} units left")
```

The rule is tied to FastAPI: if tomorrow a script or a task that serves no request uses it, it gets an HTTP error, and changing framework forces you to rewrite the rule. And a test of the rule has to know what an `HTTPException` is.

## good

```python
# app/pedidos/service.py
from app.productos.models import Producto

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # asks for more than there are
        raise StockInsuficiente(producto.id, producto.stock)
```

It is the published code: the rule raises an error of its own and imports nothing from FastAPI. Deciding that this error is a 409 stays in a single place, the handler in `app/main.py`.

## bridge:typescript

In TypeScript it is the same: a module that imports half the project is highly coupled, and a `utils.ts` file that grows with no topic has low cohesion, like `Utilidades`. The two ideas do not depend on the language, but on what each piece knows about the others and on what each one gathers.

## interview

Coupling is how much a module depends on others: if changing A forces me to change B, C and D, they are highly coupled, and I aim for it to be low, so I can change one part without breaking the rest. Cohesion is how focused a module is on a single task, and I aim for it to be high, so each class is easy to understand and to test. Single responsibility raises cohesion; contracts, dependency inversion, composition, injection and encapsulation lower coupling. A case: in a store, the stock rule imports nothing from the web framework; it raises an error of its own, and another piece decides how to respond over HTTP.

## myths

- **"Low coupling means classes do not use each other."** They do, but through what is public: `Caja` still uses the cart, only it calls `total()` instead of reading its list. A program with no coupling at all would be one whose pieces do not talk.
- **"A class with many methods has low cohesion."** Cohesion does not count methods: it looks at whether they serve a single purpose. `Carrito` can have ten methods about the cart and have high cohesion; `Utilidades`, with six methods on six topics, does not.
- **"Raising an `HTTPException` from the service saves a step."** It saves the handler, but it ties the business rule to FastAPI: outside a request, the error means nothing, and changing framework forces you to touch the rule.

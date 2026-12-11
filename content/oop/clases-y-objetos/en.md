---
title: Classes and objects
summary: A class is the mold that defines what data and what behavior a kind of thing has; an object is each thing made with it.
concepts:
  clase:
    name: class
    aliases:
      - clase
  objeto:
    name: object
    aliases:
      - objeto
      - instance
      - instancia
  constructor:
    name: constructor
    aliases:
      - __init__
      - self
exercises:
  - type: choice
    prompt: What does this code print?
    items:
      - q: What does the last line print?
        code: |-
          class Carrito:
              def __init__(self, cliente):
                  self.cliente = cliente
                  self.items = []

              def agregar_item(self, precio):
                  self.items.append(precio)

          ana = Carrito("Ana")
          luis = Carrito("Luis")
          luis.agregar_item(25000)
          print(ana.items, luis.items)
        options:
          - '[] [25000]'
          - '[25000] [25000]'
          - '[] []'
          - '[25000] []'
        answer: 0
        why: 'Each time a cart is created, `__init__` runs `self.items = []` and gives that object a new list. `agregar_item` changes only the list of the cart it is called on, Luis''s: Ana''s is still empty.'
  - type: choice
    prompt: Quick question
    items:
      - q: When you write `carrito_ana.agregar_item(38000)`, what does `agregar_item` receive in `self`?
        options:
          - Nothing; `self` only exists inside `__init__`
          - The object `carrito_ana`
          - The class `Carrito`
          - The number 38000
        answer: 1
        why: 'Python passes the object before the dot as the first argument: the call is equivalent to `Carrito.agregar_item(carrito_ana, 38000)`. That is why the method works with that cart''s list and not another''s. The 38000 arrives in the second parameter, `precio`.'
---

## definition

A **class** is a mold: it says what data a kind of thing has and what can be done with it. A shopping cart, for example, has a customer and some products, and knows how to add up its total. An **object** is each concrete thing made with that mold, with its own data: Ana's cart and Luis's cart are two objects of the same class. An object is also called an **instance**: they are the same thing.

In Python you already use objects even if you don't call them that: a list, a string or a number are objects of the classes `list`, `str` and `int`. This topic shows how to write a class of your own.

## analogy

A blank purchase form (the class) always has the same fields: the customer's name and the products. Each form a customer fills in (an object) keeps its own data in those fields. Filling in Ana's form writes nothing on Luis's (each object keeps its own data).

## problem

Without a class, a cart's data goes in a dictionary and the functions that use it are loose. Nothing forces every cart to have the same fields: one written with `"item"` instead of `"items"` does not fail when it is created, but when a function tries to read it, far from where the mistake is. A class brings together the data and the functions that use it, and decides how each object is born.

## code:example

### Step 1. A class is a mold; each object is a thing made with it

```python
class Carrito:       # the class: the mold
    pass             # for now, no data and no behavior

carrito_ana = Carrito()     # an object made with the mold
carrito_luis = Carrito()    # another object, from the same mold
print(carrito_ana)
# <__main__.Carrito object at 0x...>
print(carrito_ana is carrito_luis)
# False
```

`pass` does nothing: it is there because Python does not allow a class with an empty body. Putting parentheses after the class name, `Carrito()`, creates a new object. `print` of an object says what class it belongs to (`__main__` is the name of the program being run) and where in memory it is, the address `0x...`, which changes on every run. `is` asks whether two names point to the same object ([[is-vs-igual]]): they are two different carts.

### Step 2. `__init__` gets each object ready with its data

`__init__`, with two underscores on each side, is the **constructor**: a function written inside the class that Python calls on its own right after creating the object, with the data you put between the parentheses. Its first parameter, `self`, is the object that has just been created.

```python
class Carrito:
    def __init__(self, cliente):   # Python calls it when each cart is created
        self.cliente = cliente     # keeps the data inside THIS object
        self.items = []            # every cart starts with no products

carrito_ana = Carrito("Ana")       # Python creates the object and calls __init__
print(carrito_ana.cliente)
# Ana
print(carrito_ana.items)
# []
```

A piece of data kept in the object with `self.` is called an **attribute**, and it is read with a dot: `carrito_ana.cliente`. Nobody passes `self` by hand: Python puts it there.

The constructor also decides what the object needs in order to exist. This `__init__` asks for a customer, so a cart cannot be created without one:

```python
Carrito()                          # without a customer, the cart is not created
# TypeError: Carrito.__init__() missing 1 required positional argument: 'cliente'
```

Writing an `__init__` that only stores data is so common that Python has a shortcut, the [[dataclass]], which writes it for you from the names of the fields.

### Step 3. A method is a function of the class that uses the object's data

A **method** is a function written inside the class, like `__init__`. It also receives `self`, and with it reads or changes that object's attributes.

```python
class Carrito:
    def __init__(self, cliente):
        self.cliente = cliente
        self.items = []

    def agregar_item(self, precio):   # changes the list of THIS cart
        self.items.append(precio)

    def total(self):                  # reads the list of THIS cart
        return sum(self.items)
```

It is called with a dot, on the object:

```python
carrito_ana = Carrito("Ana")
carrito_ana.agregar_item(38000)   # same as Carrito.agregar_item(carrito_ana, 38000)
carrito_ana.agregar_item(25000)
print(carrito_ana.total())
# 63000
```

Python passes the object before the dot as the first argument: that is why `agregar_item` declares `self` and `precio`, but in `carrito_ana.agregar_item(38000)` only the price is written.

### Step 4. Each object has its own state

The set of data an object keeps at a given moment is called its **state**. Two carts of the same class do not share theirs:

```python
carrito_ana = Carrito("Ana")
carrito_luis = Carrito("Luis")

carrito_ana.agregar_item(120000)   # only to Ana's cart
print(carrito_ana.items)
# [120000]
print(carrito_luis.items)          # Luis's has its own list
# []
print(carrito_luis.total())
# 0
```

Each time a cart is created, `__init__` runs `self.items = []` and gives that object a new list. This is the life of an object: it is created with `Carrito("Luis")`, `__init__` gives it its state, it is used by calling its methods and, when no variable points to it anymore, Python frees its memory without you having to do anything.

### Step 5. In the project: the stock error is a class with its `__init__`

The store is built with functions and modules: in Python not everything has to be a class. Even so, it has a few classes of its own, and `StockInsuficiente` is one of them.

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

Its `__init__` keeps in the object which product is short and how many units are left, just as `Carrito` kept the customer. The object is created on the last line, `StockInsuficiente(producto.id, producto.stock)`, when a line of an order asks for more units than there are: `crear_pedido` calls `comprobar_stock` once for each line. How that error reaches the client as a 409 is explained in the Python track ([[errores-y-httpexception]]). The `(Exception)` next to the class name says that `StockInsuficiente` is, besides, an error that can be raised with `raise`: that is inheritance, which is explained with its example in a later topic of the track ([[herencia]]).

## bad

```python
class Carrito:
    def __init__(self, cliente):
        self.cliente = cliente
        self.items = []

    def total():                  # self is missing
        return sum(self.items)

print(Carrito("Ana").total())
# TypeError: Carrito.total() takes 0 positional arguments but 1 was given
```

Python passes the cart as the first argument even if you don't write it, and `total` has no parameter to receive it. The class is defined without an error: the failure shows up when the method is called.

## good

```python
class Carrito:
    def __init__(self, cliente):
        self.cliente = cliente
        self.items = []

    def total(self):              # self receives the cart it is called on
        return sum(self.items)

print(Carrito("Ana").total())
# 0
```

A single change: `self` as the first parameter. With it, `total` receives the cart and can read its list.

## bridge:typescript

`__init__` is TypeScript's `constructor`, and `self` is `this`: `self.items` reads just like `this.items`, and in both languages you need that prefix to reach a piece of the object's data. The difference that confuses most: in a TypeScript method, `this` is already available without writing it in the parameter list; in Python, `self` is the first parameter of every method and is always written. That is why forgetting it gives the error of the risky example.

## interview

A class defines what data and what behavior a kind of thing has, and an object, or instance, is a concrete thing made with that class, with its own state in memory. The constructor, which in Python is `__init__`, runs when each object is created and guarantees that it is born in a valid state: if a piece of data it asks for is missing, the object is not created. `self` is the object a method is called on; Python passes it on its own as the first argument, and that is why every method declares it. Two objects of the same class do not share their state: changing Ana's cart does not change Luis's. And when nothing points to an object anymore, Python frees its memory on its own.

## myths

- **"`self` is a reserved word, like `this` in TypeScript."** It is just the name of the first parameter. Python passes the object in that position, whatever it is called; it is written `self` by convention, because it is what anyone expects to read.
- **"When I create the object, I call `__init__`."** You call the class, `Carrito("Ana")`. Python creates the object and then calls `__init__` with it as `self`, to give it its data. That is why `__init__` returns nothing: if it returns anything other than `None`, Python raises a `TypeError`.
- **"I have to destroy the objects I no longer use."** No: when nothing points to an object anymore, Python can free its memory on its own. CPython, the interpreter you download from python.org, usually does it at that very moment, but the documentation asks you not to depend on when it happens. That is why an open file is closed on purpose, instead of waiting for its object to disappear.

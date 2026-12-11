---
title: Encapsulation and abstraction
summary: To encapsulate protects an object's data; to abstract hides how it does what it does. And why in Python the underscore only warns.
concepts:
  encapsulamiento:
    name: encapsulation
    aliases:
      - encapsulamiento
      - encapsulación
  abstraccion:
    name: abstraction
    aliases:
      - abstracción
  property:
    name: property
    aliases:
      - "@property"
      - propiedad
      - getter
      - setter
  name-mangling:
    name: name mangling
    aliases:
      - doble guion bajo
      - atributo privado
      - private
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: In Python, what does the underscore in `self._unidades` do?
        options:
          - It prevents reading or changing it from outside the class
          - 'It is a convention: it warns, but prevents nothing'
          - It makes Python change its name internally
        answer: 1
        why: 'A single underscore only warns whoever reads the code that the data is for internal use: `cafe._unidades = -3` works. The one that changes the name, to `_Inventario__unidades`, is the double underscore, and it does not prevent reaching the data either.'
  - type: classify
    prompt: Encapsulation or abstraction?
    categories:
      - Encapsulation
      - Abstraction
    items:
      - text: The units of an inventory only change through a method that rejects the reservation if there are not enough.
        category: Encapsulation
        why: 'It protects the data: nobody can leave the inventory negative, because the only way to change it enforces the rule.'
      - text: You write `session.add(pedido)` and the ORM writes the `INSERT` for you.
        category: Abstraction
        why: 'You see what it does, saving the order, and how is hidden from you: the SQL statement and the connection.'
      - text: A user class does not let you read the stored password and only lets you compare it with `verificar_password`.
        category: Encapsulation
        why: 'The data does not leave the object, and the only way to use it is a method with the rule inside.'
      - text: An HTTP client gives you a method to request a page and takes care of the connection itself.
        category: Abstraction
        why: 'A simple way to use something complex: you call a method and you do not need to know how the connection is opened and closed.'
---

## definition

**To encapsulate** is to protect an object's data: it only changes through its methods, which enforce the rules, so nobody leaves it in an impossible state, like an inventory with negative units. **To abstract** is to simplify its use: the object shows what it does and hides how it does it, so whoever uses it does not need to know its internal details, like in which folder and with which provider a file is stored.

Both hide something, which is why they get mixed up: encapsulation answers "who can touch this?", and abstraction answers "what does whoever uses it need to know?".

## analogy

At a bank you do not put your hand into the vault: you ask the teller for a withdrawal, and they check that you have a balance before giving you the money (encapsulation: the data only changes through a method that validates). When paying with a store's card terminal you do not know which bank or network is behind it: you just tap the card (abstraction: you see what it does, not how it does it).

## problem

Without encapsulation, any line of the program can write `inventario.unidades = -3`, and the rule of not reserving what is not there has to be repeated in every endpoint, task and script that touches the stock: it is enough for one of them to forget it. Without abstraction, whoever saves an invoice has to know the folder, the provider and how the link is built, and changing provider forces you to touch all those places.

## code:example

### Step 1. Without protection, anyone can leave the object in an impossible state

```python
class Inventario:
    def __init__(self, producto, unidades):
        self.producto = producto
        self.unidades = unidades       # anyone can write here

cafe = Inventario("café", 5)
cafe.unidades -= 8                     # someone reserves 8 without checking how many there are
print(cafe.unidades)
# -3
```

Nothing prevented it: the inventory says there are -3 coffees left, something that cannot happen in a store. Any line of the program can write to `unidades`, and the rule "do not reserve more than there is" depends on each one remembering to check it.

### Step 2. Encapsulate: the data only changes with a method that validates

To encapsulate is to keep the data inside the object and only let it change through a method that enforces the rule. An underscore before the name, `_unidades`, warns whoever reads the code that it is for internal use.

```python
class Inventario:
    def __init__(self, producto, unidades):
        self.producto = producto
        self._unidades = unidades      # underscore: for internal use

    def reservar(self, cantidad):      # the intended way to change it
        if cantidad > self._unidades:
            raise ValueError("not enough units")
        self._unidades -= cantidad
```

```python
cafe = Inventario("café", 5)
cafe.reservar(3)                       # 2 are left
cafe.reservar(8)                       # asks for more than there are
# ValueError: not enough units
```

The rule lives in a single place, `reservar`. Without that, every endpoint, every task and every script that touches the stock would have to remember to validate it, and one would forget. It is the same idea as a user class that does not let you read the stored password and only lets you compare it with a `verificar_password` method: the data does not leave, and the rule for using it is inside.

### Step 3. `@property` lets you read the data without letting you assign it

Reading the units from outside would mean writing `cafe._unidades`, exactly what the underscore asks you not to do. `@property` is a [[decorador]] that turns a method into a **property**: it is read like an attribute, without parentheses, and Python runs the method.

```python
class Inventario:
    def __init__(self, producto, unidades):
        self.producto = producto
        self._unidades = unidades

    @property
    def unidades(self):                # it is read like an attribute
        return self._unidades

    def reservar(self, cantidad):
        if cantidad > self._unidades:
            raise ValueError("not enough units")
        self._unidades -= cantidad
```

```python
cafe = Inventario("café", 5)
cafe.reservar(3)
print(cafe.unidades)                   # no parentheses: reads the property
# 2
cafe.unidades = 100                    # it has no setter: it cannot be assigned
# AttributeError: property 'unidades' of 'Inventario' object has no setter
```

A property can also have a method to assign it a value, a **setter**. This one does not have it, so `cafe.unidades = 100` gives an error: the units are read from outside and only change with `reservar`.

### Step 4. Python has no `private`: the underscore warns, it does not prevent

```python
cafe = Inventario("café", 5)
cafe._unidades = -3                    # the underscore warns, but does not prevent
print(cafe.unidades)
# -3
```

In Python there is no truly private data. `_unidades` is a convention: it means "do not touch it", and Python does nothing to prevent it. Two underscores in front do something more:

```python
class Inventario:
    def __init__(self, unidades):
        self.__unidades = unidades     # two underscores: Python changes the name

cafe = Inventario(5)
print(cafe._Inventario__unidades)      # with the changed name, you can still reach it
# 5
cafe.__unidades
# AttributeError: 'Inventario' object has no attribute '__unidades'
```

Inside the class, Python changes `__unidades` to `_Inventario__unidades`, with the class name in front, so from outside `cafe.__unidades` does not exist. This is called **name mangling** (changing the name). It makes it harder, but does not prevent it: with the changed name you can still reach it, and Python's documentation says it exists mostly to avoid accidents. In Java, C# or TypeScript it is different: a `private` field can only be used by the code of its own class, and the compiler rejects the program that touches it from outside.

### Step 5. To abstract is something else: show what it does and hide how

Encapsulation protects the data. **Abstraction** simplifies the use: the object offers a method with a clear name, the "what", and hides the steps, the "how". `AlmacenFacturas.guardar` receives an invoice and returns where to download it:

```python
class AlmacenFacturas:
    def __init__(self):
        self._archivos = {}                        # where it stores: today, a dictionary

    def guardar(self, factura_id, contenido):      # the what: what is used from outside
        ruta = self._ruta(factura_id)              # 1. decides where it goes
        self._archivos[ruta] = contenido           # 2. stores it
        return "https://archivos.example/" + ruta  # 3. returns the link

    def _ruta(self, factura_id):                   # the how: for internal use
        return "facturas/" + str(factura_id) + ".pdf"

almacen = AlmacenFacturas()
print(almacen.guardar(81, "PDF content"))
# https://archivos.example/facturas/81.pdf
```

Whoever calls it only knows `guardar`. If tomorrow the invoices go to another file provider, what is inside the class changes, but `guardar` still receives the same thing and returns a link, and whoever calls it does not notice: that is the test of a good abstraction. `https://archivos.example/` is an example address. An ORM ([[orm-y-sesiones]]) does the same: you write `session.add(pedido)` and it writes the `INSERT` for you. And so does an HTTP client, like `httpx`: you ask it for a page with a method and it takes care of the connection.

### Step 6. If the store did it: an order's state, which only changes through its method {fuera}

This is how an order's state would look encapsulated in a class: it is read with a property and only changes with a method that checks the rule. To make it fit, the example has only two states, `pendiente` and `pagado`; `cancelado` and `enviado` would be added the same way, each with its own method.

```python
class PedidoConEstados:
    def __init__(self):
        self._estado = "pendiente"            # every order is born pending

    @property
    def estado(self):                         # it is read, but not assigned
        return self._estado

    def marcar_pagado(self):                  # the only door to change it
        if self._estado != "pendiente":       # the rule, in a single place
            raise ValueError("only a pending order can be paid")
        self._estado = "pagado"
```

```python
pedido = PedidoConEstados()
pedido.marcar_pagado()
print(pedido.estado)
# pagado
pedido.marcar_pagado()                        # paying it again
# ValueError: only a pending order can be paid
```

The store does not do it this way: its `Pedido` is a table without methods, and it is the endpoints that check that the order is `pendiente` before paying or cancelling it.

### Step 7. In the project: the payment endpoint uses `cobrar` without seeing its inside

The store has no business classes, but it does use abstraction, with a function. The payment endpoint imports `cobrar` from the payments service:

```python
# app/pagos/router.py
from app.pagos.service import cobrar               # taken as given: the payment gateway
```

```python
# app/pagos/router.py (inside crear_pago)
    monto = calcular_total(pedido.lineas)                 # with the store's discount
    aprobado = cobrar(pedido.id, monto)
```

`crear_pago` runs when a customer pays an order with `POST /v1/pagos`. It asks `cobrar` to charge that amount for that order and receives whether it was approved; it does not know which payment gateway is behind it or how it is talked to. It is abstraction done with a function, not with a class: you see the what, `cobrar(pedido.id, monto)`, and the how stays in `app/pagos/service.py`. The full endpoint is in [[proyecto-pedidos-con-login]].

## bad

```python
class Carrito:
    def __init__(self, items):
        self.items = items
        self.total = sum(items)        # calculated once and stored

carrito = Carrito([38000])
carrito.items.append(25000)            # the list changes; the total does not
print(carrito.total)
# 38000
```

`total` is a copy of the sum, made when the cart was created: as soon as the list changes, it stops matching. You notice it when a total is charged that is not the sum of what is in the cart.

## good

```python
class Carrito:
    def __init__(self, items):
        self.items = items

    @property
    def total(self):                   # calculated every time it is read
        return sum(self.items)

carrito = Carrito([38000])
carrito.items.append(25000)
print(carrito.total)
# 63000
```

`total` is a property: it is calculated from the items every time it is read, so there is no second piece of data that can go stale.

## bridge:typescript

In TypeScript, `private` and `readonly` are checked by the compiler: assigning a `private` field from outside does not compile. Even so, it is a check of the types, not of the running program: the TypeScript handbook says `private` is only checked when the types are checked, and with brackets, `inventario["unidades"]`, you can still reach it. In Python there is not even that: only the underscore convention. TypeScript's `get unidades()` is Python's `@property`, and a `get` without `set` is read-only, like a property without a setter.

## interview

To encapsulate is to protect the state: the data only changes through methods that enforce the rules, like an inventory that only goes down with `reservar`; it answers "who can touch this?". To abstract is to simplify the use: I expose what the object does and hide how, and the test of a good abstraction is that I can change everything inside without whoever uses it noticing; it answers "what does whoever uses it need to know?". In Python there is no real `private`: `_x` is a convention, and `__x` triggers name mangling, which renames it to `_Class__x`, making access harder but not preventing it; in Java, C# or TypeScript the compiler does forbid it. For data to be readable without being assignable I use `@property` without a setter.

## myths

- **"With two underscores, the attribute is private."** In Python there is no private data. `__unidades` only makes Python change the name internally, to `_Inventario__unidades`, and with that name it can be read and changed from outside. Python's documentation says it is meant to avoid accidents, not to prevent access.
- **"To encapsulate is to put a getter and a setter on every attribute."** A setter that assigns without checking anything leaves the same hole as the exposed attribute: anyone sets -3. What encapsulates is that the data only changes through a method that enforces the rule, like `reservar`; and if nobody has to assign it from outside, the property goes without a setter.
- **"Encapsulation and abstraction are the same thing: both hide something."** They hide different things, for different purposes. Encapsulation hides the data so nobody breaks the object's state; abstraction hides the steps so that using it is simple. `reservar` protects the units; `guardar` saves you from knowing where and how a file is stored.
- **"With `@property`, the data can no longer be changed."** If it has no setter, it prevents assigning it with `=` from outside, but the data inside, `_unidades`, is still there, and with its name it can be changed all the same (step 4). The property says which is the intended way to use it; it does not shield it.

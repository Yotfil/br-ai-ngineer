---
title: SOLID
summary: Five principles for designing classes that withstand change, each one with the code without it and with it.
concepts:
  responsabilidad-unica:
    name: single responsibility
    aliases:
      - responsabilidad única
      - SRP
  abierto-cerrado:
    name: open/closed
    aliases:
      - abierto/cerrado
      - OCP
  sustitucion-de-liskov:
    name: Liskov substitution
    aliases:
      - sustitución de Liskov
      - LSP
  segregacion-de-interfaces:
    name: interface segregation
    aliases:
      - segregación de interfaces
      - ISP
  inversion-de-dependencias:
    name: dependency inversion
    aliases:
      - inversión de dependencias
      - DIP
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: '"Business logic depends on contracts, not on concrete tools" is the letter:'
        options:
          - S
          - L
          - D
        answer: 2
        why: 'It is dependency inversion. In step 5, `ServicioDeFacturas` depends on `RepoFacturas`, which only says which method is needed, and not on `RepoEnArchivo`, which is a concrete tool.'
      - q: A child class raises an error in a method that its parent class does fulfill. Which principle does it break?
        options:
          - Liskov substitution
          - Open/closed
          - Interface segregation
        answer: 0
        why: 'The child can no longer take its parent''s place: the code that worked with the parent gets an error, like `guardar_nota` with `ArchivoSoloLectura`.'
  - type: classify
    prompt: Which principle is broken in each case?
    categories:
      - S
      - O
      - L
      - I
      - D
    items:
      - text: A class calculates an invoice's total, saves it and sends it by email, and any change in one of those tasks forces you to touch it.
        category: S
        why: 'It has three reasons to change. With single responsibility, each task goes in its own class: `Factura`, `RepositorioFacturas` and `NotificadorEmail`.'
      - text: To add a discount you have to edit a function that already has an `if` for each discount.
        category: O
        why: 'Open/closed asks you to add behavior with new code. With a class per discount, a new one is another class and `cobrar` is not touched.'
      - text: An object of the parent class is swapped for one of a child class, and a program that worked starts to fail.
        category: L
        why: 'Liskov substitution asks that any child works wherever its parent works, without surprises.'
      - text: A printer that can only print has to write `escanear` and `enviar_fax` to fulfill a contract, and leaves them raising an error.
        category: I
        why: 'The contract is too big. With small contracts, like `Imprime` and `Escanea`, each class fulfills only what it can do.'
      - text: A service creates, itself, in its constructor, the repository that writes to a file, and it cannot be tested without writing that file.
        category: D
        why: 'It depends on a concrete tool. If it receives an object that fulfills the `RepoFacturas` contract, a test can give it another one.'
---

## definition

SOLID is five principles for designing classes that withstand change: so that adding or changing one thing does not force you to touch half the program. Each letter is the initial of a principle:

- **S**, single responsibility: a class has a single reason to change; if it calculates, saves and notifies, changing how it notifies forces you to touch the class that also calculates.
- **O**, open/closed: open for extension and closed for modification; another case, such as one more discount, is added with new code, without editing the code that already works.
- **L**, Liskov substitution: a class built from another one must be usable in its place; if it fails where the original works, it breaks the code that relied on it.
- **I**, interface segregation: an interface is the list of methods a class promises to have; several small ones are better than one big one, so a basic printer is not forced to promise it can scan.
- **D**, dependency inversion: the application's rules depend on a contract (the methods they need), not on the file where the invoice is saved; so changing the file does not force you to touch them.

In an interview they usually ask you to name them and explain two or three; the most asked are the S and the D. To follow the topic you only need to know what a class and a method are ([[clases-y-objetos]]).

## analogy

In a restaurant, the chef cooks, the waiter serves and the cashier takes the money (single responsibility). A new dish is added to the menu without changing the kitchen (open/closed). If the waiter is absent, the replacement has to know how to serve, not just wear the uniform (Liskov substitution). And the kitchen works with the gas that comes through the pipe, without depending on a specific supplier (dependency inversion).

## problem

Without these principles, a single class ends up calculating, saving and sending, and a change in any of those tasks forces you to touch it and test it all over. A new discount forces you to edit a function that already worked, and the change can break the discounts that were there.

## code:example

### Step 1. S, single responsibility: one class, one reason to change

A class should have a single reason to change. Without the principle, `Factura` calculates, saves and notifies. Here the `print` calls stand in for the database and the email:

```python
class Factura:
    def __init__(self, montos):
        self.montos = montos

    def calcular_total(self):        # reason 1: how it is calculated changes
        return sum(self.montos)

    def guardar(self):               # reason 2: where it is saved changes
        print(f"saved: {self.calcular_total()}")

    def enviar_por_email(self):      # reason 3: how it notifies changes
        print(f"sent: {self.calcular_total()}")
```

With the principle, each task has its own class. The one that saves the data is usually called a **repository**:

```python
class Factura:                       # only the data and the calculation
    def __init__(self, montos):
        self.montos = montos

    def calcular_total(self):
        return sum(self.montos)

class RepositorioFacturas:           # only saving
    def guardar(self, factura):
        print(f"saved: {factura.calcular_total()}")

class NotificadorEmail:              # only notifying
    def enviar(self, factura):
        print(f"sent: {factura.calcular_total()}")
```

If the email service changes, only `NotificadorEmail` is touched, and the calculation is tested without saving or sending anything.

### Step 2. O, open/closed: add without editing what already works

Open for extension, closed for modification: new behavior is added with new code. Without the principle, each discount is one more `if` in the same function:

```python
def aplicar_descuento(tipo, total):
    if tipo == "navidad":
        return round(total * 0.8)
    elif tipo == "empleado":
        return round(total * 0.7)
    return total                     # a new discount forces you to edit this function

print(aplicar_descuento("navidad", 63000))
# 50400
```

With the principle, each discount is a class with its `aplicar` method, and `cobrar` asks it for the calculation without knowing which discount it is:

```python
class Navidad:
    def aplicar(self, total):
        return round(total * 0.8)

class Empleado:
    def aplicar(self, total):
        return round(total * 0.7)

def cobrar(descuento, total):        # does not change even when new discounts arrive
    return descuento.aplicar(total)

print(cobrar(Navidad(), 63000))
# 50400
print(cobrar(Empleado(), 63000))
# 44100
```

A new discount, such as an anniversary one, is another class with its `aplicar`: neither `cobrar` nor the existing discounts are touched.

### Step 3. L, Liskov substitution: a child works wherever its parent works

A class can **inherit** from another: `class ArchivoSoloLectura(Archivo)` receives all of `Archivo`'s methods, and can change any of them. Inheritance is explained with its example in a later topic of the track ([[herencia]]). The principle says that wherever the parent class works, any child has to work too, without surprises. Without it, the child inherits `escribir` and does not fulfill it:

```python
class Archivo:
    def leer(self):
        return "content"

    def escribir(self, texto):
        print(f"written: {texto}")

class ArchivoSoloLectura(Archivo):   # inherits leer and escribir...
    def escribir(self, texto):       # ...but cannot write
        raise PermissionError("read-only")
```

`guardar_nota` accepts any `Archivo` and trusts that it can write. With the child, it fails:

```python
def guardar_nota(archivo):
    archivo.escribir("note")

guardar_nota(ArchivoSoloLectura())
# PermissionError: read-only
```

With the principle, each class promises only what it fulfills. A read-only file is an `ArchivoLegible`, and whoever needs to write asks for an `ArchivoEditable`:

```python
class ArchivoLegible:
    def leer(self):
        return "content"

class ArchivoEditable(ArchivoLegible):   # everything ArchivoLegible has, and it also writes
    def escribir(self, texto):
        print(f"written: {texto}")

def guardar_nota(archivo: ArchivoEditable):   # asks for what it needs
    archivo.escribir("note")

guardar_nota(ArchivoEditable())
# written: note
```

### Step 4. I, interface segregation: small contracts

A **contract** is the list of methods an object has to have so that other code can use it. In TypeScript it is written with `interface`, and that is why a contract is also called an **interface**. In Python it is written with `Protocol`: a class that only describes which methods an object must have, without saying what they do (that is why its body is `...`). `Protocol` has its own topic later in the track ([[clases-abstractas-y-protocolos]]). The principle says it is better to have several small contracts than one giant one. Without it, a single contract asks for three things:

```python
from typing import Protocol

class Multifuncional(Protocol):
    def imprimir(self): ...
    def escanear(self): ...
    def enviar_fax(self): ...
```

A basic printer that wants to fulfill it has to write `escanear` and `enviar_fax`, even though it cannot do them. `NotImplementedError` is the error Python provides for a method that is not implemented yet; its documentation asks you not to use it for one the class is never going to have, which is exactly what happens here:

```python
class ImpresoraBasica:
    def imprimir(self):
        print("printing")

    def escanear(self):              # cannot scan: all it can do is fail
        raise NotImplementedError

    def enviar_fax(self):
        raise NotImplementedError

ImpresoraBasica().escanear()
# NotImplementedError
```

With the principle, each capability is a contract, and the printer fulfills only the one that applies to it:

```python
class Imprime(Protocol):
    def imprimir(self): ...

class Escanea(Protocol):
    def escanear(self): ...

class ImpresoraBasica:               # fulfills Imprime, and nothing else
    def imprimir(self):
        print("printing")

def imprimir_factura(impresora: Imprime):   # asks only for what it uses
    impresora.imprimir()

imprimir_factura(ImpresoraBasica())
# printing
```

Nobody has to write methods they do not use, and whoever reads `imprimir_factura` knows exactly what it needs.

### Step 5. D, dependency inversion: depend on contracts, not on tools

Business logic (the application's rules, such as invoicing) depends on contracts, not on concrete tools. Without the principle, `ServicioDeFacturas` creates inside itself the repository that saves to a file:

```python
class RepoEnArchivo:                      # a concrete tool
    def guardar(self, total):
        with open("facturas.txt", "a") as archivo:
            archivo.write(f"{total}\n")
        print(f"saved to facturas.txt: {total}")

class ServicioDeFacturas:
    def __init__(self):
        self.repo = RepoEnArchivo()       # creates it inside: tied to the file

    def facturar(self, montos):
        self.repo.guardar(sum(montos))
```

There is no way to test `facturar` without writing to `facturas.txt`: the service always uses its own `RepoEnArchivo`. With the principle, it depends on a contract, `RepoFacturas`, and receives from outside the object that fulfills it:

```python
class RepoFacturas(Protocol):             # the contract: something that can save a total
    def guardar(self, total): ...

class ServicioDeFacturas:
    def __init__(self, repo: RepoFacturas):   # receives it, does not create it
        self.repo = repo

    def facturar(self, montos):
        self.repo.guardar(sum(montos))

ServicioDeFacturas(RepoEnArchivo()).facturar([38000, 25000])
# saved to facturas.txt: 63000
```

Now any object that has `guardar` will do: in a test you can give it one that saves to a list, without touching files. Passing the object from outside, as here through the constructor, is called **dependency injection**: the D is the principle, and injection is the technique for applying it, which has its own topic later in the track ([[inyeccion-de-dependencias]]).

### Step 6. In the project: the stock rule, in three pieces with one reason each

The store is built with functions and modules, not with classes, and single responsibility holds just the same: each piece of the stock rule has a single reason to change.

```python
# app/pedidos/service.py
from app.productos.models import Producto

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # asks for more than there are
        raise StockInsuficiente(producto.id, producto.stock)
```

`comprobar_stock` decides whether there are enough units and, if not, raises `StockInsuficiente`, an error of the store's own defined in that same file, without knowing anything about HTTP. Who decides how to respond is another piece: a handler in `app/main.py`, a function that FastAPI calls when that error comes out and that turns it into a 409 with its message. And the `crear_pedido` endpoint only calls `comprobar_stock` once for each line of the order. If the rule changes, the service is touched; if the response changes, only `app/main.py`. The three pieces are shown in full in the Python track ([[errores-y-httpexception]]), and why the code is split this way, in the [[capas]].

## bad

```python
class Caja:
    def cobrar(self, montos, email):
        total = sum(montos)
        print(f"sending receipt of {total} to {email}")   # the email always goes out
        return total

print(Caja().cobrar([38000, 25000], "ana@example.com"))
# sending receipt of 63000 to ana@example.com
# 63000
```

A class that does everything mixes two tasks in the same method: a test that only wants to check the total also sends the receipt. You notice when the tests start sending real emails.

## good

```python
class Caja:
    def calcular_total(self, montos):            # only calculates
        return sum(montos)

class Recibos:
    def enviar(self, total, email):              # only notifies
        print(f"sending receipt of {total} to {email}")

print(Caja().calcular_total([38000, 25000]))
# 63000
```

Each task in its own class: the test checks the total without sending anything, and the receipt is sent only when someone calls `Recibos.enviar`.

## bridge:typescript

The five principles are not Python's: they apply the same way with TypeScript's `class` and `interface`. The practical difference is in the I and the D: in TypeScript they are written with `interface`, and with `implements` the compiler checks that a class fulfills the contract. In Python they are written with `Protocol`, and Python does not check it at run time: a separate tool that reads the type annotations does.

## interview

SOLID is five principles so that code withstands change. The S, single responsibility, says a class has a single reason to change; the O, open/closed, that I add behavior with new code without touching the code that works; the L, Liskov substitution, that wherever the parent class works, any child must work, without surprises; the I, interface segregation, that it is better to have several small contracts than one giant one, so nobody implements methods they do not use; and the D, dependency inversion, that business logic depends on contracts and not on concrete tools. The D is the principle, and dependency injection is the technique for applying it. A case: in a store, the stock rule decides in the service and raises an error of its own, and a separate handler turns it into the HTTP response; each piece has a single reason to change.

## myths

- **"SOLID forces you to fill the code with classes."** The store fulfills single responsibility with functions and modules: `comprobar_stock` decides, the handler in `app/main.py` responds and the endpoint only calls. The principles are about responsibilities and contracts, not about how many classes there are.
- **"Open/closed means that code already written is never changed."** What it avoids is editing code that works in order to add one more case: the anniversary discount is a new class, and `cobrar` is not touched.
- **"If the child inherits the method, it already fulfills Liskov."** `ArchivoSoloLectura` has `escribir`, and even so `guardar_nota` fails with it. Liskov does not ask for the method to exist, but for it to do what the parent promised.
- **"The D and dependency injection are the same thing."** The D is the principle: depending on a contract, such as `RepoFacturas`. Injection is the technique: passing from outside the object that fulfills it, like the repository that `ServicioDeFacturas` receives in its constructor.

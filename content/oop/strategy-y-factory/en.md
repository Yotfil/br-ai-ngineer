---
title: 'Patterns: Strategy and Factory'
short: Strategy & Factory
summary: Strategy hands a class the way to do something; Factory decides in one place which class to create.
concepts:
  strategy:
    name: Strategy
    aliases:
      - patrón estrategia
  factory:
    name: Factory
    aliases:
      - fábrica
      - factory function
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You need to change the way something is calculated while the program runs, without filling the code with `if`. What do you use?
        options:
          - A child class for each way
          - Strategy
          - Factory
        answer: 1
        why: 'Strategy puts each way in a piece with the same method, which is handed to whoever uses it and can be swapped for another at any time. With a child for each way, the way is fixed when the object is created; and Factory decides which class to create, not how to change the calculation afterwards.'
  - type: classify
    prompt: Strategy or Factory?
    categories:
      - Strategy
      - Factory
    items:
      - text: A cart receives, when it is created, the way to calculate shipping, and it can be changed for another one later.
        category: Strategy
        why: 'Each way of calculating is an interchangeable piece that the cart receives and to which it delegates the calculation. Changing it while the program runs is exactly what Strategy allows.'
      - text: A function receives the text `"csv"` or `"json"` and returns the exporter that corresponds.
        category: Factory
        why: 'It decides which class to create from what it is asked for, and whoever calls it does not name any class: the decision lives only in that function.'
      - text: A service receives as a parameter the function that calculates the discount, and calls it without knowing how it discounts.
        category: Strategy
        why: 'The function is the strategy: in Python, a way of calculating can be a function, and whoever receives it just calls it.'
      - text: No place in the program writes `ExportadorCsv()`; all of them ask the same function for the exporter.
        category: Factory
        why: 'If each place created its own, adding a format would mean finding them all. With the factory, the decision of which class to create is in a single place.'
---

## definition

A **design pattern** is a named solution to a problem that keeps coming up when programming. **Strategy** is useful when there are several ways of doing the same thing and you have to choose which one while the program runs: each way is an interchangeable piece that is handed to whoever uses it. **Factory** is useful when the code that uses an object should not decide which class to create it from: that decision lives in a single place, a function that creates the object and returns it.

In an interview, you first tell the problem a pattern solves, and then its name.

## analogy

In a maps app, the destination is the same and you choose the route: the fastest, the one without tolls or the one by bike (the strategies), and you can change it halfway (choosing while the program runs). In a restaurant you order "a hamburger" at the counter (you ask the factory for the object), and you do not walk into the kitchen to decide who assembles it or on which grill (which class is created and how).

## problem

Without Strategy, each new way of calculating shipping is another `if` inside the cart, and the cart changes for reasons that are not its own. Without Factory, each place that exports a report decides with its own `if` which exporter to create: when a format is added you have to find them all, and the one you forget keeps doing what it did before without warning.

## code:example

### Step 1. The problem: several ways of calculating shipping inside an `if`

A cart ([[clases-y-objetos]]) that this time only knows how to calculate its shipping according to the kilos of the package. The shipping method arrives as text, and an `if` chooses the calculation:

```python
class Carrito:
    def __init__(self, envio):
        self.envio = envio                      # "estandar", "express" or "tienda"

    def costo_envio(self, kg):
        if self.envio == "estandar":
            return 4000 * kg                    # 4000 pesos per kilo
        if self.envio == "express":
            return 8000 * kg
        if self.envio == "tienda":
            return 0                            # picking up at the store costs nothing
        # each new shipping method is another if in here

print(Carrito("express").costo_envio(2))        # a package of 2 kilos
# 16000
```

It works, but each new shipping method forces you to open `Carrito` and add another `if`: the class changes for reasons that are not its own, and you have to touch code that already worked. It is what the [[abierto-cerrado]] principle of SOLID asks you to avoid.

### Step 2. Strategy: each shipping method is a piece that the cart receives

With **Strategy**, each way of calculating shipping becomes its own class, and all of them have the same method, `costo`. Each one is called a **strategy**:

```python
class Estandar:
    def costo(self, kg):
        return 4000 * kg

class Express:
    def costo(self, kg):
        return 8000 * kg

class RecogerEnTienda:
    def costo(self, kg):
        return 0
```

The cart is defined again: it no longer calculates anything. It receives the strategy when it is created and **delegates** the calculation to it, that is, it hands the work over:

```python
class Carrito:
    def __init__(self, envio):
        self.envio = envio                      # the strategy comes from outside

    def costo_envio(self, kg):
        return self.envio.costo(kg)             # delegates: it does not know which one it is

carrito = Carrito(Estandar())
print(carrito.costo_envio(2))
# 8000
carrito.envio = Express()                       # the customer switches shipping
print(carrito.costo_envio(2))
# 16000
print(Carrito(RecogerEnTienda()).costo_envio(2))
# 0
```

The cart receives the strategy from outside ([[inyeccion-de-dependencias]]) and calls it without knowing which one it is, because all three have `costo` ([[polimorfismo]]). Changing `carrito.envio` changes the calculation while the program runs, and a new shipping method is another class with `costo`: `Carrito` is not touched.

### Step 3. In Python, a strategy can be a function

If the strategy is a single calculation, a function is enough: in Python a function can be passed as an argument and stored in an attribute, like any object. The cart is defined again to receive it:

```python
def estandar(kg):
    return 4000 * kg

def express(kg):
    return 8000 * kg

class Carrito:
    def __init__(self, calcular_envio):
        self.calcular_envio = calcular_envio    # a function, not an object with costo

    def costo_envio(self, kg):
        return self.calcular_envio(kg)          # calls it without knowing which one it is

print(Carrito(express).costo_envio(2))
# 16000
```

`Carrito(express)` passes the function itself, without parentheses: with them, Python would call it right there. A function that creates and returns another already configured one also works as a strategy: it is a [[closure]], and it is what the store does in step 6.

### Step 4. Factory: a function decides which class to create

Another problem: the sales report can be exported as CSV, text with the values separated by commas, or as JSON, the text format of APIs. Each format is a class with the method `exportar`:

```python
import json                                     # comes with Python: turns data into JSON text

class ExportadorCsv:
    def exportar(self, ventas):
        return "\n".join(f"{nombre},{precio}" for nombre, precio in ventas)

class ExportadorJson:
    def exportar(self, ventas):
        return json.dumps(ventas)
```

`ExportadorCsv` writes one line per sale, and `"\n".join(...)` joins them with a line break between them. A **factory** is a function that creates the object for you: it receives what is wanted, decides which class to create and returns the object. Whoever uses it does not name any class:

```python
def crear_exportador(formato):                  # the decision lives here, and only here
    if formato == "csv":
        return ExportadorCsv()
    if formato == "json":
        return ExportadorJson()
    raise ValueError(f"unknown format: {formato}")

ventas = [["taza", 25000], ["molinillo", 120000]]
print(crear_exportador("csv").exportar(ventas))
# taza,25000
# molinillo,120000
print(crear_exportador("json").exportar(ventas))
# [["taza", 25000], ["molinillo", 120000]]
```

Whoever exports only says which format they want, `"csv"` or `"json"`. Which class is behind it is known by `crear_exportador`, and nobody else.

### Step 5. A format that does not exist: the factory fails in a single place

If nobody knows the format, `crear_exportador` throws an error with `raise` ([[excepciones]]), and the message says which one was missing:

```python
crear_exportador("pdf")
# ValueError: unknown format: pdf
```

If the factory returned `None` instead of throwing the error, the failure would show up later and far from here, when calling `exportar`. And to add PDF you write its class and one more `if` in `crear_exportador`: the code that asks for exporters does not change.

### Step 6. In the project: `crear_descuento` creates the piece and `calcular_total` uses it

The store has no shipping or exporter classes, but it does have a piece separated from whoever uses it: the discount.

```python
# app/pedidos/service.py
def crear_descuento(porcentaje: int):           # the factory: returns a function
    def aplicar(total: int) -> int:
        return total * (100 - porcentaje) // 100   # porcentaje comes from the backpack; // leaves an integer
    return aplicar

MINIMO_PARA_DESCUENTO = 100000                  # in capitals, by convention: it is a fixed value
diez_por_ciento = crear_descuento(10)           # created only once, the first time the module is imported

@registrar                                       # every calculation ends up in the log, without touching the function
def calcular_total(lineas: list[LineaPedido]) -> int:
    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)   # without creating a list
    if subtotal >= MINIMO_PARA_DESCUENTO:        # 100000 pesos or more: pays 10 % less
        return diez_por_ciento(subtotal)         # uses it without knowing how it discounts
    return subtotal                              # below the minimum, the sum is charged as it is
```

`crear_descuento(10)` is a factory in the broad sense: it creates the function that discounts, with its percentage stored ([[closures-y-lambdas]]), and returns it. `calcular_total` uses `diez_por_ciento` without knowing how it discounts, like the cart used its strategy. The store has a single discount rule, so there are not several strategies to choose from; but the piece is already separated, and another discount would be another call to `crear_descuento`. `calcular_total` is called by the endpoint `POST /v1/pagos` when a customer pays their order ([[proyecto-total-del-pedido]]).

## bad

```python
import json
class ExportadorCsv:
    def exportar(self, ventas):
        return "\n".join(f"{nombre},{precio}" for nombre, precio in ventas)

class ExportadorJson:
    def exportar(self, ventas):
        return json.dumps(ventas)

def enviar_reporte(formato, ventas):            # one of many functions that export
    exportador = ExportadorCsv() if formato == "csv" else ExportadorJson()
    print("sent:", exportador.exportar(ventas))

enviar_reporte("pdf", [["taza", 25000]])        # nobody taught it PDF
# sent: [["taza", 25000]]
```

`enviar_reporte` decides on its own which exporter to create: the `exportador` line is an `if` written on a single line, `ExportadorCsv()` if the format is `"csv"` and, otherwise, `ExportadorJson()`. Each function that exports carries its own copy of that decision, and the one nobody updated does something else without warning: here, whoever asked for a PDF receives a JSON.

## good

```python
def crear_exportador(formato):                  # the only one that decides
    if formato == "csv":
        return ExportadorCsv()
    if formato == "json":
        return ExportadorJson()
    raise ValueError(f"unknown format: {formato}")

def enviar_reporte(formato, ventas):
    exportador = crear_exportador(formato)      # asks for the exporter; does not decide
    print("sent:", exportador.exportar(ventas))

enviar_reporte("pdf", [["taza", 25000]])
# ValueError: unknown format: pdf
```

With the same classes as above, the decision lives only in `crear_exportador`: `enviar_reporte` asks it for the exporter, and a format nobody knows fails right there, with its name.

## bridge:typescript

A strategy is an object that fulfills an `interface`, like `interface Envio { costo(kg: number): number }`, or directly a function with the type `(kg: number) => number`; a factory is a function that returns one of several classes that fulfill the same `interface`. What is confusing: in TypeScript a class fulfills the `interface` just by having `costo`, even if it does not write `implements Envio`; `implements` only asks the compiler to check it when declaring the class. It is the same idea as `Protocol` in Python ([[clases-abstractas-y-protocolos]]).

## interview

A pattern is a named solution to a problem that keeps coming up, and I tell it starting with the problem. For example: we had several shipping calculations stuffed into a huge `if`; I separated them into strategies with the same method, the cart receives the one that corresponds and delegates the calculation to it, and adding a new shipping method stopped touching the cart; besides, it can be changed while the program runs. In Python, a strategy can be a plain function. Factory solves a different problem: the code that uses an object should not know which class to create or how to build it, so a function, the factory, makes that decision in a single place.

## myths

- **"To use Strategy you need a class for each way."** In Python a function also works: `Carrito(express)` receives it and calls it the way it would call the method `costo`, because a function is passed around and stored like any object.
- **"Strategy is the same as making a child class for each way."** With a child per shipping method, like a `CarritoExpress` that inherits from `Carrito`, the way is fixed when the cart is created. With Strategy, the same cart changes shipping while the program runs, with `carrito.envio = Express()`: the cart has a shipping method, it is not a shipping method ([[composicion-vs-herencia]]).
- **"With a factory, adding a format touches nothing."** It touches the factory: the new class and one more `if` in `crear_exportador`. What does not change is the code that asks for exporters, and the decision is still in a single place.

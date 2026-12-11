---
title: Clases y objetos
summary: Una clase es el molde que define qué datos y qué comportamiento tiene un tipo de cosa; un objeto es cada cosa hecha con él.
concepts:
  clase:
    name: clase
    aliases:
      - class
  objeto:
    name: objeto
    aliases:
      - object
      - instancia
      - instance
  constructor:
    name: constructor
    aliases:
      - __init__
      - self
exercises:
  - type: choice
    prompt: ¿Qué imprime este código?
    items:
      - q: ¿Qué imprime la última línea?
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
        why: 'Cada vez que se crea un carrito, `__init__` ejecuta `self.items = []` y le da a ese objeto una lista nueva. `agregar_item` cambia solo la lista del carrito sobre el que se llama, el de Luis: el de Ana sigue vacío.'
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Al escribir `carrito_ana.agregar_item(38000)`, ¿qué recibe `agregar_item` en `self`?
        options:
          - Nada; `self` solo existe dentro de `__init__`
          - El objeto `carrito_ana`
          - La clase `Carrito`
          - El número 38000
        answer: 1
        why: 'Python pasa como primer argumento el objeto que va antes del punto: la llamada equivale a `Carrito.agregar_item(carrito_ana, 38000)`. Por eso el método trabaja con la lista de ese carrito y no con la de otro. El 38000 llega en el segundo parámetro, `precio`.'
---

## definition

Una **clase** es un molde: dice qué datos tiene un tipo de cosa y qué se puede hacer con ella. Un carrito de compras, por ejemplo, tiene un cliente y unos productos, y sabe sumar su total. Un **objeto** es cada cosa concreta hecha con ese molde, con sus propios datos: el carrito de Ana y el de Luis son dos objetos de la misma clase. A un objeto también se le llama **instancia**: son la misma cosa.

En Python ya usas objetos aunque no los llames así: una lista, un texto o un número son objetos de las clases `list`, `str` e `int`. Este tema muestra cómo se escribe una clase propia.

## analogy

Un formulario de compra en blanco (la clase) tiene siempre los mismos campos: nombre del cliente y productos. Cada formulario que llena un cliente (un objeto) guarda sus propios datos en esos campos. Llenar el formulario de Ana no escribe nada en el de Luis (cada objeto guarda sus propios datos).

## problem

Sin una clase, los datos de un carrito van en un diccionario y las funciones que los usan van sueltas. Nada obliga a que todos los carritos tengan los mismos campos: uno escrito con `"item"` en lugar de `"items"` no falla al crearlo, sino cuando una función intenta leerlo, lejos de donde está el error. Una clase reúne los datos y las funciones que los usan, y decide cómo nace cada objeto.

## code:example

### Paso 1. Una clase es un molde; cada objeto es una cosa hecha con él

```python
class Carrito:       # la clase: el molde
    pass             # de momento, sin datos ni comportamiento

carrito_ana = Carrito()     # un objeto hecho con el molde
carrito_luis = Carrito()    # otro objeto, del mismo molde
print(carrito_ana)
# <__main__.Carrito object at 0x...>
print(carrito_ana is carrito_luis)
# False
```

`pass` no hace nada: está porque Python no admite una clase con el cuerpo vacío. Al poner paréntesis después del nombre de la clase, `Carrito()`, se crea un objeto nuevo. `print` de un objeto dice de qué clase es (`__main__` es el nombre del programa que se está ejecutando) y en qué lugar de la memoria está, la dirección `0x...`, que cambia en cada ejecución. `is` pregunta si dos nombres apuntan al mismo objeto ([[is-vs-igual]]): son dos carritos distintos.

### Paso 2. `__init__` deja cada objeto listo con sus datos

`__init__`, con dos guiones bajos a cada lado, es el **constructor**: una función escrita dentro de la clase que Python llama sola justo después de crear el objeto, con los datos que pusiste entre paréntesis. Su primer parámetro, `self`, es el objeto que se acaba de crear.

```python
class Carrito:
    def __init__(self, cliente):   # Python lo llama al crear cada carrito
        self.cliente = cliente     # guarda el dato dentro de ESTE objeto
        self.items = []            # cada carrito empieza sin productos

carrito_ana = Carrito("Ana")       # Python crea el objeto y llama a __init__
print(carrito_ana.cliente)
# Ana
print(carrito_ana.items)
# []
```

Un dato guardado en el objeto con `self.` se llama **atributo**, y se lee con un punto: `carrito_ana.cliente`. Nadie pasa `self` a mano: lo pone Python.

El constructor también decide qué hace falta para que el objeto exista. Este `__init__` pide un cliente, así que no se puede crear un carrito sin él:

```python
Carrito()                          # sin cliente, el carrito no se crea
# TypeError: Carrito.__init__() missing 1 required positional argument: 'cliente'
```

Escribir un `__init__` que solo guarda datos es tan común que Python trae un atajo, la [[dataclass]], que lo escribe por ti a partir de los nombres de los campos.

### Paso 3. Un método es una función de la clase que usa los datos del objeto

Un **método** es una función escrita dentro de la clase, como `__init__`. También recibe `self`, y con él lee o cambia los atributos de ese objeto.

```python
class Carrito:
    def __init__(self, cliente):
        self.cliente = cliente
        self.items = []

    def agregar_item(self, precio):   # cambia la lista de ESTE carrito
        self.items.append(precio)

    def total(self):                  # lee la lista de ESTE carrito
        return sum(self.items)
```

Se llama con un punto, sobre el objeto:

```python
carrito_ana = Carrito("Ana")
carrito_ana.agregar_item(38000)   # igual que Carrito.agregar_item(carrito_ana, 38000)
carrito_ana.agregar_item(25000)
print(carrito_ana.total())
# 63000
```

Python pasa como primer argumento el objeto que va antes del punto: por eso `agregar_item` declara `self` y `precio`, pero en `carrito_ana.agregar_item(38000)` solo se escribe el precio.

### Paso 4. Cada objeto tiene su propio estado

Al conjunto de datos que guarda un objeto en un momento dado se le llama su **estado**. Dos carritos de la misma clase no comparten el suyo:

```python
carrito_ana = Carrito("Ana")
carrito_luis = Carrito("Luis")

carrito_ana.agregar_item(120000)   # solo al carrito de Ana
print(carrito_ana.items)
# [120000]
print(carrito_luis.items)          # el de Luis tiene su propia lista
# []
print(carrito_luis.total())
# 0
```

Cada vez que se crea un carrito, `__init__` ejecuta `self.items = []` y le da a ese objeto una lista nueva. Así es la vida de un objeto: se crea con `Carrito("Luis")`, `__init__` le pone su estado, se usa llamando a sus métodos y, cuando ya ninguna variable lo apunta, Python libera su memoria sin que tengas que hacer nada.

### Paso 5. En el proyecto: el error de stock es una clase con su `__init__`

La tienda está hecha con funciones y módulos: en Python no todo tiene que ser una clase. Aun así tiene algunas clases propias, y `StockInsuficiente` es una de ellas.

```python
# app/pedidos/service.py
from app.productos.models import Producto

class StockInsuficiente(Exception):          # un error de la tienda, sin nada de HTTP
    def __init__(self, producto_id: int, disponible: int):
        self.producto_id = producto_id       # qué producto falta
        self.disponible = disponible         # cuántas unidades quedan

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # pide más de las que hay
        raise StockInsuficiente(producto.id, producto.stock)
```

Su `__init__` guarda en el objeto qué producto falta y cuántas unidades quedan, como `Carrito` guardaba el cliente. El objeto se crea en la última línea, `StockInsuficiente(producto.id, producto.stock)`, cuando una línea de un pedido pide más unidades de las que hay: `crear_pedido` llama a `comprobar_stock` una vez por cada línea. Cómo llega ese error al cliente como un 409 se explica en la pista Python ([[errores-y-httpexception]]). El `(Exception)` que va junto al nombre de la clase dice que `StockInsuficiente` es, además, un error que se puede lanzar con `raise`: eso es la herencia, que se explica con su ejemplo en un tema posterior de la pista ([[herencia]]).

## bad

```python
class Carrito:
    def __init__(self, cliente):
        self.cliente = cliente
        self.items = []

    def total():                  # falta self
        return sum(self.items)

print(Carrito("Ana").total())
# TypeError: Carrito.total() takes 0 positional arguments but 1 was given
```

Python pasa el carrito como primer argumento aunque no lo escribas, y `total` no tiene un parámetro para recibirlo. La clase se define sin error: el fallo aparece al llamar al método.

## good

```python
class Carrito:
    def __init__(self, cliente):
        self.cliente = cliente
        self.items = []

    def total(self):              # self recibe el carrito sobre el que se llama
        return sum(self.items)

print(Carrito("Ana").total())
# 0
```

Un solo cambio: `self` como primer parámetro. Con él, `total` recibe el carrito y puede leer su lista.

## bridge:typescript

`__init__` es el `constructor` de TypeScript, y `self` es `this`: `self.items` se lee igual que `this.items`, y en los dos lenguajes hace falta ese prefijo para llegar a un dato del objeto. La diferencia que más confunde: en un método de TypeScript, `this` ya está disponible sin escribirlo en la lista de parámetros; en Python, `self` es el primer parámetro de cada método y se escribe siempre. Por eso olvidarlo da el error del ejemplo riesgoso.

## interview

Una clase define qué datos y qué comportamiento tiene un tipo de cosa, y un objeto, o instancia, es una cosa concreta hecha con esa clase, con su propio estado en memoria. El constructor, que en Python es `__init__`, se ejecuta al crear cada objeto y garantiza que nazca en un estado válido: si falta un dato que pide, el objeto no se crea. `self` es el objeto sobre el que se llama un método; Python lo pasa solo como primer argumento, y por eso cada método lo declara. Dos objetos de la misma clase no comparten su estado: cambiar el carrito de Ana no cambia el de Luis. Y cuando ya nada apunta a un objeto, Python libera su memoria solo.

## myths

- **"`self` es una palabra reservada, como `this` en TypeScript."** Es solo el nombre del primer parámetro. Python pasa el objeto en esa posición, se llame como se llame; se escribe `self` por convención, porque es lo que cualquiera espera leer.
- **"Al crear el objeto, yo llamo a `__init__`."** Tú llamas a la clase, `Carrito("Ana")`. Python crea el objeto y después llama a `__init__` con él como `self`, para darle sus datos. Por eso `__init__` no devuelve nada: si devuelve algo distinto de `None`, Python lanza un `TypeError`.
- **"Tengo que destruir los objetos que ya no uso."** No: cuando ya nada apunta a un objeto, Python puede liberar su memoria solo. CPython, el intérprete que se descarga de python.org, suele hacerlo en ese mismo momento, pero la documentación pide no depender de cuándo ocurre. Por eso un archivo abierto se cierra a propósito, en lugar de esperar a que su objeto desaparezca.

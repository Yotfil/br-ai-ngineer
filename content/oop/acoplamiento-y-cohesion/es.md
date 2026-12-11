---
title: Acoplamiento y cohesión
summary: Acoplamiento es cuánto depende una clase de las demás; cohesión, qué tan enfocada está. Se busca poco del primero y mucha de la segunda.
concepts:
  acoplamiento:
    name: acoplamiento
    aliases:
      - coupling
  cohesion:
    name: cohesión
    aliases:
      - cohesion
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Alta cohesión significa que…
        options:
          - La clase depende de muchas otras
          - Todo lo que hay en la clase sirve a un mismo propósito
          - La clase tiene muchos métodos
        answer: 1
        why: 'La cohesión mira hacia dentro de la clase: si sus métodos sirven al mismo propósito, como los de `Carrito`. Depender de muchas otras es acoplamiento, y el número de métodos no dice nada por sí solo.'
  - type: classify
    prompt: ¿Problema de acoplamiento o de cohesión?
    categories:
      - Acoplamiento
      - Cohesión
    items:
      - text: Una clase `Caja` suma los precios leyendo directamente la lista interna de cada carrito.
        category: Acoplamiento
        why: 'Depende de un dato interno de otra clase: si el carrito cambia cómo guarda sus productos, la caja se rompe sin que nadie la haya tocado.'
      - text: Una clase reúne métodos para validar emails, nombrar facturas y contar palabras.
        category: Cohesión
        why: 'Sus métodos no sirven a un mismo propósito: es un cajón de sastre que cambia por motivos que no tienen nada que ver entre sí.'
      - text: La función que comprueba el stock importa FastAPI y lanza un error HTTP.
        category: Acoplamiento
        why: 'La regla queda atada al framework web: no se puede usar fuera de una petición, y cambiar de framework obliga a reescribirla.'
      - text: Una clase de carrito también envía correos y arma el nombre del PDF de cada factura.
        category: Cohesión
        why: 'El carrito hace cosas que no son del carrito: cambiar cómo se envía un correo obligaría a tocar la clase del carrito.'
---

## definition

El **acoplamiento** es cuánto depende una clase, o un módulo, de las demás: si cambiar una obliga a cambiar otras tres, están muy acopladas, y lo que se busca es que sea bajo. La **cohesión** es qué tan relacionado está lo que hay dentro de una clase: si todos sus métodos sirven a un mismo propósito, la cohesión es alta, y eso es lo que se busca.

Casi todo lo que enseña esta pista apunta a esa meta: bajo acoplamiento y alta cohesión. Un **módulo** es un archivo de Python, que otros importan ([[modulos-y-paquetes]]).

## analogy

Cada pieza de Lego hace una sola cosa (alta cohesión) y se une a cualquier otra por un encaje estándar (bajo acoplamiento: cada pieza solo conoce el encaje, no cómo está hecha la otra). Lo contrario es un mueble pegado con pegante: para cambiar una tabla hay que romper las de al lado (alto acoplamiento).

## problem

Una clase que reúne temas distintos cambia por cualquier motivo, y quien la abre no sabe qué va a encontrar. Una clase que lee los datos internos de otra se rompe cuando esa otra cambia por dentro, aunque nadie la haya tocado: el error aparece lejos del cambio que lo causó.

## code:example

### Paso 1. Cohesión: qué tan relacionado está lo que hay dentro de una clase

Una clase de baja cohesión es un cajón de sastre: junta métodos que no tienen que ver entre sí.

```python
class Utilidades:                               # seis temas en una sola clase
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
        return dia in ("sábado", "domingo")
```

Cada método cambia por un motivo distinto: los precios, los emails, las facturas, los textos. En una clase de alta cohesión, en cambio, todo gira alrededor de una sola cosa:

```python
class Carrito:                                  # todo es del carrito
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

Quien abre `Carrito` sabe qué va a encontrar, y la clase solo cambia si cambia cómo funciona un carrito.

### Paso 2. Acoplamiento: cuánto sabe una clase de las demás

`Caja` cobra un carrito sumando su lista de precios, y la lee directamente; el `Carrito` es el del paso anterior, reducido a esa lista:

```python
class Carrito:
    def __init__(self):
        self.items = []                         # una lista de precios

class Caja:
    def cobrar(self, carrito):
        return sum(carrito.items)               # lee el dato interno del carrito

carrito = Carrito()
carrito.items.append(38000)
print(Caja().cobrar(carrito))
# 38000
```

Funciona, pero `Caja` sabe cómo guarda el carrito sus datos. Si el carrito cambia por dentro y pasa a guardar, de cada producto, su nombre y su precio, `Caja` se rompe sin que nadie la haya tocado:

```python
class Carrito:
    def __init__(self):
        self.items = []                         # ahora, (producto, precio)

carrito = Carrito()
carrito.items.append(("café", 38000))
Caja().cobrar(carrito)                          # Caja no cambió, y falla
# TypeError: unsupported operand type(s) for +: 'int' and 'tuple'
```

Las dos clases están muy acopladas: un cambio en una obliga a cambiar la otra.

### Paso 3. Bajarlo: depender de lo público, no de los datos de dentro

Si `Caja` usa un método del carrito, el carrito puede guardar sus datos como quiera:

```python
class Carrito:
    def __init__(self):
        self._items = []                        # (producto, precio): solo lo sabe Carrito

    def agregar(self, producto, precio):
        self._items.append((producto, precio))

    def total(self):                            # lo público: lo que usa Caja
        return sum(precio for _, precio in self._items)

class Caja:
    def cobrar(self, carrito):
        return carrito.total()                  # depende del método, no del dato
```

```python
carrito = Carrito()
carrito.agregar("café", 38000)
carrito.agregar("taza", 25000)
print(Caja().cobrar(carrito))
# 63000
```

En `total`, `_` es el nombre que se da a un valor que no se usa: de cada pareja solo interesa el precio. Ahora `Caja` solo conoce `total()`. El carrito puede cambiar su lista por un diccionario y `Caja` no se entera. Lo mismo se logra dependiendo de un contrato, la lista de métodos que tiene que tener un objeto ([[protocol]]): entonces ni siquiera importa de qué clase es el carrito.

### Paso 4. Qué mejora cada herramienta de la pista

Casi todo lo de la pista sirve para subir la cohesión o bajar el acoplamiento:

- La **responsabilidad única** sube la cohesión: una clase, una razón para cambiar ([[responsabilidad-unica]]).
- Los **contratos** y la **inversión de dependencias** bajan el acoplamiento: se depende de qué métodos tiene algo, no de una herramienta concreta ([[protocol]], [[inversion-de-dependencias]]).
- La **composición** y la **inyección de dependencias** bajan el acoplamiento: las piezas llegan desde fuera y se cambian sin tocar la clase ([[composicion]], [[inyeccion-de-dependencias]]).
- El **encapsulamiento** baja el acoplamiento: nadie depende de tus datos internos, como `Caja` del paso 3 ([[encapsulamiento]]).

### Paso 5. En el proyecto: la regla del stock no sabe nada de HTTP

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

`crear_pedido` llama a `comprobar_stock` una vez por cada línea del pedido. La función lanza `StockInsuficiente`, un error propio, y no importa nada de FastAPI: quien sabe de HTTP es el manejador de `app/main.py`, que convierte ese error en un 409 ([[errores-y-httpexception]]). Los demás `import` que la pista Python muestra de este archivo son `registrar` y `LineaPedido`, los de `calcular_total`: ninguno es de FastAPI. Por eso la regla tiene bajo acoplamiento con el framework web. Y las carpetas tienen alta cohesión: `pedidos/`, `clientes/`, `productos/` y `pagos/` reúnen cada una lo de su asunto ([[estructura-del-proyecto]]).

## bad

```python
# app/pedidos/service.py, si comprobar_stock respondiera ella misma con HTTP
from fastapi import HTTPException            # la regla ya depende del framework web
from app.productos.models import Producto

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:
        raise HTTPException(status_code=409,
                            detail=f"Solo quedan {producto.stock} unidades")
```

La regla queda atada a FastAPI: si mañana la usa un script o una tarea que no atiende ninguna petición, recibe un error de HTTP, y cambiar de framework obliga a reescribir la regla. Y una prueba de la regla tiene que saber qué es un `HTTPException`.

## good

```python
# app/pedidos/service.py
from app.productos.models import Producto

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # pide más de las que hay
        raise StockInsuficiente(producto.id, producto.stock)
```

Es el código publicado: la regla lanza un error propio y no importa nada de FastAPI. Decidir que ese error es un 409 queda en un solo lugar, el manejador de `app/main.py`.

## bridge:typescript

En TypeScript es lo mismo: un módulo que importa medio proyecto está muy acoplado, y un archivo `utils.ts` que crece sin tema tiene baja cohesión, como `Utilidades`. Las dos ideas no dependen del lenguaje, sino de qué sabe cada pieza de las demás y de qué reúne cada una.

## interview

El acoplamiento es cuánto depende un módulo de otros: si cambiar A obliga a cambiar B, C y D, están muy acoplados, y busco que sea bajo, para poder cambiar una parte sin romper las demás. La cohesión es qué tan enfocado está un módulo en una sola tarea, y busco que sea alta, para que cada clase sea fácil de entender y de probar. La responsabilidad única sube la cohesión; los contratos, la inversión de dependencias, la composición, la inyección y el encapsulamiento bajan el acoplamiento. Un caso: en una tienda, la regla del stock no importa nada del framework web; lanza un error propio, y otra pieza decide cómo se responde por HTTP.

## myths

- **"Bajo acoplamiento quiere decir que las clases no se usan entre sí."** Se usan, pero a través de lo público: `Caja` sigue usando el carrito, solo que llama a `total()` en lugar de leer su lista. Un programa sin ningún acoplamiento sería uno cuyas piezas no hablan.
- **"Una clase con muchos métodos tiene baja cohesión."** La cohesión no cuenta métodos: mira si sirven a un mismo propósito. `Carrito` puede tener diez métodos sobre el carrito y tener alta cohesión; `Utilidades`, con seis métodos de seis temas, no la tiene.
- **"Lanzar un `HTTPException` desde el servicio ahorra un paso."** Ahorra el manejador, pero ata la regla de negocio a FastAPI: fuera de una petición, el error no significa nada, y cambiar de framework obliga a tocar la regla.

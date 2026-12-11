---
title: Encapsulamiento y abstracción
summary: Encapsular protege los datos de un objeto; abstraer esconde cómo hace lo que hace. Y por qué en Python el guion bajo solo avisa.
concepts:
  encapsulamiento:
    name: encapsulamiento
    aliases:
      - encapsulation
      - encapsulación
  abstraccion:
    name: abstracción
    aliases:
      - abstraction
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
    prompt: Pregunta rápida
    items:
      - q: En Python, ¿qué hace el guion bajo de `self._unidades`?
        options:
          - Impide leerlo o cambiarlo desde fuera de la clase
          - 'Es una convención: avisa, pero no impide nada'
          - Hace que Python le cambie el nombre por dentro
        answer: 1
        why: 'Un guion bajo solo le avisa a quien lee el código de que el dato es de uso interno: `cafe._unidades = -3` funciona. El que cambia el nombre, a `_Inventario__unidades`, es el doble guion bajo, y tampoco impide llegar al dato.'
  - type: classify
    prompt: ¿Encapsulamiento o abstracción?
    categories:
      - Encapsulamiento
      - Abstracción
    items:
      - text: Las unidades de un inventario solo cambian con un método que rechaza la reserva si no alcanzan.
        category: Encapsulamiento
        why: 'Protege el dato: nadie puede dejar el inventario en negativo, porque la única forma de cambiarlo hace cumplir la regla.'
      - text: Escribes `session.add(pedido)` y el ORM escribe el `INSERT` por ti.
        category: Abstracción
        why: 'Ves qué hace, guardar el pedido, y se te esconde cómo: la sentencia SQL y la conexión.'
      - text: Una clase de usuario no deja leer la contraseña guardada y solo permite compararla con `verificar_password`.
        category: Encapsulamiento
        why: 'El dato no sale del objeto, y la única forma de usarlo es un método con la regla dentro.'
      - text: Un cliente HTTP te da un método para pedir una página y se encarga él de la conexión.
        category: Abstracción
        why: 'Una forma sencilla de usar algo complejo: llamas a un método y no necesitas saber cómo se abre y se cierra la conexión.'
---

## definition

**Encapsular** es proteger los datos de un objeto: solo cambian a través de sus métodos, que hacen cumplir las reglas, y así nadie lo deja en un estado imposible, como un inventario con unidades negativas. **Abstraer** es simplificar su uso: el objeto muestra qué hace y esconde cómo lo hace, y así quien lo usa no necesita conocer sus detalles internos, como en qué carpeta y con qué proveedor se guarda un archivo.

Los dos esconden algo, y por eso se confunden: el encapsulamiento responde a «¿quién puede tocar esto?», y la abstracción, a «¿qué necesita saber quien lo usa?».

## analogy

En un banco no metes la mano en la bóveda: le pides un retiro al cajero, y él revisa que tengas saldo antes de darte el dinero (encapsulamiento: el dato solo cambia por un método que valida). Al pagar con el datáfono de una tienda no sabes qué banco ni qué red hay detrás: solo pasas la tarjeta (abstracción: ves qué hace, no cómo lo hace).

## problem

Sin encapsulamiento, cualquier línea del programa puede escribir `inventario.unidades = -3`, y la regla de no reservar lo que no hay tiene que repetirse en cada endpoint, tarea y script que toque el stock: basta con que uno la olvide. Sin abstracción, quien guarda una factura tiene que saber la carpeta, el proveedor y cómo se arma el enlace, y cambiar de proveedor obliga a tocar todos esos sitios.

## code:example

### Paso 1. Sin protección, cualquiera deja el objeto en un estado imposible

```python
class Inventario:
    def __init__(self, producto, unidades):
        self.producto = producto
        self.unidades = unidades       # cualquiera puede escribir aquí

cafe = Inventario("café", 5)
cafe.unidades -= 8                     # alguien reserva 8 sin mirar cuántas hay
print(cafe.unidades)
# -3
```

Nada lo impidió: el inventario dice que quedan -3 cafés, algo que no puede pasar en una tienda. Cualquier línea del programa puede escribir en `unidades`, y la regla «no reservar más de lo que hay» depende de que cada una se acuerde de comprobarla.

### Paso 2. Encapsular: el dato solo cambia con un método que valida

Encapsular es guardar el dato dentro del objeto y dejar cambiarlo solo con un método que hace cumplir la regla. Un guion bajo delante del nombre, `_unidades`, avisa a quien lee el código de que es de uso interno.

```python
class Inventario:
    def __init__(self, producto, unidades):
        self.producto = producto
        self._unidades = unidades      # guion bajo: de uso interno

    def reservar(self, cantidad):      # la forma prevista de cambiarlo
        if cantidad > self._unidades:
            raise ValueError("no hay unidades suficientes")
        self._unidades -= cantidad
```

```python
cafe = Inventario("café", 5)
cafe.reservar(3)                       # quedan 2
cafe.reservar(8)                       # pide más de las que hay
# ValueError: no hay unidades suficientes
```

La regla vive en un solo lugar, `reservar`. Sin eso, cada endpoint, cada tarea y cada script que toque el stock tendría que acordarse de validarla, y alguno lo olvidaría. Es la misma idea que una clase de usuario que no deja leer la contraseña guardada y solo permite compararla con un método `verificar_password`: el dato no sale, y la regla para usarlo está dentro.

### Paso 3. `@property` deja leer el dato sin dejar asignarlo

Leer las unidades desde fuera sería escribir `cafe._unidades`, justo lo que el guion bajo pide no hacer. `@property` es un [[decorador]] que convierte un método en una **propiedad**: se lee como un atributo, sin paréntesis, y Python ejecuta el método.

```python
class Inventario:
    def __init__(self, producto, unidades):
        self.producto = producto
        self._unidades = unidades

    @property
    def unidades(self):                # se lee como un atributo
        return self._unidades

    def reservar(self, cantidad):
        if cantidad > self._unidades:
            raise ValueError("no hay unidades suficientes")
        self._unidades -= cantidad
```

```python
cafe = Inventario("café", 5)
cafe.reservar(3)
print(cafe.unidades)                   # sin paréntesis: lee la propiedad
# 2
cafe.unidades = 100                    # no tiene setter: no se puede asignar
# AttributeError: property 'unidades' of 'Inventario' object has no setter
```

Una propiedad puede tener además un método para asignarle un valor, un **setter**. Esta no lo tiene, así que `cafe.unidades = 100` da error: las unidades se leen desde fuera y solo cambian con `reservar`.

### Paso 4. Python no tiene `private`: el guion bajo avisa, no impide

```python
cafe = Inventario("café", 5)
cafe._unidades = -3                    # el guion bajo avisa, pero no impide
print(cafe.unidades)
# -3
```

En Python no hay datos privados de verdad. `_unidades` es una convención: significa «no lo toques», y Python no hace nada para impedirlo. Dos guiones bajos delante hacen algo más:

```python
class Inventario:
    def __init__(self, unidades):
        self.__unidades = unidades     # dos guiones bajos: Python cambia el nombre

cafe = Inventario(5)
print(cafe._Inventario__unidades)      # con el nombre cambiado, se llega igual
# 5
cafe.__unidades
# AttributeError: 'Inventario' object has no attribute '__unidades'
```

Dentro de la clase, Python cambia `__unidades` por `_Inventario__unidades`, con el nombre de la clase delante, así que desde fuera `cafe.__unidades` no existe. A esto se le llama **name mangling** (cambiar el nombre). Lo hace más difícil, pero no lo impide: con el nombre cambiado se llega igual, y la documentación de Python dice que existe sobre todo para evitar accidentes. En Java, C# o TypeScript es distinto: un dato `private` solo lo puede usar el código de su propia clase, y el compilador rechaza el programa que lo toca desde fuera.

### Paso 5. Abstraer es otra cosa: mostrar qué hace y esconder cómo

El encapsulamiento protege los datos. La **abstracción** simplifica el uso: el objeto ofrece un método con un nombre claro, el «qué», y esconde los pasos, el «cómo». `AlmacenFacturas.guardar` recibe una factura y devuelve dónde descargarla:

```python
class AlmacenFacturas:
    def __init__(self):
        self._archivos = {}                        # dónde guarda: hoy, un diccionario

    def guardar(self, factura_id, contenido):      # el qué: lo que se usa desde fuera
        ruta = self._ruta(factura_id)              # 1. decide dónde va
        self._archivos[ruta] = contenido           # 2. lo guarda
        return "https://archivos.example/" + ruta  # 3. devuelve el enlace

    def _ruta(self, factura_id):                   # el cómo: de uso interno
        return "facturas/" + str(factura_id) + ".pdf"

almacen = AlmacenFacturas()
print(almacen.guardar(81, "contenido del PDF"))
# https://archivos.example/facturas/81.pdf
```

Quien llama solo conoce `guardar`. Si mañana las facturas van a otro proveedor de archivos, cambia lo de dentro de la clase, pero `guardar` sigue recibiendo lo mismo y devolviendo un enlace, y quien lo llama no se entera: esa es la prueba de una buena abstracción. `https://archivos.example/` es una dirección de ejemplo. Lo mismo hace un ORM ([[orm-y-sesiones]]): escribes `session.add(pedido)` y él escribe el `INSERT` por ti. Y un cliente HTTP, como `httpx`: le pides una página con un método y él se encarga de la conexión.

### Paso 6. Si la tienda lo hiciera: el estado de un pedido, que solo cambia por su método {fuera}

Así quedaría el estado de un pedido encapsulado en una clase: se lee con una propiedad y solo cambia con un método que comprueba la regla. Para que quepa, el ejemplo tiene solo dos estados, `pendiente` y `pagado`; `cancelado` y `enviado` se añadirían igual, cada uno con su método.

```python
class PedidoConEstados:
    def __init__(self):
        self._estado = "pendiente"            # todo pedido nace pendiente

    @property
    def estado(self):                         # se lee, pero no se asigna
        return self._estado

    def marcar_pagado(self):                  # la única puerta para cambiarlo
        if self._estado != "pendiente":       # la regla, en un solo lugar
            raise ValueError("solo se paga un pedido pendiente")
        self._estado = "pagado"
```

```python
pedido = PedidoConEstados()
pedido.marcar_pagado()
print(pedido.estado)
# pagado
pedido.marcar_pagado()                        # pagarlo otra vez
# ValueError: solo se paga un pedido pendiente
```

La tienda no lo hace así: su `Pedido` es una tabla sin métodos, y son los endpoints los que comprueban que el pedido está `pendiente` antes de pagarlo o cancelarlo.

### Paso 7. En el proyecto: el endpoint de pago usa `cobrar` sin ver su interior

La tienda no tiene clases de negocio, pero sí usa la abstracción, con una función. El endpoint de pago importa `cobrar` del servicio de pagos:

```python
# app/pagos/router.py
from app.pagos.service import cobrar               # se da por hecho: la pasarela de pagos
```

```python
# app/pagos/router.py (dentro de crear_pago)
    monto = calcular_total(pedido.lineas)                 # con el descuento de la tienda
    aprobado = cobrar(pedido.id, monto)
```

`crear_pago` se ejecuta cuando un cliente paga un pedido con `POST /v1/pagos`. Le pide a `cobrar` que cobre ese monto de ese pedido y recibe si se aprobó; no sabe qué pasarela de pagos hay detrás ni cómo se habla con ella. Es abstracción hecha con una función, no con una clase: se ve el qué, `cobrar(pedido.id, monto)`, y el cómo queda en `app/pagos/service.py`. El endpoint completo está en [[proyecto-pedidos-con-login]].

## bad

```python
class Carrito:
    def __init__(self, items):
        self.items = items
        self.total = sum(items)        # se calcula una vez y se guarda

carrito = Carrito([38000])
carrito.items.append(25000)            # cambia la lista; el total, no
print(carrito.total)
# 38000
```

`total` es una copia de la suma, hecha al crear el carrito: en cuanto cambia la lista, deja de coincidir. Se nota cuando se cobra un total que no es la suma de lo que hay en el carrito.

## good

```python
class Carrito:
    def __init__(self, items):
        self.items = items

    @property
    def total(self):                   # se calcula cada vez que se lee
        return sum(self.items)

carrito = Carrito([38000])
carrito.items.append(25000)
print(carrito.total)
# 63000
```

`total` es una propiedad: se calcula a partir de los ítems cada vez que se lee, así que no hay un segundo dato que pueda quedarse viejo.

## bridge:typescript

En TypeScript, `private` y `readonly` los comprueba el compilador: asignar desde fuera un campo `private` no compila. Aun así es una comprobación de los tipos, no del programa en marcha: el manual de TypeScript dice que `private` solo se comprueba al revisar los tipos, y con corchetes, `inventario["unidades"]`, se llega igual. En Python no hay ni eso: solo la convención del guion bajo. `get unidades()` de TypeScript es la `@property` de Python, y un `get` sin `set` es de solo lectura, como una propiedad sin setter.

## interview

Encapsular es proteger el estado: los datos solo cambian a través de métodos que hacen cumplir las reglas, como un inventario que solo baja con `reservar`; responde a «¿quién puede tocar esto?». Abstraer es simplificar el uso: expongo qué hace el objeto y oculto cómo, y la prueba de una buena abstracción es que puedo cambiar todo lo de dentro sin que quien la usa se entere; responde a «¿qué necesita saber quien lo usa?». En Python no hay `private` real: `_x` es una convención, y `__x` activa el name mangling, que lo renombra a `_Clase__x`, lo que dificulta el acceso pero no lo impide; en Java, C# o TypeScript el compilador sí lo prohíbe. Para que un dato se lea sin poder asignarlo uso `@property` sin setter.

## myths

- **"Con dos guiones bajos, el atributo es privado."** En Python no hay datos privados. `__unidades` solo hace que Python cambie el nombre por dentro, a `_Inventario__unidades`, y con ese nombre se lee y se cambia desde fuera. La documentación de Python dice que está pensado para evitar accidentes, no para impedir el acceso.
- **"Encapsular es poner un getter y un setter a cada atributo."** Un setter que asigna sin revisar nada deja el mismo hueco que el atributo a la vista: cualquiera pone -3. Lo que encapsula es que el dato solo cambie por un método que hace cumplir la regla, como `reservar`; y si nadie tiene que asignarlo desde fuera, la propiedad va sin setter.
- **"Encapsulamiento y abstracción son lo mismo: los dos esconden algo."** Esconden cosas distintas, para fines distintos. El encapsulamiento esconde los datos para que nadie rompa el estado del objeto; la abstracción esconde los pasos para que usarlo sea sencillo. `reservar` protege las unidades; `guardar` te ahorra saber dónde y cómo se guarda un archivo.
- **"Con `@property`, el dato ya no se puede cambiar."** Si no tiene setter, impide asignarlo con `=` desde fuera, pero el dato de dentro, `_unidades`, sigue ahí, y con su nombre se cambia igual (paso 4). La propiedad dice cuál es la forma prevista de usarlo; no lo blinda.

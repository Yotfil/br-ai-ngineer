---
title: SOLID
summary: Cinco principios para diseñar clases que aguanten los cambios, cada uno con el código sin él y con él.
concepts:
  responsabilidad-unica:
    name: responsabilidad única
    aliases:
      - single responsibility
      - SRP
  abierto-cerrado:
    name: abierto/cerrado
    aliases:
      - open/closed
      - OCP
  sustitucion-de-liskov:
    name: sustitución de Liskov
    aliases:
      - Liskov substitution
      - LSP
  segregacion-de-interfaces:
    name: segregación de interfaces
    aliases:
      - interface segregation
      - ISP
  inversion-de-dependencias:
    name: inversión de dependencias
    aliases:
      - dependency inversion
      - DIP
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: '"La lógica de negocio depende de contratos, no de herramientas concretas" es la letra:'
        options:
          - S
          - L
          - D
        answer: 2
        why: 'Es la inversión de dependencias. En el paso 5, `ServicioDeFacturas` depende de `RepoFacturas`, que solo dice qué método hace falta, y no de `RepoEnArchivo`, que es una herramienta concreta.'
      - q: Una clase hija lanza un error en un método que su clase padre sí cumple. ¿Qué principio rompe?
        options:
          - Sustitución de Liskov
          - Abierto/cerrado
          - Segregación de interfaces
        answer: 0
        why: 'La hija ya no puede ocupar el lugar de su padre: el código que funcionaba con el padre recibe un error, como `guardar_nota` con `ArchivoSoloLectura`.'
  - type: classify
    prompt: ¿Qué principio se rompe en cada caso?
    categories:
      - S
      - O
      - L
      - I
      - D
    items:
      - text: Una clase calcula el total de una factura, la guarda y la envía por correo, y cualquier cambio en una de esas tareas obliga a tocarla.
        category: S
        why: 'Tiene tres razones para cambiar. Con la responsabilidad única, cada tarea va en su clase: `Factura`, `RepositorioFacturas` y `NotificadorEmail`.'
      - text: Para añadir un descuento hay que editar una función que ya tiene un `if` por cada descuento.
        category: O
        why: 'Abierto/cerrado pide añadir comportamiento con código nuevo. Con una clase por descuento, uno nuevo es otra clase y `cobrar` no se toca.'
      - text: Se cambia un objeto de la clase padre por uno de una clase hija, y un programa que funcionaba empieza a fallar.
        category: L
        why: 'La sustitución de Liskov pide que cualquier hija funcione donde funciona su padre, sin sorpresas.'
      - text: Una impresora que solo sabe imprimir tiene que escribir `escanear` y `enviar_fax` para cumplir un contrato, y los deja lanzando un error.
        category: I
        why: 'El contrato es demasiado grande. Con contratos pequeños, como `Imprime` y `Escanea`, cada clase cumple solo lo que sabe hacer.'
      - text: Un servicio crea él mismo, en su constructor, el repositorio que escribe en un archivo, y no se puede probar sin escribir ese archivo.
        category: D
        why: 'Depende de una herramienta concreta. Si recibe un objeto que cumpla el contrato `RepoFacturas`, en una prueba se le puede dar otro.'
---

## definition

SOLID son cinco principios para diseñar clases que aguanten los cambios: que añadir o cambiar una cosa no obligue a tocar medio programa. Cada letra es la inicial de un principio en inglés:

- **S**, responsabilidad única (*Single Responsibility*): una clase tiene un solo motivo para cambiar; si calcula, guarda y avisa, cambiar cómo avisa obliga a tocar la clase que también calcula.
- **O**, abierto/cerrado (*Open/Closed*): abierto para extender y cerrado para modificar; otro caso, como un descuento más, se añade con código nuevo, sin editar el que ya funciona.
- **L**, sustitución de Liskov (*Liskov Substitution*): una clase hecha a partir de otra debe poder usarse en su lugar; si falla donde la original funciona, rompe el código que contaba con ella.
- **I**, segregación de interfaces (*Interface Segregation*): una interfaz es la lista de métodos que una clase promete tener; mejor varias pequeñas que una grande, para no obligar a una impresora básica a prometer escanear.
- **D**, inversión de dependencias (*Dependency Inversion*): las reglas de la aplicación dependen de un contrato (los métodos que necesitan), no del archivo donde se guarda la factura; así cambiarlo no obliga a tocarlas.

En una entrevista suelen pedir que las nombres y expliques dos o tres; las más pedidas son la S y la D. Para seguir el tema basta con saber qué es una clase y un método ([[clases-y-objetos]]).

## analogy

En un restaurante, el chef cocina, el mesero atiende y el cajero cobra (responsabilidad única). Un plato nuevo se añade a la carta sin cambiar la cocina (abierto/cerrado). Si el mesero falta, su reemplazo tiene que saber atender, no solo llevar el uniforme (sustitución de Liskov). Y la cocina funciona con el gas que llega por la tubería, sin depender de un proveedor concreto (inversión de dependencias).

## problem

Sin estos principios, una sola clase acaba calculando, guardando y enviando, y un cambio en cualquiera de esas tareas obliga a tocarla y a probarla entera. Un descuento nuevo obliga a editar una función que ya funcionaba, y el cambio puede romper los descuentos que había.

## code:example

### Paso 1. S, responsabilidad única: una clase, una razón para cambiar

Una clase debería tener un solo motivo para cambiar. Sin el principio, `Factura` calcula, guarda y avisa. Los `print` ocupan aquí el lugar de la base de datos y del correo:

```python
class Factura:
    def __init__(self, montos):
        self.montos = montos

    def calcular_total(self):        # razón 1: cambia cómo se calcula
        return sum(self.montos)

    def guardar(self):               # razón 2: cambia dónde se guarda
        print(f"guardada: {self.calcular_total()}")

    def enviar_por_email(self):      # razón 3: cambia cómo se avisa
        print(f"enviada: {self.calcular_total()}")
```

Con el principio, cada tarea tiene su clase. A la que guarda los datos se le suele llamar **repositorio**:

```python
class Factura:                       # solo los datos y el cálculo
    def __init__(self, montos):
        self.montos = montos

    def calcular_total(self):
        return sum(self.montos)

class RepositorioFacturas:           # solo guardar
    def guardar(self, factura):
        print(f"guardada: {factura.calcular_total()}")

class NotificadorEmail:              # solo avisar
    def enviar(self, factura):
        print(f"enviada: {factura.calcular_total()}")
```

Si cambia el servicio de correo, solo se toca `NotificadorEmail`, y el cálculo se prueba sin guardar ni enviar nada.

### Paso 2. O, abierto/cerrado: se añade sin editar lo que ya funciona

Abierto para extender, cerrado para modificar: el comportamiento nuevo se añade con código nuevo. Sin el principio, cada descuento es un `if` más en la misma función:

```python
def aplicar_descuento(tipo, total):
    if tipo == "navidad":
        return round(total * 0.8)
    elif tipo == "empleado":
        return round(total * 0.7)
    return total                     # un descuento nuevo obliga a editar esta función

print(aplicar_descuento("navidad", 63000))
# 50400
```

Con el principio, cada descuento es una clase con su método `aplicar`, y `cobrar` le pide el cálculo sin saber qué descuento es:

```python
class Navidad:
    def aplicar(self, total):
        return round(total * 0.8)

class Empleado:
    def aplicar(self, total):
        return round(total * 0.7)

def cobrar(descuento, total):        # no cambia aunque lleguen descuentos nuevos
    return descuento.aplicar(total)

print(cobrar(Navidad(), 63000))
# 50400
print(cobrar(Empleado(), 63000))
# 44100
```

Un descuento nuevo, como uno de aniversario, es otra clase con su `aplicar`: ni `cobrar` ni los descuentos que ya había se tocan.

### Paso 3. L, sustitución de Liskov: una hija funciona donde funciona su padre

Una clase puede **heredar** de otra: `class ArchivoSoloLectura(Archivo)` recibe todos los métodos de `Archivo`, y puede cambiar los que quiera. La herencia se explica con su ejemplo en un tema posterior de la pista ([[herencia]]). El principio dice que donde funciona la clase padre tiene que funcionar cualquier hija, sin sorpresas. Sin él, la hija hereda `escribir` y no lo cumple:

```python
class Archivo:
    def leer(self):
        return "contenido"

    def escribir(self, texto):
        print(f"escrito: {texto}")

class ArchivoSoloLectura(Archivo):   # hereda leer y escribir...
    def escribir(self, texto):       # ...pero no sabe escribir
        raise PermissionError("solo lectura")
```

`guardar_nota` acepta cualquier `Archivo` y confía en poder escribir. Con la hija, falla:

```python
def guardar_nota(archivo):
    archivo.escribir("nota")

guardar_nota(ArchivoSoloLectura())
# PermissionError: solo lectura
```

Con el principio, cada clase promete solo lo que cumple. Un archivo de solo lectura es un `ArchivoLegible`, y quien necesita escribir pide un `ArchivoEditable`:

```python
class ArchivoLegible:
    def leer(self):
        return "contenido"

class ArchivoEditable(ArchivoLegible):   # todo lo de ArchivoLegible, y además escribe
    def escribir(self, texto):
        print(f"escrito: {texto}")

def guardar_nota(archivo: ArchivoEditable):   # pide lo que necesita
    archivo.escribir("nota")

guardar_nota(ArchivoEditable())
# escrito: nota
```

### Paso 4. I, segregación de interfaces: contratos pequeños

Un **contrato** es la lista de métodos que un objeto tiene que tener para que otro código pueda usarlo. En TypeScript se escribe con `interface`, y por eso al contrato también se le llama **interfaz**. En Python se escribe con `Protocol`: una clase que solo describe qué métodos debe tener un objeto, sin decir qué hacen (por eso su cuerpo es `...`). `Protocol` tiene su propio tema más adelante en la pista ([[clases-abstractas-y-protocolos]]). El principio dice que es mejor tener varios contratos pequeños que uno gigante. Sin él, un solo contrato pide tres cosas:

```python
from typing import Protocol

class Multifuncional(Protocol):
    def imprimir(self): ...
    def escanear(self): ...
    def enviar_fax(self): ...
```

Una impresora básica que quiera cumplirlo tiene que escribir `escanear` y `enviar_fax`, aunque no sepa hacerlos. `NotImplementedError` es el error que trae Python para un método que todavía no está implementado; su documentación pide no usarlo para uno que la clase nunca va a tener, que es justo lo que pasa aquí:

```python
class ImpresoraBasica:
    def imprimir(self):
        print("imprimiendo")

    def escanear(self):              # no sabe escanear: solo puede fallar
        raise NotImplementedError

    def enviar_fax(self):
        raise NotImplementedError

ImpresoraBasica().escanear()
# NotImplementedError
```

Con el principio, cada capacidad es un contrato, y la impresora cumple solo el que le toca:

```python
class Imprime(Protocol):
    def imprimir(self): ...

class Escanea(Protocol):
    def escanear(self): ...

class ImpresoraBasica:               # cumple Imprime, y nada más
    def imprimir(self):
        print("imprimiendo")

def imprimir_factura(impresora: Imprime):   # pide solo lo que usa
    impresora.imprimir()

imprimir_factura(ImpresoraBasica())
# imprimiendo
```

Nadie tiene que escribir métodos que no usa, y el que lee `imprimir_factura` sabe exactamente qué necesita.

### Paso 5. D, inversión de dependencias: depender de contratos, no de herramientas

La lógica de negocio (las reglas de la aplicación, como facturar) depende de contratos, no de herramientas concretas. Sin el principio, `ServicioDeFacturas` crea dentro el repositorio que guarda en un archivo:

```python
class RepoEnArchivo:                      # una herramienta concreta
    def guardar(self, total):
        with open("facturas.txt", "a") as archivo:
            archivo.write(f"{total}\n")
        print(f"guardado en facturas.txt: {total}")

class ServicioDeFacturas:
    def __init__(self):
        self.repo = RepoEnArchivo()       # lo crea dentro: queda atado al archivo

    def facturar(self, montos):
        self.repo.guardar(sum(montos))
```

Para probar `facturar` sin escribir en `facturas.txt` no hay forma: el servicio siempre usa su `RepoEnArchivo`. Con el principio, depende de un contrato, `RepoFacturas`, y recibe desde fuera el objeto que lo cumple:

```python
class RepoFacturas(Protocol):             # el contrato: algo que sabe guardar un total
    def guardar(self, total): ...

class ServicioDeFacturas:
    def __init__(self, repo: RepoFacturas):   # lo recibe, no lo crea
        self.repo = repo

    def facturar(self, montos):
        self.repo.guardar(sum(montos))

ServicioDeFacturas(RepoEnArchivo()).facturar([38000, 25000])
# guardado en facturas.txt: 63000
```

Ahora sirve cualquier objeto que tenga `guardar`: en una prueba se le puede dar uno que guarde en una lista, sin tocar archivos. Pasar el objeto desde fuera, como aquí por el constructor, se llama **inyección de dependencias**: la D es el principio, y la inyección, la técnica para aplicarlo, que tiene su tema más adelante en la pista ([[inyeccion-de-dependencias]]).

### Paso 6. En el proyecto: la regla del stock, en tres piezas con una razón cada una

La tienda está hecha con funciones y módulos, no con clases, y la responsabilidad única se cumple igual: cada pieza de la regla del stock tiene un solo motivo para cambiar.

```python
# app/pedidos/service.py
from app.productos.models import Producto

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # pide más de las que hay
        raise StockInsuficiente(producto.id, producto.stock)
```

`comprobar_stock` decide si hay unidades suficientes y, si no, lanza `StockInsuficiente`, un error propio de la tienda definido en ese mismo archivo, sin saber nada de HTTP. Quien decide cómo se responde es otra pieza: un manejador en `app/main.py`, una función que FastAPI llama cuando sale ese error y que lo convierte en un 409 con su mensaje. Y el endpoint `crear_pedido` solo llama a `comprobar_stock` una vez por cada línea del pedido. Si cambia la regla, se toca el servicio; si cambia la respuesta, solo `app/main.py`. Las tres piezas se ven completas en la pista Python ([[errores-y-httpexception]]), y por qué el código se reparte así, en las [[capas]].

## bad

```python
class Caja:
    def cobrar(self, montos, email):
        total = sum(montos)
        print(f"enviando recibo de {total} a {email}")   # el correo sale siempre
        return total

print(Caja().cobrar([38000, 25000], "ana@example.com"))
# enviando recibo de 63000 a ana@example.com
# 63000
```

Una clase que hace de todo mezcla dos tareas en el mismo método: una prueba que solo quiere comprobar el total también envía el recibo. Se nota cuando las pruebas empiezan a mandar correos de verdad.

## good

```python
class Caja:
    def calcular_total(self, montos):            # solo calcula
        return sum(montos)

class Recibos:
    def enviar(self, total, email):              # solo avisa
        print(f"enviando recibo de {total} a {email}")

print(Caja().calcular_total([38000, 25000]))
# 63000
```

Cada tarea en su clase: la prueba comprueba el total sin enviar nada, y el recibo se envía únicamente cuando alguien llama a `Recibos.enviar`.

## bridge:typescript

Los cinco principios no son de Python: se aplican igual con `class` e `interface` de TypeScript. La diferencia práctica está en la I y la D: en TypeScript se escriben con `interface`, y con `implements` el compilador comprueba que una clase cumple el contrato. En Python se escriben con `Protocol`, y Python no lo comprueba al ejecutar: lo revisa una herramienta aparte que lee las anotaciones de tipo.

## interview

SOLID son cinco principios para que el código aguante los cambios. La S, responsabilidad única, dice que una clase tiene una sola razón para cambiar; la O, abierto/cerrado, que agrego comportamiento con código nuevo sin tocar el que funciona; la L, sustitución de Liskov, que donde funciona la clase padre debe funcionar cualquier hija, sin sorpresas; la I, segregación de interfaces, que es mejor tener varios contratos pequeños que uno gigante, para que nadie implemente métodos que no usa; y la D, inversión de dependencias, que la lógica de negocio depende de contratos y no de herramientas concretas. La D es el principio, y la inyección de dependencias es la técnica para aplicarlo. Un caso: en una tienda, la regla del stock decide en el servicio y lanza un error propio, y un manejador aparte lo convierte en la respuesta HTTP; cada pieza tiene una sola razón para cambiar.

## myths

- **"SOLID obliga a llenar el código de clases."** La tienda cumple la responsabilidad única con funciones y módulos: `comprobar_stock` decide, el manejador de `app/main.py` responde y el endpoint solo llama. Los principios hablan de responsabilidades y de contratos, no de cuántas clases hay.
- **"Abierto/cerrado quiere decir que el código ya escrito no se cambia nunca."** Lo que evita es editar código que funciona para añadir un caso más: el descuento de aniversario es una clase nueva, y `cobrar` no se toca.
- **"Si la hija hereda el método, ya cumple Liskov."** `ArchivoSoloLectura` tiene `escribir`, y aun así `guardar_nota` falla con ella. Liskov no pide que el método exista, sino que haga lo que el padre prometía.
- **"La D y la inyección de dependencias son lo mismo."** La D es el principio: depender de un contrato, como `RepoFacturas`. La inyección es la técnica: pasar desde fuera el objeto que lo cumple, como el repositorio que recibe `ServicioDeFacturas` en su constructor.

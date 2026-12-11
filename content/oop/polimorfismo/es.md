---
title: Polimorfismo y duck typing
short: Polimorfismo
summary: Objetos de clases distintas responden a la misma llamada, cada uno a su manera; en Python basta con tener el método, y no hay sobrecarga.
concepts:
  duck-typing:
    name: duck typing
    aliases:
      - tipado de pato
  sobrecarga:
    name: sobrecarga
    aliases:
      - overloading
      - overload
      - singledispatch
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: 'Una clase hija redefine un método que heredó, con el mismo nombre y los mismos parámetros. Eso es:'
        options:
          - Sobrecarga
          - Sobrescritura
          - Duck typing
        answer: 1
        why: 'Es la sobrescritura: la hija redefine el método, y Python elige al ejecutar según la clase real del objeto. La sobrecarga son varios métodos con el mismo nombre y distintos parámetros en la misma clase.'
      - q: En Python defines en la misma clase dos métodos con el mismo nombre y distinta cantidad de parámetros. ¿Qué pasa?
        options:
          - Python elige uno u otro según los argumentos
          - Da error al definir la clase
          - El segundo reemplaza al primero
        answer: 2
        why: 'Python no tiene sobrecarga: la segunda definición reemplaza a la primera, y la clase se define sin error. El fallo llega al llamar con los argumentos del método que desapareció, como `sumar(1, 2)`.'
---

## definition

El **polimorfismo** es poder tratar objetos de clases distintas de la misma forma: el código llama siempre al mismo método, y cada objeto responde con lo suyo. Un checkout, por ejemplo, llama a `procesar` sin preguntar si el pago es con tarjeta, por transferencia o contra entrega. Así, aceptar un medio de pago nuevo es escribir una clase más, sin tocar el código que ya funciona. En Python, a los objetos les basta con tener ese método, aunque no compartan nada más: a eso se le llama duck typing.

## analogy

En la caja de una tienda, el cajero hace siempre lo mismo: pide que se cobre el total (la misma llamada, `procesar`). Si pagas con tarjeta, por transferencia o en efectivo al recibir, cada medio resuelve el cobro a su manera (cada clase, con su propia versión del método). Cuando la tienda acepta un medio nuevo, el cajero no cambia su rutina (una clase nueva, y el código que llama no se toca).

## problem

Sin polimorfismo, el código que cobra pregunta el tipo de pago con un `if` por cada medio. Cada medio nuevo obliga a abrir esa función y añadir otra rama, y lo mismo en cada función que también pregunte el tipo; basta con olvidar una para que ese medio falle, a veces sin dar ningún error.

## code:example

### Paso 1. Sin polimorfismo: un `if` por cada medio de pago

```python
def checkout(tipo, monto):
    if tipo == "tarjeta":
        return "tarjeta: cobrados " + str(monto)
    elif tipo == "transferencia":
        return "transferencia: esperando " + str(monto)
    elif tipo == "contra_entrega":
        return "contra entrega: se cobra al recibir"
    # cada medio nuevo obliga a abrir y editar esta función

print(checkout("tarjeta", 63000))
# tarjeta: cobrados 63000
print(checkout("puntos", 25000))         # un medio que la función no conoce
# None
```

`checkout` sabe de todos los medios de pago, y cada uno nuevo es otra rama. Si llega uno que no tiene rama, como los puntos, la función termina sin llegar a ningún `return` y devuelve `None`: no hay error, y el pago se pierde en silencio.

### Paso 2. Con polimorfismo: cada medio es una clase con el mismo método

```python
class Tarjeta:
    def procesar(self, monto):
        return "tarjeta: cobrados " + str(monto)

class Transferencia:
    def procesar(self, monto):
        return "transferencia: esperando " + str(monto)

class ContraEntrega:
    def procesar(self, monto):
        return "contra entrega: se cobra al recibir"

def checkout(pago, monto):
    return pago.procesar(monto)          # no pregunta de qué tipo es
```

Cada medio de pago es una clase con un método del mismo nombre, `procesar`, y cada una lo resuelve a su manera. `checkout` recibe el objeto y llama siempre igual:

```python
for pago in [Tarjeta(), Transferencia(), ContraEntrega()]:
    print(checkout(pago, 63000))
# tarjeta: cobrados 63000
# transferencia: esperando 63000
# contra entrega: se cobra al recibir
```

La misma línea, `pago.procesar(monto)`, hace tres cosas distintas según el objeto que llegue. Eso es el **polimorfismo**: el código que llama no pregunta el tipo, y cada objeto responde con su versión del método.

### Paso 3. Un medio nuevo es una clase nueva: `checkout` no cambia

```python
class Puntos:                            # un medio nuevo: solo una clase más
    def procesar(self, monto):
        return "puntos: descontados " + str(monto)

print(checkout(Puntos(), 25000))         # checkout no cambió
# puntos: descontados 25000
```

Para aceptar puntos se escribe una clase; `checkout` y los otros tres medios no se tocan. Se agrega un caso sin modificar el código que ya funciona, que es lo que pide el principio [[abierto-cerrado]], uno de los de [[solid]], más adelante en la pista. Pasa lo mismo con proveedores intercambiables, como varios servicios de correo detrás de un mismo método, con un repositorio de verdad y otro de pruebas, o con un reporte que se exporta a distintos formatos.

### Paso 4. Duck typing: no hace falta un padre común, basta con tener el método

`Tarjeta`, `Transferencia` y `ContraEntrega` no heredan de nada en común: a `checkout` le basta con que el objeto tenga `procesar`. A eso se le llama **duck typing**, por el dicho «si parece un pato y grazna como un pato, es un pato»: Python no mira el tipo del objeto, solo usa el método. Si el objeto no lo tiene, el error llega al llamarlo:

```python
class Regalo:                            # no tiene procesar
    pass

checkout(Regalo(), 0)
# AttributeError: 'Regalo' object has no attribute 'procesar'
```

Hay dos caminos al polimorfismo. Por herencia, cuando las clases comparten un padre y cada hija sobrescribe su método ([[herencia]]). Y por interfaz, cuando solo cumplen el mismo contrato, la lista de métodos que tienen que tener, como aquí. Ese contrato se puede escribir con `Protocol`, de `typing`, que tiene su propio tema más adelante en la pista ([[clases-abstractas-y-protocolos]]).

### Paso 5. Python no tiene sobrecarga: la segunda definición reemplaza a la primera

En lenguajes como Java, una clase puede tener varios métodos con el mismo nombre y distintos parámetros: es la **sobrecarga**, y el compilador elige cuál llamar según los argumentos. En Python no existe:

```python
class Calculadora:
    def sumar(self, a, b):
        return a + b

    def sumar(self, a, b, c):            # reemplaza al anterior: no conviven
        return a + b + c

Calculadora().sumar(1, 2)
# TypeError: Calculadora.sumar() missing 1 required positional argument: 'c'
```

La segunda definición de `sumar` reemplaza a la primera sin avisar, y llamarlo con dos argumentos falla. Para aceptar distintas cantidades de argumentos se usa un valor por defecto o `*args` ([[funciones-y-parametros]]):

```python
class Calculadora:
    def sumar(self, a, b, c=0):          # c es opcional: vale con dos o con tres
        return a + b + c

    def sumar_todos(self, *numeros):     # *numeros recibe cuantos le pasen
        return sum(numeros)

calc = Calculadora()
print(calc.sumar(1, 2), calc.sumar(1, 2, 3), calc.sumar_todos(1, 2, 3, 4))
# 3 6 10
```

Para hacer cosas distintas según el tipo del argumento, la librería estándar tiene `functools.singledispatch`, que elige qué función ejecutar según el tipo del primer argumento. No hay que confundir la sobrecarga con la [[sobrescritura]]: esa es de una clase hija, que redefine un método de su padre, y se decide al ejecutar, según la clase real del objeto.

### Paso 6. En el proyecto: la misma sesión, contra PostgreSQL o contra SQLite

Los endpoints de la tienda consultan la base de datos con `session.exec(...)`. En producción, la sesión habla con PostgreSQL; en las pruebas, con una base de datos SQLite que se crea en memoria para cada prueba:

```python
# tests/conftest.py
import pytest
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

@pytest.fixture
def session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False},
                           poolclass=StaticPool)   # SQLite en memoria, nueva en cada prueba
    SQLModel.metadata.create_all(engine)           # las tablas, sin migraciones: nace vacía
    with Session(engine) as session:
        yield session                              # la prueba la usa; al terminar, el with la cierra
```

La sesión pide sus conexiones al *engine* con el que se creó, el objeto que abre las conexiones. Cada engine lleva un **dialecto**, el objeto de SQLAlchemy que sabe hablar con un tipo de base de datos: el de la tienda, creado en `app/db.py` con su dirección `postgresql+psycopg://...`, lleva el de PostgreSQL, y este, el de SQLite. Por eso los endpoints escriben la misma llamada en los dos casos, y el objeto de debajo responde a su manera. Cómo cambian las pruebas la sesión de los endpoints por esta se explica en la pista Python ([[pytest-y-testclient]]).

## bad

```python
class Tarjeta:
    pass

class Puntos:
    pass

def checkout(pago, monto):
    if isinstance(pago, Tarjeta):        # pregunta la clase, una por una
        return "tarjeta: cobrados " + str(monto)
    raise ValueError("medio de pago desconocido")

print(checkout(Puntos(), 25000))
# ValueError: medio de pago desconocido
```

`checkout` pregunta de qué clase es cada objeto con `isinstance`, y solo conoce las que tiene escritas: `Puntos` existe, pero pagar con puntos falla hasta que alguien añada otra rama. Se nota cada vez que se agrega un medio de pago y se olvida tocar esta función.

## good

```python
class Tarjeta:
    def procesar(self, monto):
        return "tarjeta: cobrados " + str(monto)

class Puntos:
    def procesar(self, monto):
        return "puntos: descontados " + str(monto)

def checkout(pago, monto):
    return pago.procesar(monto)          # cada objeto responde a su manera

print(checkout(Puntos(), 25000))
# puntos: descontados 25000
```

`checkout` no pregunta nada: llama a `procesar`, y cada objeto sabe qué hacer. Un medio nuevo es una clase más, y `checkout` no cambia.

## bridge:typescript

TypeScript tampoco tiene sobrecarga de verdad: sus *overloads* son varias firmas, es decir, varias listas de parámetros con sus tipos, escritas encima de una sola función con un solo cuerpo, y el manual dice que la firma de esa implementación no se puede llamar directamente. El duck typing de Python se parece al tipado estructural de TypeScript, donde un objeto cumple una `interface` si tiene sus miembros, aunque no la declare. La diferencia que más confunde es cuándo se comprueba: TypeScript lo revisa al compilar; Python no revisa nada antes, y el error llega al ejecutar, al llamar al método que falta.

## interview

Polimorfismo es tratar objetos de tipos distintos a través de una misma interfaz, y que cada uno responda con su propia implementación: en un checkout llamo a `pago.procesar(monto)` sin saber si es tarjeta o transferencia. La ventaja es que agrego un medio de pago creando una clase, sin modificar el código que ya funciona. Se llega por herencia, cuando las clases comparten un padre y sobrescriben su método, o por interfaz, cuando solo cumplen el mismo contrato; en Python basta con tener el método, y eso es el duck typing. La sobrecarga, varios métodos con el mismo nombre y distintos parámetros que el compilador elige según los argumentos, no es la sobrescritura, que es de una hija y se decide al ejecutar; Python no tiene sobrecarga, y uso valores por defecto, `*args` o `functools.singledispatch`. Lo veo en proveedores intercambiables, en la base de datos de producción frente a la de pruebas o en exportadores a distintos formatos.

## myths

- **"Python elige entre dos métodos con el mismo nombre según cuántos argumentos le pasas."** No hay sobrecarga: la segunda definición reemplaza a la primera, sin avisar. Con dos argumentos, `sumar` falla, porque el método que quedó pide tres.
- **"Para que haya polimorfismo, las clases tienen que heredar de un padre común."** Es uno de los dos caminos. En Python basta con que cada objeto tenga el método que se llama: `Tarjeta`, `Transferencia` y `ContraEntrega` no heredan de nada en común, y `checkout` funciona con las tres.
- **"Si un objeto no tiene el método, Python avisa al pasárselo a la función."** Python no revisa nada al recibirlo: `checkout(Regalo(), 0)` empieza a ejecutarse, y el error llega en la línea que llama a `procesar`. Si esa línea está al final de una función larga, todo lo anterior ya se ejecutó.

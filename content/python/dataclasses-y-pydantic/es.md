---
title: Dataclasses y Pydantic
short: Dataclasses y Pydantic
summary: "@dataclass escribe el __init__ de una clase de datos sin revisar nada. Pydantic revisa y convierte, y un validador decide qué acepta."
concepts:
  dataclass:
    name: dataclass
    aliases: []
  pydantic:
    name: Pydantic
    aliases: []
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: En Pydantic v2, ¿cómo conviertes un modelo a dict?
        options:
          - "`.dict()`"
          - "`.model_dump()`"
          - "`dict(modelo)` es lo recomendado"
          - "`.to_json()`"
        answer: 1
        why: "`model_dump()` es el método de Pydantic v2 que devuelve el modelo como diccionario. `.dict()` es el nombre que tenía en v1: todavía funciona, pero avisa de que está obsoleto. `dict(modelo)` también da un diccionario, pero no convierte los modelos que lleve dentro, y para JSON el método es `model_dump_json()`."
      - q: ¿Qué pasa con `ProductoImportado(nombre="taza", precio="abc")` si es una dataclass?
        options:
          - ValidationError
          - TypeError
          - Se crea sin error con precio = "abc"
          - Convierte a int
        answer: 2
        why: "Una dataclass no revisa los datos: guarda el texto en `precio` aunque la anotación diga `int`, sin error y sin convertirlo. Revisar y convertir es lo que hace un modelo de Pydantic."
---

## definition

Una **dataclass** es una clase que solo guarda datos y cuyo código repetitivo no escribes tú: pones `@dataclass` encima de la clase, un decorador ([[decoradores]]), y crea los métodos de la clase a partir de las anotaciones de sus campos. No revisa los datos: guarda lo que le des. **Pydantic** es una librería que sí los revisa: un modelo de Pydantic convierte cada dato al tipo anotado cuando puede y, si no, lanza un error. FastAPI se basa en Pydantic para todo lo que tiene que ver con datos.

## analogy

Un formulario en papel y un funcionario de ventanilla. La dataclass es el formulario: tiene una casilla para cada dato (los campos), pero en la del precio puedes escribir lo que quieras. Pydantic es el funcionario que lo revisa casilla por casilla: si escribiste "38000", lo apunta como número, y si escribiste "veinte", te devuelve el formulario con la lista de errores (el `ValidationError`). Un validador es una instrucción extra que le das al funcionario para una casilla concreta.

## problem

Las filas del archivo del proveedor llegan como texto y pueden venir mal escritas. Con una dataclass, un precio `"veinte"` se guarda tal cual, y el error aparece después, lejos de donde entró. Con Pydantic se revisa al entrar, pero hay que saber qué acepta: sin más ajustes, un precio `"25.000"` pasa como 25 pesos, y la taza se vendería mil veces más barata.

## code:example

### Paso 1. `@dataclass` escribe el `__init__` por ti

En una clase ([[clases-y-objetos]]), `__init__` es el método que recibe los datos al crear un objeto y los guarda en él: el `constructor` de TypeScript. `@dataclass`, del módulo `dataclasses`, lo escribe a partir de las anotaciones: cada línea con un nombre y su tipo es un **campo**, y aquí `ProductoImportado` tiene dos, `nombre` y `precio`. También escribe `__repr__`, el texto que muestra `print`, y `__eq__`, lo que usa `==`, que compara campo por campo.

```python
from dataclasses import dataclass

@dataclass
class ProductoImportado:
    nombre: str                    # cada anotación es un campo
    precio: int

cafe = ProductoImportado(nombre="café", precio=38000)   # el __init__ que escribió @dataclass
print(cafe)                                             # el __repr__: la clase y sus campos
print(cafe == ProductoImportado("café", 38000))         # el __eq__: mismos campos, iguales
# ProductoImportado(nombre='café', precio=38000)
# True
```

### Paso 2. Una dataclass no revisa los tipos

Python no comprueba las anotaciones ([[type-hints]]), y `@dataclass` tampoco: solo las usa para saber qué campos tiene la clase.

```python
taza = ProductoImportado(nombre="taza", precio="25.000")   # texto donde dice int: no protesta
print(taza)
print(taza.precio * 2)        # sigue siendo texto: * lo repite en lugar de multiplicar
# ProductoImportado(nombre='taza', precio='25.000')
# 25.00025.000
```

El error no aparece al crear el objeto, sino más tarde, cuando alguien usa el precio.

### Paso 3. Pydantic revisa cada campo: convierte lo que puede y rechaza lo demás

Pydantic es una librería aparte, que se instala en el entorno del proyecto ([[entornos-y-dependencias]]). Un **modelo** de Pydantic es una clase que hereda de `BaseModel` y se escribe igual que la dataclass. Al crearlo, Pydantic lee las anotaciones y revisa cada dato: en su modo normal, si no es del tipo anotado pero se puede convertir, lo convierte. `model_dump()` devuelve el modelo como diccionario, y `model_dump_json()`, como texto JSON.

```python
from pydantic import BaseModel

class ProductoImportado(BaseModel):       # la misma clase, ahora un modelo de Pydantic
    nombre: str
    precio: int

cafe = ProductoImportado(nombre="café", precio="38000")   # texto, como llega del archivo
print(cafe.model_dump())                  # el precio ya no lleva comillas: es un número
print(cafe.model_dump_json())
# {'nombre': 'café', 'precio': 38000}
# {"nombre":"café","precio":38000}
```

Lo que no puede convertir lo rechaza con un `ValidationError`, el error de Pydantic, que dice qué campo falló y por qué.

```python
from pydantic import ValidationError

try:
    ProductoImportado(nombre="taza", precio="veinte")
except ValidationError as error:
    print(error)                      # el campo, el motivo y el valor que llegó
# 1 validation error for ProductoImportado
# precio
#   Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='veinte', input_type=str]
#     For further information visit https://errors.pydantic.dev/2.14/v/int_parsing
```

Por eso una dataclass basta para los datos que crea tu propio código, que ya sabes de qué tipo son, y Pydantic se usa donde entran datos de fuera, como un archivo o una petición a la API.

### Paso 4. La sorpresa: `"25.000"` se convierte en 25

La documentación de Pydantic, en su tabla de qué convierte en qué, dice que para un `int` acepta un texto con parte decimal cero, como `"25.0"`. Y `"25.000"` es eso: el punto con el que el proveedor separa los miles, Pydantic lo lee como punto decimal.

```python
taza = ProductoImportado(nombre="taza", precio="25.000")   # el proveedor quiso decir veinticinco mil
print(taza.precio)                # ni error ni 25000: 25 pesos
# 25
```

La taza se guardaría a 25 pesos, sin ningún aviso. Pydantic tiene también un modo estricto, que no convierte nada, pero aquí no sirve: un `int` estricto no acepta ningún texto, y del archivo del proveedor solo salen textos, también `"38000"`.

### Paso 5. En el proyecto: un validador que lee el precio antes de convertirlo

`@field_validator("precio")` convierte un método de la clase en un **validador** del campo `precio`: Pydantic lo llama cada vez que crea un modelo. Con `mode="before"` lo llama **antes** de su conversión, con el valor tal como llega, aquí el texto; sin `mode="before"`, el validador recibe el valor ya convertido, el 25, cuando el error ya no se ve. `@field_validator` se aplica sobre un método de clase, el que se marca con `@classmethod` y recibe la clase (`cls`) en lugar de un objeto.

```python
# scripts/importar_catalogo.py
from pydantic import BaseModel, field_validator

class ProductoImportado(BaseModel):
    nombre: str
    precio: int

    @field_validator("precio", mode="before")   # recibe el texto, antes de que Pydantic lo convierta
    @classmethod
    def precio_sin_decimales(cls, valor):
        return int(valor)       # el int() de Python no acepta el punto: "25.000" da error
```

El script de la tienda que importa el catálogo crea un `ProductoImportado` por cada fila del archivo del proveedor, en `validar_filas`. Lo que devuelve el validador, Pydantic lo revisa después contra la anotación `int`. Y si `int()` lanza un `ValueError` ([[excepciones]]), Pydantic lo convierte en un `ValidationError` del campo `precio`:

```python
print(ProductoImportado(nombre="café", precio="38000").precio)
try:
    ProductoImportado(nombre="taza", precio="25.000")
except ValidationError as error:
    print(error)
# 38000
# 1 validation error for ProductoImportado
# precio
#   Value error, invalid literal for int() with base 10: '25.000' [type=value_error, input_value='25.000', input_type=str]
#     For further information visit https://errors.pydantic.dev/2.14/v/value_error
```

El script entero, de la descarga a los productos listos para guardar, está en [[proyecto-importar-catalogo]].

## bad

```python
from pydantic import BaseModel

class ProductoImportado(BaseModel):
    nombre: str
    precio: int

cafe = ProductoImportado(nombre="café", precio="38000")
print(cafe.dict())                    # el nombre que tenía en Pydantic v1
# {'nombre': 'café', 'precio': 38000}
```

Funciona, pero al ejecutarlo Pydantic avisa de que el método `.dict()` está obsoleto y que se usa `model_dump`, y de que se quitará en Pydantic 3.0. Es la forma de Pydantic v1, que sigue en tutoriales antiguos; lo mismo pasa con `@validator`, el validador de v1, que en v2 es `@field_validator`.

## good

```python
from pydantic import BaseModel

class ProductoImportado(BaseModel):
    nombre: str
    precio: int

cafe = ProductoImportado(nombre="café", precio="38000")
print(cafe.model_dump())              # el nombre de Pydantic v2
# {'nombre': 'café', 'precio': 38000}
```

El mismo resultado, sin aviso. En v2, los métodos de un modelo se llaman `model_…`: el del JSON es `model_dump_json()`, no `.to_json()`, y `dict(modelo)` da un diccionario sin convertir los modelos que lleve dentro, que `model_dump()` sí convierte.

## bridge:typescript

Una dataclass se parece a una clase de TypeScript que solo declara sus campos: los tipos se revisan al compilar, pero no mientras el programa corre. Un modelo de Pydantic se parece a un esquema de Zod: crearlo es como `esquema.parse(datos)`, que revisa los datos o lanza un error, y la clase es a la vez el esquema y el tipo, sin `z.infer`. La diferencia que más confunde: `z.number()` rechaza el texto `"38000"`, y para convertirlo hay que pedirlo con `z.coerce.number()`; Pydantic convierte sin que se lo pidas.

## interview

Una dataclass escribe el `__init__`, el `__repr__` y el `__eq__` de una clase de datos a partir de sus anotaciones, pero no revisa nada. Pydantic revisa al crear el modelo: convierte lo que puede al tipo anotado y lanza un `ValidationError` con lo que no. Por eso uso dataclasses para los datos que crea mi código y Pydantic donde entran datos de fuera, como un archivo o una petición. Conviene saber qué convierte: en su modo normal, un `int` acepta `"25.000"` como 25, y lo corrijo con un `field_validator` en modo `before`, que recibe el valor antes de la conversión. Y en v2 se usan `field_validator` y `model_dump()`; `@validator` y `.dict()` son de v1.

## myths

- **"Una dataclass comprueba que cada dato es del tipo anotado."** No comprueba nada: en el paso 2, un precio `"25.000"` se guarda como texto en un campo `int`. La documentación de `dataclasses` lo dice: `@dataclass` usa las anotaciones para encontrar los campos, pero no examina el tipo. El error aparece más tarde, lejos de donde entró el dato.
- **"Si Pydantic acepta un precio, es el precio que venía en el archivo."** Convertir `"38000"` en 38000 es lo que quieres, pero la misma regla convierte `"25.000"` en 25, porque acepta un texto con parte decimal cero (paso 4). No hay error ni aviso: la taza quedaría a 25 pesos. Con datos de fuera, comprueba qué acepta cada campo y, si hace falta, corrígelo con un validador `before`, como en el paso 5.
- **"Con el validador de `precio`, se rechaza cualquier precio mal escrito."** Solo se rechaza lo que `int()` no acepta, y `int()` admite espacios alrededor (`" 38000 "`), guiones bajos entre las cifras (`"38_000"`) y el signo menos (`"-5"`). Y si a una fila le falta el precio, `csv.DictReader` pone `None`, e `int(None)` lanza un `TypeError`, que Pydantic no convierte en `ValidationError`.
- **"En una dataclass, un campo que empieza vacío se escribe `lineas: list = []`."** `@dataclass` lo rechaza al crear la clase: `ValueError: mutable default <class 'list'> for field lineas is not allowed: use default_factory`. Esa lista sería la misma para todos los objetos, como el carrito por defecto de [[funciones-y-parametros]]. Se escribe `lineas: list = field(default_factory=list)`, con `field` del módulo `dataclasses`: `default_factory` es la función que se llama cada vez que un objeto necesita el valor por defecto, y `list()` crea una lista nueva.

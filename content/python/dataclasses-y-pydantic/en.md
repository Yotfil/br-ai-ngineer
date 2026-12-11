---
title: Dataclasses and Pydantic
short: Dataclasses and Pydantic
summary: "@dataclass writes the __init__ of a data class without checking. Pydantic checks and converts, and a validator sets what it accepts."
concepts:
  dataclass:
    name: dataclass
    aliases: []
  pydantic:
    name: Pydantic
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: In Pydantic v2, how do you convert a model to a dict?
        options:
          - "`.dict()`"
          - "`.model_dump()`"
          - "`dict(modelo)` is the recommended way"
          - "`.to_json()`"
        answer: 1
        why: "`model_dump()` is the Pydantic v2 method that returns the model as a dictionary. `.dict()` is the name it had in v1: it still works, but it warns that it is deprecated. `dict(modelo)` also gives a dictionary, but it does not convert the models it holds inside, and for JSON the method is `model_dump_json()`."
      - q: What happens with `ProductoImportado(nombre="taza", precio="abc")` if it's a dataclass?
        options:
          - ValidationError
          - TypeError
          - It's created without error with precio = "abc"
          - Converts to int
        answer: 2
        why: "A dataclass does not check the data: it stores the text in `precio` even though the annotation says `int`, with no error and no conversion. Checking and converting is what a Pydantic model does."
---

## definition

A **dataclass** is a class that only stores data and whose repetitive code you do not write yourself: you put `@dataclass` on top of the class, a decorator ([[decoradores]]), and it creates the class's methods from the annotations of its fields. It does not check the data: it stores whatever you give it. **Pydantic** is a library that does check it: a Pydantic model converts each piece of data to the annotated type when it can and, if not, raises an error. FastAPI is based on Pydantic for everything that has to do with data.

## analogy

A paper form and a clerk at the counter. The dataclass is the form: it has a box for each piece of data (the fields), but in the price box you can write whatever you want. Pydantic is the clerk who checks it box by box: if you wrote "38000", he records it as a number, and if you wrote "veinte", he hands the form back to you with the list of errors (the `ValidationError`). A validator is an extra instruction you give the clerk for one particular box.

## problem

The rows of the supplier's file arrive as text and can be badly written. With a dataclass, a price `"veinte"` is stored as it is, and the error shows up later, far from where it came in. With Pydantic it is checked on the way in, but you have to know what it accepts: with no further settings, a price `"25.000"` passes as 25 pesos, and the `taza` would be sold a thousand times cheaper.

## code:example

### Step 1. `@dataclass` writes the `__init__` for you

In a class ([[clases-y-objetos]]), `__init__` is the method that receives the data when an object is created and stores it in the object: TypeScript's `constructor`. `@dataclass`, from the `dataclasses` module, writes it from the annotations: each line with a name and its type is a **field**, and here `ProductoImportado` has two, `nombre` and `precio`. It also writes `__repr__`, the text that `print` shows, and `__eq__`, what `==` uses, which compares field by field.

```python
from dataclasses import dataclass

@dataclass
class ProductoImportado:
    nombre: str                    # each annotation is a field
    precio: int

cafe = ProductoImportado(nombre="café", precio=38000)   # the __init__ that @dataclass wrote
print(cafe)                                             # the __repr__: the class and its fields
print(cafe == ProductoImportado("café", 38000))         # the __eq__: same fields, equal
# ProductoImportado(nombre='café', precio=38000)
# True
```

### Step 2. A dataclass does not check the types

Python does not check annotations ([[type-hints]]), and `@dataclass` does not either: it only uses them to know which fields the class has.

```python
taza = ProductoImportado(nombre="taza", precio="25.000")   # text where it says int: no complaint
print(taza)
print(taza.precio * 2)        # still text: * repeats it instead of multiplying
# ProductoImportado(nombre='taza', precio='25.000')
# 25.00025.000
```

The error does not show up when the object is created, but later, when someone uses the price.

### Step 3. Pydantic checks each field: it converts what it can and rejects the rest

Pydantic is a separate library, installed in the project's environment ([[entornos-y-dependencias]]). A Pydantic **model** is a class that inherits from `BaseModel` and is written just like the dataclass. When you create it, Pydantic reads the annotations and checks each piece of data: in its normal mode, if it is not of the annotated type but can be converted, it converts it. `model_dump()` returns the model as a dictionary, and `model_dump_json()`, as JSON text.

```python
from pydantic import BaseModel

class ProductoImportado(BaseModel):       # the same class, now a Pydantic model
    nombre: str
    precio: int

cafe = ProductoImportado(nombre="café", precio="38000")   # text, as it comes from the file
print(cafe.model_dump())                  # the price no longer has quotes: it is a number
print(cafe.model_dump_json())
# {'nombre': 'café', 'precio': 38000}
# {"nombre":"café","precio":38000}
```

What it cannot convert, it rejects with a `ValidationError`, Pydantic's error, which says which field failed and why.

```python
from pydantic import ValidationError

try:
    ProductoImportado(nombre="taza", precio="veinte")
except ValidationError as error:
    print(error)                      # the field, the reason and the value that arrived
# 1 validation error for ProductoImportado
# precio
#   Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='veinte', input_type=str]
#     For further information visit https://errors.pydantic.dev/2.14/v/int_parsing
```

That is why a dataclass is enough for the data your own code creates, whose type you already know, and Pydantic is used where data comes in from outside, such as a file or an API request.

### Step 4. The surprise: `"25.000"` becomes 25

Pydantic's documentation, in its table of what converts into what, says that for an `int` it accepts a text with a zero decimal part, like `"25.0"`. And `"25.000"` is that: the dot the supplier uses to separate thousands, Pydantic reads as a decimal point.

```python
taza = ProductoImportado(nombre="taza", precio="25.000")   # the supplier meant twenty-five thousand
print(taza.precio)                # neither an error nor 25000: 25 pesos
# 25
```

The `taza` would be stored at 25 pesos, with no warning at all. Pydantic also has a strict mode, which converts nothing, but it is no use here: a strict `int` accepts no text at all, and only texts come out of the supplier's file, `"38000"` too.

### Step 5. In the project: a validator that reads the price before converting it

`@field_validator("precio")` turns a method of the class into a **validator** of the `precio` field: Pydantic calls it every time it creates a model. With `mode="before"` it calls it **before** its own conversion, with the value as it arrives, here the text; without `mode="before"`, the validator receives the already converted value, the 25, when the error can no longer be seen. `@field_validator` is applied on a class method, the one marked with `@classmethod` that receives the class (`cls`) instead of an object.

```python
# scripts/importar_catalogo.py
from pydantic import BaseModel, field_validator

class ProductoImportado(BaseModel):
    nombre: str
    precio: int

    @field_validator("precio", mode="before")   # receives the text, before Pydantic converts it
    @classmethod
    def precio_sin_decimales(cls, valor):
        return int(valor)       # Python's int() does not accept the dot: "25.000" raises an error
```

The store's script that imports the catalog creates a `ProductoImportado` for each row of the supplier's file, in `validar_filas`. What the validator returns, Pydantic then checks against the `int` annotation. And if `int()` raises a `ValueError` ([[excepciones]]), Pydantic turns it into a `ValidationError` of the `precio` field:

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

The whole script, from the download to the products ready to be saved, is in [[proyecto-importar-catalogo]].

## bad

```python
from pydantic import BaseModel

class ProductoImportado(BaseModel):
    nombre: str
    precio: int

cafe = ProductoImportado(nombre="café", precio="38000")
print(cafe.dict())                    # the name it had in Pydantic v1
# {'nombre': 'café', 'precio': 38000}
```

It works, but when you run it Pydantic warns that the `.dict()` method is deprecated and that `model_dump` is used instead, and that it will be removed in Pydantic 3.0. It is the Pydantic v1 way, which still appears in old tutorials; the same goes for `@validator`, the v1 validator, which in v2 is `@field_validator`.

## good

```python
from pydantic import BaseModel

class ProductoImportado(BaseModel):
    nombre: str
    precio: int

cafe = ProductoImportado(nombre="café", precio="38000")
print(cafe.model_dump())              # the Pydantic v2 name
# {'nombre': 'café', 'precio': 38000}
```

The same result, with no warning. In v2, a model's methods are called `model_…`: the JSON one is `model_dump_json()`, not `.to_json()`, and `dict(modelo)` gives a dictionary without converting the models it holds inside, which `model_dump()` does convert.

## bridge:typescript

A dataclass is like a TypeScript class that only declares its fields: the types are checked at compile time, but not while the program runs. A Pydantic model is like a Zod schema: creating it is like `esquema.parse(datos)`, which checks the data or throws an error, and the class is both the schema and the type, with no `z.infer`. The difference that confuses most: `z.number()` rejects the text `"38000"`, and to convert it you have to ask for it with `z.coerce.number()`; Pydantic converts without being asked.

## interview

A dataclass writes the `__init__`, the `__repr__` and the `__eq__` of a data class from its annotations, but checks nothing. Pydantic checks when the model is created: it converts what it can to the annotated type and raises a `ValidationError` with what it cannot. That is why I use dataclasses for the data my code creates and Pydantic where data comes in from outside, such as a file or a request. It is worth knowing what it converts: in its normal mode, an `int` accepts `"25.000"` as 25, and I fix it with a `field_validator` in `before` mode, which receives the value before the conversion. And in v2 you use `field_validator` and `model_dump()`; `@validator` and `.dict()` are from v1.

## myths

- **"A dataclass checks that each piece of data is of the annotated type."** It checks nothing: in step 2, a price `"25.000"` is stored as text in an `int` field. The `dataclasses` documentation says so: `@dataclass` uses the annotations to find the fields, but does not examine the type. The error shows up later, far from where the data came in.
- **"If Pydantic accepts a price, it is the price that came in the file."** Converting `"38000"` into 38000 is what you want, but the same rule converts `"25.000"` into 25, because it accepts a text with a zero decimal part (step 4). There is no error or warning: the `taza` would end up at 25 pesos. With outside data, check what each field accepts and, if needed, fix it with a `before` validator, as in step 5.
- **"With the `precio` validator, any badly written price is rejected."** Only what `int()` does not accept is rejected, and `int()` allows spaces around the number (`" 38000 "`), underscores between the digits (`"38_000"`) and the minus sign (`"-5"`). And if a row is missing its price, `csv.DictReader` puts `None`, and `int(None)` raises a `TypeError`, which Pydantic does not turn into a `ValidationError`.
- **"In a dataclass, a field that starts empty is written `lineas: list = []`."** `@dataclass` rejects it when the class is created: `ValueError: mutable default <class 'list'> for field lineas is not allowed: use default_factory`. That list would be the same for every object, like the default cart in [[funciones-y-parametros]]. It is written `lineas: list = field(default_factory=list)`, with `field` from the `dataclasses` module: `default_factory` is the function that is called each time an object needs the default value, and `list()` creates a new list.

---
title: "De instancia o de clase: atributos, @classmethod y @staticmethod"
short: Atributos y métodos de clase
summary: Lo de instancia es de cada objeto y lo de clase lo comparten todos; y los tres tipos de método, de instancia, de clase y estático.
concepts:
  atributo-de-clase:
    name: atributo de clase
    aliases:
      - class attribute
      - atributo estático
      - static attribute
      - miembro estático
  classmethod:
    name: método de clase
    aliases:
      - class method
      - "@classmethod"
      - cls
      - constructor alternativo
  staticmethod:
    name: método estático
    aliases:
      - static method
      - "@staticmethod"
exercises:
  - type: choice
    prompt: ¿Qué imprime este código?
    items:
      - q: ¿Qué imprime la última línea?
        code: |-
          class Usuario:
              total = 0

          ana = Usuario()
          luis = Usuario()
          ana.total = 5
          Usuario.total = 1
          print(ana.total, luis.total)
        options:
          - '1 1'
          - '5 1'
          - '5 5'
          - '0 1'
        answer: 1
        why: '`ana.total = 5` no cambia el atributo de la clase: crea un `total` solo en Ana, que tapa el de la clase. `Usuario.total = 1` sí cambia el de la clase, y Luis lo ve porque no tiene uno propio.'
  - type: classify
    prompt: ¿Qué tipo de método conviene en cada caso?
    categories:
      - De instancia
      - De clase
      - Estático
    items:
      - text: Cambia el nombre de un usuario concreto.
        category: De instancia
        why: 'Trabaja con los datos de un objeto, así que necesita recibirlo en `self`.'
      - text: Crea un usuario a partir de una fila de un archivo, como otra forma de construirlo.
        category: De clase
        why: 'Es un constructor alternativo: recibe la clase en `cls` y la llama para crear el objeto, como `desde_email`.'
      - text: Revisa si un texto tiene arroba; no lee los datos de ningún usuario ni crea usuarios.
        category: Estático
        why: 'No necesita ni el objeto ni la clase: es una función de ayuda que vive en la clase porque tiene que ver con ella, como `es_email_valido`.'
---

## definition

Un **atributo de instancia** es un dato que vive en cada objeto: cada usuario tiene su propio nombre. Un **atributo de clase** vive en la clase y lo comparten todos sus objetos: el número de usuarios creados es uno solo para todos. Con los métodos pasa algo parecido, y hay tres tipos según qué reciben:

- **De instancia**: recibe el objeto, `self`, y trabaja con sus datos, como un saludo con el nombre de ese usuario.
- **De clase**: recibe la clase, `cls`, y sirve sobre todo para crear objetos de otra forma, como un usuario a partir de su email.
- **Estático**: no recibe ni el objeto ni la clase; es una función de ayuda que vive en la clase porque tiene que ver con ella, como revisar si un texto tiene arroba.

## analogy

En un conjunto residencial, cada apartamento tiene sus propios habitantes (un atributo de instancia: uno por objeto). El contador de residentes de la portería es uno solo para todo el conjunto (un atributo de clase: lo comparten todos). Si en un apartamento pegan en su puerta una nota con otro número, el contador de la portería no cambia (asignar desde un objeto crea un atributo solo en ese objeto).

## problem

Sin atributos de clase, un dato que es de todos, como cuántos usuarios se han creado, acaba repetido en cada objeto o en una variable suelta del módulo, lejos de la clase que la usa. Y al revés: una lista escrita en la clase por error la comparten todos los objetos, y lo que se le agrega a un usuario aparece en los demás.

## code:example

### Paso 1. Un atributo de instancia vive en cada objeto; uno de clase, en la clase

Hasta ahora cada dato se guardaba en el objeto con `self.`, dentro de `__init__` ([[clases-y-objetos]]): es un **atributo de instancia**, uno por objeto. Un dato escrito directamente en la clase, fuera de los métodos y sin `self.`, es un **atributo de clase**: hay uno solo, guardado en la clase.

```python
class Usuario:
    total = 0                          # atributo de clase: uno solo, en la clase

    def __init__(self, nombre):
        self.nombre = nombre           # atributo de instancia: uno por objeto
        Usuario.total += 1             # cada usuario creado suma uno

ana = Usuario("Ana")
luis = Usuario("Luis")
print(ana.nombre, luis.nombre)
# Ana Luis
print(Usuario.total, ana.total, luis.total)
# 2 2 2
```

`Usuario.total` se lee con el nombre de la clase, y `__init__` lo aumenta con ese mismo nombre cada vez que se crea un usuario. También se puede leer desde un objeto: `ana` no tiene un `total` propio, así que Python lo busca en su clase y encuentra el mismo 2.

### Paso 2. La trampa: asignar desde un objeto crea un atributo nuevo en ese objeto

```python
ana.total = 99                     # no cambia el de la clase: crea uno en ana
print(ana.total)
# 99
print(Usuario.total, luis.total)   # la clase y luis siguen viendo el de antes
# 2 2
```

Leer y asignar no funcionan igual. Al leer `ana.total`, Python busca primero en el objeto y, si no lo encuentra, en la clase. Al asignar `ana.total = 99`, escribe siempre en el objeto: Ana tiene ahora su propio `total`, que tapa el de la clase. Para cambiar el atributo de clase se escribe con el nombre de la clase, `Usuario.total`, como hace `__init__`.

### Paso 3. Un método de clase recibe la clase y crea objetos de otra forma

Los métodos que has visto hasta ahora, como `saludar` aquí abajo, son **métodos de instancia**: reciben el objeto en `self` y trabajan con sus datos. Un **método de clase** se marca con `@classmethod`, que es un [[decorador]]: una línea con arroba, encima de la función, que cambia cómo se comporta.

```python
class Usuario:
    total = 0

    def __init__(self, nombre):
        self.nombre = nombre
        Usuario.total += 1

    def saludar(self):                       # de instancia: recibe el objeto
        return "Hola, soy " + self.nombre

    @classmethod
    def desde_email(cls, email):             # de clase: recibe la clase
        return cls(email.split("@")[0])      # cls(...) aquí es Usuario(...)
```

`@classmethod` hace que el primer parámetro reciba la clase en lugar de un objeto; por convención se llama `cls`. Por eso `desde_email` se llama sobre la clase, cuando todavía no existe el usuario, y dentro `cls(...)` crea el objeto, igual que `Usuario(...)`. `split("@")` parte el texto por la arroba y `[0]` se queda con lo que va antes.

```python
marta = Usuario.desde_email("marta@example.com")   # sin ningún usuario creado antes
print(marta.saludar())
# Hola, soy marta
```

Es el uso más común de un método de clase: una segunda forma de crear objetos a partir de otros datos, que se llama **constructor alternativo**.

### Paso 4. Un método estático no recibe ni el objeto ni la clase

Un **método estático** se marca con `@staticmethod` y no recibe nada de forma automática: es una función normal, guardada dentro de la clase porque tiene que ver con ella. Aquí `es_email_valido` revisa un texto, y `desde_email` la usa antes de crear el usuario.

```python
class Usuario:
    def __init__(self, nombre):
        self.nombre = nombre

    @staticmethod
    def es_email_valido(texto):              # no recibe ni el objeto ni la clase
        return "@" in texto

    @classmethod
    def desde_email(cls, email):
        if not cls.es_email_valido(email):   # la clase usa su función de ayuda
            raise ValueError("el email no tiene @")
        return cls(email.split("@")[0])
```

```python
print(Usuario.es_email_valido("marta"))   # se llama sobre la clase, sin objeto
# False
Usuario.desde_email("marta")
# ValueError: el email no tiene @
```

Para elegir: si el método trabaja con los datos de un objeto, es de instancia; si necesita la clase, por ejemplo para crear objetos, es de clase; si no necesita ninguno de los dos, es estático.

### Paso 5. En el proyecto: el validador de Pydantic es un método de clase

`ProductoImportado` es el modelo de [[pydantic]] del script con el que la tienda importa su catálogo. Su validador, `precio_sin_decimales`, lleva `@classmethod`:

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

Recibe la clase, `cls`, y no un objeto: la documentación de Pydantic dice que `@field_validator` se aplica sobre un método de clase. El script crea un `ProductoImportado` por cada fila del archivo del proveedor, en `validar_filas`, y en cada una Pydantic llama a `precio_sin_decimales` con el precio tal como llega en el archivo. Qué hace `@field_validator` y por qué el precio llega como texto se explica en la pista Python ([[dataclasses-y-pydantic]]).

## bad

```python
class Usuario:
    etiquetas = []                     # una sola lista, en la clase

    def __init__(self, nombre):
        self.nombre = nombre

ana = Usuario("Ana")
luis = Usuario("Luis")
ana.etiquetas.append("vip")            # cambia la lista de la clase
print(luis.etiquetas)
# ['vip']
```

`etiquetas` está en la clase: hay una sola lista para todos los usuarios. `append` no asigna, así que no crea nada en Ana: cambia la lista que encuentra, la de la clase. Se nota cuando un usuario aparece con datos que nadie le puso, como Luis marcado `vip`.

## good

```python
class Usuario:
    def __init__(self, nombre):
        self.nombre = nombre
        self.etiquetas = []            # una lista nueva para cada usuario

ana = Usuario("Ana")
luis = Usuario("Luis")
ana.etiquetas.append("vip")            # cambia solo la lista de Ana
print(luis.etiquetas)
# []
```

La lista se crea en `__init__`, con `self.`: cada usuario recibe la suya al nacer.

## bridge:typescript

En TypeScript, `static total = 0` es un atributo de clase: pertenece a la clase, no a cada objeto, y se usa con su nombre, `Usuario.total`. Para los métodos, TypeScript tiene una sola palabra, `static`, que sirve igual para crear objetos (`return new Usuario(...)`) que para una función de ayuda; Python los separa en `@classmethod`, que recibe la clase, y `@staticmethod`, que no recibe nada. La diferencia que más confunde: en TypeScript, `ana.total` da un error del compilador, porque un miembro `static` solo se usa desde la clase; en Python funciona, porque el objeto busca en su clase lo que no tiene.

## interview

Un miembro de instancia pertenece a cada objeto; uno de clase, o estático, pertenece a la clase y lo comparten todos. Un método de instancia recibe `self` y trabaja con el estado del objeto. Uno con `@classmethod` recibe la clase, `cls`, y lo uso para constructores alternativos, como crear un usuario a partir de su email. Uno con `@staticmethod` no recibe nada: es una función de ayuda relacionada con la clase. Uso atributos de clase para datos comunes a todos los objetos, y evito guardar ahí una lista o un diccionario que vaya a cambiar, porque se convierte en un estado global: lo que un objeto le agrega, lo ven todos.

## myths

- **"Asignar `ana.total = 99` cambia el contador de todos."** Una asignación desde un objeto escribe siempre en ese objeto. Crea un `total` solo para Ana, que tapa el de la clase, y `Usuario.total` y `luis.total` siguen igual. Para cambiar el de la clase se escribe `Usuario.total`.
- **"`@classmethod` y `@staticmethod` son lo mismo con otro nombre."** No reciben lo mismo. Un método de clase recibe la clase en `cls`, y con ella puede crear objetos: `cls(...)`. Uno estático no recibe nada: para crear un usuario tendría que escribir el nombre de la clase, y para revisar un texto no lo necesita.
- **"Para llamar a un método de clase hace falta un objeto."** Se llama sobre la clase, `Usuario.desde_email(...)`, cuando todavía no hay ningún usuario: por eso sirve para crearlos. Si se llama desde un objeto, recibe igual la clase de ese objeto, no el objeto.

---
title: "Herencia, super() y sobrescritura"
short: Herencia
summary: Una clase hija toma lo que tiene su padre y cambia solo lo distinto; super() llama a la versión del padre, y la relación es «es un».
concepts:
  super:
    name: super()
    aliases:
      - clase padre
      - clase hija
      - parent class
      - subclass
      - subclase
  sobrescritura:
    name: sobrescritura
    aliases:
      - overriding
      - override
      - sobrescribir
exercises:
  - type: choice
    prompt: ¿Qué imprime este código?
    items:
      - q: ¿Qué imprime la última línea?
        code: |-
          class Envio:
              def costo(self):
                  return 10000

          class EnvioExpress(Envio):
              def costo(self):
                  return super().costo() + 5000

          print(Envio().costo(), EnvioExpress().costo())
        options:
          - '10000 10000'
          - '15000 15000'
          - '10000 15000'
          - '5000 15000'
        answer: 2
        why: '`Envio().costo()` usa el método del padre: 10000. `EnvioExpress` sobrescribe `costo`, y su versión llama con `super().costo()` a la del padre y le suma 5000: 15000.'
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: '`EmailYaRegistrado` hereda de `ErrorDeTienda`, como en el ejemplo del padre común para los errores. Si se lanza un `EmailYaRegistrado`, ¿qué lo atrapa?'
        options:
          - Solo `except EmailYaRegistrado`
          - Solo `except ErrorDeTienda`
          - '`except EmailYaRegistrado` y también `except ErrorDeTienda`'
          - 'Ninguno de los dos: hace falta `except Exception`'
        answer: 2
        why: 'Un `except` con una clase atrapa los errores de esa clase y de todas sus hijas. `EmailYaRegistrado` es un `ErrorDeTienda`, así que lo atrapan los dos; y también `except Exception`, porque `ErrorDeTienda` hereda de `Exception`.'
---

## definition

La **herencia** permite escribir una clase a partir de otra: la **clase hija** toma todo lo que tiene la **clase padre**, sus datos y sus métodos, y solo añade o cambia lo que es distinto. Un envío exprés, por ejemplo, es un envío que cuesta más: hereda todo de `Envio` y solo cambia el costo. La hija puede **sobrescribir** un método del padre, escribiéndolo otra vez con el mismo nombre, y llamar a la versión del padre con `super()`. Sirve cuando la relación es «es un», y lo es siempre: un envío exprés es un envío.

## analogy

Un formulario de envío exprés es el formulario de envío normal con una casilla más, la hora de entrega (la hija hereda todos los campos del padre y añade el suyo). Su tarifa se calcula con la tarifa normal, y luego se dobla (sobrescribir el costo usando la versión del padre, con `super()`). Y todo lo que sirve para un envío normal, como la guía con el destino, sirve también para el exprés (la relación «es un»).

## problem

Sin herencia, un envío exprés se escribe copiando la clase `Envio` entera y cambiando el costo. Si mañana cambia cómo se guarda el destino, hay que cambiarlo en las dos copias, y la que se olvide empieza a fallar sola. Y al revés: heredar cuando la relación no es «es un» le pasa a la hija datos y métodos que no tienen sentido en ella.

## code:example

### Paso 1. Una clase hija toma todo lo de su padre

```python
class Envio:
    def __init__(self, destino, peso_kg):
        self.destino = destino
        self.peso_kg = peso_kg

    def costo(self):
        return 8000 + 2000 * self.peso_kg     # tarifa base más un tanto por kilo

class EnvioExpress(Envio):                    # EnvioExpress hereda de Envio
    pass                                      # sin nada propio, de momento

rapido = EnvioExpress("Medellín", 3)
print(rapido.destino, rapido.costo())
# Medellín 14000
```

En `class EnvioExpress(Envio)`, la clase que va entre paréntesis es la **clase padre** (también se le dice clase base), y `EnvioExpress` es la **clase hija** (o subclase). La hija **hereda** todo lo del padre: sin escribir nada, tiene su `__init__`, su `destino` y su `costo`. Cuando Python no encuentra un atributo o un método en la clase del objeto, lo busca en su padre.

### Paso 2. La hija cambia lo que es distinto: sobrescribe un método

```python
class EnvioExpress(Envio):
    def costo(self):                              # sobrescribe el costo del padre
        return 2 * (8000 + 2000 * self.peso_kg)   # el doble, con la fórmula copiada

normal = Envio("Medellín", 3)
rapido = EnvioExpress("Medellín", 3)
print(normal.costo(), rapido.costo())
# 14000 28000
```

La hija define otra vez `costo`, con el mismo nombre y los mismos parámetros: es una **sobrescritura**. Python elige al ejecutar, según la clase real del objeto: `normal.costo()` usa el método del padre y `rapido.costo()`, el de la hija. Pero la hija copió la fórmula del padre: si la tarifa base cambia, hay que cambiarla en dos sitios.

### Paso 3. `super()` llama a la versión del padre para no copiarla

`super()` da acceso a los métodos del padre desde la hija. Sirve en un método cualquiera y también en `__init__`:

```python
class EnvioExpress(Envio):
    def __init__(self, destino, peso_kg, horas):
        super().__init__(destino, peso_kg)    # el padre guarda destino y peso
        self.horas = horas                    # la hija añade lo suyo

    def costo(self):
        return 2 * super().costo()            # la fórmula del padre, sin copiarla

rapido = EnvioExpress("Medellín", 3, horas=24)
print(rapido.horas, rapido.costo())
# 24 28000
```

`super().costo()` ejecuta el `costo` de `Envio`, y la hija solo dice lo suyo: el doble. En `__init__` pasa lo mismo: la hija recibe un dato más, `horas`, deja que el padre guarde los suyos con `super().__init__(...)` y añade el que le falta. Si la tarifa base cambia, se cambia solo en `Envio`.

### Paso 4. La relación tiene que ser «es un», y verdadera siempre

```python
print(isinstance(rapido, EnvioExpress), isinstance(rapido, Envio))
# True True
print(isinstance(normal, EnvioExpress))
# False
```

`isinstance(objeto, Clase)` pregunta si un objeto es de esa clase o de una hija suya. Un envío exprés **es un** envío, y por eso el código que funciona con un `Envio` funciona también con un `EnvioExpress`; al revés no: un envío normal no es exprés. Esa es la condición para heredar: la relación «es un» tiene que ser verdadera y estable. Que una hija pueda ocupar siempre el lugar de su padre sin romper nada tiene nombre, [[sustitucion-de-liskov]], y se explica con su ejemplo en [[solid]], más adelante en la pista.

Un carrito, en cambio, tiene envíos, pero no es un envío: si `Carrito` heredara de `Envio` para aprovechar `costo`, tendría un `destino` y un `peso_kg` que no tienen sentido en un carrito. Cuando la relación es «tiene un», se usa la composición, que es guardar un objeto dentro de otro; se explica, con su ejemplo, en un tema posterior de la pista ([[composicion-vs-herencia]]).

### Paso 5. Si la tienda lo hiciera: un padre común para sus errores {fuera}

Los errores también son clases, y un error propio hereda de `Exception`, la clase de la que heredan los errores de Python ([[excepciones]]). Así quedarían los dos errores de la tienda con un padre común, que guarda en un atributo de clase el código HTTP con el que se responde:

```python
class ErrorDeTienda(Exception):           # el padre común de los errores
    codigo_http = 400                      # atributo de clase: el valor por defecto

class StockInsuficiente(ErrorDeTienda):
    codigo_http = 409                      # la hija solo cambia lo que es distinto

class EmailYaRegistrado(ErrorDeTienda):
    codigo_http = 409

try:
    raise EmailYaRegistrado()
except ErrorDeTienda as error:             # el padre atrapa a cualquiera de sus hijas
    print(type(error).__name__, error.codigo_http)
# EmailYaRegistrado 409
```

Un `except` con la clase padre atrapa también los errores de todas sus hijas: un solo `except ErrorDeTienda` atrapa los dos. `type(error).__name__` es el nombre de la clase del error que llegó. La tienda no lo hace así: sus dos errores, `StockInsuficiente` y `EmailYaRegistrado`, heredan cada uno directamente de `Exception`, y cada uno tiene su propio manejador, que responde 409.

### Paso 6. En el proyecto: dos modelos que heredan los campos comunes

En un backend real se hereda mucho más de las clases de las librerías que entre clases propias: las tablas de la tienda heredan de `SQLModel`, sus modelos de entrada y salida de `BaseModel` de Pydantic, y sus errores de `Exception`. En `app/clientes/schemas.py` hay además una herencia propia:

```python
# app/clientes/schemas.py
from pydantic import BaseModel, EmailStr, Field

class ClienteBase(BaseModel):               # lo que comparten la entrada y la salida
    nombre: str = Field(min_length=2)
    email: EmailStr

class ClienteCrear(ClienteBase):            # hereda nombre y email, y añade la contraseña
    password: str = Field(min_length=8)

class ClientePublico(ClienteBase):          # hereda nombre y email, y añade el id
    id: int
```

`ClienteCrear` es lo que envía quien se registra con `POST /v1/clientes`, y `ClientePublico`, lo que la API devuelve de un cliente. Las dos heredan `nombre` y `email` de `ClienteBase`, y cada una añade lo suyo: una regla del email se cambia en un solo sitio y vale para la entrada y para la salida. Están explicados en la pista Python ([[modelos-y-response-model]]).

### Avanzado. Una clase puede tener más de un padre

```python
class Rastreable:
    def rastrear(self):
        return "rastreando " + self.destino

class EnvioRastreado(Envio, Rastreable):      # dos padres, separados por coma
    pass

envio = EnvioRastreado("Cali", 1)
print(envio.rastrear(), envio.costo())
# rastreando Cali 10000
print([clase.__name__ for clase in EnvioRastreado.__mro__])
# ['EnvioRastreado', 'Envio', 'Rastreable', 'object']
```

Para buscar un método, Python recorre las clases en un orden fijo, que guarda en `__mro__` (*method resolution order*, orden de resolución de métodos): primero la propia clase, después sus padres de izquierda a derecha y al final `object`, la clase de la que heredan todas. La documentación de Python lo resume así para los casos simples, y avisa de que el orden real es algo más complejo. En Java y en C#, una clase solo puede tener un padre directo.

## bad

```python
class Envio:
    def __init__(self, destino, peso_kg):
        self.destino = destino
        self.peso_kg = peso_kg

class EnvioExpress(Envio):
    def __init__(self, destino, peso_kg, horas):
        self.horas = horas                # no llama a super().__init__

rapido = EnvioExpress("Medellín", 3, horas=24)
print(rapido.destino)
# AttributeError: 'EnvioExpress' object has no attribute 'destino'
```

El `__init__` de la hija reemplaza al del padre, y como no lo llama, nadie guarda `destino` ni `peso_kg`. El objeto se crea sin error: el fallo aparece después, al leer un dato del padre, lejos del olvido.

## good

```python
class Envio:
    def __init__(self, destino, peso_kg):
        self.destino = destino
        self.peso_kg = peso_kg

class EnvioExpress(Envio):
    def __init__(self, destino, peso_kg, horas):
        super().__init__(destino, peso_kg)   # el padre guarda lo suyo
        self.horas = horas

rapido = EnvioExpress("Medellín", 3, horas=24)
print(rapido.destino)
# Medellín
```

Una línea más: `super().__init__(destino, peso_kg)` deja que el padre guarde sus datos antes de que la hija añada el suyo.

## bridge:typescript

`class EnvioExpress extends Envio` es el `class EnvioExpress(Envio)` de Python, y `super.costo()` es `super().costo()`. La diferencia que más confunde está en el constructor: en TypeScript, el constructor de una clase hija tiene que llamar a `super(...)`, y antes de usar `this`, o el compilador da error. En Python nadie lo obliga, y olvidarlo da el error del ejemplo riesgoso, al leer el dato, no al crear el objeto.

## interview

La herencia permite que una clase tome lo que ya tiene otra y agregue o cambie lo suyo, con una relación «es un»: un envío exprés es un envío. Evita copiar el mismo código en clases parecidas. La hija puede sobrescribir un método, con el mismo nombre y los mismos parámetros, y Python decide al ejecutar qué versión usar según la clase real del objeto; con `super()` llama a la del padre sin copiarla. En un backend real heredo mucho más de las clases de las librerías que entre mis clases: errores propios que heredan de `Exception`, modelos de entrada y salida con campos comunes, tablas del ORM o `BaseModel`; y un `except` con la clase padre atrapa también a las hijas. La uso solo cuando el «es un» es verdadero y estable; si es «tiene un», uso composición.

## myths

- **"Si la hija define su `__init__`, el del padre se ejecuta igual."** El de la hija lo reemplaza. Si no llama a `super().__init__(...)`, los datos que guardaba el padre no existen, y el error aparece al leerlos, lejos de donde está el olvido.
- **"Un `except` con la clase padre solo atrapa errores de esa clase."** Atrapa también los de todas sus hijas: en el ejemplo del padre común, `except ErrorDeTienda` atrapa un `EmailYaRegistrado`. Al revés no: un `except` con la clase hija no atrapa un error del padre.
- **"Heredar sirve para aprovechar el código de otra clase, aunque no tengan que ver."** Si la relación no es «es un», la hija recibe datos y métodos que no le corresponden, como un carrito con `peso_kg`. Para aprovechar lo que hace otra clase sin serlo, se guarda un objeto de esa clase dentro: la composición.

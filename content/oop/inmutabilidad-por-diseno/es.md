---
title: Inmutabilidad como decisión de diseño
short: Inmutabilidad
summary: Un objeto inmutable no cambia después de creado; para «cambiarlo» se crea otro. Cómo hacerlo con una dataclass congelada y qué se gana.
concepts:
  inmutabilidad:
    name: inmutabilidad
    aliases:
      - immutability
      - objeto inmutable
      - immutable object
  dataclass-congelada:
    name: dataclass congelada
    aliases:
      - frozen dataclass
      - frozen=True
exercises:
  - type: choice
    prompt: ¿Qué imprime este código?
    items:
      - q: ¿Qué imprime?
        code: |-
          from dataclasses import dataclass

          @dataclass(frozen=True)
          class Direccion:
              ciudad: str

          casa = Direccion("Medellín")
          try:
              casa.ciudad = "Cali"
          except Exception:
              print("no se pudo")
          print(casa.ciudad)
        options:
          - Cali
          - no se pudo y Medellín
          - no se pudo y Cali
          - Medellín
        answer: 1
        why: 'Asignar un campo de una dataclass congelada lanza un error, así que se imprime "no se pudo", y el objeto sigue como estaba: la ciudad es Medellín. Para tener una dirección en Cali hay que crear otra, con `replace`.'
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Una dataclass congelada tiene un campo `notas` que es una lista. ¿Qué pasa si se le añade una nota con `append`?
        options:
          - Da error, porque el objeto está congelado
          - 'Funciona: congelar impide asignar los campos, pero la lista de dentro sigue siendo mutable'
          - Crea un objeto nuevo con la nota añadida
          - Funciona, pero la nota se pierde al volver a leer el campo
        answer: 1
        why: '`append` no asigna el campo `notas`: cambia la lista que ya está dentro, y una lista es mutable. `frozen=True` solo impide asignar el campo con `=`. Para que nada cambie, el campo tiene que guardar algo inmutable, como una tupla.'
---

## definition

Un objeto **inmutable** no cambia después de creado: para «cambiarlo» se crea otro, con el dato distinto. Hacer inmutable un objeto propio es una decisión de diseño: se puede compartir sin miedo, porque nadie puede cambiarlo; es más fácil saber qué vale en cada momento, y no hay **efectos secundarios**, cambios que una función hace en un dato que no es suyo. En Python, una clase propia se hace inmutable con `@dataclass(frozen=True)`.

Qué tipos de Python son mutables o inmutables, y qué pasa al asignar o copiar un objeto, se explica en la pista Python ([[identidad-copias-mutabilidad]]).

## analogy

Un documento compartido en línea (un objeto mutable) cambia para todos cuando alguien lo edita: si tu compañero lo toca, tú ves el cambio (dos nombres para el mismo objeto). Un PDF enviado por correo (un objeto inmutable) no cambia: para corregirlo hay que generar otro (`replace`), y el que ya enviaste sigue igual (el original no se toca).

## problem

Si dos partes del programa comparten un objeto que se puede cambiar, un cambio en una aparece en la otra sin aviso: el envío cambia de ciudad, y la dirección del cliente también. Y una función que modifica lo que recibe deja a quien la llamó con un dato distinto del que tenía, sin que nada lo diga.

## code:example

### Paso 1. Un objeto mutable compartido cambia para todos los que lo tienen

`Direccion` es una clase normal: sus atributos se pueden asignar después de crear el objeto.

```python
class Direccion:
    def __init__(self, ciudad, calle):
        self.ciudad = ciudad
        self.calle = calle

direccion_ana = Direccion("Medellín", "Calle 10")
envio = direccion_ana                 # el envío usa la dirección de Ana
envio.ciudad = "Cali"                 # este envío va a otra ciudad...
print(direccion_ana.ciudad)           # ...y la dirección de Ana cambió también
# Cali
```

Asignar no copia: `envio` y `direccion_ana` son dos nombres para el mismo objeto, así que el cambio se ve desde los dos. Es la [[mutabilidad]] que se explica en la pista Python, con sus copias. El caso típico en Python es el argumento por defecto mutable: una lista puesta como valor por defecto de un parámetro se crea una sola vez y la comparten todas las llamadas ([[default-mutable]]).

### Paso 2. Congelarla: `@dataclass(frozen=True)`

Una [[dataclass]] escribe el `__init__` por ti a partir de los campos que declaras ([[dataclasses-y-pydantic]]). Con `frozen=True` queda **congelada**: después de creada, ningún campo se puede asignar.

```python
from dataclasses import dataclass

@dataclass(frozen=True)               # congelada: sus campos no se asignan
class Direccion:
    ciudad: str
    calle: str

direccion_ana = Direccion("Medellín", "Calle 10")
direccion_ana.ciudad = "Cali"
# dataclasses.FrozenInstanceError: cannot assign to field 'ciudad'
```

El error llega en la línea que intenta el cambio, no después, en la parte del programa que se encuentra la ciudad equivocada.

### Paso 3. Para «cambiarla» se crea otra: `replace`

`replace`, del mismo módulo `dataclasses`, crea un objeto nuevo igual al que le pasas, con los campos que le pidas cambiados. El original no se toca:

```python
from dataclasses import replace

envio = replace(direccion_ana, ciudad="Cali")   # otro objeto, con otra ciudad
print(envio)
# Direccion(ciudad='Cali', calle='Calle 10')
print(direccion_ana)
# Direccion(ciudad='Medellín', calle='Calle 10')
```

Ahora el envío y la dirección de Ana son dos objetos distintos. La dataclass, además, escribe cómo se imprime el objeto: con su clase y sus campos.

### Paso 4. Lo que se gana: compartirla, compararla y usarla como clave

Como nadie puede cambiarla, la misma dirección se puede pasar a muchas partes del programa sin copiarla: ninguna verá un cambio que no hizo. Y una dataclass compara por valor, campo a campo:

```python
otra = Direccion("Medellín", "Calle 10")
print(otra == direccion_ana)                 # compara los campos
# True
print(otra is direccion_ana)                 # pero son dos objetos
# False
costos_de_envio = {direccion_ana: 8000}      # una dirección como clave
print(costos_de_envio[otra])
# 8000
```

Para ser clave de un diccionario, un objeto necesita un valor que lo identifique y que no cambie mientras exista: la documentación de Python llama **hashable** a un objeto así. Una dataclass congelada lo es, y por eso dos direcciones con los mismos campos encuentran el mismo valor.

### Paso 5. El límite: congelar no congela lo de dentro

`frozen=True` impide asignar los campos, pero si un campo guarda un objeto mutable, como una lista, ese objeto se sigue pudiendo cambiar:

```python
@dataclass(frozen=True)
class Direccion:
    ciudad: str
    calle: str
    notas: list                               # una lista: un objeto mutable

casa = Direccion("Medellín", "Calle 10", ["timbre 2"])
casa.notas.append("dejar en portería")       # no asigna el campo: cambia la lista
print(casa.notas)
# ['timbre 2', 'dejar en portería']
```

`append` no asigna `notas`: cambia la lista que ya estaba dentro. Para que nada cambie, el campo tiene que guardar algo inmutable, como una tupla (`("timbre 2",)`), que no tiene `append`. Lo de dentro se comparte igual que en una copia superficial ([[copia-superficial-y-profunda]]).

### Paso 6. En el proyecto: el precio de una línea no se vuelve a tocar

```python
# app/pedidos/models.py
class LineaPedido(SQLModel, table=True):
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int                      # el precio de ese día, copiado del producto

    pedido: Pedido = Relationship(back_populates="lineas")
```

Cuando `crear_pedido` guarda un pedido, copia en cada línea el precio que tiene el producto en ese momento, `precio_unitario=producto.precio` ([[proyecto-crear-pedido]]). Si mañana el café sube de precio, el pedido ya hecho sigue valiendo lo que valía: el precio de la línea es un dato que no debe cambiar después de creado. La tabla, en cambio, no lo impide: `LineaPedido` no está congelada, y cualquier código podría asignar `precio_unitario`. Es la tienda la que no lo hace: ningún código suyo vuelve a asignarlo.

## bad

```python
class Direccion:
    def __init__(self, ciudad, calle):
        self.ciudad = ciudad
        self.calle = calle

def normalizar(direccion):                     # cambia el objeto que le pasan
    direccion.ciudad = direccion.ciudad.upper()
    return direccion

direccion_ana = Direccion("Medellín", "Calle 10")
para_etiqueta = normalizar(direccion_ana)
print(direccion_ana.ciudad)                    # quien llamó ve su dato cambiado
# MEDELLÍN
```

`normalizar` solo debía preparar la ciudad en mayúsculas para la etiqueta del envío, y de paso cambió la dirección de Ana: es un efecto secundario. Se nota cuando otra parte del programa, que no llamó a `normalizar`, muestra la ciudad en mayúsculas.

## good

```python
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Direccion:
    ciudad: str
    calle: str

def normalizar(direccion):                     # devuelve una dirección nueva
    return replace(direccion, ciudad=direccion.ciudad.upper())

direccion_ana = Direccion("Medellín", "Calle 10")
para_etiqueta = normalizar(direccion_ana)
print(direccion_ana.ciudad, para_etiqueta.ciudad)
# Medellín MEDELLÍN
```

`normalizar` devuelve otra dirección y deja la de Ana como estaba. Y como `Direccion` está congelada, la versión que la cambiaba ya no se puede escribir: daría error al asignar.

## bridge:typescript

`readonly` en TypeScript impide asignar un campo, como `frozen=True`, y `as const` deja de solo lectura todos los campos de un objeto. Copiar con `{...direccion, ciudad: "Cali"}` es el `replace`: un objeto nuevo con un campo distinto. Igual que en Python, `readonly` no congela lo que hay dentro: a un arreglo guardado en un campo `readonly` se le puede seguir haciendo `push`.

## interview

Un objeto inmutable no cambia después de crearse: para «cambiarlo» creo otro. Por eso es seguro compartirlo, es más fácil razonar sobre él y no genera efectos secundarios. Con los mutables hay que cuidar las referencias compartidas: dos nombres para el mismo objeto ven los mismos cambios. En Python, una clase propia la hago inmutable con `@dataclass(frozen=True)` y la «cambio» con `dataclasses.replace`, sabiendo que congelar no congela lo de dentro, como una lista. Y el caso típico en Python es el argumento por defecto mutable, una lista que comparten todas las llamadas de una función.

## myths

- **"Con `frozen=True`, el objeto ya no puede cambiar de ninguna forma."** La documentación de Python dice que no se pueden crear objetos de verdad inmutables, y que `frozen=True` lo emula: impide asignar los campos. Lo que guarda un campo, como una lista, sigue cambiando (paso 5).
- **"Para «cambiar» un objeto congelado hay que copiar sus campos a mano."** `replace` crea el objeto nuevo con los campos que le pidas cambiados y copia los demás: `replace(direccion_ana, ciudad="Cali")`.
- **"Cualquier dataclass sirve como clave de un diccionario."** Una dataclass sin congelar compara por valor, pero sus campos pueden cambiar, así que no es hashable y Python no la deja ser clave: `{Direccion("Medellín", "Calle 10"): 8000}` da `TypeError: cannot use 'Direccion' as a dict key (unhashable type: 'Direccion')`. La congelada sí sirve.

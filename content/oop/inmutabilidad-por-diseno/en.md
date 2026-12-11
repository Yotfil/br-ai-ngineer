---
title: Immutability as a design decision
short: Immutability
summary: 'An immutable object does not change once created; to "change" it you create another. How to do it with a frozen dataclass, and the gains.'
concepts:
  inmutabilidad:
    name: immutability
    aliases:
      - inmutabilidad
      - objeto inmutable
      - immutable object
  dataclass-congelada:
    name: frozen dataclass
    aliases:
      - dataclass congelada
      - frozen=True
exercises:
  - type: choice
    prompt: What does this code print?
    items:
      - q: What does it print?
        code: |-
          from dataclasses import dataclass

          @dataclass(frozen=True)
          class Direccion:
              ciudad: str

          casa = Direccion("Medellín")
          try:
              casa.ciudad = "Cali"
          except Exception:
              print("could not")
          print(casa.ciudad)
        options:
          - Cali
          - could not and Medellín
          - could not and Cali
          - Medellín
        answer: 1
        why: 'Assigning a field of a frozen dataclass raises an error, so "could not" is printed, and the object stays as it was: the city is Medellín. To have an address in Cali you have to create another one, with `replace`.'
  - type: choice
    prompt: Quick question
    items:
      - q: A frozen dataclass has a `notas` field that is a list. What happens if you add a note to it with `append`?
        options:
          - It raises an error, because the object is frozen
          - 'It works: freezing prevents assigning the fields, but the list inside is still mutable'
          - It creates a new object with the note added
          - It works, but the note is lost when you read the field again
        answer: 1
        why: '`append` does not assign the `notas` field: it changes the list that is already inside, and a list is mutable. `frozen=True` only prevents assigning the field with `=`. For nothing to change, the field has to hold something immutable, like a tuple.'
---

## definition

An **immutable** object does not change after it is created: to "change" it you create another one, with the different data. Making your own object immutable is a design decision: it can be shared without fear, because nobody can change it; it is easier to know what its value is at each moment, and there are no **side effects**, changes that a function makes to data that is not its own. In Python, your own class is made immutable with `@dataclass(frozen=True)`.

Which Python types are mutable or immutable, and what happens when you assign or copy an object, is explained in the Python track ([[identidad-copias-mutabilidad]]).

## analogy

A shared online document (a mutable object) changes for everyone when someone edits it: if your coworker touches it, you see the change (two names for the same object). A PDF sent by email (an immutable object) does not change: to correct it you have to generate another one (`replace`), and the one you already sent stays the same (the original is not touched).

## problem

If two parts of the program share an object that can be changed, a change in one shows up in the other without warning: the shipment changes city, and the customer's address does too. And a function that modifies what it receives leaves whoever called it with different data from what they had, without anything saying so.

## code:example

### Step 1. A shared mutable object changes for everyone who has it

`Direccion` is a normal class: its attributes can be assigned after the object is created.

```python
class Direccion:
    def __init__(self, ciudad, calle):
        self.ciudad = ciudad
        self.calle = calle

direccion_ana = Direccion("Medellín", "Calle 10")
envio = direccion_ana                 # the shipment uses Ana's address
envio.ciudad = "Cali"                 # this shipment goes to another city...
print(direccion_ana.ciudad)           # ...and Ana's address changed too
# Cali
```

Assigning does not copy: `envio` and `direccion_ana` are two names for the same object, so the change is seen from both. This is the [[mutabilidad]] explained in the Python track, with its copies. The typical case in Python is the mutable default argument: a list used as the default value of a parameter is created only once and shared by all the calls ([[default-mutable]]).

### Step 2. Freezing it: `@dataclass(frozen=True)`

A [[dataclass]] writes the `__init__` for you from the fields you declare ([[dataclasses-y-pydantic]]). With `frozen=True` it is **frozen**: after it is created, no field can be assigned.

```python
from dataclasses import dataclass

@dataclass(frozen=True)               # frozen: its fields cannot be assigned
class Direccion:
    ciudad: str
    calle: str

direccion_ana = Direccion("Medellín", "Calle 10")
direccion_ana.ciudad = "Cali"
# dataclasses.FrozenInstanceError: cannot assign to field 'ciudad'
```

The error arrives on the line that tries the change, not later, in the part of the program that finds the wrong city.

### Step 3. To "change" it you create another: `replace`

`replace`, from the same `dataclasses` module, creates a new object equal to the one you pass it, with the fields you ask for changed. The original is not touched:

```python
from dataclasses import replace

envio = replace(direccion_ana, ciudad="Cali")   # another object, with another city
print(envio)
# Direccion(ciudad='Cali', calle='Calle 10')
print(direccion_ana)
# Direccion(ciudad='Medellín', calle='Calle 10')
```

Now the shipment and Ana's address are two different objects. The dataclass also writes how the object is printed: with its class and its fields.

### Step 4. What you gain: sharing it, comparing it and using it as a key

Since nobody can change it, the same address can be passed to many parts of the program without copying it: none of them will see a change it did not make. And a dataclass compares by value, field by field:

```python
otra = Direccion("Medellín", "Calle 10")
print(otra == direccion_ana)                 # compares the fields
# True
print(otra is direccion_ana)                 # but they are two objects
# False
costos_de_envio = {direccion_ana: 8000}      # an address as a key
print(costos_de_envio[otra])
# 8000
```

To be a dictionary key, an object needs a value that identifies it and does not change while it exists: Python's documentation calls such an object **hashable**. A frozen dataclass is, and that is why two addresses with the same fields find the same value.

### Step 5. The limit: freezing does not freeze what is inside

`frozen=True` prevents assigning the fields, but if a field holds a mutable object, like a list, that object can still be changed:

```python
@dataclass(frozen=True)
class Direccion:
    ciudad: str
    calle: str
    notas: list                               # a list: a mutable object

casa = Direccion("Medellín", "Calle 10", ["doorbell 2"])
casa.notas.append("leave at the front desk") # does not assign the field: changes the list
print(casa.notas)
# ['doorbell 2', 'leave at the front desk']
```

`append` does not assign `notas`: it changes the list that was already inside. For nothing to change, the field has to hold something immutable, like a tuple (`("doorbell 2",)`), which has no `append`. What is inside is shared just as in a shallow copy ([[copia-superficial-y-profunda]]).

### Step 6. In the project: the price of a line is never touched again

```python
# app/pedidos/models.py
class LineaPedido(SQLModel, table=True):
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int                      # the price of that day, copied from the product

    pedido: Pedido = Relationship(back_populates="lineas")
```

When `crear_pedido` saves an order, it copies into each line the price the product has at that moment, `precio_unitario=producto.precio` ([[proyecto-crear-pedido]]). If the coffee goes up in price tomorrow, the order already placed is still worth what it was worth: the price of the line is data that must not change after it is created. The table, however, does not prevent it: `LineaPedido` is not frozen, and any code could assign `precio_unitario`. It is the store that does not do it: none of its code ever assigns it again.

## bad

```python
class Direccion:
    def __init__(self, ciudad, calle):
        self.ciudad = ciudad
        self.calle = calle

def normalizar(direccion):                     # changes the object it is given
    direccion.ciudad = direccion.ciudad.upper()
    return direccion

direccion_ana = Direccion("Medellín", "Calle 10")
para_etiqueta = normalizar(direccion_ana)
print(direccion_ana.ciudad)                    # the caller sees their data changed
# MEDELLÍN
```

`normalizar` was only supposed to prepare the city in capitals for the shipping label, and along the way it changed Ana's address: it is a side effect. It shows up when another part of the program, which did not call `normalizar`, displays the city in capitals.

## good

```python
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Direccion:
    ciudad: str
    calle: str

def normalizar(direccion):                     # returns a new address
    return replace(direccion, ciudad=direccion.ciudad.upper())

direccion_ana = Direccion("Medellín", "Calle 10")
para_etiqueta = normalizar(direccion_ana)
print(direccion_ana.ciudad, para_etiqueta.ciudad)
# Medellín MEDELLÍN
```

`normalizar` returns another address and leaves Ana's as it was. And since `Direccion` is frozen, the version that changed it can no longer be written: it would raise an error on assignment.

## bridge:typescript

`readonly` in TypeScript prevents assigning a field, like `frozen=True`, and `as const` makes all the fields of an object read-only. Copying with `{...direccion, ciudad: "Cali"}` is the `replace`: a new object with a different field. As in Python, `readonly` does not freeze what is inside: an array stored in a `readonly` field can still be given a `push`.

## interview

An immutable object does not change after it is created: to "change" it I create another. That is why it is safe to share, easier to reason about, and it produces no side effects. With mutable ones you have to be careful with shared references: two names for the same object see the same changes. In Python, I make my own class immutable with `@dataclass(frozen=True)` and "change" it with `dataclasses.replace`, knowing that freezing does not freeze what is inside, like a list. And the typical case in Python is the mutable default argument, a list that all the calls of a function share.

## myths

- **"With `frozen=True`, the object can no longer change in any way."** Python's documentation says that truly immutable objects cannot be created, and that `frozen=True` emulates it: it prevents assigning the fields. What a field holds, like a list, can still change (step 5).
- **"To 'change' a frozen object you have to copy its fields by hand."** `replace` creates the new object with the fields you ask to change and copies the rest: `replace(direccion_ana, ciudad="Cali")`.
- **"Any dataclass works as a dictionary key."** A dataclass that is not frozen compares by value, but its fields can change, so it is not hashable and Python does not let it be a key: `{Direccion("Medellín", "Calle 10"): 8000}` gives `TypeError: cannot use 'Direccion' as a dict key (unhashable type: 'Direccion')`. The frozen one does work.

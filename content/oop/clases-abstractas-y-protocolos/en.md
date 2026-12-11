---
title: "Abstract class vs. interface: ABC and Protocol"
short: Abstract classes & protocols
summary: An abstract class brings shared code and leaves gaps for each child; a protocol is just the contract, met by anything with its methods.
concepts:
  clase-abstracta:
    name: abstract class
    aliases:
      - clase abstracta
      - ABC
      - abstractmethod
  protocol:
    name: Protocol
    aliases:
      - interfaz
      - interface
      - tipado estructural
      - structural typing
exercises:
  - type: classify
    prompt: Which would you use?
    categories:
      - Abstract class (ABC)
      - Interface (Protocol)
    items:
      - text: All the reports share the header and the footer; only the body changes.
        category: Abstract class (ABC)
        why: 'There is shared code worth inheriting: the abstract class writes it once and each child writes only its body.'
      - text: You want to store any object that has an `exportar` method, no matter what family it belongs to.
        category: Interface (Protocol)
        why: 'You only care about the capability, not the parentage: a protocol asks for the method and does not force anyone to inherit.'
      - text: A class has to meet two contracts at once, being exportable and being printable.
        category: Interface (Protocol)
        why: 'A class can meet many protocols at once; inheriting from several classes is more problematic, and in Java and C# it is not even possible.'
      - text: The children have to share data, like a number and a creation date, and a common constructor.
        category: Abstract class (ABC)
        why: 'Shared data and code: only a class you inherit from gives you that. A protocol brings no code or data.'
      - text: You want to accept a class from a library you cannot modify, as long as it has the method you need.
        category: Interface (Protocol)
        why: 'You cannot make that class inherit from your abstract class, but you do not need to: a protocol only checks that the object has the requested shape.'
  - type: choice
    prompt: Quick question
    items:
      - q: What is the key difference between `ABC` and `Protocol` in Python?
        options:
          - Protocol can be instantiated and ABC cannot
          - ABC requires inheriting and can bring code; Protocol only checks the shape
          - They are synonyms
        answer: 1
        why: '`ABC` is nominal typing: the class has to inherit from it, and in return it receives its shared code. `Protocol` is structural typing: it is enough that the object has the methods. And neither of them can be instantiated.'
---

## definition

An **abstract class** writes the code its children share and leaves gaps, methods that each child has to write; you cannot create an object from it, only from its children, like a report that brings the header and leaves the body for each type of report. A **protocol**, what other languages call an **interface**, is just the contract: the list of methods an object has to have, without their code, and any class that has them meets it, even if it does not inherit from it.

In Python, the first is written with `ABC` and the second with `Protocol`. To follow the topic you need to know what inheriting is ([[herencia]]).

## analogy

A house in rough construction (the abstract class) already comes with the structure and the plumbing (the shared code), and each owner does the finishing (the methods each child writes); nobody lives in the rough construction (it cannot be instantiated). The plug standard (the protocol) comes with nothing built: it only requires the shape of the prong (the methods), and any appliance that has it fits, whatever brand it is (it meets it without inheriting from anything).

## problem

Without a contract, a function that saves documents receives anything and nothing says what it needs: whoever passes it an object without the method finds out when the program fails. And without an abstract class, each report copies the header, or inherits from a normal class whose gap only warns when someone calls it, with the program already running.

## code:example

### Step 1. An abstract class brings the shared code and leaves a gap for each child

An abstract class is meant to be inherited from. In Python you do it by inheriting from `ABC`, from the `abc` module, and marking with `@abstractmethod`, a [[decorador]], each method the children have to write. The three dots, `...`, are an empty body: the abstract method does nothing, it only marks the gap.

```python
from abc import ABC, abstractmethod

class Reporte(ABC):                     # abstract: inherits from ABC
    def generar(self):                  # shared code for all the children
        return self.cabecera() + self.cuerpo()

    def cabecera(self):
        return "Online Store\n"

    @abstractmethod
    def cuerpo(self): ...               # the gap: each child writes it

class ReporteVentas(Reporte):
    def cuerpo(self):                   # fills the gap
        return "Monthly sales"
```

```python
print(ReporteVentas().generar())
# Online Store
# Monthly sales
```

`generar` and `cabecera` are written only once, in `Reporte`, and `ReporteVentas` only writes its `cuerpo`. When `generar` calls `self.cuerpo()`, Python uses the child's.

### Step 2. You cannot create an object from an abstract class

Creating an object of a class is also called **instantiating** it. An abstract class cannot be instantiated: the object would have a gap left unfilled.

```python
Reporte()
# TypeError: Can't instantiate abstract class Reporte without an implementation for abstract method 'cuerpo'
```

Neither can a child that forgets to fill it, and the error says which method is missing:

```python
class ReporteClientes(Reporte):         # forgets to write cuerpo
    pass

ReporteClientes()
# TypeError: Can't instantiate abstract class ReporteClientes without an implementation for abstract method 'cuerpo'
```

The omission is discovered when the object is created, the first time someone tries the class, and not later, when the method is called.

### Step 3. A protocol is just the contract

A **protocol** says which methods an object has to have, without writing their code. In Python it is a class that inherits from `Protocol`, from the `typing` module, with the contract's methods and their empty body:

```python
from typing import Protocol

class Exportable(Protocol):             # the contract: having exportar
    def exportar(self) -> str: ...

class Factura:                          # inherits from nobody
    def exportar(self) -> str:
        return "factura.pdf"

def guardar(documento: Exportable):     # asks for something that meets the contract
    print(documento.exportar())

guardar(Factura())
# factura.pdf
```

`documento: Exportable` is a type annotation: it says what `guardar` expects. `Factura` does not inherit from `Exportable` and still meets it, because it has `exportar` with the shape it asks for. That is called **structural typing**: the shape of the object counts, not which class it inherits from. It is the duck typing of [[polimorfismo]], written as a contract. A protocol cannot be instantiated either:

```python
Exportable()
# TypeError: Protocols cannot be instantiated
```

### Step 4. Python does not check the contract when calling: a type tool does

Python does not check the annotation `documento: Exportable` when `guardar` is called. A type tool like mypy checks it, before running, reading the annotations ([[type-hints]]) and warning you if you pass `guardar` an object without `exportar`. If nobody runs it, the program starts anyway, and the failure comes when the method is used:

```python
class Cupon:                            # has no exportar
    pass

guardar(Cupon())                        # Python does not check the annotation
# AttributeError: 'Cupon' object has no attribute 'exportar'
```

That is the difference with the abstract class: `ReporteClientes()` failed when it was created, because Python itself checks `ABC`; with a protocol, nobody checks it when running, and the error appears inside `guardar`, as in duck typing.

### Step 5. Which one to choose: "is a" or "can do"

Both say what a class must have, and they can be used together: `ReporteVentas` is a `Reporte` and, in addition, can be exported.

```python
class ReporteVentas(Reporte):           # is a Reporte: inherits generar
    def cuerpo(self):
        return "Monthly sales"

    def exportar(self) -> str:          # and can be exported: meets Exportable
        return "ventas.pdf"

guardar(ReporteVentas())
# ventas.pdf
```

An abstract class fits when the children are from the same family, with an "is a" relation, and share code or data: a sales report is a report. It requires inheriting from it, and that is called **nominal typing**: which class the object inherits from counts. A protocol fits when only a capability matters, "can do", in classes that have no relation to each other, or to accept a class from a library you cannot modify: you cannot make it inherit from your abstract class, but if it has the method, it meets the protocol. A class can meet many protocols at once. In Java and C#, by contrast, it can inherit from only one class, and it only meets an interface if it declares it: in Java, with `implements`; in C#, by naming it after the colon in its declaration.

### Step 6. If the store did it: the payment gateway behind a contract {fuera}

This is how the store's payment gateway would look behind a protocol, with two classes that meet it: a real one and a fake one for tests, which charges nothing.

```python
class Pasarela(Protocol):                     # the contract of any gateway
    def cobrar(self, pedido_id: int, monto: int) -> bool: ...

class PasarelaReal:                           # the gateway call would go here
    def cobrar(self, pedido_id: int, monto: int) -> bool:
        print(f"charging {monto} for order {pedido_id}")
        return True

class PasarelaFalsa:                          # for tests: charges nothing
    def __init__(self, aprobar: bool):
        self.aprobar = aprobar                # the test decides the answer

    def cobrar(self, pedido_id: int, monto: int) -> bool:
        return self.aprobar
```

```python
def pagar(pasarela: Pasarela, pedido_id: int, monto: int) -> str:
    if pasarela.cobrar(pedido_id, monto):     # does not know which gateway it is
        return "paid"
    return "rejected"

print(pagar(PasarelaReal(), 1201, 63000))
# charging 63000 for order 1201
# paid
print(pagar(PasarelaFalsa(aprobar=False), 1201, 63000))
# rejected
```

`pagar` is the same in production and in tests: only the object it receives changes. The store does not do it this way: `cobrar` is a function in `app/pagos/service.py`, whose inside is not shown, and the store does not name any gateway. That is why this topic has no project step: the store defines no abstract classes or protocols.

## bad

```python
class Reporte:                          # "abstract" by hand, without ABC
    def generar(self):
        return "Online Store\n" + self.cuerpo()

    def cuerpo(self):
        raise NotImplementedError       # the gap: it only warns when called

class Resumen(Reporte):                 # forgets to write cuerpo
    pass

reporte = Resumen()                     # it is created without error
reporte.generar()
# NotImplementedError
```

The object is created with no problem, and the omission appears later, when someone calls `generar`: maybe with the program already in production and far from where the class was written.

## good

```python
from abc import ABC, abstractmethod

class Reporte(ABC):
    def generar(self):
        return "Online Store\n" + self.cuerpo()

    @abstractmethod
    def cuerpo(self): ...               # the gap, marked as abstract

class Resumen(Reporte):                 # forgets to write cuerpo
    pass

reporte = Resumen()                     # it never gets created
# TypeError: Can't instantiate abstract class Resumen without an implementation for abstract method 'cuerpo'
```

With `ABC` and `@abstractmethod`, the same omission is discovered when the object is created, and the message says which method is missing.

## bridge:typescript

`Protocol` works like a TypeScript `interface`: if the object has the requested methods, it meets it, without declaring `implements`. `abstract class` is the `ABC`: it brings code, marks with `abstract` the methods each child writes, and cannot be instantiated. The difference that confuses the most: TypeScript checks the contract at compile time and gives an error if it is not met; Python never checks it by itself, only if you run a type tool like mypy.

## interview

An abstract class and an interface define what a class must have, but the abstract one also brings code and state. I use an abstract class when the children are from the same family, with an "is a" relation, and share code or state; it cannot be instantiated, and in Python it is written with `ABC` and `@abstractmethod`. I use an interface when I only need to guarantee a capability in classes with no relation to each other; in Python it is `typing.Protocol`. `ABC` requires inheriting, which is nominal typing, and `Protocol` only checks the shape, which is structural typing: that is why it works for accepting a class from a library I cannot modify. A class can meet many interfaces, but in Java and C# it inherits from only one class and has to declare the interfaces it meets; in Python and TypeScript it does not need to.

## myths

- **"If the class does not inherit from the protocol, it does not meet it."** It meets it if it has its methods with the requested shape: `Factura` does not inherit from `Exportable`, and `guardar(Factura())` works. That is structural typing: the shape of the object counts, not its parentage.
- **"A method that raises `NotImplementedError` already makes the class abstract."** The class can be instantiated anyway, and a child that forgets the method is created without error: the failure comes when it is called. Only `ABC` with `@abstractmethod` prevents creating the object.
- **"Python checks that what I pass meets the protocol."** It does not check it when calling: `guardar(Cupon())` runs and fails inside, when using `exportar`. A type tool checks it, before running. Asking it with `isinstance(objeto, Exportable)` does not work either: it gives `TypeError`, because it only works with a protocol marked with `@runtime_checkable`, and even then it only looks that the method exists, not what it receives or returns.

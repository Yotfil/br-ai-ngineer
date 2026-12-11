---
title: Polymorphism and duck typing
short: Polymorphism
summary: Objects of different classes answer the same call, each in its own way; in Python having the method is enough, and there is no overloading.
concepts:
  duck-typing:
    name: duck typing
    aliases:
      - tipado de pato
  sobrecarga:
    name: overloading
    aliases:
      - sobrecarga
      - overload
      - singledispatch
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: 'A child class redefines a method it inherited, with the same name and the same parameters. That is:'
        options:
          - Overloading
          - Overriding
          - Duck typing
        answer: 1
        why: 'It is overriding: the child redefines the method, and Python chooses at run time according to the object''s real class. Overloading is several methods with the same name and different parameters in the same class.'
      - q: In Python you define two methods with the same name and a different number of parameters in the same class. What happens?
        options:
          - Python picks one or the other according to the arguments
          - It gives an error when defining the class
          - The second one replaces the first
        answer: 2
        why: 'Python has no overloading: the second definition replaces the first, and the class is defined without error. The failure comes when calling with the arguments of the method that disappeared, like `sumar(1, 2)`.'
---

## definition

**Polymorphism** is being able to treat objects of different classes in the same way: the code always calls the same method, and each object answers with its own. A checkout, for example, calls `procesar` without asking whether the payment is by card, by transfer or cash on delivery. That way, accepting a new payment method means writing one more class, without touching the code that already works. In Python, it is enough for the objects to have that method, even if they share nothing else: this is called duck typing.

## analogy

At a store's checkout, the cashier always does the same thing: asks for the total to be charged (the same call, `procesar`). If you pay by card, by transfer or in cash on receipt, each payment method settles the payment in its own way (each class, with its own version of the method). When the store accepts a new payment method, the cashier does not change the routine (a new class, and the code that calls is not touched).

## problem

Without polymorphism, the code that charges asks for the type of payment with an `if` for each payment method. Every new payment method forces you to open that function and add another branch, and the same in every function that also asks for the type; forgetting just one is enough for that payment method to fail, sometimes without giving any error.

## code:example

### Step 1. Without polymorphism: an `if` for each payment method

```python
def checkout(tipo, monto):
    if tipo == "tarjeta":
        return "card: charged " + str(monto)
    elif tipo == "transferencia":
        return "transfer: awaiting " + str(monto)
    elif tipo == "contra_entrega":
        return "cash on delivery: paid on receipt"
    # every new payment method forces you to open and edit this function

print(checkout("tarjeta", 63000))
# card: charged 63000
print(checkout("puntos", 25000))         # a method the function does not know
# None
```

`checkout` knows about all the payment methods, and each new one is another branch. If one arrives that has no branch, like points, the function ends without reaching any `return` and returns `None`: there is no error, and the payment is silently lost.

### Step 2. With polymorphism: each payment method is a class with the same method

```python
class Tarjeta:
    def procesar(self, monto):
        return "card: charged " + str(monto)

class Transferencia:
    def procesar(self, monto):
        return "transfer: awaiting " + str(monto)

class ContraEntrega:
    def procesar(self, monto):
        return "cash on delivery: paid on receipt"

def checkout(pago, monto):
    return pago.procesar(monto)          # it does not ask what type it is
```

Each payment method is a class with a method of the same name, `procesar`, and each one settles it in its own way. `checkout` receives the object and always calls the same way:

```python
for pago in [Tarjeta(), Transferencia(), ContraEntrega()]:
    print(checkout(pago, 63000))
# card: charged 63000
# transfer: awaiting 63000
# cash on delivery: paid on receipt
```

The same line, `pago.procesar(monto)`, does three different things depending on the object that arrives. That is **polymorphism**: the code that calls does not ask the type, and each object answers with its version of the method.

### Step 3. A new payment method is a new class: `checkout` does not change

```python
class Puntos:                            # a new payment method: one more class
    def procesar(self, monto):
        return "points: deducted " + str(monto)

print(checkout(Puntos(), 25000))         # checkout did not change
# points: deducted 25000
```

To accept points you write a class; `checkout` and the other three methods are not touched. A case is added without modifying the code that already works, which is what the [[abierto-cerrado]] principle asks for, one of those of [[solid]], later in the track. The same happens with interchangeable providers, like several email services behind the same method, with a real repository and a test one, or with a report that is exported to different formats.

### Step 4. Duck typing: no common parent is needed, having the method is enough

`Tarjeta`, `Transferencia` and `ContraEntrega` do not inherit from anything in common: `checkout` only needs the object to have `procesar`. This is called **duck typing**, from the saying "If it looks like a duck and quacks like a duck, it must be a duck.": Python does not look at the object's type, it just uses the method. If the object does not have it, the error comes when calling it:

```python
class Regalo:                            # it has no procesar
    pass

checkout(Regalo(), 0)
# AttributeError: 'Regalo' object has no attribute 'procesar'
```

There are two paths to polymorphism. By inheritance, when the classes share a parent and each child overrides its method ([[herencia]]). And by interface, when they just fulfill the same contract, the list of methods they have to have, as here. That contract can be written with `Protocol`, from `typing`, which has its own topic later in the track ([[clases-abstractas-y-protocolos]]).

### Step 5. Python has no overloading: the second definition replaces the first

In languages like Java, a class can have several methods with the same name and different parameters: this is **overloading**, and the compiler chooses which one to call according to the arguments. In Python it does not exist:

```python
class Calculadora:
    def sumar(self, a, b):
        return a + b

    def sumar(self, a, b, c):            # replaces the previous one: they do not coexist
        return a + b + c

Calculadora().sumar(1, 2)
# TypeError: Calculadora.sumar() missing 1 required positional argument: 'c'
```

The second definition of `sumar` replaces the first without warning, and calling it with two arguments fails. To accept different numbers of arguments you use a default value or `*args` ([[funciones-y-parametros]]):

```python
class Calculadora:
    def sumar(self, a, b, c=0):          # c is optional: works with two or with three
        return a + b + c

    def sumar_todos(self, *numeros):     # *numeros receives as many as you pass
        return sum(numeros)

calc = Calculadora()
print(calc.sumar(1, 2), calc.sumar(1, 2, 3), calc.sumar_todos(1, 2, 3, 4))
# 3 6 10
```

To do different things depending on the type of the argument, the standard library has `functools.singledispatch`, which chooses which function to run according to the type of the first argument. Overloading must not be confused with [[sobrescritura]]: that one belongs to a child class, which redefines a method of its parent, and is decided at run time, according to the object's real class.

### Step 6. In the project: the same session, against PostgreSQL or against SQLite

The store's endpoints query the database with `session.exec(...)`. In production, the session talks to PostgreSQL; in the tests, to an SQLite database that is created in memory for each test:

```python
# tests/conftest.py
import pytest
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

@pytest.fixture
def session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False},
                           poolclass=StaticPool)   # in-memory SQLite, new for each test
    SQLModel.metadata.create_all(engine)           # the tables, no migrations: starts empty
    with Session(engine) as session:
        yield session                              # the test uses it; at the end, the with closes it
```

The session asks for its connections from the *engine* it was created with, the object that opens the connections. Each engine carries a **dialect**, the SQLAlchemy object that knows how to talk to one kind of database: the store's, created in `app/db.py` with its address `postgresql+psycopg://...`, carries the PostgreSQL one, and this one, the SQLite one. That is why the endpoints write the same call in both cases, and the object underneath answers in its own way. How the tests swap the endpoints' session for this one is explained in the Python track ([[pytest-y-testclient]]).

## bad

```python
class Tarjeta:
    pass

class Puntos:
    pass

def checkout(pago, monto):
    if isinstance(pago, Tarjeta):        # it asks the class, one by one
        return "card: charged " + str(monto)
    raise ValueError("unknown payment method")

print(checkout(Puntos(), 25000))
# ValueError: unknown payment method
```

`checkout` asks which class each object is with `isinstance`, and only knows the ones written in it: `Puntos` exists, but paying with points fails until someone adds another branch. It shows every time a payment method is added and this function is forgotten.

## good

```python
class Tarjeta:
    def procesar(self, monto):
        return "card: charged " + str(monto)

class Puntos:
    def procesar(self, monto):
        return "points: deducted " + str(monto)

def checkout(pago, monto):
    return pago.procesar(monto)          # each object answers in its own way

print(checkout(Puntos(), 25000))
# points: deducted 25000
```

`checkout` asks nothing: it calls `procesar`, and each object knows what to do. A new payment method is one more class, and `checkout` does not change.

## bridge:typescript

TypeScript does not have real overloading either: its *overloads* are several signatures, that is, several parameter lists with their types, written on top of a single function with a single body, and the handbook says that the signature of that implementation cannot be called directly. Python's duck typing is similar to TypeScript's structural typing, where an object fulfills an `interface` if it has its members, even if it does not declare it. The difference that confuses the most is when it is checked: TypeScript checks it at compile time; Python checks nothing beforehand, and the error comes at run time, when calling the missing method.

## interview

Polymorphism is treating objects of different types through the same interface, with each one answering with its own implementation: in a checkout I call `pago.procesar(monto)` without knowing whether it is a card or a transfer. The advantage is that I add a payment method by creating a class, without modifying the code that already works. It is reached by inheritance, when the classes share a parent and override its method, or by interface, when they just fulfill the same contract; in Python having the method is enough, and that is duck typing. Overloading, several methods with the same name and different parameters that the compiler chooses according to the arguments, is not overriding, which belongs to a child and is decided at run time; Python has no overloading, and I use default values, `*args` or `functools.singledispatch`. I see it in interchangeable providers, in the production database versus the test one, or in exporters to different formats.

## myths

- **"Python chooses between two methods with the same name according to how many arguments you pass."** There is no overloading: the second definition replaces the first, without warning. With two arguments, `sumar` fails, because the method that remained asks for three.
- **"For there to be polymorphism, the classes have to inherit from a common parent."** It is one of the two paths. In Python it is enough for each object to have the method that is called: `Tarjeta`, `Transferencia` and `ContraEntrega` do not inherit from anything in common, and `checkout` works with all three.
- **"If an object does not have the method, Python warns when it is passed to the function."** Python checks nothing on receiving it: `checkout(Regalo(), 0)` starts running, and the error comes on the line that calls `procesar`. If that line is at the end of a long function, everything before it has already run.

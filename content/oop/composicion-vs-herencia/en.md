---
title: Composition vs. inheritance
summary: 'Inheritance says "is a" and composition says "has a". Why it pays to build an object from parts, and when to inherit.'
concepts:
  composicion:
    name: composition
    aliases:
      - composición
      - tiene un
      - has-a
      - es un
      - is-a
exercises:
  - type: classify
    prompt: '"Is a" or "has a"?'
    categories:
      - '"Is a": inheritance'
      - '"Has a": composition'
    items:
      - text: A car and its engine
        category: '"Has a": composition'
        why: 'A car has an engine, and you can change it without changing the car.'
      - text: '`EnvioExpress` and `Envio`'
        category: '"Is a": inheritance'
        why: 'An express shipment is a shipment, always, and it can take its place in any code that expects an `Envio`.'
      - text: A cart and its shipping address
        category: '"Has a": composition'
        why: 'The cart has an address; it is not an address, and the address is not a cart.'
      - text: '`ServicioDeFacturas` and the repository where it stores its invoices'
        category: '"Has a": composition'
        why: 'The service uses a repository that it receives from outside, and in a test it can receive another one.'
      - text: A stack built on top of a list
        category: '"Has a": composition'
        why: 'If it inherited from `list`, the stack would come with `insert` and `sort`, which break it. Better to keep the list inside.'
      - text: Employee and person, in a system where a person can be an employee and a customer at the same time
        category: '"Has a": composition'
        why: 'Roles change and combine: the person has roles. Inheriting would tie it to just one.'
  - type: choice
    prompt: Quick question
    items:
      - q: What is the main reason to prefer composition over inheritance?
        options:
          - It uses less memory
          - Less coupling and interchangeable parts
          - It avoids writing constructors
        answer: 1
        why: 'A part depends only on the contract, so a change in another class does not break it, and it can be swapped for another one, even while the program is running or for a fake one in a test.'
---

## definition

**Inheritance** says "is a": an express shipment is a shipment, and that is why it inherits everything from it. **Composition** says "has a": an object keeps other objects inside, its parts, and hands part of the work to them, like a notifier that has sending channels. Composing is preferred, because the parts are swapped and combined without writing a new class, and you inherit only when the "is a" is true and stable.

To follow the topic you need to know what inheriting is ([[herencia]]).

## analogy

Inheriting is like a tattoo (the parent class stays fixed from the moment you write the child); composing is like a jacket (the part the object keeps), which you change when the weather changes (it is swapped while the program is running). A desktop computer has a graphics card (has a), and you can replace it without changing computers.

## problem

If each way of notifying is a child class, notifying by email and by SMS at the same time forces you to write another class, and with each new channel the combinations multiply: with five channels it is already 31 classes. And a change in the parent class reaches all its children, whether they need it or not.

## code:example

### Step 1. With inheritance, each combination is another class

A notifier notifies a customer through one or several channels. With inheritance, `Notificador` is an abstract class ([[clases-abstractas-y-protocolos]]) and each channel is a child:

```python
from abc import ABC, abstractmethod

class Notificador(ABC):
    @abstractmethod
    def enviar(self, mensaje): ...

class NotificadorEmail(Notificador):
    def enviar(self, mensaje):
        print("email:", mensaje)

class NotificadorSms(Notificador):
    def enviar(self, mensaje):
        print("sms:", mensaje)
```

If a customer wants both channels at once, a third child is needed, which copies the code of the other two:

```python
class NotificadorEmailSms(Notificador):      # email and SMS at once: another class
    def enviar(self, mensaje):
        print("email:", mensaje)             # copied from NotificadorEmail
        print("sms:", mensaje)               # copied from NotificadorSms

NotificadorEmailSms().enviar("payment received")
# email: payment received
# sms: payment received
```

### Step 2. With composition, the notifier has channels and hands the work to them

With composition, each channel is a part that knows how to send, and the notifier **has** a list of parts: it does not inherit from them. When asked to send, it hands the work to each part; this is called **delegating**.

```python
class Email:                             # one part: sends by email
    def enviar(self, mensaje):
        print("email:", mensaje)

class Sms:                               # another part: sends by SMS
    def enviar(self, mensaje):
        print("sms:", mensaje)

class Notificador:
    def __init__(self, canales):
        self.canales = canales           # HAS channels: keeps them inside

    def enviar(self, mensaje):
        for canal in self.canales:       # delegates to each one
            canal.enviar(mensaje)
```

```python
Notificador([Email(), Sms()]).enviar("payment received")
# email: payment received
# sms: payment received
```

The same result as step 1, without a class for the combination and without copied code.

### Step 3. Another combination is another list, not another class

A new channel is a new part, and each combination is just another list:

```python
class Push:                                    # one more channel
    def enviar(self, mensaje):
        print("push:", mensaje)

solo_sms = Notificador([Sms()])
todos = Notificador([Email(), Sms(), Push()])  # another combination: another list
solo_sms.enviar("payment received")
# sms: payment received
todos.enviar("payment received")
# email: payment received
# sms: payment received
# push: payment received
```

With three channels there are seven combinations: each channel alone (three), two at a time (three) and all three together (one). With inheritance there are seven child classes, one per combination, with copied code; with composition, four classes: `Notificador` and one per channel. With five channels it would be 31 versus six. This growth is called the **subclass explosion**.

### Step 4. A part is swapped while the program is running, and in a test a fake one is passed

An object made with inheritance stays as its class forever: a `NotificadorEmail` does not start sending SMS. A composed object changes parts while the program runs:

```python
notificador = Notificador([Email()])
notificador.canales.append(Push())             # the customer turns on push: one more part
notificador.enviar("payment received")
# email: payment received
# push: payment received
```

And in a test it is given a fake part, which stores the messages instead of sending them:

```python
class CanalFalso:                              # for tests: sends nothing
    def __init__(self):
        self.enviados = []

    def enviar(self, mensaje):
        self.enviados.append(mensaje)

falso = CanalFalso()
Notificador([falso]).enviar("payment received")
print(falso.enviados)                          # the test checks what would have been sent
# ['payment received']
```

With inheritance, testing a notifier drags in everything from its parent, and each child really sends. Receiving the parts from outside, as `Notificador` receives its channels here, is what dependency injection does: a `ServicioDeFacturas` receives the repository where it stores its invoices, instead of creating it itself. It is explained, with its example, in a later topic of the track ([[inyeccion-de-dependencias]]).

### Step 5. When to inherit: when the "is a" is true and stable

Inheriting ties the child to its parent: a change in the parent class reaches all its children, and can break them. That dependency between classes, where changing one forces you to change another, is [[acoplamiento]], which is explained, with its example, in a later topic of the track. A part, on the other hand, depends only on the contract: `Notificador` only needs each channel to have `enviar`. And a hierarchy of three levels, the child of a child of a class, is already hard to follow. That is why you inherit only when the relation is "is a" and always will be: an `EnvioExpress` is an `Envio` ([[herencia]]). Roles that change and combine are composed:

```python
class Persona:
    def __init__(self, nombre, roles):
        self.nombre = nombre
        self.roles = roles                 # HAS roles: they change and combine

luis = Persona("Luis", ["customer"])
luis.roles.append("employee")              # starts working: still the same person
print(luis.nombre, luis.roles)
# Luis ['customer', 'employee']
```

If "employee" and "customer" were child classes of `Persona`, someone who is both would need a third class, and ceasing to be an employee would force you to create another object.

### Step 6. In the project: an order has lines

The store's tables inherit from `SQLModel`, from the library ([[sqlmodel]]): that is the inheritance the store uses. Between themselves, on the other hand, they compose:

```python
# app/pedidos/models.py
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")
    estado: str
    creado_en: datetime = Field(default_factory=ahora)

    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")   # has lines
```

`pedido.lineas` is the list of an order's lines, each with its product, its quantity and its price ([[orm-y-sesiones]]). An order **has** lines: it does not inherit from `LineaPedido`, nor `LineaPedido` from `Pedido`, because an order is not a line. The payment endpoint uses it, for example: `calcular_total(pedido.lineas)` adds up the lines of the order that is about to be charged.

## bad

```python
class Pila(list):                       # inherits EVERYTHING from list
    def apilar(self, elemento):
        self.append(elemento)

    def desapilar(self):                # takes out the last one that went in
        return self.pop()

pila = Pila()
pila.apilar("taza")
pila.apilar("café")                     # the last one in
pila.sort()                             # inherited from list: reorders the stack
print(pila.desapilar())
# taza
```

A stack is a list where you only put in and take out at the end: the last one that went in comes out first. This one inherits from `list` and also comes with `sort` and `insert`, which break it: after the `sort`, `taza` comes out, and the last one in was `café`.

## good

```python
class Pila:                             # HAS a list; it IS NOT a list
    def __init__(self):
        self._items = []

    def apilar(self, elemento):
        self._items.append(elemento)

    def desapilar(self):
        return self._items.pop()

pila = Pila()
pila.apilar("taza")
pila.sort()
# AttributeError: 'Pila' object has no attribute 'sort'
```

The list stays inside and the stack only offers what a stack does: `sort` and `insert` do not exist, and `desapilar` always returns the last one in.

## bridge:typescript

In TypeScript it is the same: `class EnvioExpress extends Envio` is "is a", and a `Notificador` that receives its channels in the constructor and keeps them in a field is "has a". The syntax changes, not the rule: there too you inherit only when the "is a" is true and stable, and everything else is composed.

## interview

Inheritance says "is a" and composition says "has a": an object keeps inside the parts that make up some of its work and delegates to them. I use inheritance only when there is a real and stable "is a" relation; in all other cases I compose. Composition has less coupling, because a part depends only on the contract, whereas a change in a parent class can break all its children. Also, parts are swapped while the program is running, in a test a fake one is passed, and deep hierarchies and the subclass explosion, where each combination is another class, are avoided. Roles that change and combine, like a person who is an employee and a customer at the same time, are also composed.

## myths

- **"With composition you have to write more classes."** It is the other way around as soon as the parts combine: with three channels it is four classes versus seven children, and with five, six versus 31.
- **"If a Python class already does almost everything I need, I inherit from it."** The child also receives what it should not have: a `Pila` that inherits from `list` comes with `sort` and `insert`, and with them anyone can scramble it. If you only want to use what another class does, keep an object of it inside.
- **"A person who is both an employee and a customer is modeled with two child classes of `Persona`."** Roles change and combine: with inheritance, being both would need another class, and ceasing to be an employee, another object. With composition, the person has a list of roles, and changing it does not change who they are.

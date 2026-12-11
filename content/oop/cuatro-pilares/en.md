---
title: The four pillars of OOP
short: The four pillars
summary: Encapsulation, abstraction, inheritance and polymorphism together in one example, with the problem each one solves.
concepts:
  pilares-de-la-poo:
    name: pillars of OOP
    aliases:
      - pilares de la POO
      - cuatro pilares
      - four pillars
exercises:
  - type: classify
    prompt: Which pillar is it?
    categories:
      - Encapsulation
      - Abstraction
      - Inheritance
      - Polymorphism
    items:
      - text: An account's balance is for internal use, and it only changes through one method that deposits and another that withdraws.
        category: Encapsulation
        why: 'You protect the state behind methods that validate: nobody leaves the account with an impossible balance.'
      - text: You call a function that sends an email without knowing how it connects to the mail server or how it retries.
        category: Abstraction
        why: 'You see the what, sending the email, and the how is hidden from you.'
      - text: An administrator user class takes everything from the user class and adds permissions to it.
        category: Inheritance
        why: 'One class takes what another has and adds its own, with an "is a" relation: an administrator is a user.'
      - text: You go through a list of shapes and ask each one for its area; each shape calculates it in its own way.
        category: Polymorphism
        why: 'The same call for all of them, and each object answers with its own version according to its class.'
      - text: A setter rejects a negative age before saving it.
        category: Encapsulation
        why: 'The object defends its own rules: the data only changes through a method that enforces them.'
      - text: You switch card payment for points payment, and the checkout keeps working without touching it.
        category: Polymorphism
        why: 'The checkout calls the same method on both objects, and each one charges in its own way.'
      - text: '`httpx` gives you a method, `get`, to request a page, and it takes care of the connection itself.'
        category: Abstraction
        why: 'A simple way to use something complex: you call `get` and you do not need to know how the connection is opened and closed.'
---

## definition

Object-oriented programming rests on four ideas, called its four **pillars**. Each one solves a different problem:

- **Encapsulation**: protects an object's data by letting it change only through its methods; without it, anyone can leave the object in an impossible state, like a shipment with a negative weight.
- **Abstraction**: shows what an object does and hides how it does it; without it, whoever uses the class has to know its internal details, like the formula used to calculate a shipment's cost.
- **Inheritance**: lets a class take what another one has and change only what is different; without it, the same code is copied and pasted into similar classes, like an express shipment that repeats the whole normal shipment.
- **Polymorphism**: lets you treat objects of different classes in the same way, because each one answers the same call in its own way; without it, chains of `if` appear that ask what type each object is.

This topic does not explain each pillar again: it gathers them in a single example, and each one has its own topic.

## analogy

At the counter of a shipping company you do not type the package's weight into the system yourself: the clerk weighs it (encapsulation). The clerk tells you how much it costs without explaining the rate to you (abstraction). The express service is the same service with a faster delivery (inheritance), and the clerk always does the same thing, calculating the cost, whether the shipment is normal or express (polymorphism).

## problem

A program without these four ideas accumulates their four problems at once: data that any line can change, formulas repeated in every place that uses them, copied and pasted classes, and `if` statements that ask the type all over the code. Each pillar avoids one of them, and in a well-designed class they usually appear together.

## code:example

### Step 1. Encapsulation: the weight is born valid and nobody changes it from outside

```python
class Envio:
    def __init__(self, destino, peso_kg):
        if peso_kg <= 0:                        # the weight is born valid
            raise ValueError("the weight must be greater than zero")
        self.destino = destino
        self._peso_kg = peso_kg                 # underscore: for internal use

    @property
    def peso_kg(self):                          # it can be read, but not assigned
        return self._peso_kg

    def costo(self):
        return 8000 + 2000 * self._peso_kg      # the formula stays inside
```

```python
envio = Envio("Cali", 2)
print(envio.peso_kg)
# 2
envio.peso_kg = -5                              # the property has no setter
# AttributeError: property 'peso_kg' of 'Envio' object has no setter
```

Encapsulation is in three lines: `__init__` rejects a weight that is not greater than zero, the weight is stored with an underscore and from outside it is read with a property without a setter, the method that would allow assigning it another value. Without that, any line of the program could set a weight of -5, and the cost would come out negative. It is explained in [[encapsulamiento-y-abstraccion]].

### Step 2. Abstraction: whoever asks for the cost does not see the formula

```python
print(envio.costo())                            # asks for the what, not the how
# 12000
```

Whoever needs the cost calls `costo()` and gets a number: they do not know there is a base rate and an amount per kilo. If the rate changes, it changes inside `costo`, and whoever calls it does not find out. Without abstraction, every part of the program that needs the cost would have to know the formula and repeat it. It is also what `httpx` does, the HTTP client that the Python track uses: you ask it for a page with its `get` method and it takes care of the connection. It is explained in [[encapsulamiento-y-abstraccion]].

### Step 3. Inheritance: the express shipment reuses everything and changes only the cost

```python
class EnvioExpress(Envio):                      # it is an Envio
    def costo(self):                            # it changes only what is different
        return 2 * super().costo()              # with the parent's formula

rapido = EnvioExpress("Cali", 2)
print(rapido.peso_kg, rapido.costo())
# 2 24000
```

`EnvioExpress` takes from `Envio` the weight check, the property and the formula, without copying them, and with `super()` it uses the parent's cost to calculate its own. Without inheritance, the express shipment would copy the whole class, and a change in the weight rule would have to be made twice. It is explained in [[herencia]].

### Step 4. Polymorphism: the same call for both shipments

```python
for envio in [Envio("Cali", 2), EnvioExpress("Cali", 2)]:
    print(type(envio).__name__, envio.costo())  # it does not ask which class it is
# Envio 12000
# EnvioExpress 24000
```

The loop calls `costo()` without asking which class each shipment is, and each one answers with its own version; `type(envio).__name__` is the name of its class. Without polymorphism, there would be an `if` that asks the type to decide which formula to use, and another one with each new type of shipment. It is explained in [[polimorfismo]]. This topic has no project step: each pillar shows, in its own topic, where the store uses it.

## bridge:typescript

In TypeScript, each pillar has its own word: `private` for encapsulation, which the compiler checks; an `interface`, or a class's public methods, for abstraction, because they are the only thing used from outside; `extends` for inheritance; and, for polymorphism, calling a method of an `interface` without knowing which class is behind it. The difference that confuses the most is in the first one: in Python there is no `private`, and encapsulation is done with the underscore convention and with properties.

## interview

Encapsulation protects the state, abstraction hides the complexity, inheritance reuses code between related types and polymorphism lets you treat different objects in the same way. Without encapsulation, anyone can leave an object in an impossible state; without abstraction, whoever uses a class has to know its internal details; without inheritance, the same code is copied and pasted; and without polymorphism, chains of `if` appear that ask the type. And I close with an example from my work of at least one of the four, like a shipment whose weight is validated when it is created and cannot be changed from outside.

## myths

- **"Encapsulation and abstraction are the same thing, because both hide something."** They hide different things. In the example, encapsulation hides the weight, `_peso_kg`, so that nobody leaves it negative; abstraction hides the cost formula, so that asking for it is simple.
- **"Without inheritance there is no polymorphism."** In the example, polymorphism comes through inheritance, because `EnvioExpress` overrides `costo`. But in Python it is enough for two classes to have the same method, even if they do not share a parent: it is duck typing ([[polimorfismo]]).
- **"Inheritance is for taking advantage of any code that already exists."** Only when the relation is "is a", and it is so always: an express shipment is a shipment. If the class only wants to use what another one does, it stores an object of that class inside, which is composition, and it is explained later in the track ([[composicion-vs-herencia]]).

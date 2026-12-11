---
title: "Instance or class: attributes, @classmethod and @staticmethod"
short: Class attributes & methods
summary: "Instance data belongs to each object and class data is shared by all; and the three kinds of method: instance, class and static."
concepts:
  atributo-de-clase:
    name: class attribute
    aliases:
      - atributo de clase
      - atributo estático
      - static attribute
      - miembro estático
  classmethod:
    name: class method
    aliases:
      - método de clase
      - "@classmethod"
      - cls
      - constructor alternativo
  staticmethod:
    name: static method
    aliases:
      - método estático
      - "@staticmethod"
exercises:
  - type: choice
    prompt: What does this code print?
    items:
      - q: What does the last line print?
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
        why: '`ana.total = 5` does not change the class attribute: it creates a `total` only in Ana, which hides the class one. `Usuario.total = 1` does change the class one, and Luis sees it because he has none of his own.'
  - type: classify
    prompt: Which kind of method fits each case?
    categories:
      - Instance
      - Class
      - Static
    items:
      - text: Changes the name of a specific user.
        category: Instance
        why: 'It works with an object''s data, so it needs to receive it in `self`.'
      - text: Creates a user from a row of a file, as another way of building it.
        category: Class
        why: 'It is an alternative constructor: it receives the class in `cls` and calls it to create the object, like `desde_email`.'
      - text: Checks whether a text has an at sign; it does not read any user's data or create users.
        category: Static
        why: 'It needs neither the object nor the class: it is a helper function that lives in the class because it is related to it, like `es_email_valido`.'
---

## definition

An **instance attribute** is a piece of data that lives in each object: each user has their own name. A **class attribute** lives in the class and is shared by all its objects: the number of users created is a single one for all of them. Methods work in a similar way, and there are three kinds depending on what they receive:

- **Instance**: receives the object, `self`, and works with its data, like a greeting with that user's name.
- **Class**: receives the class, `cls`, and is mostly used to create objects in another way, like a user from their email.
- **Static**: receives neither the object nor the class; it is a helper function that lives in the class because it is related to it, like checking whether a text has an at sign.

## analogy

In a residential complex, each apartment has its own residents (an instance attribute: one per object). The residents counter at the front desk is a single one for the whole complex (a class attribute: shared by all). If someone sticks a note with a different number on an apartment's door, the front desk counter does not change (assigning from an object creates an attribute only in that object).

## problem

Without class attributes, a piece of data that belongs to everyone, like how many users have been created, ends up repeated in each object or in a loose module variable, far from the class that uses it. And the other way around: a list written in the class by mistake is shared by all the objects, and what is added to one user shows up in the others.

## code:example

### Step 1. An instance attribute lives in each object; a class one, in the class

Until now each piece of data was stored in the object with `self.`, inside `__init__` ([[clases-y-objetos]]): it is an **instance attribute**, one per object. A piece of data written directly in the class, outside the methods and without `self.`, is a **class attribute**: there is only one, stored in the class.

```python
class Usuario:
    total = 0                          # class attribute: only one, in the class

    def __init__(self, nombre):
        self.nombre = nombre           # instance attribute: one per object
        Usuario.total += 1             # each user created adds one

ana = Usuario("Ana")
luis = Usuario("Luis")
print(ana.nombre, luis.nombre)
# Ana Luis
print(Usuario.total, ana.total, luis.total)
# 2 2 2
```

`Usuario.total` is read with the class name, and `__init__` increases it with that same name each time a user is created. It can also be read from an object: `ana` has no `total` of her own, so Python looks for it in her class and finds the same 2.

### Step 2. The trap: assigning from an object creates a new attribute in that object

```python
ana.total = 99                     # does not change the class one: creates one in ana
print(ana.total)
# 99
print(Usuario.total, luis.total)   # the class and luis still see the previous one
# 2 2
```

Reading and assigning do not work the same way. When reading `ana.total`, Python looks first in the object and, if it does not find it, in the class. When assigning `ana.total = 99`, it always writes in the object: Ana now has her own `total`, which hides the class one. To change the class attribute you write it with the class name, `Usuario.total`, as `__init__` does.

### Step 3. A class method receives the class and creates objects in another way

The methods you have seen so far, like `saludar` below, are **instance methods**: they receive the object in `self` and work with its data. A **class method** is marked with `@classmethod`, which is a [[decorador]]: a line with an at sign, above the function, that changes how it behaves.

```python
class Usuario:
    total = 0

    def __init__(self, nombre):
        self.nombre = nombre
        Usuario.total += 1

    def saludar(self):                       # instance: receives the object
        return "Hello, I'm " + self.nombre

    @classmethod
    def desde_email(cls, email):             # class: receives the class
        return cls(email.split("@")[0])      # cls(...) here is Usuario(...)
```

`@classmethod` makes the first parameter receive the class instead of an object; by convention it is called `cls`. That is why `desde_email` is called on the class, when the user does not exist yet, and inside, `cls(...)` creates the object, just like `Usuario(...)`. `split("@")` splits the text at the at sign and `[0]` keeps what comes before it.

```python
marta = Usuario.desde_email("marta@example.com")   # with no user created before
print(marta.saludar())
# Hello, I'm marta
```

It is the most common use of a class method: a second way to create objects from other data, which is called an **alternative constructor**.

### Step 4. A static method receives neither the object nor the class

A **static method** is marked with `@staticmethod` and receives nothing automatically: it is a normal function, stored inside the class because it is related to it. Here `es_email_valido` checks a text, and `desde_email` uses it before creating the user.

```python
class Usuario:
    def __init__(self, nombre):
        self.nombre = nombre

    @staticmethod
    def es_email_valido(texto):              # receives neither the object nor the class
        return "@" in texto

    @classmethod
    def desde_email(cls, email):
        if not cls.es_email_valido(email):   # the class uses its helper function
            raise ValueError("the email has no @")
        return cls(email.split("@")[0])
```

```python
print(Usuario.es_email_valido("marta"))   # called on the class, with no object
# False
Usuario.desde_email("marta")
# ValueError: the email has no @
```

To choose: if the method works with an object's data, it is an instance method; if it needs the class, for example to create objects, it is a class method; if it needs neither, it is static.

### Step 5. In the project: Pydantic's validator is a class method

`ProductoImportado` is the [[pydantic]] model of the script the store uses to import its catalog. Its validator, `precio_sin_decimales`, carries `@classmethod`:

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

It receives the class, `cls`, and not an object: Pydantic's documentation says `@field_validator` is applied on a class method. The script creates one `ProductoImportado` for each row of the supplier's file, in `validar_filas`, and for each one Pydantic calls `precio_sin_decimales` with the price as it arrives in the file. What `@field_validator` does and why the price arrives as text is explained in the Python track ([[dataclasses-y-pydantic]]).

## bad

```python
class Usuario:
    etiquetas = []                     # a single list, in the class

    def __init__(self, nombre):
        self.nombre = nombre

ana = Usuario("Ana")
luis = Usuario("Luis")
ana.etiquetas.append("vip")            # changes the class's list
print(luis.etiquetas)
# ['vip']
```

`etiquetas` is in the class: there is a single list for all users. `append` does not assign, so it creates nothing in Ana: it changes the list it finds, the class's. You notice it when a user shows up with data nobody gave them, like Luis marked `vip`.

## good

```python
class Usuario:
    def __init__(self, nombre):
        self.nombre = nombre
        self.etiquetas = []            # a new list for each user

ana = Usuario("Ana")
luis = Usuario("Luis")
ana.etiquetas.append("vip")            # changes only Ana's list
print(luis.etiquetas)
# []
```

The list is created in `__init__`, with `self.`: each user gets their own at birth.

## bridge:typescript

In TypeScript, `static total = 0` is a class attribute: it belongs to the class, not to each object, and it is used with its name, `Usuario.total`. For methods, TypeScript has a single word, `static`, which works the same for creating objects (`return new Usuario(...)`) as for a helper function; Python separates them into `@classmethod`, which receives the class, and `@staticmethod`, which receives nothing. The difference that confuses the most: in TypeScript, `ana.total` gives a compiler error, because a `static` member is only used from the class; in Python it works, because the object looks in its class for what it does not have.

## interview

An instance member belongs to each object; a class, or static, one belongs to the class and is shared by all. An instance method receives `self` and works with the object's state. One with `@classmethod` receives the class, `cls`, and I use it for alternative constructors, like creating a user from their email. One with `@staticmethod` receives nothing: it is a helper function related to the class. I use class attributes for data common to all objects, and I avoid storing there a list or a dictionary that is going to change, because it becomes global state: what one object adds to it, everyone sees.

## myths

- **"Assigning `ana.total = 99` changes the counter for everyone."** An assignment from an object always writes in that object. It creates a `total` only for Ana, which hides the class one, and `Usuario.total` and `luis.total` stay the same. To change the class one you write `Usuario.total`.
- **"`@classmethod` and `@staticmethod` are the same thing with another name."** They do not receive the same thing. A class method receives the class in `cls`, and with it can create objects: `cls(...)`. A static one receives nothing: to create a user it would have to write the class name, and to check a text it does not need it.
- **"To call a class method you need an object."** It is called on the class, `Usuario.desde_email(...)`, when there is no user yet: that is why it is useful for creating them. If it is called from an object, it still receives the class of that object, not the object.

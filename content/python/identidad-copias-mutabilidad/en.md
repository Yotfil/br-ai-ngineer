---
title: "Classic comparisons: is vs ==, copies, mutability"
short: is, ==, copies
summary: "== compares values; is, whether it is the same object. Assigning does not copy: if the object is mutable, a change shows from all its names."
concepts:
  is-vs-igual:
    name: is vs. ==
    aliases: []
  copia-superficial-y-profunda:
    name: shallow and deep copy
    aliases:
      - copia superficial y profunda
      - deepcopy
      - shallow copy
      - deep copy
  mutabilidad:
    name: mutability
    aliases:
      - mutabilidad
exercises:
  - type: choice
    prompt: What does this code print?
    items:
      - q: What does it print?
        code: |-
          a = [1, 2]
          b = [1, 2]
          print(a == b, a is b)
        options:
          - True True
          - True False
          - False False
          - False True
        answer: 1
        why: "Both lists have the same content, which is why `==` gives `True`. But each `[1, 2]` creates a new object, and `is` only gives `True` when both names point to the same one."
      - q: What does it print?
        code: |-
          m = [[0] * 2] * 2
          m[0][0] = 9
          print(m)
        options:
          - "[[9, 0], [0, 0]]"
          - "[[9, 0], [9, 0]]"
          - "[[9, 9], [0, 0]]"
          - Error
        answer: 1
        why: "The outer `* 2` does not copy the row: it puts the same `[0, 0]` list twice. When you change `m[0][0]` you change that single row, which sits in both positions."
  - type: classify
    prompt: Mutable or immutable?
    categories:
      - mutable
      - immutable
    items:
      - text: list
        category: mutable
        why: "`append` or assigning to a position changes the same list, without creating another."
      - text: tuple
        category: immutable
        why: "Once created it does not let you change its elements: assigning to a position raises `TypeError`."
      - text: str
        category: immutable
        why: "No operation changes a text: `+` creates a new text and leaves the original as it was."
      - text: dict
        category: mutable
        why: "You can add keys or change its values in the same dictionary."
      - text: frozenset
        category: immutable
        why: "It is a `set` that cannot be changed after it is created: it has no `add` to add elements."
---

## definition

`==` asks whether two values are equal; `is` asks whether they are the same object. A **mutable** object, like a list, can be changed after it is created; an **immutable** one, like a number or a text, cannot.

Assigning does not copy: two names can point to the same mutable object, and a change made through one shows from the other. To avoid it you copy: a **shallow copy** duplicates the container but shares what is inside; a **deep** one copies everything.

## analogy

Two cups with the same coffee are equal (`==`), but they are not the same cup (`is`). If Ana and Luis drink from a single cup (two names for one object), the sugar one of them adds is noticed by the other. Pouring another cup (a copy) avoids it, unless both share the same little spoon (what is inside, in a shallow copy).

## problem

Mistaking a new name for a copy produces errors that are hard to trace: you change one customer's order and another's changes too, because they were the same object. And comparing values with `is` works sometimes, by chance, and fails when you least expect it.

## code:example

### Step 1. `==` compares the value; `is`, whether it is the same object

In Python, every value is an **object** stored in memory, and a variable is a name that points to an object. `==` compares the content. `is` compares the **identity**: whether both names point to the same object.

```python
a = ["café", "taza"]
b = ["café", "taza"]           # another list, with the same content
c = a                          # the same object as a, with another name
print(a == b, a is b, a is c)
# True False True
```

### Step 2. Assigning does not copy: a change shows from both names

`c = a` did not create a new list: it gave the same one another name. A list is **mutable**: it can be changed after it is created, without creating another. That is why a change made through `c` shows from `a`. It is what makes a mutable default value in a function dangerous ([[default-mutable]]).

```python
c.append("molinillo")          # changes the object, not the name
print(a)                       # a and c are the same object: a changed too
print(b)                       # b is another list: it does not find out
# ['café', 'taza', 'molinillo']
# ['café', 'taza']
```

### Step 3. Immutables do not change: another object is created

An **immutable** object cannot be changed after it is created ([[inmutabilidad]]). Numbers (`int` and `float`), texts (`str`), tuples (`tuple`) and `frozenset`, the immutable version of a `set`, are immutable. The operations that seem to change them create a new object. `list`, `dict` and `set`, on the other hand, are mutable.

```python
texto = "café"
otro = texto
otro = otro + " ground"        # + creates a new text, and otro now points to it
print(texto, "|", otro)        # texto still points to the earlier one
# café | café ground

precio = (38000, "pesos")
precio[0] = 40000              # a tuple does not let you change its elements
# TypeError: 'tuple' object does not support item assignment
```

That is why it does not matter that two names share a text or a number: nobody can change it.

### Step 4. A shallow copy shares what is inside

The `.copy()` method of a dictionary, or of a list, creates a new one, but it does not copy what is inside: the copy points to the same objects. It is a **shallow copy**. `copy.copy()`, from the `copy` module, does the same with any object.

```python
pedido = {"cliente": "Ana", "productos": ["café", "taza"]}
copia = pedido.copy()                    # a new dictionary...
copia["cliente"] = "Luis"                # ...so changing a key does not touch the original
copia["productos"].append("molinillo")   # but the list inside is the same in both
print(pedido)
# {'cliente': 'Ana', 'productos': ['café', 'taza', 'molinillo']}
```

### Step 5. A deep copy copies everything

`copy.deepcopy()` makes a **deep copy**: it copies the container and also every object inside it, at any level.

```python
import copy

pedido = {"cliente": "Ana", "productos": ["café", "taza"]}
copia = copy.deepcopy(pedido)            # it also copies the list inside
copia["productos"].append("molinillo")
print(pedido["productos"], copia["productos"])
# ['café', 'taza'] ['café', 'taza', 'molinillo']
```

### Step 6. In the project: `validar_filas` does not change the rows it receives

It is the function from [[excepciones]], unchanged: it is shown in its version before the Pydantic model from [[dataclasses-y-pydantic]], which the final version uses to validate each row. Passing a list to a function does not copy it: `filas` is the same object the caller has. That is why `validar_filas` touches neither that list nor its dictionaries: it creates a new list, with a new dictionary for each row.

```python
# scripts/importar_catalogo.py
def validar_filas(filas: list[dict]) -> list[dict]:
    productos = []                         # a new list: filas is not touched
    for fila in filas:
        try:
            precio = int(fila["precio"])
        except ValueError:
            print(f"discarded: {fila['nombre']}")
            continue
        productos.append({"nombre": fila["nombre"], "precio": precio})   # a new dictionary
    return productos
```

The store's script calls it with the rows that `leer_catalogo` returns ([[context-managers]]). With the two rows of the supplier's file:

```python
filas = [{"nombre": "café", "precio": "38000"}, {"nombre": "taza", "precio": "25.000"}]
productos = validar_filas(filas)
print(productos is filas, productos[0] is filas[0])
print(filas[0])                            # the row that arrived is unchanged, with the price as text
# discarded: taza
# False False
# {'nombre': 'café', 'precio': '38000'}
```

If instead of creating a new dictionary the function did `fila["precio"] = precio`, the script would find its rows changed after validating them, without having asked for it.

## bad

```python
ventas = [[0] * 2] * 3          # 3 days and 2 products per day: [[0, 0], [0, 0], [0, 0]]
ventas[0][0] = 5                # on the first day 5 cafés were sold...
print(ventas)
# [[5, 0], [5, 0], [5, 0]]
```

`*` repeats a list: `[0] * 2` gives `[0, 0]`. But the outer `* 3` does not create three rows: it puts the same `[0, 0]` list three times. When you change `ventas[0][0]` you change that single row, which sits in all three positions. It shows when sales appear on days when nothing was sold.

## good

```python
ventas = [[0] * 2 for _ in range(3)]   # the comprehension creates a new row on each pass
ventas[0][0] = 5
print(ventas)
# [[5, 0], [0, 0], [0, 0]]
```

The comprehension ([[comprehensions]]) evaluates `[0] * 2` once on each pass, so each day has its own list; `_` is the name usually given to a variable that is not used. Repeating the `0` with `*` is not a problem: a number is immutable.

## bridge:typescript

`is` is similar to `===` between objects: both ask whether it is the same object. The difference that confuses most is in `==`: in Python it compares the content, so `[1] == [1]` is `True`, whereas in JavaScript `[1] === [1]` is `false`. Copies are alike: the *spread* `{...pedido}` makes a shallow copy, like `pedido.copy()`, and `structuredClone(pedido)` a deep one, like `copy.deepcopy(pedido)`.

## interview

`==` compares values and `is` compares identity, that is, whether two names point to the same object; I use `is` only with `None`. Lists, dictionaries and sets are mutable; numbers, texts, tuples and frozensets are immutable. Assigning does not copy: it creates another name for the same object, and passing a list to a function does not copy it either. A shallow copy, with `.copy()`, duplicates the container and shares what is inside; if there are nested structures that I am going to modify, I use `copy.deepcopy`.

## myths

- **"`is` works for comparing texts or numbers."** Sometimes it gives `True` by chance: Python may reuse the same object for two equal immutable values, but its documentation says it is not guaranteed. To compare values you use `==`; `is` is reserved for `None`, of which only one exists (`if cliente is None:`). If you write `nombre is "Ana"`, Python warns with a `SyntaxWarning` that suggests `==`.
- **"When you pass a list to a function, the function receives a copy."** It receives the same object. If the function changes it, with `append` or by modifying a dictionary inside, the caller sees the change. That is why `validar_filas`, in step 6, returns a new list instead of touching the one it receives.
- **"A tuple never changes."** The tuple does not let you change which objects it holds, but if one of them is a list, that list can change: after `t = ("café", ["taza"])` and `t[1].append("molinillo")`, `t` is `('café', ['taza', 'molinillo'])`.

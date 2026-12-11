---
title: "Comparaciones clásicas: is vs ==, copias, mutabilidad"
short: is, ==, copias
summary: "== compara valores; is, si es el mismo objeto. Asignar no copia: si el objeto es mutable, un cambio se ve desde todos sus nombres."
concepts:
  is-vs-igual:
    name: is vs. ==
    aliases: []
  copia-superficial-y-profunda:
    name: copia superficial y profunda
    aliases:
      - shallow and deep copy
      - deepcopy
      - shallow copy
      - deep copy
  mutabilidad:
    name: mutabilidad
    aliases:
      - mutability
exercises:
  - type: choice
    prompt: ¿Qué imprime este código?
    items:
      - q: ¿Qué imprime?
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
        why: "Las dos listas tienen el mismo contenido, y por eso `==` da `True`. Pero cada `[1, 2]` crea un objeto nuevo, y `is` solo da `True` cuando los dos nombres apuntan al mismo."
      - q: ¿Qué imprime?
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
        why: "El `* 2` de fuera no copia la fila: pone dos veces la misma lista `[0, 0]`. Al cambiar `m[0][0]` cambias esa única fila, que ocupa las dos posiciones."
  - type: classify
    prompt: ¿Mutable o inmutable?
    categories:
      - mutable
      - inmutable
    items:
      - text: list
        category: mutable
        why: "`append` o asignar en una posición cambian la misma lista, sin crear otra."
      - text: tuple
        category: inmutable
        why: "Una vez creada no deja cambiar sus elementos: asignar en una posición da `TypeError`."
      - text: str
        category: inmutable
        why: "Ninguna operación cambia un texto: `+` crea un texto nuevo y deja el original como estaba."
      - text: dict
        category: mutable
        why: "Puedes añadir claves o cambiar sus valores en el mismo diccionario."
      - text: frozenset
        category: inmutable
        why: "Es un `set` que no se puede cambiar después de crearlo: no tiene `add` para añadir elementos."
---

## definition

`==` pregunta si dos valores son iguales; `is` pregunta si son el mismo objeto. Un objeto **mutable**, como una lista, se puede cambiar después de creado; uno **inmutable**, como un número o un texto, no.

Asignar no copia: dos nombres pueden apuntar al mismo objeto mutable, y un cambio hecho por uno se ve desde el otro. Para evitarlo se copia: una **copia superficial** duplica el contenedor pero comparte lo que tiene dentro; una **profunda** lo copia todo.

## analogy

Dos tazas con el mismo café son iguales (`==`), pero no son la misma taza (`is`). Si Ana y Luis beben de una sola taza (dos nombres para un mismo objeto), el azúcar que le eche uno lo nota el otro. Servir otra taza (una copia) lo evita, salvo que las dos compartan la misma cucharita (lo de dentro, en una copia superficial).

## problem

Confundir un nombre nuevo con una copia produce errores difíciles de rastrear: cambias el pedido de un cliente y cambia también el de otro, porque eran el mismo objeto. Y comparar valores con `is` funciona a veces, por casualidad, y falla cuando menos lo esperas.

## code:example

### Paso 1. `==` compara el valor; `is`, si es el mismo objeto

En Python, cada valor es un **objeto** guardado en la memoria, y una variable es un nombre que apunta a un objeto. `==` compara el contenido. `is` compara la **identidad**: si los dos nombres apuntan al mismo objeto.

```python
a = ["café", "taza"]
b = ["café", "taza"]           # otra lista, con el mismo contenido
c = a                          # el mismo objeto que a, con otro nombre
print(a == b, a is b, a is c)
# True False True
```

### Paso 2. Asignar no copia: un cambio se ve desde los dos nombres

`c = a` no creó una lista nueva: le dio otro nombre a la misma. Una lista es **mutable**: se puede cambiar después de creada, sin crear otra. Por eso un cambio hecho a través de `c` se ve desde `a`. Es lo que hace peligroso un valor por defecto mutable en una función ([[default-mutable]]).

```python
c.append("molinillo")          # cambia el objeto, no el nombre
print(a)                       # a y c son el mismo objeto: a también cambió
print(b)                       # b es otra lista: no se entera
# ['café', 'taza', 'molinillo']
# ['café', 'taza']
```

### Paso 3. Los inmutables no cambian: se crea otro objeto

Un objeto **inmutable** no se puede cambiar después de creado ([[inmutabilidad]]). Lo son los números (`int` y `float`), los textos (`str`), las tuplas (`tuple`) y `frozenset`, la versión inmutable de un `set`. Las operaciones que parecen cambiarlos crean un objeto nuevo. Son mutables, en cambio, `list`, `dict` y `set`.

```python
texto = "café"
otro = texto
otro = otro + " molido"        # + crea un texto nuevo, y otro pasa a apuntar a él
print(texto, "|", otro)        # texto sigue apuntando al de antes
# café | café molido

precio = (38000, "pesos")
precio[0] = 40000              # una tupla no deja cambiar sus elementos
# TypeError: 'tuple' object does not support item assignment
```

Por eso no importa que dos nombres compartan un texto o un número: nadie puede cambiarlo.

### Paso 4. La copia superficial comparte lo de dentro

El método `.copy()` de un diccionario, o de una lista, crea uno nuevo, pero no copia lo que hay dentro: la copia apunta a los mismos objetos. Es una **copia superficial**. `copy.copy()`, del módulo `copy`, hace lo mismo con cualquier objeto.

```python
pedido = {"cliente": "Ana", "productos": ["café", "taza"]}
copia = pedido.copy()                    # un diccionario nuevo...
copia["cliente"] = "Luis"                # ...así que cambiar una clave no toca el original
copia["productos"].append("molinillo")   # pero la lista de dentro es la misma en los dos
print(pedido)
# {'cliente': 'Ana', 'productos': ['café', 'taza', 'molinillo']}
```

### Paso 5. La copia profunda lo copia todo

`copy.deepcopy()` hace una **copia profunda**: copia el contenedor y también cada objeto que tiene dentro, a cualquier nivel.

```python
import copy

pedido = {"cliente": "Ana", "productos": ["café", "taza"]}
copia = copy.deepcopy(pedido)            # copia también la lista de dentro
copia["productos"].append("molinillo")
print(pedido["productos"], copia["productos"])
# ['café', 'taza'] ['café', 'taza', 'molinillo']
```

### Paso 6. En el proyecto: `validar_filas` no cambia las filas que recibe

Es la función de [[excepciones]], sin cambios: se muestra en su versión anterior al modelo de Pydantic de [[dataclasses-y-pydantic]], con el que la versión final valida cada fila. Pasar una lista a una función no la copia: `filas` es el mismo objeto que tiene quien la llama. Por eso `validar_filas` no toca ni esa lista ni sus diccionarios: crea una lista nueva, con un diccionario nuevo por fila.

```python
# scripts/importar_catalogo.py
def validar_filas(filas: list[dict]) -> list[dict]:
    productos = []                         # una lista nueva: filas no se toca
    for fila in filas:
        try:
            precio = int(fila["precio"])
        except ValueError:
            print(f"descartada: {fila['nombre']}")
            continue
        productos.append({"nombre": fila["nombre"], "precio": precio})   # un diccionario nuevo
    return productos
```

El script de la tienda la llama con las filas que devuelve `leer_catalogo` ([[context-managers]]). Con las dos filas del archivo del proveedor:

```python
filas = [{"nombre": "café", "precio": "38000"}, {"nombre": "taza", "precio": "25.000"}]
productos = validar_filas(filas)
print(productos is filas, productos[0] is filas[0])
print(filas[0])                            # la fila que llegó sigue igual, con el precio como texto
# descartada: taza
# False False
# {'nombre': 'café', 'precio': '38000'}
```

Si en lugar de crear un diccionario nuevo la función hiciera `fila["precio"] = precio`, el script encontraría sus filas cambiadas después de validarlas, sin haberlo pedido.

## bad

```python
ventas = [[0] * 2] * 3          # 3 días y 2 productos por día: [[0, 0], [0, 0], [0, 0]]
ventas[0][0] = 5                # el primer día se vendieron 5 cafés...
print(ventas)
# [[5, 0], [5, 0], [5, 0]]
```

`*` repite una lista: `[0] * 2` da `[0, 0]`. Pero el `* 3` de fuera no crea tres filas: pone tres veces la misma lista `[0, 0]`. Al cambiar `ventas[0][0]` cambias esa única fila, que ocupa las tres posiciones. Se nota cuando aparecen ventas en días en los que no se vendió nada.

## good

```python
ventas = [[0] * 2 for _ in range(3)]   # la comprehension crea una fila nueva en cada vuelta
ventas[0][0] = 5
print(ventas)
# [[5, 0], [0, 0], [0, 0]]
```

La comprehension ([[comprehensions]]) evalúa `[0] * 2` una vez en cada vuelta, así que cada día tiene su propia lista; `_` es el nombre que se suele dar a una variable que no se usa. Repetir el `0` con `*` no es un problema: un número es inmutable.

## bridge:typescript

`is` se parece a `===` entre objetos: los dos preguntan si es el mismo objeto. La diferencia que más confunde está en `==`: en Python compara el contenido, así que `[1] == [1]` es `True`, mientras que en JavaScript `[1] === [1]` es `false`. Las copias se parecen: el *spread* `{...pedido}` hace una copia superficial, como `pedido.copy()`, y `structuredClone(pedido)` una profunda, como `copy.deepcopy(pedido)`.

## interview

`==` compara valores e `is` compara identidad, es decir, si dos nombres apuntan al mismo objeto; `is` lo uso solo con `None`. Las listas, los diccionarios y los sets son mutables; los números, los textos, las tuplas y los frozenset son inmutables. Asignar no copia: crea otro nombre para el mismo objeto, y pasar una lista a una función tampoco la copia. Una copia superficial, con `.copy()`, duplica el contenedor y comparte lo de dentro; si hay estructuras anidadas que voy a modificar, uso `copy.deepcopy`.

## myths

- **"`is` sirve para comparar textos o números."** A veces da `True` por casualidad: Python puede reutilizar un mismo objeto para dos valores iguales e inmutables, pero su documentación dice que no está garantizado. Para comparar valores se usa `==`; `is` se reserva para `None`, del que solo existe uno (`if cliente is None:`). Si escribes `nombre is "Ana"`, Python avisa con un `SyntaxWarning` que te sugiere `==`.
- **"Al pasar una lista a una función, la función recibe una copia."** Recibe el mismo objeto. Si la función lo cambia, con `append` o modificando un diccionario de dentro, quien la llamó ve el cambio. Por eso `validar_filas`, en el paso 6, devuelve una lista nueva en vez de tocar la que recibe.
- **"Una tupla nunca cambia."** La tupla no deja cambiar qué objetos guarda, pero si uno de ellos es una lista, esa lista sí puede cambiar: después de `t = ("café", ["taza"])` y `t[1].append("molinillo")`, `t` vale `('café', ['taza', 'molinillo'])`.

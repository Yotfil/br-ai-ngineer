---
title: "Excepciones: try, except, finally y EAFP"
short: Excepciones
summary: Una excepción avisa de que algo salió mal. try y except la atrapan, finally corre siempre, y en Python se intenta sin comprobar antes.
concepts:
  try-except:
    name: try/except/finally
    aliases:
      - try except
      - try except finally
  eafp:
    name: EAFP
    aliases: []
exercises:
  - type: choice
    prompt: ¿Qué imprime este código?
    items:
      - q: ¿Qué imprime?
        code: |-
          try:
              print(1)
              x = 1 / 0
              print(2)
          except ZeroDivisionError:
              print(3)
          else:
              print(4)
          finally:
              print(5)
        options:
          - 1 2 3 5
          - 1 3 5
          - 1 3 4 5
          - 1 5
        answer: 1
        why: "`1 / 0` lanza el error antes de llegar a `print(2)`: Python salta el resto del `try` y ejecuta el `except` que nombra ese error. `else` solo corre cuando el `try` termina sin error, y `finally` corre en los dos casos."
---

## definition

Una **excepción** es el aviso que da Python cuando algo sale mal mientras el programa corre: un texto que no es un número, una división entre cero, una clave que no existe. Si nadie la atrapa, detiene el programa y muestra el error. Con **`try` y `except`** la atrapas y decides qué hacer, y con `finally` ejecutas algo pase lo que pase.

En Python lo habitual es intentar la operación y atrapar el error si falla, en lugar de comprobarlo todo antes. Ese estilo se llama **EAFP**: en inglés, "es más fácil pedir perdón que permiso".

## analogy

Pagar con tarjeta en una tienda. Intentas pagar (`try`); si el lector rechaza la tarjeta (la excepción), la cajera no cierra la tienda: te pide otro medio de pago (`except`). Si el pago pasa, te da el recibo (`else`), y pase lo que pase te devuelve la tarjeta (`finally`). Y no llamas antes al banco para preguntar si tienes saldo: pruebas y reaccionas si falla (EAFP).

## problem

Sin `try` y `except`, un solo precio mal escrito en el archivo del proveedor, como `25.000`, detiene la importación de todo el catálogo. Mal usado es peor: un `except` que atrapa cualquier error y no hace nada convierte ese precio en 0, y la taza se vende gratis sin que nadie se entere.

## code:example

### Paso 1. Un error detiene el programa

`int()` convierte un texto en un número entero. Si el texto no es un número, lanza un `ValueError`, y nada de lo que sigue se ejecuta.

```python
print("antes")
cantidad = int("tres")      # int() no sabe convertir este texto
print("después")            # nunca se ejecuta: el programa se detuvo en la línea de arriba
# antes
# ValueError: invalid literal for int() with base 10: 'tres'
```

### Paso 2. `try` y `except` atrapan el error, y el programa sigue

Si algo falla dentro del `try`, Python se salta el resto de ese bloque y ejecuta el `except` que nombra ese tipo de error.

```python
try:
    cantidad = int("tres")
    print("convertido")      # se salta: el error saltó en la línea de arriba
except ValueError:           # solo atrapa ValueError; cualquier otro error sigue su camino
    cantidad = 1
    print("cantidad inválida, uso 1")
print(cantidad)              # el programa continúa después del try
# cantidad inválida, uso 1
# 1
```

### Paso 3. `else` corre si no hubo error, y `finally`, siempre

Dividir entre cero, con `/` o con `//`, lanza `ZeroDivisionError`.

```python
def precio_por_unidad(total, unidades):
    try:
        precio = total // unidades
    except ZeroDivisionError:      # unidades es 0
        print("no hay unidades")
    else:                          # solo si el try terminó sin error
        print(precio)
    finally:                       # siempre, haya habido error o no
        print("cálculo terminado")
```

Con 2 unidades no hay error; con 0, sí. `finally` se ejecuta en los dos casos.

```python
precio_por_unidad(76000, 2)
# 38000
# cálculo terminado
precio_por_unidad(76000, 0)
# no hay unidades
# cálculo terminado
```

### Paso 4. Tus propios errores: una clase que hereda de `Exception` y `raise`

Para los errores de tu programa creas una clase que hereda de `Exception`, la clase base de los errores normales. `raise` lanza el error a propósito, y `except ... as error` guarda el error en una variable para leer su mensaje.

```python
class ProductoNoEncontrado(Exception):   # un error propio: no necesita nada más que el nombre
    pass

precios = {"café": 38000, "taza": 25000}

def precio_de(nombre):
    if nombre not in precios:
        raise ProductoNoEncontrado(f"no existe el producto {nombre}")   # aquí se detiene la función
    return precios[nombre]

try:
    precio_de("tetera")
except ProductoNoEncontrado as error:
    print(error)                         # el mensaje que se le dio al crearlo
# no existe el producto tetera
```

### Paso 5. EAFP: intentarlo y atrapar el error, en lugar de comprobar antes

`precio_de` mira antes de actuar: comprueba con `if` que el producto está y después lo busca. Ese estilo se llama LBYL ("mira antes de saltar"):

```python
if "tetera" in precios:
    print(precios["tetera"])
else:
    print("no está")
# no está
```

El estilo habitual en Python es EAFP: buscarlo directamente y atrapar el `KeyError`, el error que lanza un diccionario cuando la clave no existe ([[estructuras-de-datos]]).

```python
try:
    print(precios["tetera"])
except KeyError:
    print("no está")
# no está
```

### Paso 6. En el proyecto: descartar las filas mal escritas del catálogo

```python
# scripts/importar_catalogo.py
def validar_filas(filas: list[dict]) -> list[dict]:
    productos = []
    for fila in filas:
        try:
            precio = int(fila["precio"])       # EAFP: se intenta convertir, sin revisar antes el texto
        except ValueError:                     # "25.000" no es un entero: esa fila no se guarda
            print(f"descartada: {fila['nombre']}")
            continue                           # pasa a la fila siguiente sin detener la importación
        productos.append({"nombre": fila["nombre"], "precio": precio})
    return productos
```

El script de la tienda que importa el catálogo del proveedor la llama cada vez que llega el archivo, con sus filas tal como vienen: todo es texto. Cómo se leen esas filas del archivo está en [[context-managers]].

```python
filas = [
    {"nombre": "café", "precio": "38000"},
    {"nombre": "taza", "precio": "25.000"},    # con punto de miles: int() no lo acepta
]
print(validar_filas(filas))
# descartada: taza
# [{'nombre': 'café', 'precio': 38000}]
```

## bad

```python
def leer_precio(texto):
    try:
        return int(texto)
    except:                  # sin tipo: atrapa cualquier error, también los que no esperabas
        return 0

print(leer_precio("38000"))
print(leer_precio("25.000"))
# 38000
# 0
```

La taza queda con precio 0 y nada avisa: se vendería gratis. Además, un `except` sin tipo atrapa cualquier error, también un nombre mal escrito dentro del `try` o el Ctrl+C con el que intentas detener el programa.

## good

```python
def leer_precio(texto):
    try:
        return int(texto)
    except ValueError:       # solo el error que esperas: un texto que no es un número
        return None          # None dice "no hay precio"; 0 parecería un precio de verdad

print(leer_precio("38000"))
print(leer_precio("25.000"))
# 38000
# None
```

Atrapa solo `ValueError` y devuelve `None`, que quien llama puede distinguir de un precio. Cualquier otro error sale y se ve.

## bridge:typescript

El `try`/`catch`/`finally` de TypeScript es el `try`/`except`/`finally` de Python, y `throw` es `raise`. La diferencia que más confunde: en TypeScript un `catch` atrapa cualquier error, su variable es `unknown` (o `any`, sin `strict`), y para tratar solo un tipo compruebas dentro con `instanceof`. En Python cada `except` nombra el tipo que atrapa, y los demás errores siguen su camino. Python tiene además `else`, que en TypeScript no existe.

## interview

Una excepción interrumpe la ejecución hasta que un `except` de su tipo la atrapa; si ninguno lo hace, el programa se detiene. Atrapo solo los errores que sé tratar, nunca con un `except` sin tipo, que esconde fallos y atrapa hasta el Ctrl+C. Uso `else` para lo que solo debe correr si no hubo error y `finally` para lo que debe correr siempre. Para los errores de mi programa creo clases que heredan de `Exception` y las lanzo con `raise`, con `from error` si nacen de otro error, para que el traceback muestre el original como su causa. Y sigo el estilo EAFP: intento la operación y atrapo el error, en lugar de comprobarlo todo antes con `if`.

## myths

- **"Un `except` sin tipo es la forma más segura de que el programa no se caiga."** No se cae, pero sigue con datos equivocados, como el precio 0 de Riesgoso. Atrapa cualquier error, también los que no esperabas: un nombre mal escrito o el Ctrl+C (`KeyboardInterrupt`) con el que intentas detener el programa. Atrapa solo los tipos que sabes tratar.
- **"`finally` solo se ejecuta si hubo un error."** Se ejecuta siempre, haya error o no, y también cuando el `try` termina con un `return`: corre justo antes de que la función devuelva su valor. Por eso es el sitio para lo que no puede quedarse sin hacer.
- **"Mis errores deben heredar de `BaseException`, la clase de arriba de todo."** La documentación de Python pide heredar de `Exception`. `BaseException` es la base de `KeyboardInterrupt` y `SystemExit`, que existen para detener el programa, y por eso un `except Exception` no los atrapa. Si tu error hereda de `BaseException`, `except Exception` tampoco atrapa el tuyo.
- **"Si dentro de un `except` lanzas tu propio error, el original se pierde."** No se pierde: si nadie atrapa el tuyo, el traceback, el informe que Python imprime al detenerse, muestra los dos, unidos por "During handling of the above exception, another exception occurred" ("mientras se trataba el error de arriba, ocurrió otro"), como si el `except` hubiera fallado sin querer. Con `raise ProductoNoEncontrado(nombre) from error`, dentro de un `except KeyError as error`, dices que el original es la causa del tuyo, y el traceback los une con "The above exception was the direct cause of the following exception".

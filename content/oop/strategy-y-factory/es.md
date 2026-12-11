---
title: 'Patrones: Strategy y Factory'
short: Strategy y Factory
summary: Strategy le entrega a una clase la forma de hacer algo; Factory decide en un solo lugar qué clase crear.
concepts:
  strategy:
    name: Strategy
    aliases:
      - patrón estrategia
  factory:
    name: Factory
    aliases:
      - fábrica
      - factory function
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Necesitas cambiar la forma de calcular algo mientras el programa corre, sin llenar el código de `if`. ¿Qué usas?
        options:
          - Una clase hija por cada forma
          - Strategy
          - Factory
        answer: 1
        why: 'Strategy pone cada forma en una pieza con el mismo método, que se le entrega a quien la usa y se puede cambiar por otra en cualquier momento. Con una hija por cada forma, la forma queda fija al crear el objeto; y Factory decide qué clase crear, no cómo cambiar el cálculo después.'
  - type: classify
    prompt: ¿Strategy o Factory?
    categories:
      - Strategy
      - Factory
    items:
      - text: Un carrito recibe al crearse la forma de calcular el envío, y se le puede cambiar por otra después.
        category: Strategy
        why: 'Cada forma de calcular es una pieza intercambiable que el carrito recibe y a la que le delega el cálculo. Cambiarla mientras el programa corre es justo lo que permite Strategy.'
      - text: Una función recibe el texto `"csv"` o `"json"` y devuelve el exportador que toca.
        category: Factory
        why: 'Decide qué clase crear a partir de lo que se le pide, y quien la llama no nombra ninguna clase: la decisión vive solo en esa función.'
      - text: Un servicio recibe como parámetro la función que calcula el descuento, y la llama sin saber cómo descuenta.
        category: Strategy
        why: 'La función es la estrategia: en Python, una forma de calcular puede ser una función, y quien la recibe solo la llama.'
      - text: Ningún sitio del programa escribe `ExportadorCsv()`; todos le piden el exportador a la misma función.
        category: Factory
        why: 'Si cada sitio creara el suyo, al añadir un formato habría que encontrarlos todos. Con la fábrica, la decisión de qué clase crear está en un solo lugar.'
---

## definition

Un **patrón de diseño** es una solución con nombre para un problema que se repite al programar. **Strategy** sirve cuando hay varias formas de hacer lo mismo y hay que elegir cuál mientras el programa corre: cada forma es una pieza intercambiable que se le entrega a quien la usa. **Factory** sirve cuando el código que usa un objeto no debería decidir de qué clase crearlo: esa decisión vive en un solo lugar, una función que crea el objeto y lo devuelve.

En una entrevista, de un patrón se cuenta primero el problema que resuelve, y después su nombre.

## analogy

En una app de mapas, el destino es el mismo y tú eliges la ruta: la más rápida, sin peajes o en bicicleta (las estrategias), y puedes cambiarla a mitad de camino (elegir mientras el programa corre). En un restaurante pides «una hamburguesa» en el mostrador (le pides el objeto a la fábrica), y no entras a la cocina a decidir quién la arma ni con qué plancha (qué clase se crea y cómo).

## problem

Sin Strategy, cada forma nueva de calcular el envío es otro `if` dentro del carrito, y el carrito cambia por motivos que no son suyos. Sin Factory, cada sitio que exporta un reporte decide con su propio `if` qué exportador crear: al añadir un formato hay que encontrarlos todos, y el que se olvide sigue haciendo lo de antes sin avisar.

## code:example

### Paso 1. El problema: varias formas de calcular el envío dentro de un `if`

Un carrito ([[clases-y-objetos]]) que esta vez solo sabe calcular su envío según los kilos del paquete. La forma de envío llega como texto, y un `if` elige el cálculo:

```python
class Carrito:
    def __init__(self, envio):
        self.envio = envio                      # "estandar", "express" o "tienda"

    def costo_envio(self, kg):
        if self.envio == "estandar":
            return 4000 * kg                    # 4000 pesos por kilo
        if self.envio == "express":
            return 8000 * kg
        if self.envio == "tienda":
            return 0                            # recoger en la tienda no cuesta
        # cada forma nueva de envío es otro if aquí dentro

print(Carrito("express").costo_envio(2))        # un paquete de 2 kilos
# 16000
```

Funciona, pero cada forma nueva de envío obliga a abrir `Carrito` y añadir otro `if`: la clase cambia por motivos que no son suyos, y hay que tocar código que ya funcionaba. Es lo que el principio [[abierto-cerrado]] de SOLID pide evitar.

### Paso 2. Strategy: cada forma de envío es una pieza que el carrito recibe

Con **Strategy**, cada forma de calcular el envío pasa a ser su propia clase, y todas tienen el mismo método, `costo`. A cada una se le llama **estrategia**:

```python
class Estandar:
    def costo(self, kg):
        return 4000 * kg

class Express:
    def costo(self, kg):
        return 8000 * kg

class RecogerEnTienda:
    def costo(self, kg):
        return 0
```

El carrito se vuelve a definir: ya no calcula nada. Recibe la estrategia al crearse y le **delega** el cálculo, es decir, le pasa el trabajo:

```python
class Carrito:
    def __init__(self, envio):
        self.envio = envio                      # la estrategia llega desde fuera

    def costo_envio(self, kg):
        return self.envio.costo(kg)             # delega: no sabe cuál es

carrito = Carrito(Estandar())
print(carrito.costo_envio(2))
# 8000
carrito.envio = Express()                       # el cliente cambia de envío
print(carrito.costo_envio(2))
# 16000
print(Carrito(RecogerEnTienda()).costo_envio(2))
# 0
```

El carrito recibe la estrategia desde fuera ([[inyeccion-de-dependencias]]) y la llama sin saber cuál es, porque las tres tienen `costo` ([[polimorfismo]]). Cambiar `carrito.envio` cambia el cálculo mientras el programa corre, y una forma nueva de envío es otra clase con `costo`: `Carrito` no se toca.

### Paso 3. En Python, una estrategia puede ser una función

Si la estrategia es un solo cálculo, basta una función: en Python una función se puede pasar como argumento y guardar en un atributo, como cualquier objeto. El carrito se vuelve a definir para recibirla:

```python
def estandar(kg):
    return 4000 * kg

def express(kg):
    return 8000 * kg

class Carrito:
    def __init__(self, calcular_envio):
        self.calcular_envio = calcular_envio    # una función, no un objeto con costo

    def costo_envio(self, kg):
        return self.calcular_envio(kg)          # la llama sin saber cuál es

print(Carrito(express).costo_envio(2))
# 16000
```

`Carrito(express)` pasa la función misma, sin paréntesis: con ellos, Python la llamaría ahí mismo. Una función que crea y devuelve otra ya configurada también sirve de estrategia: es un [[closure]], y es lo que hace la tienda en el paso 6.

### Paso 4. Factory: una función decide qué clase crear

Otro problema: el reporte de ventas se puede exportar como CSV, texto con los valores separados por comas, o como JSON, el formato de texto de las APIs. Cada formato es una clase con el método `exportar`:

```python
import json                                     # viene con Python: pasa datos a texto JSON

class ExportadorCsv:
    def exportar(self, ventas):
        return "\n".join(f"{nombre},{precio}" for nombre, precio in ventas)

class ExportadorJson:
    def exportar(self, ventas):
        return json.dumps(ventas)
```

`ExportadorCsv` escribe una línea por venta, y `"\n".join(...)` las une con un salto de línea entre ellas. Una **fábrica** es una función que crea el objeto por ti: recibe lo que se quiere, decide qué clase crear y devuelve el objeto. Quien la usa no nombra ninguna clase:

```python
def crear_exportador(formato):                  # la decisión vive aquí, y solo aquí
    if formato == "csv":
        return ExportadorCsv()
    if formato == "json":
        return ExportadorJson()
    raise ValueError(f"formato desconocido: {formato}")

ventas = [["taza", 25000], ["molinillo", 120000]]
print(crear_exportador("csv").exportar(ventas))
# taza,25000
# molinillo,120000
print(crear_exportador("json").exportar(ventas))
# [["taza", 25000], ["molinillo", 120000]]
```

Quien exporta solo dice qué formato quiere, `"csv"` o `"json"`. Qué clase hay detrás lo sabe `crear_exportador`, y nadie más.

### Paso 5. Un formato que no existe: la fábrica falla en un solo lugar

Si nadie conoce el formato, `crear_exportador` lanza un error con `raise` ([[excepciones]]), y el mensaje dice cuál faltó:

```python
crear_exportador("pdf")
# ValueError: formato desconocido: pdf
```

Si la fábrica devolviera `None` en lugar de lanzar el error, el fallo saldría más tarde y lejos de aquí, al llamar a `exportar`. Y para añadir el PDF se escribe su clase y un `if` más en `crear_exportador`: el código que pide exportadores no cambia.

### Paso 6. En el proyecto: `crear_descuento` crea la pieza y `calcular_total` la usa

La tienda no tiene clases de envío ni de exportador, pero sí una pieza separada de quien la usa: el descuento.

```python
# app/pedidos/service.py
def crear_descuento(porcentaje: int):           # la fábrica: devuelve una función
    def aplicar(total: int) -> int:
        return total * (100 - porcentaje) // 100   # porcentaje sale de la mochila; // deja un entero
    return aplicar

MINIMO_PARA_DESCUENTO = 100000                  # en mayúsculas, por costumbre: es un valor fijo
diez_por_ciento = crear_descuento(10)           # se crea una sola vez, la primera vez que se importa

@registrar                                       # cada cálculo queda en el log, sin tocar la función
def calcular_total(lineas: list[LineaPedido]) -> int:
    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)   # sin crear una lista
    if subtotal >= MINIMO_PARA_DESCUENTO:        # 100000 pesos o más: paga un 10 % menos
        return diez_por_ciento(subtotal)         # la usa sin saber cómo descuenta
    return subtotal                              # por debajo del mínimo, se cobra la suma tal cual
```

`crear_descuento(10)` es una fábrica en sentido amplio: crea la función que descuenta, con su porcentaje guardado ([[closures-y-lambdas]]), y la devuelve. `calcular_total` usa `diez_por_ciento` sin saber cómo descuenta, como el carrito usaba su estrategia. La tienda tiene una sola regla de descuento, así que no hay varias estrategias entre las que elegir; pero la pieza ya está separada, y otro descuento sería otra llamada a `crear_descuento`. A `calcular_total` la llama el endpoint `POST /v1/pagos` cuando un cliente paga su pedido ([[proyecto-total-del-pedido]]).

## bad

```python
import json
class ExportadorCsv:
    def exportar(self, ventas):
        return "\n".join(f"{nombre},{precio}" for nombre, precio in ventas)

class ExportadorJson:
    def exportar(self, ventas):
        return json.dumps(ventas)

def enviar_reporte(formato, ventas):            # una de tantas funciones que exportan
    exportador = ExportadorCsv() if formato == "csv" else ExportadorJson()
    print("enviado:", exportador.exportar(ventas))

enviar_reporte("pdf", [["taza", 25000]])        # nadie le enseñó el PDF
# enviado: [["taza", 25000]]
```

`enviar_reporte` decide por su cuenta qué exportador crear: la línea de `exportador` es un `if` escrito en una sola línea, `ExportadorCsv()` si el formato es `"csv"` y, si no, `ExportadorJson()`. Cada función que exporta lleva su copia de esa decisión, y la que nadie actualizó hace otra cosa sin avisar: aquí, quien pidió un PDF recibe un JSON.

## good

```python
def crear_exportador(formato):                  # la única que decide
    if formato == "csv":
        return ExportadorCsv()
    if formato == "json":
        return ExportadorJson()
    raise ValueError(f"formato desconocido: {formato}")

def enviar_reporte(formato, ventas):
    exportador = crear_exportador(formato)      # pide el exportador; no decide
    print("enviado:", exportador.exportar(ventas))

enviar_reporte("pdf", [["taza", 25000]])
# ValueError: formato desconocido: pdf
```

Con las mismas clases de arriba, la decisión vive solo en `crear_exportador`: `enviar_reporte` le pide el exportador, y un formato que nadie conoce falla ahí mismo, con su nombre.

## bridge:typescript

Una estrategia es un objeto que cumple una `interface`, como `interface Envio { costo(kg: number): number }`, o directamente una función con el tipo `(kg: number) => number`; una fábrica es una función que devuelve una de varias clases que cumplen la misma `interface`. Lo que confunde: en TypeScript una clase cumple la `interface` con solo tener `costo`, aunque no escriba `implements Envio`; `implements` solo le pide al compilador que lo compruebe al declarar la clase. Es la misma idea que `Protocol` en Python ([[clases-abstractas-y-protocolos]]).

## interview

Un patrón es una solución con nombre para un problema que se repite, y lo cuento empezando por el problema. Por ejemplo: teníamos varios cálculos de envío metidos en un `if` enorme; los separé en estrategias con el mismo método, el carrito recibe la que corresponde y le delega el cálculo, y agregar un envío nuevo dejó de tocar el carrito; además, se puede cambiar mientras el programa corre. En Python, una estrategia puede ser una simple función. Factory resuelve otro problema: el código que usa un objeto no debería saber qué clase crear ni cómo armarla, así que una función, la fábrica, toma esa decisión en un solo lugar.

## myths

- **"Para usar Strategy hace falta una clase por cada forma."** En Python también sirve una función: `Carrito(express)` la recibe y la llama como llamaría al método `costo`, porque una función se pasa y se guarda como cualquier objeto.
- **"Strategy es lo mismo que hacer una clase hija por cada forma."** Con una hija por envío, como un `CarritoExpress` que hereda de `Carrito`, la forma queda fija al crear el carrito. Con Strategy, el mismo carrito cambia de envío mientras el programa corre, con `carrito.envio = Express()`: el carrito tiene un envío, no es un envío ([[composicion-vs-herencia]]).
- **"Con una fábrica, añadir un formato no toca nada."** Toca la fábrica: la clase nueva y un `if` más en `crear_exportador`. Lo que no cambia es el código que pide exportadores, y la decisión sigue en un solo lugar.

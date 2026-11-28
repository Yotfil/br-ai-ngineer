---
title: Manejo de errores y HTTPException
short: HTTPException
summary: "raise HTTPException(código, detail) corta el endpoint y FastAPI responde ese código con {\"detail\": ...}. Lo que nadie atrapa da 500."
concepts:
  httpexception:
    name: HTTPException
    aliases: []
  exception-handler:
    name: exception handler
    aliases: []
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué recibe el cliente con `raise HTTPException(404, "Pedido no encontrado")`?
        options:
          - 200 con null
          - '404 y `{"detail": "Pedido no encontrado"}`'
          - '404 y `{"error": "Pedido no encontrado"}`'
          - "500"
        answer: 1
        why: "FastAPI atrapa la excepción y arma la respuesta con sus dos datos: el código va en el estado y el texto, en el JSON, siempre bajo la clave `detail`. No hay 200 porque el `raise` cortó la función antes de que devolviera nada."
  - type: choice
    prompt: ¿Qué código de estado devuelve?
    items:
      - q: Un endpoint divide entre cero y nadie captura la excepción.
        options:
          - "400"
          - "422"
          - "500"
          - "503"
        answer: 2
        why: "Dividir entre cero lanza `ZeroDivisionError`, que no es una `HTTPException`. Como nadie la atrapa, FastAPI no tiene un código que darle y responde 500: el que falló fue el servidor, no la petición."
---

## definition

`HTTPException` es la excepción de FastAPI para responder con un error. `raise HTTPException(status_code=404, detail="Pedido no encontrado")` corta la función, y FastAPI responde con ese código y el JSON `{"detail": "Pedido no encontrado"}`. Se lanza con `raise`, como cualquier excepción de Python ([[excepciones]]).

Un **exception handler** (manejador de excepciones) es una función que registras con `@app.exception_handler(...)` para un tipo de excepción: cuando una de ese tipo sale del endpoint, FastAPI la llama para que construya la respuesta.

## analogy

Un mesero (tu endpoint) al que pides un plato que no está en la carta. Lo correcto es que te diga "ese plato no existe" (un 404 con su `detail`), y no que te traiga un plato vacío como si todo fuera bien (un 200 con `null`). Si en la cocina pasa algo que nadie previó, como que se rompe el horno, el restaurante solo te dice "hubo un problema" (un 500), sin contarte qué pasó dentro. Y si pides cinco cafés y solo quedan dos, la cocina avisa "faltan cafés" sin preocuparse de cómo decírtelo (`StockInsuficiente`), y es el encargado de sala, el mismo para todas las mesas, quien te lo explica (el manejador que responde 409).

## problem

Si un endpoint responde sus errores como una respuesta normal, por ejemplo `{"error": "Pedido no encontrado"}` con un 200, el frontend cree que todo salió bien y el monitoreo lo cuenta como un éxito. Y si un error inesperado se escapa, el cliente recibe un 500 que no le dice qué pasó: solo lo sabrás si miras el error en la terminal del servidor.

## code:example

### Paso 1. `raise HTTPException` responde con un código de error

`HTTPException` se importa de `fastapi` y recibe el código de estado ([[codigos-de-estado]]) y un `detail`, el texto que le explica al cliente qué pasó. Aquí un diccionario hace de base de datos.

```python
from fastapi import FastAPI, HTTPException

app = FastAPI()
PEDIDOS = {1201: {"id": 1201}}           # en lugar de la base de datos

@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    if id not in PEDIDOS:                # no existe: se corta aquí
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return PEDIDOS[id]                   # solo llega aquí si existe

# GET /v1/pedidos/1201  →  200 {"id":1201}
# GET /v1/pedidos/7     →  404 {"detail":"Pedido no encontrado"}
```

El código y el texto también se pueden pasar en ese orden, sin sus nombres: `HTTPException(404, "Pedido no encontrado")` hace lo mismo. Y `detail` no tiene que ser un texto: vale cualquier cosa que se pueda convertir en JSON, como un diccionario o una lista.

### Paso 2. Se lanza con `raise`, y por eso corta también desde otra función

`HTTPException` es una excepción normal de Python con los datos de la respuesta, así que no se devuelve: se lanza. Por eso funciona también desde una función auxiliar: el `raise` sale de ella y del endpoint a la vez, y el resto del endpoint ya no se ejecuta.

```python
def buscar_pedido(id: int) -> dict:      # una función auxiliar, fuera del endpoint
    if id not in PEDIDOS:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return PEDIDOS[id]

@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    pedido = buscar_pedido(id)           # con el 7, el raise de dentro corta aquí
    print("pedido encontrado")           # y esta línea no se ejecuta
    return pedido

# GET /v1/pedidos/7  →  404 {"detail":"Pedido no encontrado"}
```

### Paso 3. Lo que nadie atrapa termina en 500

Si del endpoint sale una excepción que no es una `HTTPException` y nadie la atrapa, como un `KeyError` o una división entre cero (`ZeroDivisionError`), FastAPI responde 500 con un solo texto: `Internal Server Error`. El cliente no ve qué falló; el error completo sale en la terminal donde corre el servidor.

```python
@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    pedido = buscar_pedido(id)
    return {"id": id, "total": pedido["total"]}   # el pedido no tiene "total": KeyError

# GET /v1/pedidos/1201  →  500 Internal Server Error
```

Es un 500, y no un 400 o un 422, que dicen que la petición del cliente estaba mal, ni un 503, que avisa de que el servicio no puede atender por ahora: el que falló fue tu código.

### Paso 4. Un error propio de la tienda, y un solo lugar que lo convierte en respuesta

Una regla de la tienda dice que una línea de un pedido no puede pedir más unidades de un producto de las que hay. La función que la comprueba vive con las demás reglas de negocio y lanza una excepción propia, `StockInsuficiente`, que no sabe nada de códigos HTTP: solo guarda qué producto falta y cuántas unidades quedan.

```python
# app/pedidos/service.py
from app.productos.models import Producto

class StockInsuficiente(Exception):          # un error de la tienda, sin nada de HTTP
    def __init__(self, producto_id: int, disponible: int):
        self.producto_id = producto_id       # qué producto falta
        self.disponible = disponible         # cuántas unidades quedan

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # pide más de las que hay
        raise StockInsuficiente(producto.id, producto.stock)
```

Del café (producto 42) quedan 2 unidades. Si Ana pide 5, `comprobar_stock` lanza `StockInsuficiente` con `producto_id` 42 y `disponible` 2. Para que esa excepción llegue al cliente como una respuesta, se registra un manejador en `app/main.py`:

```python
# app/main.py
from fastapi import Request
from fastapi.responses import JSONResponse

from app.pedidos.service import StockInsuficiente

@app.exception_handler(StockInsuficiente)    # app: la aplicación, creada más arriba en este archivo
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return JSONResponse(
        status_code=409,
        content={"detail": f"Solo quedan {exc.disponible} unidades del producto {exc.producto_id}"},
    )
```

Cuando una `StockInsuficiente` sale de cualquier endpoint, FastAPI llama a esta función con la petición (`request`) y la excepción (`exc`), y envía lo que devuelve. `JSONResponse` es una respuesta en JSON con el código que elijas: aquí, un 409, porque los datos del pedido cumplen las reglas, pero chocan con lo que hay en el almacén. Ana recibe 409 y `{"detail":"Solo quedan 2 unidades del producto 42"}`. Esta comprobación se añade al `crear_pedido` de [[proyecto-crear-pedido]], que llama a `comprobar_stock` una vez por línea, antes de guardar nada.

### Paso 5. En el proyecto: el pedido de un cliente, con 404 y 403

`router` es el `APIRouter` del archivo, y `ClienteActual` y `SessionDep` son las dependencias de `app/deps.py` ([[inyeccion-con-depends]]): el cliente que hace la petición y una sesión de base de datos abierta.

```python
# app/pedidos/router.py
from fastapi import HTTPException

from app.deps import ClienteActual, SessionDep
from app.pedidos.models import Pedido

@router.get("/v1/pedidos/{id}")
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    pedido = session.get(Pedido, id)                     # None si no existe
    if pedido is None:                                   # 1. no existe: 404
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if pedido.cliente_id != cliente.id:                  # 2. es de otro cliente: 403
        raise HTTPException(status_code=403, detail="No es tu pedido")
    return pedido                                        # 3. es suyo: 200
```

Es el endpoint `GET /v1/pedidos/{id}` de la tienda, el mismo que explica cada código en [[codigos-de-estado]]. FastAPI lo llama con cada petición; el primer `raise` que se cumpla corta la función, y el cliente recibe ese código con su `detail`.

## bad

```python
@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    if id not in PEDIDOS:
        return {"error": "Pedido no encontrado"}   # sale con 200, como si todo fuera bien
    return PEDIDOS[id]
```

El cliente recibe un 200. Para `fetch`, `response.ok` es `true` y la petición fue un éxito, así que el frontend solo descubre el error si mira el cuerpo, y el monitoreo lo cuenta como una respuesta buena.

## good

```python
@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    if id not in PEDIDOS:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return PEDIDOS[id]
```

Con `raise`, el cliente recibe un 404 con `{"detail": "Pedido no encontrado"}`: `response.ok` es `false`, y el código ya dice qué pasó.

## bridge:typescript

En Express, un error que lanzas en un handler lo atrapa Express, y su manejador de errores por defecto responde con el código que lleve en `err.status`. Para tus propios errores, Express te deja registrar un middleware de errores, una función con cuatro parámetros, `(err, req, res, next)`, que hace el papel del exception handler. Del otro lado, en tu frontend, `fetch` no lanza ningún error por un 404 o un 500: devuelve una respuesta con `response.ok` en `false`, y el motivo está en el campo `detail` del cuerpo. La diferencia que más confunde: en FastAPI el error no se devuelve con `return`, se lanza con `raise`, y aun así el cliente recibe una respuesta normal, con su código.

## interview

Para un error que el cliente tiene que conocer lanzo `HTTPException` con su código y un `detail` claro, por ejemplo 404 si el pedido no existe o 403 si es de otro cliente, y FastAPI responde con `{"detail": ...}`. Se lanza con `raise`, no se devuelve, y por eso corta la petición aunque salga de una función auxiliar. Para las reglas de negocio, la lógica lanza excepciones propias, como `StockInsuficiente`, que no saben nada de HTTP, y un solo lugar, un exception handler registrado en la app, las convierte en respuestas, aquí un 409. Lo que nadie atrapa termina en 500, sin detalles para el cliente. Y nunca respondo un error con un 200: el código tiene que decir lo que pasó.

## myths

- **"Da igual `return HTTPException(...)` que `raise HTTPException(...)`."** Con `return`, FastAPI recibe el objeto como si fuera un resultado normal: lo convierte en JSON con sus datos y responde 200, con `{"status_code":404,"detail":"Pedido no encontrado","headers":null}` en el cuerpo. El código que el cliente ve es el 200.
- **"Si no atrapo un error, FastAPI le cuenta al cliente qué pasó."** Responde 500 con solo `Internal Server Error`, como en el paso 3. El detalle, con la línea que falló, va a la terminal del servidor, que es donde lo buscas tú.
- **"`detail` solo puede ser un texto."** Puede ser cualquier valor que se pueda convertir en JSON, como un diccionario o una lista. El cliente lo recibe igual, bajo la clave `detail`.
- **"El endpoint tiene que atrapar la excepción y llamar al manejador."** El endpoint ni siquiera lo nombra. Lo registras una vez con `@app.exception_handler(StockInsuficiente)`, y FastAPI lo llama cada vez que esa excepción sale de un endpoint, también cuando la lanza una función auxiliar como `comprobar_stock`.

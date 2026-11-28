---
title: Rutas, parámetros de ruta, query params y cuerpo
short: Rutas y parámetros
summary: "Una path operation une método, ruta y función. FastAPI saca cada parámetro de la ruta, de la query string o del cuerpo."
concepts:
  path-operation:
    name: path operation
    aliases: []
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: "Con la ruta `/v1/productos/{id}` y la firma `def obtener_producto(id: int, pagina: int, datos: PedidoCrear)`, ¿de dónde sale `pagina`?"
        options:
          - De la ruta
          - Del query string
          - Del body
          - De las cabeceras
        answer: 1
        why: "`pagina` no aparece entre las llaves de la ruta y su tipo es simple, así que FastAPI la busca en la query string. Como no tiene valor por defecto, además es obligatoria: sin `?pagina=` en la URL, la respuesta es un 422."
  - type: choice
    prompt: ¿Qué código de estado devuelve?
    items:
      - q: "`GET /v1/productos/0` con `id: Annotated[int, Path(gt=0)]`."
        options:
          - "200"
          - "400"
          - "404"
          - "422"
        answer: 3
        why: "El 0 sí es un entero, pero no cumple `gt=0`. FastAPI lo comprueba antes de ejecutar la función y responde con un error de validación, de tipo `greater_than`: la ruta existe, lo que falla es el dato."
---

## definition

Una **path operation** es la unión de un método HTTP, una ruta y la función que atiende esa petición. `@app.get("/v1/productos")` encima de `def listar_productos()` le dice a FastAPI: "cuando llegue un GET a `/v1/productos`, ejecuta esta función".

FastAPI lee los parámetros de esa función para saber qué datos necesita y de dónde sacarlos: de la ruta, de la query string (lo que va después del `?` en la URL) o del cuerpo de la petición. Y los convierte al tipo que declaraste con su type hint ([[type-hints]]).

## analogy

Una dirección de entrega. La ruta es la calle y el número: identifica qué recurso quieres (el parámetro de ruta, como el producto 42). La query string son las instrucciones opcionales, como "dejar en portería" (la página que quieres ver). Y el cuerpo es el paquete que llevas (los datos del pedido). El repartidor (FastAPI) sabe dónde mirar cada cosa sin que se lo digas.

## problem

Sin esto, cada endpoint tendría que leer la URL y el cuerpo a mano, convertir cada texto en número y comprobar que llegó todo, cada uno a su manera. Con FastAPI, un dato que no sirve, como el `abc` de `/v1/productos/abc`, se rechaza con un 422 antes de que tu función se ejecute.

## code:example

### Paso 1. Una path operation: método, ruta y función

`@app.get(...)` es un decorador con argumentos ([[decoradores]]): registra la función para el método GET y esa ruta. FastAPI la ejecuta cada vez que llega esa petición y convierte en JSON lo que devuelve.

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/v1/productos")              # método GET, ruta /v1/productos
def listar_productos():                 # la función que atiende esa petición
    return [{"id": 42, "precio": 38000}]   # FastAPI lo convierte en JSON

# GET /v1/productos
# [{"id":42,"precio":38000}]
```

### Paso 2. Un parámetro de ruta: la parte de la dirección que cambia

En la ruta `/v1/productos/{id}`, las llaves marcan un trozo que cambia de una petición a otra: `{id}`. Es un **parámetro de ruta** ([[parametro-de-ruta]]). FastAPI busca un parámetro de la función con ese mismo nombre, le pasa ese trozo de la URL y lo convierte al tipo que declaraste.

```python
@app.get("/v1/productos/{id}")
def obtener_producto(id: int):          # id sale de la ruta: se llama igual que {id}
    return {"id": id}                   # llega el número 42, no el texto "42"

# GET /v1/productos/42
# {"id":42}
```

Si ese trozo no es un número, como en `GET /v1/productos/abc`, FastAPI no ejecuta la función: responde 422 con un error de tipo `int_parsing` y el mensaje "Input should be a valid integer, unable to parse string as an integer".

### Paso 3. Un parámetro de consulta: lo que va después del `?`

Un parámetro de tipo simple (`int`, `str`, `bool`…) que no está en la ruta sale de la query string ([[query-string]]), los pares `clave=valor` que van tras el `?`. Si tiene valor por defecto ([[funciones-y-parametros]]), es opcional; si no lo tiene, es obligatorio.

```python
@app.get("/v1/productos")
def listar_productos(pagina: int = 1, tamano: int = 20):   # no están en la ruta: query string
    return {"pagina": pagina, "tamano": tamano}

# GET /v1/productos?pagina=2
# {"pagina":2,"tamano":20}
```

`tamano` no venía en la URL, así que vale su valor por defecto. Un tipo simple que no está en la ruta sale siempre de la query string, aunque se llame como una cabecera ([[cabeceras]]): para leer una cabecera hay que declararlo con `Header()`.

### Paso 4. El cuerpo: un parámetro que es un modelo de Pydantic

Cuando el cliente envía datos, como los productos de un pedido, van en el **cuerpo** de la petición (*body*, [[body]]), en JSON. Un parámetro cuyo tipo es un modelo de Pydantic ([[dataclasses-y-pydantic]]) sale de ahí: FastAPI lee el JSON, lo valida con el modelo y te entrega el objeto ya creado. `status_code=201` cambia el código de la respuesta de éxito: 201 significa "creado" ([[codigos-de-estado]]).

```python
from pydantic import BaseModel

class LineaCrear(BaseModel):
    producto_id: int
    cantidad: int

class PedidoCrear(BaseModel):                  # versión corta, sin las reglas de la tienda
    lineas: list[LineaCrear]

@app.post("/v1/pedidos", status_code=201)
def crear_pedido(datos: PedidoCrear):          # es un modelo: sale del cuerpo
    return {"lineas": len(datos.lineas)}       # datos ya es un objeto, no texto JSON
# POST /v1/pedidos   {"lineas":[{"producto_id":42,"cantidad":2}]}
# {"lineas":1}
```

FastAPI decide así de dónde sale cada parámetro, según su documentación: si su nombre está en la ruta, de la ruta; si es de un tipo simple, de la query string; y si es un modelo de Pydantic, del cuerpo. La versión de `PedidoCrear` de la tienda, con sus reglas, está en [[proyecto-crear-pedido]].

### Paso 5. Más reglas con `Annotated` y `Path`

A veces el tipo no basta: un id tiene que ser un entero, pero además mayor que 0. `Annotated`, del módulo `typing`, junta un tipo con información extra para quien la quiera leer. Aquí esa información es `Path(gt=0)`: le dice a FastAPI que el parámetro sale de la ruta y que debe ser mayor que 0 (`gt`, de *greater than*). Para la query string existe `Query()`, que admite las mismas reglas.

```python
from typing import Annotated

from fastapi import Path

@app.get("/v1/productos/{id}")
def obtener_producto(id: Annotated[int, Path(gt=0)]):   # un entero, y mayor que 0
    return {"id": id}

# GET /v1/productos/42
# {"id":42}
```

Con `GET /v1/productos/0`, el 0 es un entero pero no cumple la regla. FastAPI no ejecuta la función y responde 422, con un error de tipo `greater_than` y el mensaje "Input should be greater than 0". No es un 404, porque la ruta sí existe, ni un 400: FastAPI responde 422 a los datos que no cumplen las reglas, y 200 cuando todo va bien.

### Paso 6. En el proyecto: el router de productos

`router = APIRouter()` funciona como `app`, pero solo para las rutas de este archivo; `app/main.py` lo une a la aplicación. `repository` es el módulo que hace las consultas de productos.

```python
# app/productos/router.py
from typing import Annotated
from fastapi import APIRouter, Path

from app.productos import repository     # se da por hecho: las consultas de productos

router = APIRouter()

@router.get("/v1/productos")
def listar_productos(pagina: int = 1, tamano: int = 20):   # de la query string
    return repository.listar(pagina, tamano)

@router.get("/v1/productos/{id}")
def obtener_producto(id: Annotated[int, Path(gt=0)]):     # de la ruta, mayor que 0
    return repository.buscar(id)                           # (sin el caso 404)
```

Son los dos endpoints de productos de la tienda; el primero ya lo viste en [[funciones-y-parametros]]. Con `GET /v1/productos?pagina=2`, FastAPI llama a `listar_productos` con `pagina=2` y `tamano=20`; con `GET /v1/productos/42`, a `obtener_producto` con `id=42`. Qué hacer cuando el producto no existe se ve en [[errores-y-httpexception]], y el cuerpo lo usa `POST /v1/pedidos`, que ves completo en [[proyecto-crear-pedido]].

## bad

```python
@app.get("/v1/clientes/{id}")          # la ruta con parámetro, declarada primero
def obtener_cliente(id: int):
    return {"id": id}

@app.get("/v1/clientes/me")            # la ruta fija, declarada después
def obtener_cliente_actual():
    return {"nombre": "Ana"}           # en la tienda, el cliente que hace la petición
```

`GET /v1/clientes/me` nunca llega a su función: FastAPI prueba las rutas en el orden en que las declaraste, `/v1/clientes/{id}` también encaja con `me`, y al convertir `me` en un entero responde 422 con un error de tipo `int_parsing`. Se nota la primera vez que un cliente pide sus propios datos.

## good

```python
@app.get("/v1/clientes/me")            # la ruta fija, primero
def obtener_cliente_actual():
    return {"nombre": "Ana"}           # en la tienda, el cliente que hace la petición

@app.get("/v1/clientes/{id}")          # la ruta con parámetro, después
def obtener_cliente(id: int):
    return {"id": id}
```

Con la ruta fija primero, `GET /v1/clientes/me` llega a `obtener_cliente_actual`, y cualquier otro valor, como el 1 de `GET /v1/clientes/1`, sigue llegando a `obtener_cliente`.

## bridge:typescript

En Express escribes la ruta con `:id` y lees los datos de `req.params`, `req.query` y `req.body`; este último, solo si añades un middleware como `express.json()`. Su documentación avisa que esos valores vienen del usuario y hay que validarlos antes de usarlos, así que la conversión y la validación las haces tú, por ejemplo con Zod. La diferencia que más confunde: en FastAPI no lees los datos de un objeto petición; de dónde sale cada dato, su tipo y sus reglas los dice la firma de la función.

## interview

Una path operation es un método HTTP, una ruta y la función que atiende esa petición. FastAPI decide de dónde sale cada parámetro por cómo lo declaro: si su nombre está en la ruta, de la ruta; si es de un tipo simple, de la query string, y es obligatorio si no tiene valor por defecto; y si es un modelo de Pydantic, del cuerpo. Con el type hint lo convierte y lo valida, y con `Annotated` y `Path` o `Query` le añado reglas, como `gt=0`. Si un dato no cumple, responde 422 sin ejecutar mi función. Y declaro las rutas fijas, como `/v1/clientes/me`, antes que las que tienen un parámetro en ese mismo tramo, como `/v1/clientes/{id}`, porque FastAPI usa la primera que encaja.

## myths

- **"Los parámetros de consulta siempre son opcionales."** Solo si tienen valor por defecto. Con `def listar_productos(pagina: int)`, `pagina` es obligatoria: sin `?pagina=` en la URL, FastAPI responde 422 con un error de tipo `missing` y el mensaje "Field required".
- **"Lo que llega en la URL es texto, así que lo convierto yo."** Llega como texto, pero FastAPI lo convierte según el type hint: con `id: int`, la función recibe el número 42, no el texto `"42"`. Y si no se puede convertir, ni siquiera la ejecuta.
- **"FastAPI sabe de dónde sale un parámetro por su nombre."** Solo en la ruta: el nombre tiene que coincidir con el que va entre llaves. Para lo demás mira el tipo: un tipo simple sale de la query string, y un modelo de Pydantic, del cuerpo, se llamen como se llamen.
- **"FastAPI elige la ruta que mejor encaja, la más concreta."** Las prueba en el orden en que las declaraste y usa la primera que encaja. `{id}` acepta cualquier texto en ese tramo de la dirección, también `me`; que sea un `int` se comprueba después, con la ruta ya elegida. Por eso `/v1/clientes/me` va antes que `/v1/clientes/{id}`, como en el ejemplo bueno.

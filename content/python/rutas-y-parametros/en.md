---
title: Routes, path parameters, query params and body
short: Routes and parameters
summary: "A path operation ties together method, path and function. FastAPI takes each parameter from the path, the query string or the body."
concepts:
  path-operation:
    name: path operation
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: "With the path `/v1/productos/{id}` and the signature `def obtener_producto(id: int, pagina: int, datos: PedidoCrear)`, where does `pagina` come from?"
        options:
          - From the path
          - From the query string
          - From the body
          - From the headers
        answer: 1
        why: "`pagina` does not appear between the braces of the path and its type is simple, so FastAPI looks for it in the query string. Since it has no default value, it is also required: without `?pagina=` in the URL, the response is a 422."
  - type: choice
    prompt: Which status code does it return?
    items:
      - q: "`GET /v1/productos/0` with `id: Annotated[int, Path(gt=0)]`."
        options:
          - "200"
          - "400"
          - "404"
          - "422"
        answer: 3
        why: "0 is an integer, but it does not satisfy `gt=0`. FastAPI checks it before running the function and responds with a validation error, of type `greater_than`: the path exists, what fails is the data."
---

## definition

A **path operation** is the combination of an HTTP method, a path and the function that handles that request. `@app.get("/v1/productos")` above `def listar_productos()` tells FastAPI: "when a GET arrives at `/v1/productos`, run this function".

FastAPI reads the parameters of that function to know what data it needs and where to get it from: from the path, from the query string (what goes after the `?` in the URL) or from the request body. And it converts them to the type you declared with its type hint ([[type-hints]]).

## analogy

A delivery address. The path is the street and number: it identifies which resource you want (the path parameter, like product 42). The query string is the optional instructions, like "leave it at the front desk" (the page you want to see). And the body is the package you carry (the order data). The courier (FastAPI) knows where to look for each thing without you telling it.

## problem

Without this, every endpoint would have to read the URL and the body by hand, turn each text into a number and check that everything arrived, each one in its own way. With FastAPI, a value that is no good, like the `abc` in `/v1/productos/abc`, is rejected with a 422 before your function runs.

## code:example

### Step 1. A path operation: method, path and function

`@app.get(...)` is a decorator with arguments ([[decoradores]]): it registers the function for the GET method and that path. FastAPI runs it every time that request arrives and turns what it returns into JSON.

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/v1/productos")              # GET method, path /v1/productos
def listar_productos():                 # the function that handles that request
    return [{"id": 42, "precio": 38000}]   # FastAPI turns it into JSON

# GET /v1/productos
# [{"id":42,"precio":38000}]
```

### Step 2. A path parameter: the part of the address that changes

In the path `/v1/productos/{id}`, the braces mark a piece that changes from one request to another: `{id}`. It is a **path parameter** ([[parametro-de-ruta]]). FastAPI looks for a parameter of the function with that same name, passes it that piece of the URL and converts it to the type you declared.

```python
@app.get("/v1/productos/{id}")
def obtener_producto(id: int):          # id comes from the path: it has the same name as {id}
    return {"id": id}                   # the number 42 arrives, not the text "42"

# GET /v1/productos/42
# {"id":42}
```

If that piece is not a number, as in `GET /v1/productos/abc`, FastAPI does not run the function: it responds 422 with an error of type `int_parsing` and the message "Input should be a valid integer, unable to parse string as an integer".

### Step 3. A query parameter: what goes after the `?`

A parameter of a simple type (`int`, `str`, `bool`...) that is not in the path comes from the query string ([[query-string]]), the `key=value` pairs that go after the `?`. If it has a default value ([[funciones-y-parametros]]), it is optional; if it does not, it is required.

```python
@app.get("/v1/productos")
def listar_productos(pagina: int = 1, tamano: int = 20):   # not in the path: query string
    return {"pagina": pagina, "tamano": tamano}

# GET /v1/productos?pagina=2
# {"pagina":2,"tamano":20}
```

`tamano` did not come in the URL, so it takes its default value. A simple type that is not in the path always comes from the query string, even if it is named like a header ([[cabeceras]]): to read a header you have to declare it with `Header()`.

### Step 4. The body: a parameter that is a Pydantic model

When the client sends data, like the products of an order, it goes in the request **body** ([[body]]), as JSON. A parameter whose type is a Pydantic model ([[dataclasses-y-pydantic]]) comes from there: FastAPI reads the JSON, validates it with the model and hands you the object already created. `status_code=201` changes the code of the success response: 201 means "created" ([[codigos-de-estado]]).

```python
from pydantic import BaseModel

class LineaCrear(BaseModel):
    producto_id: int
    cantidad: int

class PedidoCrear(BaseModel):                  # short version, without the store's rules
    lineas: list[LineaCrear]

@app.post("/v1/pedidos", status_code=201)
def crear_pedido(datos: PedidoCrear):          # it is a model: it comes from the body
    return {"lineas": len(datos.lineas)}       # datos is already an object, not JSON text
# POST /v1/pedidos   {"lineas":[{"producto_id":42,"cantidad":2}]}
# {"lineas":1}
```

This is how FastAPI decides where each parameter comes from, according to its documentation: if its name is in the path, from the path; if it is of a simple type, from the query string; and if it is a Pydantic model, from the body. The store's version of `PedidoCrear`, with its rules, is in [[proyecto-crear-pedido]].

### Step 5. More rules with `Annotated` and `Path`

Sometimes the type is not enough: an id has to be an integer, but also greater than 0. `Annotated`, from the `typing` module, joins a type with extra information for whoever wants to read it. Here that information is `Path(gt=0)`: it tells FastAPI that the parameter comes from the path and that it must be greater than 0 (`gt`, from *greater than*). For the query string there is `Query()`, which accepts the same rules.

```python
from typing import Annotated

from fastapi import Path

@app.get("/v1/productos/{id}")
def obtener_producto(id: Annotated[int, Path(gt=0)]):   # an integer, and greater than 0
    return {"id": id}

# GET /v1/productos/42
# {"id":42}
```

With `GET /v1/productos/0`, the 0 is an integer but it does not satisfy the rule. FastAPI does not run the function and responds 422, with an error of type `greater_than` and the message "Input should be greater than 0". It is not a 404, because the path does exist, nor a 400: FastAPI responds 422 to data that does not satisfy the rules, and 200 when everything goes well.

### Step 6. In the project: the products router

`router = APIRouter()` works like `app`, but only for the paths in this file; `app/main.py` joins it to the application. `repository` is the module that runs the product queries.

```python
# app/productos/router.py
from typing import Annotated
from fastapi import APIRouter, Path

from app.productos import repository     # taken for granted: the product queries

router = APIRouter()

@router.get("/v1/productos")
def listar_productos(pagina: int = 1, tamano: int = 20):   # from the query string
    return repository.listar(pagina, tamano)

@router.get("/v1/productos/{id}")
def obtener_producto(id: Annotated[int, Path(gt=0)]):     # from the path, greater than 0
    return repository.buscar(id)                           # (without the 404 case)
```

These are the store's two product endpoints; you already saw the first one in [[funciones-y-parametros]]. With `GET /v1/productos?pagina=2`, FastAPI calls `listar_productos` with `pagina=2` and `tamano=20`; with `GET /v1/productos/42`, it calls `obtener_producto` with `id=42`. What to do when the product does not exist is in [[errores-y-httpexception]], and the body is used by `POST /v1/pedidos`, which you see in full in [[proyecto-crear-pedido]].

## bad

```python
@app.get("/v1/clientes/{id}")          # the route with a parameter, declared first
def obtener_cliente(id: int):
    return {"id": id}

@app.get("/v1/clientes/me")            # the fixed route, declared after it
def obtener_cliente_actual():
    return {"nombre": "Ana"}           # in the store, the customer making the request
```

`GET /v1/clientes/me` never reaches its function: FastAPI tries the routes in the order you declared them, `/v1/clientes/{id}` also matches `me`, and when it converts `me` to an integer it responds 422 with an error of type `int_parsing`. You notice it the first time a customer asks for their own data.

## good

```python
@app.get("/v1/clientes/me")            # the fixed route, first
def obtener_cliente_actual():
    return {"nombre": "Ana"}           # in the store, the customer making the request

@app.get("/v1/clientes/{id}")          # the route with a parameter, after it
def obtener_cliente(id: int):
    return {"id": id}
```

With the fixed route first, `GET /v1/clientes/me` reaches `obtener_cliente_actual`, and any other value, like the 1 in `GET /v1/clientes/1`, still reaches `obtener_cliente`.

## bridge:typescript

In Express you write the path with `:id` and read the data from `req.params`, `req.query` and `req.body`; the latter only if you add a middleware like `express.json()`. Its documentation warns that those values come from the user and must be validated before using them, so you do the conversion and the validation yourself, for example with Zod. The difference that confuses most: in FastAPI you do not read the data from a request object; the function's signature says where each piece of data comes from, its type and its rules.

## interview

A path operation is an HTTP method, a path and the function that handles that request. FastAPI decides where each parameter comes from by how I declare it: if its name is in the path, from the path; if it is of a simple type, from the query string, and it is required if it has no default value; and if it is a Pydantic model, from the body. With the type hint it converts and validates it, and with `Annotated` and `Path` or `Query` I add rules, like `gt=0`. If a value does not satisfy them, it responds 422 without running my function. And I declare fixed routes, like `/v1/clientes/me`, before the ones that have a parameter in that same segment, like `/v1/clientes/{id}`, because FastAPI uses the first one that matches.

## myths

- **"Query parameters are always optional."** Only if they have a default value. With `def listar_productos(pagina: int)`, `pagina` is required: without `?pagina=` in the URL, FastAPI responds 422 with an error of type `missing` and the message "Field required".
- **"What arrives in the URL is text, so I convert it myself."** It arrives as text, but FastAPI converts it according to the type hint: with `id: int`, the function receives the number 42, not the text `"42"`. And if it cannot be converted, it does not even run it.
- **"FastAPI knows where a parameter comes from by its name."** Only in the path: the name has to match the one between braces. For everything else it looks at the type: a simple type comes from the query string, and a Pydantic model, from the body, whatever they are called.
- **"FastAPI picks the route that fits best, the most specific one."** It tries them in the order you declared them and uses the first one that matches. `{id}` accepts any text in that segment of the address, `me` included; whether it is an `int` is checked afterwards, with the route already chosen. That is why `/v1/clientes/me` goes before `/v1/clientes/{id}`, as in the good example.

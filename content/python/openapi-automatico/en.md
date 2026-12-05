---
title: Automatic OpenAPI and documentation
short: OpenAPI
summary: "FastAPI describes your API in an OpenAPI schema from the routes and the models, and shows it as documentation at /docs and /redoc."
concepts:
  openapi:
    name: OpenAPI
    aliases: []
---

## definition

**OpenAPI** is a standard format to describe an API: which routes it has, what data each one receives and what it can respond. FastAPI writes that description for you, from your routes, their parameters and their models, and turns it into a web page where you can read the API and try it.

That description is called the **schema**: a JSON document that always matches your code, because it comes from it.

## analogy

A restaurant menu that reprints itself every time you change a recipe (the schema). If you add a dish (a route) or change an ingredient (a field of a model), the new menu already says so. What the kitchen does on its own, like warning that a dish has run out (a 404 that you throw with `raise`), only appears if you write it down on the menu (`responses`).

## problem

Documentation written by hand goes out of date as soon as you change a field, and the frontend ends up sending data that the API no longer accepts. And even if the schema is automatic, it does not guess the errors your code throws: if you do not declare them, the documentation of `GET /v1/pedidos/{id}` does not say that it can respond 403 or 404.

## code:example

### Step 1. FastAPI writes the schema without you doing anything

`app.openapi()` returns the schema as a Python dictionary. This endpoint has no line of documentation, and yet the schema already carries its route and its responses.

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class ClienteCrear(BaseModel):
    nombre: str
    email: str

@app.post("/v1/clientes", status_code=201)
def crear_cliente(datos: ClienteCrear):
    return datos

print(list(app.openapi()["paths"]["/v1/clientes"]["post"]["responses"]))
# ['201', '422']
```

The 201 comes from `status_code=201`, and the 422 is added by FastAPI because it validates the body with `ClienteCrear` and responds 422 if it does not comply ([[modelos-y-response-model]]). The schema also states the version of the format: `app.openapi()["openapi"]` is `"3.1.0"`.

### Step 2. Three addresses: `/docs`, `/redoc` and `/openapi.json`

FastAPI serves the schema and two pages that show it, without you writing any route for them. With the application running on your machine:

```text
http://127.0.0.1:8000/docs           # Swagger UI: you read each endpoint and try it
http://127.0.0.1:8000/redoc          # ReDoc: the same API, to read it
http://127.0.0.1:8000/openapi.json   # the schema in JSON, which the other two come from
```

In `/docs` you fill in the data of an endpoint and send the request from the browser, with no other tool.

### Step 3. The name of the API, the tags and the summary of each endpoint

`title` and `version` name the API; `version` is your API's, not OpenAPI's. `tags` groups the endpoints in the documentation, and `summary` is the phrase that appears next to each one.

```python
app = FastAPI(title="Store API", version="1.0.0")

@app.get("/v1/pedidos/{id}", tags=["pedidos"], summary="Get an order")
def obtener_pedido(id: int):
    return {"id": id}

esquema = app.openapi()
print(esquema["info"])
# {'title': 'Store API', 'version': '1.0.0'}
print(esquema["paths"]["/v1/pedidos/{id}"]["get"]["summary"])
# Get an order
```

Without `summary`, FastAPI uses the name of the function: in step 1, `crear_cliente` appears as "Crear Cliente".

### Step 4. What you throw with `raise` does not appear if you do not declare it

The schema comes from the function's signature and its decorator. What the function does inside, like throwing a 404, FastAPI does not see:

```python
from fastapi import HTTPException

app = FastAPI()

@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    raise HTTPException(status_code=404, detail="Order not found")   # always 404, for the example

print(list(app.openapi()["paths"]["/v1/pedidos/{id}"]["get"]["responses"]))
# ['200', '422']
```

For the documentation to say it, it is declared in `responses`: a dictionary with each code and its description, like `responses={404: {"description": "The order does not exist"}}`.

### Step 5. In the project: the name, the tags and the errors of `GET /v1/pedidos/{id}`

`app/main.py` gives the name and the version of the API and puts a tag on each router when including it ([[estructura-del-proyecto]]):

```python
# app/main.py
app = FastAPI(title="Store API", version="1.0.0")   # the title of /docs

app.include_router(productos_router, tags=["productos"])   # each router, in its group
app.include_router(clientes_router, tags=["clientes"])     # the login stays here: it lives in this router
app.include_router(pedidos_router, tags=["pedidos"])
app.include_router(pagos_router, tags=["pagos"])
```

And `obtener_pedido` declares the two errors it throws, the 403 and the 404 from [[codigos-de-estado]]:

```python
# app/pedidos/router.py
@router.get(
    "/v1/pedidos/{id}",
    response_model=PedidoPublico,
    summary="Get an order",
    responses={
        403: {"description": "The order belongs to another customer"},
        404: {"description": "The order does not exist"},
    },
)
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    ...   # the inside does not change: it looks for the order and throws the 403 or the 404
```

With this, the store's documentation groups its endpoints in four tags, and that of `GET /v1/pedidos/{id}` lists four responses: 200, 403, 404 and 422. The other endpoints show the name of their function as the summary, like "Crear Pedido".

## bad

```python
@router.get("/v1/pedidos/{id}", response_model=PedidoPublico)
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    """Returns an order. Responds 403 if it belongs to another customer and 404 if it does not exist."""
```

FastAPI uses the text of the function (what goes between triple quotes, its *docstring*) as the description of the endpoint, so the sentence shows in `/docs`. But the list of responses still says 200 and 422: the 403 and the 404 are only in the text.

## good

```python
@router.get("/v1/pedidos/{id}", response_model=PedidoPublico,
            responses={403: {"description": "The order belongs to another customer"},
                       404: {"description": "The order does not exist"}})
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    ...
```

Both errors are in the schema's list of responses, each with its code and its description.

## bridge:typescript

If you have consumed an API with Swagger, `/docs` is the same thing. The difference that surprises the most coming from the frontend: here nobody writes the documentation, it comes from the type hints and the models. And from `/openapi.json` you can generate the types and the functions of a TypeScript client: the FastAPI documentation has a guide to do it with tools like Hey API or OpenAPI Generator, instead of writing the interfaces by hand.

## interview

FastAPI generates an OpenAPI schema from the routes, the type hints and the Pydantic models, so the documentation always matches the code. It serves it at `/openapi.json` and shows it at `/docs`, with Swagger UI, where each endpoint can be tried, and at `/redoc`. The validation 422 appears on its own; the errors I throw with `raise`, like a 403 or a 404, I declare in `responses` so that the schema lists them. With `title`, `version`, `tags` and `summary` the documentation reads better.

## myths

- **"The documentation includes all the errors my code throws."** Only those you declare in `responses`. The 422 does appear without writing anything, because it is produced by FastAPI's validation, and FastAPI knows what it validates from the endpoint's signature; a `raise` inside the function it does not see.
- **"The `version` in `FastAPI(...)` is the OpenAPI version."** It is your API's, the one you decide to raise when it changes. The format's one is set by FastAPI in the schema: `"openapi": "3.1.0"`.
- **"`/docs` only exists while you develop."** It is wherever the application runs, in production too, as long as you do not remove it. It is turned off with `docs_url=None` and `redoc_url=None` in `FastAPI(...)`, or `openapi_url=None`, which also turns off the other two because both read the schema. The store leaves them as they come.

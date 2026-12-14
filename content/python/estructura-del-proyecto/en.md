---
title: Structure of a real project
short: Project structure
summary: "One folder per feature and one file per task: router, schemas, models, service and repository. Settings reads the configuration."
concepts:
  api-router:
    name: APIRouter
    aliases: []
  capas:
    name: layers (router, service, repository)
    aliases:
      - capas (router, servicio, repositorio)
  settings:
    name: Settings
    aliases: []
exercises:
  - type: classify
    prompt: Which layer does each thing go in?
    categories:
      - router
      - service
      - repository
      - schemas
      - config
    items:
      - text: Validate there is stock before creating the order
        category: service
        why: "It is a rule of the store: it decides what can be done and knows nothing about HTTP. That is why `comprobar_stock` lives in `service.py` and the router only calls it."
      - text: Define the /v1/pedidos route and status_code 201
        category: router
        why: "The route and the status code of the response are HTTP details, and the router is the layer that translates between HTTP and the rest of the application."
      - text: Run a SELECT with filters and pagination
        category: repository
        why: "It is data access: the repository holds the queries, so that the router and the service do not write SQL."
      - text: Read DATABASE_URL from the environment
        category: config
        why: "The address of the database changes from one machine to another and carries a password: it is not written in the code, `Settings` in `app/core/config.py` reads it."
      - text: Declare which fields the POST accepts
        category: schemas
        why: "What comes in and what goes out is declared with Pydantic models in `schemas.py`, like `PedidoCrear`; FastAPI uses them to validate the request before calling the endpoint."
---

## definition

A FastAPI project is split into folders by **feature** (products, customers, orders, payments) and, inside each one, into files by **responsibility**: the *router* handles HTTP, the *service* applies the business rules and the *repository* makes the queries to the database. These separate parts are called **layers**.

The configuration that changes from one machine to another, like the address of the database, is not written in the code: **`Settings`** reads it from the environment variables, the values that the operating system passes to a program when it starts it.

## analogy

In a restaurant, the waiter (the router) takes the order and carries it to the kitchen, the chef (the service) decides whether it can be prepared and the storekeeper (the repository) brings the ingredients. The waiter does not cook and the chef does not wait tables. What changes from one restaurant to another, like the password of the cash register (the configuration), is not in the recipe: each restaurant writes it in its own notebook (the `.env` file).

## problem

With everything in a single file, the endpoint that creates an order mixes HTTP, the query for the products and the stock rule: to test the rule you have to make a request, and it cannot be reused. And if the database password is written in the code, it reaches the repository with every commit and it is the same on your machine and on the server.

## code:example

### Step 1. One folder per feature, one file per responsibility

This is how the store is laid out. Each folder of `app/` groups a feature, and its files are always named the same, so you know where to look. `router.py` has the endpoints; `schemas.py`, the Pydantic models of what comes in and what goes out (like `PedidoCrear`, what the `POST` of an order accepts); `models.py`, the tables; `service.py`, the business rules, and `repository.py`, the queries.

```text
tienda-api/
├── .env                    # the secret configuration: never goes to the repository
└── app/
    ├── __init__.py         # empty: makes app/ a package
    ├── main.py             # creates the application and joins the routers
    ├── core/config.py      # Settings: reads the configuration
    ├── deps.py             # SessionDep and ClienteActual, for all the routers
    ├── pedidos/
    │   ├── __init__.py     # empty, as in every folder of app/
    │   ├── router.py       # the endpoints: what is HTTP
    │   ├── schemas.py      # what comes in and what goes out
    │   ├── models.py       # the tables
    │   ├── service.py      # the business rules, with no HTTP at all
    │   └── repository.py   # the queries to the database
    └── productos/ ...      # and also clientes/ and pagos/
```

Every folder of `app/`, `core/` included, has an empty `__init__.py`, which makes it a package ([[modulos-y-paquetes]]). The complete tree has more files: the connection to the database in `app/db.py` ([[orm-y-sesiones]]), the migrations ([[migraciones-con-alembic]]), the tests in `tests/` ([[pytest-y-testclient]]) and what the container needs ([[despliegue-uvicorn-docker]]).

### Step 2. The layers: the router receives and the service decides

When `POST /v1/pedidos` arrives, the router does what is HTTP: it receives the data and responds. The stock rule (not ordering more units than there are) is not in the router, but in `comprobar_stock`, a function in `app/pedidos/service.py` that knows nothing about HTTP and, if there is not enough stock, raises the `StockInsuficiente` exception. This is how it looks inside `crear_pedido`:

```python
# app/pedidos/router.py (inside crear_pedido)
    productos = buscar_productos(datos, session)
    for linea, producto in zip(datos.lineas, productos):
        comprobar_stock(producto, linea.cantidad)   # the rule lives in the service
```

`crear_pedido` is the endpoint of [[proyecto-crear-pedido]] with these two lines added before creating the order. If there is not enough stock, `StockInsuficiente` comes out of the service, goes through the router and a handler in `app/main.py` turns it into a 409 ([[errores-y-httpexception]]). The service decides and `main.py` responds; that is why the rule can be tested by calling the function, without any request.

The third layer, the repository, holds the queries: a SQL `SELECT` with its filters and its pagination goes there. The product endpoints call `repository.listar(pagina, tamano)` and do not write any query.

### Step 3. Each folder has its router, and `main.py` joins them

An `APIRouter` is a group of routes that lives in its own file; the FastAPI documentation describes it as a "mini FastAPI". It is created with `router = APIRouter()` and decorated the same way as `app`: `@router.post("/v1/pedidos", status_code=201)` declares the route and the status code of the response, as in [[rutas-y-parametros]]. `app/main.py` creates the application and adds the four routers to it with `include_router`:

```python
# app/main.py
from fastapi import FastAPI

from app.clientes.router import router as clientes_router   # all four are called router:
from app.pagos.router import router as pagos_router         # as gives each its own name
from app.pedidos.router import router as pedidos_router
from app.productos.router import router as productos_router

app = FastAPI(title="Store API", version="1.0.0")

app.include_router(productos_router, tags=["productos"])   # the tag groups its routes
app.include_router(clientes_router, tags=["clientes"])     # in the documentation
app.include_router(pedidos_router, tags=["pedidos"])
app.include_router(pagos_router, tags=["pagos"])
```

`title` and `version` are the name and the version of the API, and `tags` puts a tag on all the routes of a router; both can be seen in the automatic documentation ([[openapi-automatico]]). `include_router` also accepts `prefix`, a common beginning for all the routes of that router, like `"/v1/pedidos"`. The store does not use it: each decorator carries the complete route.

### Step 4. `Settings` reads the configuration from the environment variables

`BaseSettings`, from the pydantic-settings library, is like Pydantic's `BaseModel`, but it fills its fields with the environment variables. Each field looks for the variable with its same name, ignoring case: `secret_key` is filled from `SECRET_KEY`. And as in a Pydantic model, the text is converted to the type of the field ([[dataclasses-y-pydantic]]). `uv add fastapi` does not bring this library: it is added with `uv add pydantic-settings`.

```python
import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    secret_key: str            # required: it has no default value
    token_minutos: int = 30    # if it is missing from the environment, it is 30

os.environ["SECRET_KEY"] = "clave-de-ejemplo"   # here, by hand; for real the system sets them
os.environ["TOKEN_MINUTOS"] = "15"              # an environment variable is always text...
settings = Settings()
print(settings.secret_key)
# clave-de-ejemplo
print(settings.token_minutos + 1)               # ...but the field is already an integer
# 16
```

### Step 5. If a required value is missing, the application does not start

`settings = Settings()` is written in the module, outside any function, so it runs only once: when it is imported, as the application starts. If a required field is missing, it fails there, with an error that says which one, and not in the middle of a request.

```python
from pydantic import ValidationError

del os.environ["SECRET_KEY"]   # as on a machine where nobody configured it
try:
    Settings()
except ValidationError as error:
    print(error)
# 1 validation error for Settings
# secret_key
#   Field required [type=missing, input_value={'token_minutos': '15'}, input_type=dict]
#     For further information visit https://errors.pydantic.dev/2.14/v/missing
```

### Step 6. In the project: `app/core/config.py` and the `.env` file

Writing the variables by hand every time would be inconvenient. The store keeps its values in a `.env` file, in the `tienda-api/` folder, and never pushes it to the repository ([[gitignore-y-secretos]]): it carries the database password and the key that signs the tokens.

```text
# .env
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@localhost:5432/tienda
SECRET_KEY=clave-secreta-de-ejemplo-de-32-bytes
CORS_ORIGINS=["https://app.tienda.co","http://localhost:4200"]
```

```python
# app/core/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")   # besides the environment, it reads this file

    database_url: str
    secret_key: str
    token_minutos: int = 30
    cors_origins: list[str]       # in the .env, a JSON list: with brackets and quotes

settings = Settings()             # once, at startup; the other files import this object
```

`DATABASE_URL` fills `database_url`, and so on for each field. `env_file=".env"` looks for the file in the folder from which you start the application. If a variable is in both the environment and the `.env`, the one in the environment wins; and if there is no `.env`, `Settings` uses only the variables, which is how the values reach the server. This `settings` is the one imported by `app/db.py` to connect ([[orm-y-sesiones]]), `app/core/security.py` to sign the tokens ([[autenticacion-en-fastapi]]) and `app/main.py` for CORS ([[middleware-y-cors]]).

## bad

```python
@app.post("/v1/pedidos", status_code=201)
def crear_pedido(datos: PedidoCrear):
    engine = create_engine("postgresql+psycopg://tienda:1234@localhost:5432/tienda")
    with Session(engine) as session:          # the connection, with its password, in the endpoint
        for linea in datos.lineas:
            consulta = select(Producto).where(Producto.id == linea.producto_id)
            producto = session.exec(consulta).one()                 # the query, here
            if linea.cantidad > producto.stock:                     # and the rule, here
                raise HTTPException(status_code=409, detail="Out of stock")
        # ...and right here the order would be saved
```

The password reaches the repository with the code, and the stock rule can only be tested with a request and a real database. You notice it the day someone reads the repository, or when you want to use the rule somewhere else.

## good

```python
@router.post("/v1/pedidos", status_code=201, response_model=PedidoPublico)
def crear_pedido(datos: PedidoCrear, cliente: ClienteActual, session: SessionDep, response: Response):
    productos = buscar_productos(datos, session)    # the session arrives through SessionDep
    for linea, producto in zip(datos.lineas, productos):
        comprobar_stock(producto, linea.cantidad)   # the rule, in the service
    # ...and it goes on to save the order, as in proyecto-crear-pedido
```

The connection arrives through `SessionDep` and its address comes from `Settings`; the rule is in the service, which is tested without HTTP.

## bridge:typescript

It is the organization by *features* that you already use in a frontend: one folder per feature, with its components, its services and its models. `Settings` is similar to reading `import.meta.env` in Vite, with a difference that confuses: Vite replaces those variables at compile time, so their values end up inside the code you publish; `Settings` reads them every time the application starts, and it also checks their types.

## interview

I organize the project by feature, and inside each folder I separate the router, the schemas, the models, the service and, if needed, the repository. The router only handles HTTP; the service applies the business rules and raises its own exceptions, with no HTTP at all, which a handler in `main.py` turns into responses; the repository holds the queries. Each folder has its `APIRouter`, and `main.py` joins them with `include_router`. The configuration comes from environment variables with pydantic-settings, with their types checked, and if a value is missing the application does not start. And I adjust the number of layers to the size of each part.

## myths

- **"The more layers, the better."** A layer that only passes the call on to the next one is code to maintain that adds nothing. The store is uneven on purpose: `productos/` and `pedidos/` have `repository.py`, and `clientes/` and `pagos/` do not. Their few queries, like `buscar_por_email`, live in the service or use the session directly.
- **"The service can raise `HTTPException` and save itself the custom exception."** It would work, but the stock rule would be tied to HTTP: a test that calls `comprobar_stock`, or any code that does not serve requests, would get an error with an HTTP status code inside. With `StockInsuficiente`, the service does not know who calls it, and how to respond is decided by `main.py`.
- **"The `.env` goes to the repository with everything else."** It carries the database password and the key that signs the tokens: whoever reads the repository can get into the database and sign tokens for any customer ([[autenticacion-en-fastapi]]). It stays on each machine, and the server receives those values as environment variables.

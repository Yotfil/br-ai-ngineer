---
title: "Project: the full API, from folders to container"
short: "Project: the full API"
summary: "The whole store: the errors in Problem Details format, the cacheable product list, the tests and the container."
---

## context

We are going to see the whole store, ready to deploy: how `app/main.py` answers every error in a standard format, the product list, the tests with a replaced database and the container. The store's application, at `https://app.tienda.co`, uses it, and so does anyone reading its documentation at `/docs`. Until now, every error in the store answered `{"detail": …}`; in this entry they switch to the Problem Details format. You will see six parts from five files: `app/main.py`, `app/productos/router.py`, `tests/conftest.py`, `tests/test_clientes.py` and the `Dockerfile`.

## walkthrough

### Part 1. One function for all the errors, in Problem Details format

```python
# app/main.py (after creating the app and including the routers)
from http import HTTPStatus

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

def problema(request: Request, status: int, detalle: str,
             tipo: str = "about:blank", titulo: str | None = None,
             cabeceras: dict | None = None, **extra) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        media_type="application/problem+json",       # the standard's content type
        headers=cabeceras,
        content={"type": tipo, "title": titulo or HTTPStatus(status).phrase,
                 "status": status, "detail": detalle,
                 "instance": request.url.path, **extra},   # instance: the path that failed
    )

@app.exception_handler(StarletteHTTPException)   # Starlette's: it also catches its own 404s
def responder_error_http(request: Request, exc: StarletteHTTPException):
    return problema(request, exc.status_code, exc.detail, cabeceras=exc.headers)
# GET /v1/pedidos/7  →  404
# {"type":"about:blank","title":"Not Found","status":404,"detail":"Order not found","instance":"/v1/pedidos/7"}
```

`app/main.py` starts by creating the application and including the four routers with their tag ([[estructura-del-proyecto]]), which groups their routes in `/docs` ([[openapi-automatico]]). `problema` builds the Problem Details body ([[errores-problem-details]]): without a type of its own, `type` is `about:blank` and `title` is the code's standard phrase, in English. This handler converts every `HTTPException`, including a 401 with its `WWW-Authenticate: Bearer`, which it keeps; the 422 validation errors do not go through it and keep FastAPI's format, because converting them would need another handler, for `RequestValidationError`.

### Part 2. The store's errors, with their own type

```python
# app/main.py (continued)
from app.clientes.service import EmailYaRegistrado
from app.pedidos.service import StockInsuficiente

@app.exception_handler(StockInsuficiente)
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return problema(
        request, 409,
        f"Only {exc.disponible} units left of product {exc.producto_id}",
        tipo="https://api.tienda.co/errores/stock-insuficiente",
        titulo="Insufficient stock",
        producto_id=exc.producto_id, disponible=exc.disponible,   # extension members
    )

@app.exception_handler(EmailYaRegistrado)
def responder_email_ya_registrado(request: Request, exc: EmailYaRegistrado):
    return problema(
        request, 409, "A customer with that email already exists",
        tipo="https://api.tienda.co/errores/email-ya-registrado",
        titulo="Email already registered",
    )
# POST /v1/pedidos with 5 coffees, and only 2 left  →  409
# {"type":"https://api.tienda.co/errores/stock-insuficiente","title":"Insufficient stock","status":409,"detail":"Only 2 units left of product 42","instance":"/v1/pedidos","producto_id":42,"disponible":2}
```

They replace the two handlers that answered `{"detail": …}`, like the stock one in [[errores-y-httpexception]]. `StockInsuficiente` is raised by `comprobar_stock`, which `crear_pedido` calls for each line before saving the order ([[estructura-del-proyecto]]), and `EmailYaRegistrado`, by `guardar_cliente`. With a type of its own, the client tells the two 409s apart without reading the text.

### Part 3. The product list, paginated and cacheable

```python
# app/productos/router.py
from fastapi import APIRouter, Response

from app.productos import repository     # taken as given: the product queries

router = APIRouter()

@router.get("/v1/productos")
def listar_productos(response: Response, pagina: int = 1, tamano: int = 20):
    response.headers["Cache-Control"] = "public, max-age=60"   # any cache stores it for 60 s
    return repository.listar(pagina, tamano)
```

It is the `GET /v1/productos` from [[funciones-y-parametros]] with one more line. It meets what [[diseno-api-rest]] asks: the resource in the plural, the version in the path and the pagination in the query string. And `Cache-Control` lets the browser and the servers in between store the list for 60 seconds, like the product in [[cache-http]].

### Part 4. The tests use a database of their own

```python
# tests/conftest.py
import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

from app.db import get_session
from app.main import app

@pytest.fixture
def session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False},
                           poolclass=StaticPool)   # in-memory SQLite, empty in each test
    SQLModel.metadata.create_all(engine)           # no migrations: it creates the tables and that's it
    with Session(engine) as session:
        yield session

@pytest.fixture
def client(session):
    def get_session_de_prueba():
        return session
    app.dependency_overrides[get_session] = get_session_de_prueba   # the test session
    yield TestClient(app)
    app.dependency_overrides = {}                                    # and it is left as it was
```

The two *fixtures* prepare what each test asks for by name: `session`, an in-memory SQLite database, and `client`, a client that calls the application without a server, with `get_session` replaced by that session ([[pytest-y-testclient]]). The endpoints do not change: they still ask for `SessionDep`.

### Part 5. Two tests for the sign-up

```python
# tests/test_clientes.py (two of its tests)
ANA = {"nombre": "Ana", "email": "ana@example.com", "password": "clave-de-ejemplo"}

def test_registrar_cliente(client):
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
    assert respuesta.json() == {"id": 1, "nombre": "Ana", "email": "ana@example.com"}

def test_email_repetido(client):
    client.post("/v1/clientes", json=ANA)          # the first one is saved...
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 409            # ...and the second one collides with it
```

`client` arrives as a parameter, and with it, the empty database from the previous part: that is why Ana has id 1, and the repeated email only collides within its own test. They check the status code and not the body of the errors, so they pass the same with `{"detail": …}` as with Problem Details. They run with `uv run pytest`, from `tienda-api/`, thanks to the two lines of `pyproject.toml` that tell pytest where `app/` is.

### Part 6. The container

```text
# Dockerfile
FROM python:3.14-slim
# uv, copied from its official image, in a fixed version
COPY --from=ghcr.io/astral-sh/uv:0.13.12 /uv /uvx /bin/

COPY . /app
# without the development dependencies (pytest, httpx2): they are not needed to serve
ENV UV_NO_DEV=1
WORKDIR /app
# the exact versions from uv.lock; fails if uv.lock is not up to date
RUN uv sync --locked

CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "80"]
```

The image carries Python, the exact libraries from `uv.lock` and the code, and starts the store with Uvicorn on port 80. With `compose.yaml`, the API runs next to PostgreSQL and finds it by its service name, `db` ([[despliegue-uvicorn-docker]]).

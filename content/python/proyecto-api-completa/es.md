---
title: "Proyecto: la API completa, de las carpetas al contenedor"
short: "Proyecto: la API completa"
summary: "La tienda entera: los errores en formato Problem Details, el listado cacheable de productos, las pruebas y el contenedor."
---

## context

Vamos a ver la tienda entera, lista para desplegar: cómo `app/main.py` responde todos los errores en un formato estándar, el listado de productos, las pruebas con una base de datos sustituida y el contenedor. La usan la aplicación de la tienda, en `https://app.tienda.co`, y quien lea su documentación en `/docs`. Hasta aquí, cada error de la tienda respondía `{"detail": …}`; en esta entrada pasan al formato Problem Details. Verás seis partes de cinco archivos: `app/main.py`, `app/productos/router.py`, `tests/conftest.py`, `tests/test_clientes.py` y el `Dockerfile`.

## walkthrough

### Parte 1. Una función para todos los errores, en formato Problem Details

```python
# app/main.py (después de crear la app e incluir los routers)
from http import HTTPStatus

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

def problema(request: Request, status: int, detalle: str,
             tipo: str = "about:blank", titulo: str | None = None,
             cabeceras: dict | None = None, **extra) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        media_type="application/problem+json",       # el tipo de contenido del estándar
        headers=cabeceras,
        content={"type": tipo, "title": titulo or HTTPStatus(status).phrase,
                 "status": status, "detail": detalle,
                 "instance": request.url.path, **extra},   # instance: la ruta que falló
    )

@app.exception_handler(StarletteHTTPException)   # la de Starlette: atrapa también sus 404
def responder_error_http(request: Request, exc: StarletteHTTPException):
    return problema(request, exc.status_code, exc.detail, cabeceras=exc.headers)
# GET /v1/pedidos/7  →  404
# {"type":"about:blank","title":"Not Found","status":404,"detail":"Pedido no encontrado","instance":"/v1/pedidos/7"}
```

`app/main.py` empieza creando la aplicación e incluyendo los cuatro routers con su etiqueta ([[estructura-del-proyecto]]), que agrupa sus rutas en `/docs` ([[openapi-automatico]]). `problema` arma el cuerpo de Problem Details ([[errores-problem-details]]): sin un tipo propio, `type` es `about:blank` y `title` es la frase estándar del código, en inglés. Este manejador convierte toda `HTTPException`, también un 401 con su `WWW-Authenticate: Bearer`, que conserva; los 422 de validación no pasan por él y siguen con el formato de FastAPI, porque convertirlos pediría otro manejador, para `RequestValidationError`.

### Parte 2. Los errores de la tienda, con su tipo propio

```python
# app/main.py (sigue)
from app.clientes.service import EmailYaRegistrado
from app.pedidos.service import StockInsuficiente

@app.exception_handler(StockInsuficiente)
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return problema(
        request, 409,
        f"Solo quedan {exc.disponible} unidades del producto {exc.producto_id}",
        tipo="https://api.tienda.co/errores/stock-insuficiente",
        titulo="Stock insuficiente",
        producto_id=exc.producto_id, disponible=exc.disponible,   # campos propios
    )

@app.exception_handler(EmailYaRegistrado)
def responder_email_ya_registrado(request: Request, exc: EmailYaRegistrado):
    return problema(
        request, 409, "Ya existe un cliente con ese email",
        tipo="https://api.tienda.co/errores/email-ya-registrado",
        titulo="Email ya registrado",
    )
# POST /v1/pedidos con 5 cafés, y solo quedan 2  →  409
# {"type":"https://api.tienda.co/errores/stock-insuficiente","title":"Stock insuficiente","status":409,"detail":"Solo quedan 2 unidades del producto 42","instance":"/v1/pedidos","producto_id":42,"disponible":2}
```

Sustituyen a los dos manejadores que respondían `{"detail": …}`, como el del stock de [[errores-y-httpexception]]. `StockInsuficiente` la lanza `comprobar_stock`, que `crear_pedido` llama por cada línea antes de guardar el pedido ([[estructura-del-proyecto]]), y `EmailYaRegistrado`, `guardar_cliente`. Con un `type` propio, el cliente distingue los dos 409 sin leer el texto.

### Parte 3. El listado de productos, paginado y cacheable

```python
# app/productos/router.py
from fastapi import APIRouter, Response

from app.productos import repository     # se da por hecho: las consultas de productos

router = APIRouter()

@router.get("/v1/productos")
def listar_productos(response: Response, pagina: int = 1, tamano: int = 20):
    response.headers["Cache-Control"] = "public, max-age=60"   # cualquier caché la guarda 60 s
    return repository.listar(pagina, tamano)
```

Es `GET /v1/productos` de [[funciones-y-parametros]] con una línea más. Cumple lo de [[diseno-api-rest]]: el recurso en plural, la versión en la ruta y la paginación en la query string. Y `Cache-Control` deja que el navegador y los servidores intermedios guarden la lista 60 segundos, como el producto de [[cache-http]].

### Parte 4. Las pruebas usan una base de datos propia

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
                           poolclass=StaticPool)   # SQLite en memoria, vacía en cada prueba
    SQLModel.metadata.create_all(engine)           # sin migraciones: crea las tablas y ya
    with Session(engine) as session:
        yield session

@pytest.fixture
def client(session):
    def get_session_de_prueba():
        return session
    app.dependency_overrides[get_session] = get_session_de_prueba   # la sesión de prueba
    yield TestClient(app)
    app.dependency_overrides = {}                                    # y se deja como estaba
```

Las dos *fixtures* preparan lo que cada prueba pide por su nombre: `session`, una base de datos SQLite en memoria, y `client`, un cliente que llama a la aplicación sin servidor, con `get_session` sustituida por esa sesión ([[pytest-y-testclient]]). Los endpoints no cambian: siguen pidiendo `SessionDep`.

### Parte 5. Dos pruebas del registro

```python
# tests/test_clientes.py (dos de sus pruebas)
ANA = {"nombre": "Ana", "email": "ana@example.com", "password": "clave-de-ejemplo"}

def test_registrar_cliente(client):
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
    assert respuesta.json() == {"id": 1, "nombre": "Ana", "email": "ana@example.com"}

def test_email_repetido(client):
    client.post("/v1/clientes", json=ANA)          # el primero se guarda...
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 409            # ...y el segundo choca con él
```

`client` llega como parámetro, y con él, la base de datos vacía de la parte anterior: por eso Ana tiene el id 1, y el email repetido solo choca dentro de su propia prueba. Comprueban el código de estado y no el cuerpo de los errores, así que pasan igual con `{"detail": …}` que con Problem Details. Se ejecutan con `uv run pytest`, desde `tienda-api/`, gracias a las dos líneas de `pyproject.toml` que le dicen a pytest dónde está `app/`.

### Parte 6. El contenedor

```text
# Dockerfile
FROM python:3.14-slim
# uv, copiado de su imagen oficial, en una versión fija
COPY --from=ghcr.io/astral-sh/uv:0.13.12 /uv /uvx /bin/

COPY . /app
# sin las dependencias de desarrollo (pytest, httpx2): no hacen falta para servir
ENV UV_NO_DEV=1
WORKDIR /app
# las versiones exactas de uv.lock; falla si uv.lock no está al día
RUN uv sync --locked

CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "80"]
```

La imagen lleva Python, las librerías exactas de `uv.lock` y el código, y arranca la tienda con Uvicorn en el puerto 80. Con `compose.yaml`, la API corre junto a PostgreSQL y lo encuentra por el nombre de su servicio, `db` ([[despliegue-uvicorn-docker]]).

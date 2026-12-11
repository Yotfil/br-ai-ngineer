---
title: Testing with pytest and TestClient
short: pytest and TestClient
summary: "pytest runs the functions that start with test, fixtures set up what each test asks for and TestClient calls the API without a server."
concepts:
  pytest:
    name: pytest
    aliases: []
  fixture:
    name: fixture
    aliases: []
  testclient:
    name: TestClient
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: How does a test receive a fixture called `client`?
        options:
          - With an import
          - By declaring a parameter called client
          - With the @pytest.fixture decorator
          - By calling client()
        answer: 1
        why: "pytest looks at the parameters of each test and finds the fixture with the same name: `def test_registrar_cliente(client)` receives what `client` returns. The test does not import it or call it, and `@pytest.fixture` goes on top of the function that sets it up, not on top of the test."
      - q: What is `app.dependency_overrides` for?
        options:
          - Changing routes
          - Replacing dependencies like the session or the current user in tests
          - Disabling validation
          - Caching responses
        answer: 1
        why: "It is a dictionary: when an endpoint asks for the dependency in the key, FastAPI runs the one in the value. The store's tests use it to swap `get_session` for an in-memory session and `get_cliente_actual` for Ana, without touching any endpoint; the routes, the validation and the responses stay the same."
---

## definition

**pytest** is the most widely used testing tool in Python: it looks through your project for the functions whose name starts with `test`, runs them and tells you which ones failed. Each test checks what it expects with `assert`, the Python statement that raises an error if the condition is false.

A **fixture** is a function that sets up what a test needs, such as an empty database, and the test asks for it by putting its name as a parameter. **TestClient** makes HTTP requests to your FastAPI application without starting any server.

## analogy

A dress rehearsal at a theater. The director (pytest) calls the scenes whose title starts with "Scene" one by one (the `test` functions) and notes which ones go wrong (the `assert`s that fail). Before each scene, the prop master (the fixture) puts on the stage what that scene asks for in its script, and takes it away when it ends. And the whole play is performed, but with the theater doors closed (TestClient, no server or port).

## problem

Without automated tests, a change to a model or a dependency can break an endpoint without anyone noticing until a client uses it. And if the tests use the development database, they depend on what was left saved: registering Ana passes the first time and responds 409 the second, because Ana already exists.

## code:example

### Step 1. pytest runs the functions whose name starts with `test`

In a uv project, pytest is added as a **development dependency**: a library you need to program and test, but not to serve the API. `uv add --dev pytest` records it separately, in the `dev` group of `pyproject.toml`. pytest looks for the files called `test_*.py` (or `*_test.py`) and, inside them, the functions whose name starts with `test`. Each one is a test: it passes if its `assert`s hold.

```python
# test_descuento.py
def aplicar_descuento(total: int) -> int:     # the function under test
    return total * 90 // 100

def test_con_descuento():                     # starts with test: pytest runs it
    assert aplicar_descuento(158000) == 142200

def test_sin_descuento():                     # 63000 is below the minimum: no discount
    assert aplicar_descuento(63000) == 63000
```

```bash
uv add --dev pytest                # only for developing: goes to the dev group
uv run pytest test_descuento.py
# test_descuento.py .F                                                     [100%]
# E       assert 56700 == 63000
# E        +  where 56700 = aplicar_descuento(63000)
# FAILED test_descuento.py::test_sin_descuento - assert 56700 == 63000
# ========================= 1 failed, 1 passed in 0.02s ==========================
```

Each dot is a test that passed, and each `F`, one that failed. With a normal `assert`, pytest shows you the value of each part of the comparison: `56700` is what `aplicar_descuento(63000)` returned. The test found an error: the function is missing the 100000 peso minimum from the store's rule ([[proyecto-total-del-pedido]]). Only those lines are shown here: pytest also writes others, such as the Python version, the folder and the code of the test that failed, and the time changes with the machine.

### Step 2. A fixture sets up what the test asks for by name

A fixture is a function with the `@pytest.fixture` decorator. A test asks for it by putting its name as a parameter: pytest looks at the parameters, finds the fixture with the same name, runs it and passes the test what it returns. The test does not import it or call it. Also, pytest runs it again for each test, so each one receives its own.

```python
# test_carrito.py
import pytest

@pytest.fixture
def carrito():                        # runs again for each test that asks for it
    return []

def test_agregar(carrito):            # the parameter has the same name as the fixture
    carrito.append("café")
    assert carrito == ["café"]

def test_empieza_vacio(carrito):      # a new list: what the other test added is not there
    assert carrito == []
```

```bash
uv run pytest test_carrito.py
# test_carrito.py ..                                                       [100%]
# ============================== 2 passed in 0.01s ===============================
```

### Step 3. `TestClient` calls the application without a server

`TestClient` receives your application and makes requests to it like any HTTP client, but without Uvicorn or any port: it calls the application directly. Each request returns a response with its `status_code` and its body, which you read with `json()`. It needs the `httpx2` library, also as a development dependency. The FastAPI documentation still says `uv add httpx`, but Starlette, the library FastAPI is built on and where `TestClient` comes from, already uses `httpx2`, and if it only finds `httpx` it warns that it is deprecated.

```bash
uv add --dev httpx2                # TestClient uses it to make the requests
```

```python
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/v1/productos/{id}")
def obtener_producto(id: int):
    return {"id": id, "nombre": "café"}

client = TestClient(app)                   # no Uvicorn or port: calls app directly
respuesta = client.get("/v1/productos/42")
print(respuesta.status_code, respuesta.json())
# 200 {'id': 42, 'nombre': 'café'}
print(client.get("/v1/productos/abc").status_code)   # abc is not an integer
# 422
```

### Step 4. `conftest.py`: an empty database for each test

The fixtures that several test files use go in `conftest.py`: pytest loads it on its own, and its fixtures are available to all the tests in that folder without importing them. The store uses PostgreSQL, but its tests use in-memory SQLite, like the SQLModel testing guide: the `session` fixture creates a new, empty database for each test, so none of them sees what another saved.

```python
# tests/conftest.py
import pytest
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

@pytest.fixture
def session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False},
                           poolclass=StaticPool)   # in-memory SQLite, new for each test
    SQLModel.metadata.create_all(engine)           # the tables, no migrations: starts empty
    with Session(engine) as session:
        yield session                              # the test uses it; at the end, the with closes it
```

`"sqlite://"`, with no file name, is an in-memory database. `check_same_thread` and `StaticPool` are the two settings that the SQLModel guide uses to work with that same database from different threads, and FastAPI runs `def` endpoints in another thread ([[endpoints-async-vs-sync]]). As in a dependency ([[inyeccion-con-depends]]), `yield` hands over the session and leaves the function paused until the test ends. `create_all` creates the tables from the models: the store uses migrations ([[migraciones-con-alembic]]), but this database is created and thrown away in each test.

```python
# tests/conftest.py (continued)
from fastapi.testclient import TestClient

from app.db import get_session
from app.main import app

@pytest.fixture
def client(session):                      # a fixture can ask for another: the session above
    def get_session_de_prueba():
        return session
    app.dependency_overrides[get_session] = get_session_de_prueba   # 1. the test session
    yield TestClient(app)                                            # 2. the test makes its requests
    app.dependency_overrides = {}                                    # 3. and it is left as it was
```

The `client` fixture hands over a `TestClient` for the store. `app.dependency_overrides` is the dictionary from [[inyeccion-con-depends]]: every time an endpoint asks for `get_session`, FastAPI runs `get_session_de_prueba`, which returns the in-memory session. The endpoints do not change ([[inyeccion-de-dependencias]]): they still ask for `SessionDep`. When the test ends, `app.dependency_overrides = {}` empties it.

### Step 5. pytest has to find the `app` folder

With `conftest.py` ready, `uv run pytest`, from `tienda-api/`, stops while loading it. pytest warns that it could not load `tests/conftest.py`, points to the line `from app.db import get_session` and ends like this:

```bash
uv run pytest
# E   ModuleNotFoundError: No module named 'app'
```

Python looks for modules in a list of folders, `sys.path`. To load `tests/conftest.py`, pytest adds its folder, `tests/`, to that list, and not `tienda-api/`, where `app/` is. And uv does not install the store in its environment like one more library, because its `pyproject.toml` does not say how to package it. It is fixed with two lines in `pyproject.toml`:

```text
# pyproject.toml
[tool.pytest.ini_options]
pythonpath = ["."]          # "." is the folder of this file: tienda-api/
```

`[tool.pytest.ini_options]` is the part of `pyproject.toml` that pytest reads, and `pythonpath` adds to `sys.path` the folders you give it, counted from the folder of that file. With that, `from app.db import get_session` finds `app/`, and the command is still `uv run pytest`.

### Step 6. In the project: the tests for registration and for `GET /v1/clientes/me`

`tests/test_clientes.py` tests `POST /v1/clientes`, the registration from [[modelos-y-response-model]], and `GET /v1/clientes/me`, which returns the data of the customer in the token. Each test asks for `client`, and with it comes the empty database from step 4: that is why Ana always has id 1, and the repeated email only clashes inside its own test.

```python
# tests/test_clientes.py
import pytest

from app.clientes.models import Cliente
from app.core.security import get_cliente_actual
from app.main import app

ANA = {"nombre": "Ana", "email": "ana@example.com", "password": "clave-de-ejemplo"}

def test_registrar_cliente(client):            # client: the fixture from conftest.py
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
    assert respuesta.json() == {"id": 1, "nombre": "Ana", "email": "ana@example.com"}
```

```python
# tests/test_clientes.py (continued)
def test_email_repetido(client):
    client.post("/v1/clientes", json=ANA)          # the first one is saved...
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 409            # ...and the second clashes with it

@pytest.mark.parametrize("campo, valor", [        # one test for each row
    ("nombre", "A"),                               # fewer than 2 characters
    ("email", "no-es-un-email"),
    ("password", "corta"),                         # fewer than 8
])
def test_datos_invalidos(client, campo, valor):
    respuesta = client.post("/v1/clientes", json={**ANA, campo: valor})
    assert respuesta.status_code == 422
```

`@pytest.mark.parametrize` runs the same test once for each row of the list, with those values in `campo` and `valor`: they are three tests that only change one piece of Ana's data and expect the 422 from validation.

```python
# tests/test_clientes.py (continued)
def test_cliente_actual(client):
    ana = Cliente(id=1, nombre="Ana", email="ana@example.com", password_hash="sin-usar")
    app.dependency_overrides[get_cliente_actual] = lambda: ana   # Ana, no token or login
    respuesta = client.get("/v1/clientes/me")
    assert respuesta.status_code == 200
    assert respuesta.json()["nombre"] == "Ana"
```

For `GET /v1/clientes/me`, the test also swaps `get_cliente_actual`, the dependency that reads the token ([[autenticacion-en-fastapi]]), for a lambda that returns Ana ([[closures-y-lambdas]]); the `app.dependency_overrides = {}` in `client` removes it at the end. The tests check the status code and, from the body, only that of the successful responses: that way they pass the same with `{"detail": …}` as with Problem Details ([[proyecto-api-completa]]).

```bash
uv run pytest                      # from tienda-api/, where the .env is
# tests/test_clientes.py ......                                            [100%]
# ============================== 6 passed in 0.09s ===============================
```

Six dots: two tests, the three rows of `parametrize` and the one for `/me`. It is run from `tienda-api/` because `Settings` looks for the `.env` in the folder you start from ([[estructura-del-proyecto]]).

## bad

```python
import httpx

def test_registrar_cliente():                     # no fixtures: the real API
    respuesta = httpx.post("http://localhost:8000/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
```

It needs Uvicorn running and writes to the development database. The first time it passes; the second, Ana already exists and the store responds 409, and with the server off it fails with `httpx.ConnectError`.

## good

```python
def test_registrar_cliente(client):               # the fixture: no server and with an empty database
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
```

`client` calls the application without a server, and each test starts with a new database: it passes the same no matter how many times you run it.

## bridge:typescript

pytest plays the role of Vitest or Jest, and an `assert` that of `expect(total).toBe(142200)`. A fixture is similar to `beforeEach`, with the difference that confuses the most: in Vitest, `beforeEach` runs before each test in the file and what it sets up usually ends up in an outer variable; a fixture only runs for the tests that name it as a parameter, and reaches them as an argument. `app.dependency_overrides` does what you would do with `vi.mock`: it swaps a piece without touching the code that uses it.

## interview

I use pytest: the tests are `test` functions with a plain `assert` and, when one fails, pytest shows the values it compared. What they need is set up by fixtures in `conftest.py`, which each test asks for by name; for example, an in-memory SQLite session, new and empty in each test, so that none depends on another. With `TestClient` I call the endpoints without a server, and with `app.dependency_overrides` I swap `get_session` for that session and, if needed, the authenticated customer, without touching the endpoints; at the end I empty it. With `parametrize` I cover several validation cases in a single test.

## myths

- **"pytest runs any function that has an `assert`."** It only looks in the `test_*.py` or `*_test.py` files, and inside them, the functions whose name starts with `test`. A file `pruebas_descuento.py`, or a function `comprueba_descuento`, is not run: pytest responds `no tests ran`. Nothing failed because nothing was tested.
- **"There is no need to empty `dependency_overrides`: each test starts from zero."** The database does, because `session` creates a new one. But `app` is the same object in all the tests, and so is its dictionary. If `client` did not empty it, the swap of `get_cliente_actual` would stay in the following tests, and one that expects the 401 for a request without a token would receive 200 with Ana's data.
- **"The `__init__.py` files in `app/` make pytest find `app`."** They turn `app/` into a package ([[modulos-y-paquetes]]), but they do not tell Python where to look for it: with them and without `pythonpath`, `uv run pytest` still fails with `ModuleNotFoundError: No module named 'app'`. What is missing is for `tienda-api/` to be in `sys.path`, and `pythonpath` does that.

---
title: Testing con pytest y TestClient
short: pytest y TestClient
summary: "pytest ejecuta las funciones que empiezan por test, las fixtures preparan lo que cada prueba pide y TestClient llama a la API sin servidor."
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
    prompt: Pregunta rápida
    items:
      - q: ¿Cómo recibe un test una fixture llamada `client`?
        options:
          - Con un import
          - Declarando un parámetro llamado client
          - Con el decorador @pytest.fixture
          - Llamando client()
        answer: 1
        why: "pytest mira los parámetros de cada prueba y busca la fixture que se llama igual: `def test_registrar_cliente(client)` recibe lo que entrega `client`. La prueba no la importa ni la llama, y `@pytest.fixture` va encima de la función que la prepara, no encima de la prueba."
      - q: ¿Para qué sirve `app.dependency_overrides`?
        options:
          - Cambiar rutas
          - Reemplazar dependencias como la sesión o el usuario actual en tests
          - Desactivar validación
          - Cachear respuestas
        answer: 1
        why: "Es un diccionario: cuando un endpoint pide la dependencia de la clave, FastAPI ejecuta la del valor. Las pruebas de la tienda lo usan para cambiar `get_session` por una sesión en memoria y `get_cliente_actual` por Ana, sin tocar ningún endpoint; las rutas, la validación y las respuestas siguen igual."
---

## definition

**pytest** es la herramienta de pruebas más usada en Python: busca en tu proyecto las funciones cuyo nombre empieza por `test`, las ejecuta y te dice cuáles fallaron. Cada prueba comprueba lo que espera con `assert`, la instrucción de Python que lanza un error si la condición es falsa.

Una **fixture** es una función que prepara lo que una prueba necesita, como una base de datos vacía, y la prueba la pide poniendo su nombre como parámetro. **TestClient** hace peticiones HTTP a tu aplicación de FastAPI sin arrancar ningún servidor.

## analogy

Un ensayo general de teatro. El director (pytest) llama una por una a las escenas cuyo título empieza por "Escena" (las funciones `test`) y anota cuáles salen mal (los `assert` que fallan). Antes de cada escena, el utilero (la fixture) deja en el escenario lo que esa escena pide en su guion, y lo retira al terminar. Y la obra se representa entera, pero con las puertas del teatro cerradas (TestClient, sin servidor ni puerto).

## problem

Sin pruebas automáticas, un cambio en un modelo o en una dependencia puede romper un endpoint sin que nadie lo note hasta que lo usa un cliente. Y si las pruebas usan la base de datos de desarrollo, dependen de lo que quedó guardado: registrar a Ana pasa la primera vez y responde 409 la segunda, porque Ana ya existe.

## code:example

### Paso 1. pytest ejecuta las funciones cuyo nombre empieza por `test`

En un proyecto de uv, pytest se añade como **dependencia de desarrollo**: una librería que necesitas para programar y probar, pero no para servir la API. `uv add --dev pytest` la apunta aparte, en el grupo `dev` de `pyproject.toml`. pytest busca los archivos que se llaman `test_*.py` (o `*_test.py`) y, dentro, las funciones cuyo nombre empieza por `test`. Cada una es una prueba: pasa si sus `assert` se cumplen.

```python
# test_descuento.py
def aplicar_descuento(total: int) -> int:     # la función que se prueba
    return total * 90 // 100

def test_con_descuento():                     # empieza por test: pytest la ejecuta
    assert aplicar_descuento(158000) == 142200

def test_sin_descuento():                     # 63000 no llega al mínimo: no lleva descuento
    assert aplicar_descuento(63000) == 63000
```

```bash
uv add --dev pytest                # solo para desarrollar: va al grupo dev
uv run pytest test_descuento.py
# test_descuento.py .F                                                     [100%]
# E       assert 56700 == 63000
# E        +  where 56700 = aplicar_descuento(63000)
# FAILED test_descuento.py::test_sin_descuento - assert 56700 == 63000
# ========================= 1 failed, 1 passed in 0.02s ==========================
```

Cada punto es una prueba que pasó, y cada `F`, una que falló. Con un `assert` normal, pytest te enseña el valor de cada parte de la comparación: `56700` es lo que devolvió `aplicar_descuento(63000)`. La prueba encontró un error: a la función le falta el mínimo de 100000 pesos de la regla de la tienda ([[proyecto-total-del-pedido]]). Aquí van solo esas líneas: pytest escribe además otras, como la versión de Python, la carpeta y el código de la prueba que falló, y el tiempo cambia con la máquina.

### Paso 2. Una fixture prepara lo que la prueba pide por su nombre

Una fixture es una función con el decorador `@pytest.fixture`. Una prueba la pide poniendo su nombre como parámetro: pytest mira los parámetros, busca la fixture que se llama igual, la ejecuta y le pasa lo que devuelve. La prueba no la importa ni la llama. Además, pytest la ejecuta de nuevo para cada prueba, así que cada una recibe la suya.

```python
# test_carrito.py
import pytest

@pytest.fixture
def carrito():                        # se ejecuta otra vez para cada prueba que la pide
    return []

def test_agregar(carrito):            # el parámetro se llama como la fixture
    carrito.append("café")
    assert carrito == ["café"]

def test_empieza_vacio(carrito):      # una lista nueva: lo que añadió la otra prueba no está
    assert carrito == []
```

```bash
uv run pytest test_carrito.py
# test_carrito.py ..                                                       [100%]
# ============================== 2 passed in 0.01s ===============================
```

### Paso 3. `TestClient` llama a la aplicación sin servidor

`TestClient` recibe tu aplicación y le hace peticiones como cualquier cliente HTTP, pero sin Uvicorn ni ningún puerto: llama a la aplicación directamente. Cada petición devuelve una respuesta con su `status_code` y su cuerpo, que lees con `json()`. Necesita la librería `httpx2`, también como dependencia de desarrollo. La documentación de FastAPI todavía dice `uv add httpx`, pero Starlette, la librería sobre la que está hecho FastAPI y de donde sale `TestClient`, ya usa `httpx2`, y si solo encuentra `httpx` avisa de que está obsoleto.

```bash
uv add --dev httpx2                # la usa TestClient para hacer las peticiones
```

```python
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/v1/productos/{id}")
def obtener_producto(id: int):
    return {"id": id, "nombre": "café"}

client = TestClient(app)                   # sin Uvicorn ni puerto: llama a app directamente
respuesta = client.get("/v1/productos/42")
print(respuesta.status_code, respuesta.json())
# 200 {'id': 42, 'nombre': 'café'}
print(client.get("/v1/productos/abc").status_code)   # abc no es un entero
# 422
```

### Paso 4. `conftest.py`: una base de datos vacía para cada prueba

Las fixtures que usan varios archivos de pruebas van en `conftest.py`: pytest lo carga solo, y sus fixtures quedan disponibles para todas las pruebas de esa carpeta sin importarlas. La tienda usa PostgreSQL, pero sus pruebas usan SQLite en memoria, como la guía de pruebas de SQLModel: la fixture `session` crea una base de datos nueva y vacía para cada prueba, así que ninguna ve lo que guardó otra.

```python
# tests/conftest.py
import pytest
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

@pytest.fixture
def session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False},
                           poolclass=StaticPool)   # SQLite en memoria, nueva en cada prueba
    SQLModel.metadata.create_all(engine)           # las tablas, sin migraciones: nace vacía
    with Session(engine) as session:
        yield session                              # la prueba la usa; al terminar, el with la cierra
```

`"sqlite://"`, sin nombre de archivo, es una base de datos en memoria. `check_same_thread` y `StaticPool` son los dos ajustes que pone la guía de SQLModel para usar esa misma base de datos desde distintos hilos, y FastAPI ejecuta los endpoints `def` en otro hilo ([[endpoints-async-vs-sync]]). Como en una dependencia ([[inyeccion-con-depends]]), `yield` entrega la sesión y deja la función en pausa hasta que la prueba termina. `create_all` crea las tablas a partir de los modelos: la tienda usa migraciones ([[migraciones-con-alembic]]), pero esta base de datos se crea y se tira en cada prueba.

```python
# tests/conftest.py (sigue)
from fastapi.testclient import TestClient

from app.db import get_session
from app.main import app

@pytest.fixture
def client(session):                      # una fixture puede pedir otra: la sesión de arriba
    def get_session_de_prueba():
        return session
    app.dependency_overrides[get_session] = get_session_de_prueba   # 1. la sesión de prueba
    yield TestClient(app)                                            # 2. la prueba hace sus peticiones
    app.dependency_overrides = {}                                    # 3. y se deja como estaba
```

La fixture `client` entrega un `TestClient` de la tienda. `app.dependency_overrides` es el diccionario de [[inyeccion-con-depends]]: cada vez que un endpoint pide `get_session`, FastAPI ejecuta `get_session_de_prueba`, que devuelve la sesión en memoria. Los endpoints no cambian ([[inyeccion-de-dependencias]]): siguen pidiendo `SessionDep`. Cuando la prueba termina, `app.dependency_overrides = {}` lo vacía.

### Paso 5. pytest tiene que encontrar la carpeta `app`

Con `conftest.py` listo, `uv run pytest`, desde `tienda-api/`, se detiene al cargarlo. pytest avisa de que no pudo cargar `tests/conftest.py`, señala la línea `from app.db import get_session` y termina así:

```bash
uv run pytest
# E   ModuleNotFoundError: No module named 'app'
```

Python busca los módulos en una lista de carpetas, `sys.path`. Para cargar `tests/conftest.py`, pytest añade a esa lista su carpeta, `tests/`, y no `tienda-api/`, donde está `app/`. Y uv no instala la tienda en su entorno como una librería más, porque su `pyproject.toml` no dice cómo empaquetarla. Se arregla con dos líneas en `pyproject.toml`:

```text
# pyproject.toml
[tool.pytest.ini_options]
pythonpath = ["."]          # "." es la carpeta de este archivo: tienda-api/
```

`[tool.pytest.ini_options]` es la parte de `pyproject.toml` que lee pytest, y `pythonpath` añade a `sys.path` las carpetas que le des, contadas desde la carpeta de ese archivo. Con eso, `from app.db import get_session` encuentra `app/`, y el comando sigue siendo `uv run pytest`.

### Paso 6. En el proyecto: las pruebas del registro y de `GET /v1/clientes/me`

`tests/test_clientes.py` prueba `POST /v1/clientes`, el registro de [[modelos-y-response-model]], y `GET /v1/clientes/me`, que devuelve los datos del cliente del token. Cada prueba pide `client`, y con él llega la base de datos vacía del paso 4: por eso Ana tiene siempre el id 1, y el email repetido solo choca dentro de su propia prueba.

```python
# tests/test_clientes.py
import pytest

from app.clientes.models import Cliente
from app.core.security import get_cliente_actual
from app.main import app

ANA = {"nombre": "Ana", "email": "ana@example.com", "password": "clave-de-ejemplo"}

def test_registrar_cliente(client):            # client: la fixture de conftest.py
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
    assert respuesta.json() == {"id": 1, "nombre": "Ana", "email": "ana@example.com"}
```

```python
# tests/test_clientes.py (sigue)
def test_email_repetido(client):
    client.post("/v1/clientes", json=ANA)          # el primero se guarda...
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 409            # ...y el segundo choca con él

@pytest.mark.parametrize("campo, valor", [        # una prueba por cada fila
    ("nombre", "A"),                               # menos de 2 caracteres
    ("email", "no-es-un-email"),
    ("password", "corta"),                         # menos de 8
])
def test_datos_invalidos(client, campo, valor):
    respuesta = client.post("/v1/clientes", json={**ANA, campo: valor})
    assert respuesta.status_code == 422
```

`@pytest.mark.parametrize` ejecuta la misma prueba una vez por cada fila de la lista, con esos valores en `campo` y `valor`: son tres pruebas que solo cambian un dato de Ana y esperan el 422 de la validación.

```python
# tests/test_clientes.py (sigue)
def test_cliente_actual(client):
    ana = Cliente(id=1, nombre="Ana", email="ana@example.com", password_hash="sin-usar")
    app.dependency_overrides[get_cliente_actual] = lambda: ana   # Ana, sin token ni login
    respuesta = client.get("/v1/clientes/me")
    assert respuesta.status_code == 200
    assert respuesta.json()["nombre"] == "Ana"
```

Para `GET /v1/clientes/me`, la prueba cambia también `get_cliente_actual`, la dependencia que lee el token ([[autenticacion-en-fastapi]]), por una lambda que devuelve a Ana ([[closures-y-lambdas]]); el `app.dependency_overrides = {}` de `client` la quita al terminar. Las pruebas comprueban el código de estado y, del cuerpo, solo el de las respuestas correctas: así pasan igual con `{"detail": …}` que con Problem Details ([[proyecto-api-completa]]).

```bash
uv run pytest                      # desde tienda-api/, donde está el .env
# tests/test_clientes.py ......                                            [100%]
# ============================== 6 passed in 0.09s ===============================
```

Seis puntos: dos pruebas, las tres filas de `parametrize` y la de `/me`. Se ejecuta desde `tienda-api/` porque `Settings` busca el `.env` en la carpeta desde la que arrancas ([[estructura-del-proyecto]]).

## bad

```python
import httpx

def test_registrar_cliente():                     # sin fixtures: la API de verdad
    respuesta = httpx.post("http://localhost:8000/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
```

Necesita Uvicorn en marcha y escribe en la base de datos de desarrollo. La primera vez pasa; la segunda, Ana ya existe y la tienda responde 409, y con el servidor apagado falla con `httpx.ConnectError`.

## good

```python
def test_registrar_cliente(client):               # la fixture: sin servidor y con la base vacía
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
```

`client` llama a la aplicación sin servidor, y cada prueba empieza con una base de datos nueva: pasa igual cuantas veces la ejecutes.

## bridge:typescript

pytest cumple el papel de Vitest o Jest, y un `assert` el de `expect(total).toBe(142200)`. Una fixture se parece a `beforeEach`, con la diferencia que más confunde: en Vitest, `beforeEach` corre antes de cada prueba del archivo y lo que prepara suele quedar en una variable de fuera; una fixture solo corre para las pruebas que la nombran como parámetro, y les llega como argumento. `app.dependency_overrides` hace lo que harías con `vi.mock`: cambia una pieza sin tocar el código que la usa.

## interview

Uso pytest: las pruebas son funciones `test` con `assert` normal y, cuando una falla, pytest muestra los valores que comparó. Lo que necesitan lo preparan fixtures en `conftest.py`, que cada prueba pide por su nombre; por ejemplo, una sesión de SQLite en memoria, nueva y vacía en cada prueba, para que ninguna dependa de otra. Con `TestClient` llamo a los endpoints sin servidor, y con `app.dependency_overrides` cambio `get_session` por esa sesión y, si hace falta, el cliente autenticado, sin tocar los endpoints; al terminar lo vacío. Con `parametrize` cubro varios casos de validación en una sola prueba.

## myths

- **"pytest ejecuta cualquier función que tenga un `assert`."** Solo busca en los archivos `test_*.py` o `*_test.py`, y dentro, las funciones cuyo nombre empieza por `test`. Un archivo `pruebas_descuento.py`, o una función `comprueba_descuento`, no se ejecutan: pytest responde `no tests ran`. No falló nada porque no probó nada.
- **"No hace falta vaciar `dependency_overrides`: cada prueba empieza de cero."** La base de datos sí, porque `session` crea una nueva. Pero `app` es el mismo objeto en todas las pruebas, y su diccionario también. Si `client` no lo vaciara, la sustitución de `get_cliente_actual` seguiría en las pruebas siguientes, y una que espera el 401 de una petición sin token recibiría 200 con los datos de Ana.
- **"Los `__init__.py` de `app/` hacen que pytest encuentre `app`."** Convierten `app/` en un paquete ([[modulos-y-paquetes]]), pero no le dicen a Python dónde buscarlo: con ellos y sin `pythonpath`, `uv run pytest` sigue fallando con `ModuleNotFoundError: No module named 'app'`. Lo que falta es que `tienda-api/` esté en `sys.path`, y eso lo hace `pythonpath`.

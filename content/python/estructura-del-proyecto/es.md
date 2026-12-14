---
title: Estructura de un proyecto real
short: Estructura del proyecto
summary: "Una carpeta por funcionalidad y un archivo por tarea: router, schemas, modelos, servicio y repositorio. Settings lee la configuración."
concepts:
  api-router:
    name: APIRouter
    aliases: []
  capas:
    name: capas (router, servicio, repositorio)
    aliases:
      - layers (router, service, repository)
  settings:
    name: Settings
    aliases: []
exercises:
  - type: classify
    prompt: ¿En qué capa va cada cosa?
    categories:
      - router
      - servicio
      - repositorio
      - schemas
      - config
    items:
      - text: Validar que hay stock antes de crear el pedido
        category: servicio
        why: "Es una regla de la tienda: decide qué se puede hacer y no sabe nada de HTTP. Por eso `comprobar_stock` vive en `service.py` y el router solo la llama."
      - text: Definir la ruta /v1/pedidos y status_code 201
        category: router
        why: "La ruta y el código de la respuesta son detalles de HTTP, y el router es la capa que traduce entre HTTP y el resto de la aplicación."
      - text: Ejecutar un SELECT con filtros y paginación
        category: repositorio
        why: "Es acceso a datos: el repositorio guarda las consultas, para que el router y el servicio no escriban SQL."
      - text: Leer DATABASE_URL del entorno
        category: config
        why: "La dirección de la base de datos cambia de una máquina a otra y lleva una contraseña: no se escribe en el código, la lee `Settings` en `app/core/config.py`."
      - text: Declarar qué campos acepta el POST
        category: schemas
        why: "Lo que entra y lo que sale se declara con modelos de Pydantic en `schemas.py`, como `PedidoCrear`; FastAPI los usa para validar la petición antes de llamar al endpoint."
---

## definition

Un proyecto de FastAPI se reparte en carpetas por **funcionalidad** (productos, clientes, pedidos, pagos) y, dentro de cada una, en archivos por **responsabilidad**: el *router* atiende HTTP, el *servicio* aplica las reglas del negocio y el *repositorio* hace las consultas a la base de datos. A esas partes separadas se les llama **capas**.

La configuración que cambia de una máquina a otra, como la dirección de la base de datos, no se escribe en el código: la lee **`Settings`** de las variables de entorno, los valores que el sistema operativo le pasa a un programa al arrancarlo.

## analogy

En un restaurante, el mesero (el router) toma el pedido y lo lleva a la cocina, el chef (el servicio) decide si se puede preparar y el bodeguero (el repositorio) trae los ingredientes. El mesero no cocina y el chef no atiende mesas. Lo que cambia de un local a otro, como la clave de la caja (la configuración), no está en la receta: cada local la apunta en su propia libreta (el archivo `.env`).

## problem

Con todo en un solo archivo, el endpoint que crea un pedido mezcla HTTP, la consulta de los productos y la regla del stock: para probar la regla hay que hacer una petición, y no se puede reutilizar. Y si la contraseña de la base de datos está escrita en el código, llega al repositorio con cada commit y es la misma en tu máquina y en el servidor.

## code:example

### Paso 1. Una carpeta por funcionalidad, un archivo por responsabilidad

Así se reparte la tienda. Cada carpeta de `app/` agrupa una funcionalidad, y sus archivos se llaman siempre igual, así que sabes dónde buscar. `router.py` tiene los endpoints; `schemas.py`, los modelos de Pydantic de lo que entra y lo que sale (como `PedidoCrear`, lo que acepta el `POST` de un pedido); `models.py`, las tablas; `service.py`, las reglas del negocio, y `repository.py`, las consultas.

```text
tienda-api/
├── .env                    # la configuración secreta: nunca va al repositorio
└── app/
    ├── __init__.py         # vacío: hace de app/ un paquete
    ├── main.py             # crea la aplicación y une los routers
    ├── core/config.py      # Settings: lee la configuración
    ├── deps.py             # SessionDep y ClienteActual, para todos los routers
    ├── pedidos/
    │   ├── __init__.py     # vacío, como en cada carpeta de app/
    │   ├── router.py       # los endpoints: lo que es HTTP
    │   ├── schemas.py      # lo que entra y lo que sale
    │   ├── models.py       # las tablas
    │   ├── service.py      # las reglas del negocio, sin nada de HTTP
    │   └── repository.py   # las consultas a la base de datos
    └── productos/ ...      # y también clientes/ y pagos/
```

Cada carpeta de `app/`, también `core/`, lleva un `__init__.py` vacío, que la convierte en un paquete ([[modulos-y-paquetes]]). El árbol completo tiene más archivos: la conexión a la base de datos en `app/db.py` ([[orm-y-sesiones]]), las migraciones ([[migraciones-con-alembic]]), las pruebas en `tests/` ([[pytest-y-testclient]]) y lo que hace falta para el contenedor ([[despliegue-uvicorn-docker]]).

### Paso 2. Las capas: el router recibe y el servicio decide

Cuando llega `POST /v1/pedidos`, el router hace lo que es HTTP: recibe los datos y responde. La regla del stock (no pedir más unidades de las que hay) no está en el router, sino en `comprobar_stock`, una función de `app/pedidos/service.py` que no sabe nada de HTTP y, si falta stock, lanza la excepción `StockInsuficiente`. Así se ve dentro de `crear_pedido`:

```python
# app/pedidos/router.py (dentro de crear_pedido)
    productos = buscar_productos(datos, session)
    for linea, producto in zip(datos.lineas, productos):
        comprobar_stock(producto, linea.cantidad)   # la regla vive en el servicio
```

`crear_pedido` es el endpoint de [[proyecto-crear-pedido]] con estas dos líneas añadidas antes de crear el pedido. Si falta stock, `StockInsuficiente` sale del servicio, atraviesa el router y un manejador de `app/main.py` la convierte en un 409 ([[errores-y-httpexception]]). El servicio decide y `main.py` responde; por eso la regla se puede probar llamando a la función, sin ninguna petición.

La tercera capa, el repositorio, guarda las consultas: un `SELECT` de SQL con sus filtros y su paginación va ahí. Los endpoints de productos llaman a `repository.listar(pagina, tamano)` y no escriben ninguna consulta.

### Paso 3. Cada carpeta tiene su router, y `main.py` los une

Un `APIRouter` es un grupo de rutas que vive en su propio archivo; la documentación de FastAPI lo describe como un "mini FastAPI". Se crea con `router = APIRouter()` y se decora igual que `app`: `@router.post("/v1/pedidos", status_code=201)` declara la ruta y el código de la respuesta, como en [[rutas-y-parametros]]. `app/main.py` crea la aplicación y le suma los cuatro routers con `include_router`:

```python
# app/main.py
from fastapi import FastAPI

from app.clientes.router import router as clientes_router   # los cuatro se llaman router:
from app.pagos.router import router as pagos_router         # as les da un nombre propio
from app.pedidos.router import router as pedidos_router
from app.productos.router import router as productos_router

app = FastAPI(title="API de la tienda", version="1.0.0")

app.include_router(productos_router, tags=["productos"])   # la etiqueta agrupa sus rutas
app.include_router(clientes_router, tags=["clientes"])     # en la documentación
app.include_router(pedidos_router, tags=["pedidos"])
app.include_router(pagos_router, tags=["pagos"])
```

`title` y `version` son el nombre y la versión de la API, y `tags` pone una etiqueta a todas las rutas de un router; las dos cosas se ven en la documentación automática ([[openapi-automatico]]). `include_router` acepta también `prefix`, un comienzo común para todas las rutas de ese router, como `"/v1/pedidos"`. La tienda no lo usa: cada decorador lleva la ruta completa.

### Paso 4. `Settings` lee la configuración de las variables de entorno

`BaseSettings`, de la librería pydantic-settings, es como el `BaseModel` de Pydantic, pero llena sus campos con las variables de entorno. Cada campo busca la variable de su mismo nombre, sin distinguir mayúsculas: `secret_key` se llena con `SECRET_KEY`. Y como en un modelo de Pydantic, el texto se convierte al tipo del campo ([[dataclasses-y-pydantic]]). `uv add fastapi` no trae esta librería: se añade con `uv add pydantic-settings`.

```python
import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    secret_key: str            # obligatorio: no tiene valor por defecto
    token_minutos: int = 30    # si falta en el entorno, vale 30

os.environ["SECRET_KEY"] = "clave-de-ejemplo"   # aquí, a mano; de verdad las pone el sistema
os.environ["TOKEN_MINUTOS"] = "15"              # una variable de entorno siempre es un texto...
settings = Settings()
print(settings.secret_key)
# clave-de-ejemplo
print(settings.token_minutos + 1)               # ...pero el campo ya es un entero
# 16
```

### Paso 5. Si falta un dato obligatorio, la aplicación no arranca

`settings = Settings()` se escribe en el módulo, fuera de cualquier función, así que se ejecuta una sola vez: al importarlo, cuando arranca la aplicación. Si falta un campo obligatorio, falla ahí, con un error que dice cuál, y no a mitad de una petición.

```python
from pydantic import ValidationError

del os.environ["SECRET_KEY"]   # como en una máquina donde nadie la configuró
try:
    Settings()
except ValidationError as error:
    print(error)
# 1 validation error for Settings
# secret_key
#   Field required [type=missing, input_value={'token_minutos': '15'}, input_type=dict]
#     For further information visit https://errors.pydantic.dev/2.14/v/missing
```

### Paso 6. En el proyecto: `app/core/config.py` y el archivo `.env`

Escribir las variables a mano cada vez sería incómodo. La tienda guarda sus valores en un archivo `.env`, en la carpeta `tienda-api/`, y nunca lo sube al repositorio ([[gitignore-y-secretos]]): lleva la contraseña de la base de datos y la clave que firma los tokens.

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
    model_config = SettingsConfigDict(env_file=".env")   # además del entorno, lee este archivo

    database_url: str
    secret_key: str
    token_minutos: int = 30
    cors_origins: list[str]       # en el .env, una lista en JSON: con corchetes y comillas

settings = Settings()             # una vez, al arrancar; los demás archivos importan este objeto
```

`DATABASE_URL` llena `database_url`, y así cada campo. `env_file=".env"` busca el archivo en la carpeta desde la que arrancas la aplicación. Si una variable está en el entorno y en el `.env`, gana la del entorno; y si no hay `.env`, `Settings` usa solo las variables, que es como llegan los valores al servidor. Este `settings` es el que importan `app/db.py` para conectarse ([[orm-y-sesiones]]), `app/core/security.py` para firmar los tokens ([[autenticacion-en-fastapi]]) y `app/main.py` para CORS ([[middleware-y-cors]]).

## bad

```python
@app.post("/v1/pedidos", status_code=201)
def crear_pedido(datos: PedidoCrear):
    engine = create_engine("postgresql+psycopg://tienda:1234@localhost:5432/tienda")
    with Session(engine) as session:          # la conexión, con su contraseña, en el endpoint
        for linea in datos.lineas:
            consulta = select(Producto).where(Producto.id == linea.producto_id)
            producto = session.exec(consulta).one()                 # la consulta, aquí
            if linea.cantidad > producto.stock:                     # y la regla, aquí
                raise HTTPException(status_code=409, detail="No hay stock")
        # ...y aquí mismo se guardaría el pedido
```

La contraseña llega al repositorio con el código, y la regla del stock solo se puede probar con una petición y una base de datos de verdad. Se nota el día que alguien lee el repositorio, o cuando quieres usar la regla en otro sitio.

## good

```python
@router.post("/v1/pedidos", status_code=201, response_model=PedidoPublico)
def crear_pedido(datos: PedidoCrear, cliente: ClienteActual, session: SessionDep, response: Response):
    productos = buscar_productos(datos, session)    # la sesión llega por SessionDep
    for linea, producto in zip(datos.lineas, productos):
        comprobar_stock(producto, linea.cantidad)   # la regla, en el servicio
    # ...y sigue guardando el pedido, como en proyecto-crear-pedido
```

La conexión llega con `SessionDep` y su dirección sale de `Settings`; la regla está en el servicio, que se prueba sin HTTP.

## bridge:typescript

Es la organización por *features* que ya usas en un frontend: una carpeta por funcionalidad, con sus componentes, sus servicios y sus modelos. `Settings` se parece a leer `import.meta.env` en Vite, con una diferencia que confunde: Vite reemplaza esas variables al compilar, así que sus valores quedan dentro del código que publicas; `Settings` las lee cada vez que arranca la aplicación, y además comprueba sus tipos.

## interview

Organizo el proyecto por funcionalidad, y dentro de cada carpeta separo el router, los schemas, los modelos, el servicio y, si hace falta, el repositorio. El router solo maneja HTTP; el servicio aplica las reglas del negocio y lanza excepciones propias, sin nada de HTTP, que un manejador de `main.py` convierte en respuestas; el repositorio guarda las consultas. Cada carpeta tiene su `APIRouter`, y `main.py` los une con `include_router`. La configuración sale de variables de entorno con pydantic-settings, con sus tipos comprobados, y si falta un valor la aplicación no arranca. Y ajusto el número de capas al tamaño de cada parte.

## myths

- **"Cuantas más capas, mejor."** Una capa que solo pasa la llamada a la siguiente es código que hay que mantener sin que aporte nada. La tienda es desigual a propósito: `productos/` y `pedidos/` tienen `repository.py`, y `clientes/` y `pagos/` no. Sus pocas consultas, como `buscar_por_email`, viven en el servicio o usan la sesión directamente.
- **"El servicio puede lanzar `HTTPException` y ahorrarse la excepción propia."** Funcionaría, pero la regla del stock quedaría atada a HTTP: una prueba que llame a `comprobar_stock`, o cualquier código que no atiende peticiones, recibiría un error con un código HTTP dentro. Con `StockInsuficiente`, el servicio no sabe quién lo llama, y cómo se responde lo decide `main.py`.
- **"El `.env` va al repositorio con lo demás."** Lleva la contraseña de la base de datos y la clave que firma los tokens: quien lea el repositorio puede entrar en la base de datos y firmar tokens de cualquier cliente ([[autenticacion-en-fastapi]]). Se queda en cada máquina, y el servidor recibe esos valores como variables de entorno.

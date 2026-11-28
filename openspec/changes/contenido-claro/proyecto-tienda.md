# El proyecto de ejemplo: la API de la tienda

> Vinculante. Todo el código de ejemplo del contenido usa este proyecto. Si un tema necesita algo que aquí no está (una entidad, un campo, un archivo, una ruta), no se inventa: es una pregunta para Fable 5.2.

Parte de lo que el contenido ya usaba: el árbol `tienda-api/` del tema `estructura-del-proyecto` y las rutas `/v1/...` de la pista HTTP y REST.

## Qué es

Una API REST de una tienda en línea, hecha con FastAPI y SQLModel sobre PostgreSQL. Los clientes consultan productos, crean pedidos y los pagan.

Su dominio es `api.tienda.co` (decidido por el usuario el 2026-11-14).

## Entidades

| Entidad | Campos | Notas |
|---|---|---|
| `Producto` | `id`, `nombre`, `precio`, `stock` | `precio` es un entero en pesos, sin decimales (por ejemplo `38000`) |
| `Cliente` | `id`, `nombre`, `email`, `password_hash` | |
| `Pedido` | `id`, `cliente_id`, `estado`, `creado_en` | `estado`: `pendiente`, `pagado`, `enviado` o `cancelado` |
| `LineaPedido` | `pedido_id`, `producto_id`, `cantidad`, `precio_unitario` | el precio se copia del producto al crear el pedido |
| `Pago` | `id`, `pedido_id`, `monto`, `estado` | `estado`: `aprobado` o `rechazado` |

Modelos de entrada y salida, cuando hagan falta: `PedidoCrear`, `LineaCrear`, `PedidoPublico`, `ProductoPublico`, `ClienteBase`, `ClienteCrear`, `ClientePublico`. Son los nombres que el contenido ya usa; los tres de clientes están en "Los modelos de clientes y el registro".

## Rutas

| Método y ruta | Qué hace | Respuesta normal |
|---|---|---|
| `GET /v1/productos` | Lista paginada de productos | 200 |
| `GET /v1/productos/{id}` | Un producto | 200, o 404 |
| `POST /v1/pedidos` | Crea un pedido del cliente autenticado | 201, con `Location`; 409 si una línea pide más unidades de las que hay (regla 2) |
| `GET /v1/pedidos` | Pedidos del cliente autenticado | 200 |
| `GET /v1/pedidos/{id}` | Un pedido suyo | 200, 403 o 404 |
| `DELETE /v1/pedidos/{id}` | Cancela un pedido pendiente | 204 |
| `POST /v1/pagos` | Paga un pedido; admite `Idempotency-Key`. El `monto` es lo que devuelve `calcular_total`, con el descuento de la tienda ya aplicado cuando corresponde (ver "Reglas de negocio") | 201 |
| `POST /v1/clientes` | Registra un cliente nuevo; no pide token (decidido por el usuario el 2026-11-27) | 201, o 409 si el email ya existe (regla 3) |
| `GET /v1/clientes/me` | Datos del cliente autenticado | 200 |
| `GET /v1/clientes/{id}` | Datos de un cliente; solo los del propio cliente autenticado (decidido por el usuario el 2026-11-27) | 200, o 403 si el `id` es de otro |
| `PATCH /v1/clientes/{id}` | Modifica datos del cliente | 200 |
| `POST /v1/login` | Devuelve el token de acceso | 200 |

Los ejemplos de "riesgoso" pueden mostrar rutas mal diseñadas (por ejemplo `POST /v1/crearPedido`): ese es su propósito. Fuera de ahí, las rutas son las de esta tabla.

## Reglas de negocio

Son las únicas. Si un tema necesita otra, es una pregunta para Fable 5.2.

1. **Descuento de la tienda** (decidido por el usuario el 2026-11-17). Un pedido cuyas líneas suman 100000 pesos o más paga un 10 % menos. La regla es fija y vale para todos los clientes: no hay cupones, ni campo de descuento en `Pedido` o en `Pago`, ni otro porcentaje. La aplica `calcular_total`, por dentro, con la función que devuelve `crear_descuento(10)`; su forma exacta está en "Detalles ya fijados por el contenido publicado". Con los datos de ejemplo: café y taza suman 63000 y no llevan descuento; molinillo y café suman 158000 y el total es 142200.

2. **Stock suficiente** (decidido por el usuario el 2026-11-27). Una línea de un pedido no puede pedir más unidades de un producto que su `stock`. Si lo hace, `POST /v1/pedidos` responde 409 y no crea el pedido. La regla vive en `app/pedidos/service.py`, que lanza una excepción propia, `StockInsuficiente`, sin nada de HTTP; el manejador de `app/main.py` la convierte en el 409. Su forma está en "La regla del stock y su manejador". No está fijado si crear un pedido descuenta el stock, ni cuándo: ningún tema lo muestra ni lo afirma, y si uno lo necesita es una pregunta para Fable 5.2.
3. **Email único** (decidido por el usuario el 2026-11-27). No puede haber dos clientes con el mismo email. `POST /v1/clientes` con un email que ya existe responde 409. Es el ejemplo de 409 que `codigos-de-estado` ya publica ("registrar un cliente con un email que ya usa otro"). En qué archivo se comprueba y con qué texto responde no está fijado todavía: se fija al cruzar con esta ficha los temas de base de datos y de login (grupo 9).

## Carpetas

```text
tienda-api/
├── pyproject.toml
├── uv.lock
├── .env                    # nunca al repositorio
├── alembic.ini
├── migrations/
├── app/
│   ├── main.py             # crea la app, incluye los routers y registra los manejadores de errores
│   ├── core/
│   │   ├── config.py       # Settings
│   │   ├── registro.py     # decorador registrar (logs)
│   │   └── security.py     # hash de contraseñas, JWT y get_cliente_actual
│   ├── db.py               # engine y get_session
│   ├── deps.py             # SessionDep, ClienteActual
│   ├── pedidos/
│   │   ├── router.py       # endpoints
│   │   ├── schemas.py      # PedidoCrear, PedidoPublico
│   │   ├── models.py       # Pedido, LineaPedido
│   │   ├── service.py      # reglas de negocio: calcular_total, crear_descuento, comprobar_stock y StockInsuficiente
│   │   └── repository.py   # consultas
│   ├── productos/          # misma forma que pedidos/
│   ├── clientes/           # models.py tiene Cliente; schemas.py, ClienteBase, ClienteCrear y ClientePublico
│   └── pagos/
├── scripts/
│   └── importar_catalogo.py
└── tests/
```

## Convenciones de los ejemplos

1. **Nombres en español**, iguales en los dos idiomas: `Pedido`, `crear_pedido`, `precio_unitario`. En inglés solo cambian los comentarios y los textos que el código imprime o devuelve al usuario.
2. **Primero la idea, después el proyecto.** Los primeros pasos de un tema pueden usar código mínimo y aislado (una función `saludar`, una lista de tres números) para mostrar una sola idea. El último paso la muestra dentro de la tienda.
3. **El paso de proyecto dice dónde vive.** Su primer renglón es un comentario con la ruta del archivo (`# app/pedidos/service.py`), y la frase que lo acompaña dice quién llama a ese código o cuándo se ejecuta.
4. **En HTTP y REST**, el proyecto aparece en la conversación por la red (las rutas de la tabla) y en el bloque del servidor, que lleva también el comentario con la ruta del archivo.
5. **Cuándo no hay paso de proyecto.** Si el concepto no tiene un lugar natural en la tienda, el tema no lo fuerza. Hoy solo se prevé en `entornos-y-dependencias` (trata de herramientas, no de código) y en temas de HTTP y REST sin bloque de servidor. Cualquier otro caso se anota en `decisiones.md` con el motivo.
6. **Datos de ejemplo.** Clientes: Ana y Luis. Productos: café (38000), taza (25000), molinillo (120000). Así los resultados son comparables entre temas.
7. **Lo que se da por hecho se dice.** Si un bloque usa `engine`, `repo` o `settings` sin definirlos, un comentario dice de qué archivo salen.
8. **La cabecera `Host` solo cuando hace falta** (decidido por el usuario el 2026-11-14). Las peticiones de ejemplo llevan `Host: api.tienda.co` en los temas que explican esa cabecera o la necesitan para lo que cuentan (por ejemplo la anatomía de una petición, la de una URL, CORS o TLS). En los demás se omite, para ahorrar líneas.

## Detalles ya fijados por el contenido publicado

El piloto (grupo 4) fijó los primeros de estos detalles al escribir sus siete piezas, y el usuario las leyó; los grupos siguientes añaden los suyos cuando el usuario los fija. Los temas y las entradas de proyecto que vengan después deben coincidir con ellos; cambiarlos es una pregunta para Fable 5.2.

| Detalle | Dónde se ve | Quién debe coincidir |
|---|---|---|
| `calcular_total(lineas: list[LineaPedido]) -> int` vive en `app/pedidos/service.py` y lleva el decorador `registrar` desde `decoradores` en adelante; los temas anteriores a ese (`estructuras-de-datos`, `comprehensions`, `generadores`) la muestran sin él, porque aún no se ha explicado (aceptado por el usuario el 2026-11-17). La llama `POST /v1/pagos` para saber cuánto cobrar (decidido por el usuario el 2026-11-14). El pedido no guarda ningún total. | `decoradores`, paso de proyecto | `proyecto-total-del-pedido` (5.4), `proyecto-pedidos-con-login` (9.4) |
| `crear_descuento(porcentaje)` vive en `app/pedidos/service.py`: el porcentaje es un entero y el descuento se calcula con división entera, porque los precios son enteros en pesos. | `closures-y-lambdas`, paso de proyecto | `proyecto-total-del-pedido` (5.4), que usa esta misma función |
| La versión final de `calcular_total` aplica el descuento de la tienda sin cambiar de firma (decidido por el usuario el 2026-11-17); es el bloque de debajo de esta tabla. `diez_por_ciento` es el nombre que ya usa `closures-y-lambdas` para `crear_descuento(10)`. Los temas `estructuras-de-datos`, `comprehensions`, `generadores` y `decoradores` muestran la función antes de este paso, sin descuento, y no se cambian. | `proyecto-total-del-pedido` (5.4), que la presenta como el último paso de esa evolución y lo dice en una frase | `proyecto-pedidos-con-login` (9.4): el `monto` del pago es lo que devuelve esta versión |
| `GET /v1/productos` está en `app/productos/router.py`, con `pagina: int = 1` y `tamano: int = 20`, y llama a `repository.listar(pagina, tamano)`. | `funciones-y-parametros`, paso de proyecto; `inyeccion-con-depends`, paso 1 | `proyecto-api-completa` (10.4) |
| Cada router se crea sin prefijo, `router = APIRouter()`, y cada decorador lleva la ruta completa (`@router.get("/v1/productos")`). | `funciones-y-parametros`, `cache-http`, `proyecto-crear-pedido` | todos los temas de FastAPI y `estructura-del-proyecto` (10.1) |
| `ClienteActual` responde 401 si el token falta o no vale. La función que lo produce, `get_cliente_actual`, vive en `app/core/security.py`. | `codigos-de-estado`, bloque del servidor; `proyecto-crear-pedido`, parte 2 | `autenticacion-en-fastapi` (9.2), `proyecto-pedidos-con-login` (9.4) |
| El modelo `Pedido` pone `creado_en` él solo al crearse. `PedidoPublico` lleva `id`, `estado` y `creado_en`. | `proyecto-crear-pedido`, partes 1 y 4 | `orm-y-sesiones` (9.1), `proyecto-pedidos-con-login` (9.4) |
| Los endpoints responden sus errores con `HTTPException`, cuyo cuerpo es `{"detail": …}`. El manejador que convierte esos errores al formato Problem Details vive en `app/main.py` y se muestra en `proyecto-api-completa`, que lo presenta como el paso que cambia el formato de los errores vistos hasta entonces (decidido por el usuario el 2026-11-14). | `codigos-de-estado`, `proyecto-crear-pedido`, parte 3 | `errores-y-httpexception` (8.3), `proyecto-api-completa` (10.4), `errores-problem-details` (13.2) |

| En `app/clientes/router.py`, `GET /v1/clientes/me` se declara antes que `GET /v1/clientes/{id}`, cuyo parámetro es `id: int`. Al revés, `GET /v1/clientes/me` la atendería la ruta del parámetro, y `me` no es un entero (decidido por el usuario el 2026-11-27). | `rutas-y-parametros`, `bad`, `good` y un malentendido | `autenticacion-en-fastapi` (9.2), `proyecto-pedidos-con-login` (9.4) y `proyecto-api-completa` (10.4), si muestran ese archivo |
| Los modelos de clientes y la forma de `POST /v1/clientes` son los de "Los modelos de clientes y el registro" (decidido por el usuario el 2026-11-27). | `modelos-y-response-model` | `autenticacion-en-fastapi` (9.2), `proyecto-pedidos-con-login` (9.4) |
| `StockInsuficiente`, `comprobar_stock` y el manejador que responde 409 son los de "La regla del stock y su manejador" (decidido por el usuario el 2026-11-27). `proyecto-crear-pedido` muestra `crear_pedido` sin esta comprobación y no se cambia. | `errores-y-httpexception`, paso del `exception handler` | `proyecto-api-completa` (10.4), que muestra este manejador en `app/main.py` junto al de Problem Details; `estructura-del-proyecto` (10.1), cuyo ejercicio pregunta dónde va la validación del stock; `errores-problem-details` (13.2) |
| Ids de ejemplo: café 42, taza 43, molinillo 44; pedidos 1201 (café y taza) y 1202 (molinillo y café). El pedido 1093 es el de la pista HTTP y REST y no se reutiliza para estos (fijados por el usuario el 2026-11-17). | `cache-http` (café 42); `proyecto-total-del-pedido`, parte 4 | todo tema o entrada que necesite el id de uno de estos productos o de un pedido de ejemplo |
| `scripts/importar_catalogo.py` se muestra por piezas: `leer_catalogo(ruta: str) -> list[dict]`, con `open(ruta, newline="", encoding="utf-8")` y `csv.DictReader`; `validar_filas(filas: list[dict]) -> list[dict]`, que descarta con `print(f"descartada: {fila['nombre']}")` la fila cuyo precio no es un entero; y el bloque `if __name__ == "__main__":`, que imprime `productos listos para guardar: N`. El archivo es un CSV con la cabecera `nombre,precio`, se llama `catalogo.csv`, está en `tienda-api/` y sus filas de ejemplo son `café,38000` y `taza,25.000`. El script se ejecuta desde `tienda-api/` con `python3 scripts/importar_catalogo.py` (fijado por el usuario el 2026-11-17). Estos temas no se cambian. | `excepciones`, `context-managers` y `modulos-y-paquetes`, paso de proyecto | `proyecto-importar-catalogo` (7.4), que presenta la versión final de debajo y lo dice en una frase |

### Los modelos de clientes y el registro

Decidido por el usuario el 2026-11-27 ("amplía la tienda en los tres casos"), para el tema `modelos-y-response-model`. Los nombres, los campos y las reglas son los del tema anterior a la reescritura; lo nuevo es que la ruta existe en la tienda. Fable no ejecutó este bloque: `EmailStr` necesita una librería que el entorno de verificación aún no tiene (ver "Dependencia nueva"). Los comentarios los escribe quien redacta.

```python
# app/clientes/schemas.py
from pydantic import BaseModel, EmailStr, Field

class ClienteBase(BaseModel):                # lo que comparten la entrada y la salida
    nombre: str = Field(min_length=2)
    email: EmailStr

class ClienteCrear(ClienteBase):             # lo que envía quien se registra
    password: str = Field(min_length=8)

class ClientePublico(ClienteBase):           # lo que la API devuelve
    id: int
```

- **La ruta.** `POST /v1/clientes` vive en `app/clientes/router.py`. Su función se llama `crear_cliente`, recibe `datos: ClienteCrear` y `session: SessionDep`, y devuelve un `ClientePublico` con 201. No pide token: quien se registra todavía no tiene cuenta.
- **Lo que se da por hecho.** `crear_cliente` llama a `guardar_cliente(session, datos)`, de `app/clientes/service.py`, que guarda el cliente con el hash de su contraseña y devuelve el `Cliente` (`id`, `nombre`, `email`, `password_hash`). El tema no muestra su interior: lo dice un comentario (convención 7). Cómo se calcula el hash es materia de `autenticacion-en-fastapi`; su interior se fija al cruzar el grupo 9 con esta ficha.
- **Qué muestra el tema con esto.** Entra una contraseña y nunca sale: el `Cliente` que devuelve la función tiene `password_hash`, y la respuesta solo lleva `id`, `nombre` y `email`, porque el modelo de salida filtra lo demás.
- **Dónde más se usa `ClientePublico`.** Es también la respuesta de `GET /v1/clientes/me` y de `GET /v1/clientes/{id}`.
- **Datos de ejemplo.** Ana, con `ana@example.com`; Luis, con `luis@example.com`. El dominio `example.com` está reservado para documentación (RFC 2606, sección 3). La contraseña de ejemplo no se fija aquí: la elige quien redacta, con ocho caracteres o más, y debe ser a todas luces de ejemplo.
- **Dependencia nueva de la tienda: `email-validator`.** `EmailStr` la necesita: sin ella, definir el modelo ya falla con ``ImportError: email-validator is not installed, run `pip install 'pydantic[email]'` `` (ejecutado por Opus el 2026-11-23, Pydantic 2.14.4). El contenido instala FastAPI con `uv add fastapi` (`entornos-y-dependencias`), sin extras, así que no llega sola: el extra `standard` de FastAPI sí la incluye ("To validate email fields", `email-validator >=2.0.0`, en su `pyproject.toml`, consultado por Fable el 2026-11-27 en https://raw.githubusercontent.com/fastapi/fastapi/master/pyproject.toml), pero la tienda no lo usa. El tema lo dice en una frase, con el comando `uv add "pydantic[email]"`; Opus confirma el comando en la documentación de Pydantic antes de escribirlo.
- **Lo que Opus debe confirmar y no dar por bueno.** El tema anterior decía que devolver un objeto de la base de datos exige `ConfigDict(from_attributes=True)` en el modelo de salida, y lo tenía como malentendido. Pero `proyecto-crear-pedido`, ya publicado, devuelve un `Pedido` con `response_model=PedidoPublico` y `PedidoPublico` no lo lleva. `ClientePublico` se fija aquí sin `from_attributes`, igual que `PedidoPublico`. Opus confirma en la documentación o en el código de FastAPI cómo valida la respuesta; si resulta que sí hace falta, se detiene: afectaría también a la entrada publicada y es una pregunta para Fable 5.2. La frase sobre `from_attributes` solo se conserva si la fuente la sostiene.

### La regla del stock y su manejador

Decidido por el usuario el 2026-11-27, para el concepto `exception-handler` del tema `errores-y-httpexception`. La idea que el tema debe dejar: la lógica de negocio lanza una excepción propia, que no sabe nada de HTTP, y un solo lugar de la aplicación la convierte en una respuesta.

```python
# app/pedidos/service.py
from app.productos.models import Producto

class StockInsuficiente(Exception):          # un error de la tienda, sin nada de HTTP
    def __init__(self, producto_id: int, disponible: int):
        self.producto_id = producto_id
        self.disponible = disponible

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:
        raise StockInsuficiente(producto.id, producto.stock)
```

```python
# app/main.py
from fastapi import Request
from fastapi.responses import JSONResponse

from app.pedidos.service import StockInsuficiente

@app.exception_handler(StockInsuficiente)
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return JSONResponse(
        status_code=409,
        content={"detail": f"Solo quedan {exc.disponible} unidades del producto {exc.producto_id}"},
    )
```

- **Fable no ejecutó estos bloques** (FastAPI no está en el entorno de verificación). Se fijan los nombres, los dos datos de la excepción, el código 409 y el texto del `detail`. La forma exacta del manejador (si es `def` o `async def`, sus parámetros, `JSONResponse`) la confirma Opus en la documentación de FastAPI, "Handling Errors", y la ajusta a ella; si la documentación no permite alguna de las cosas fijadas, se detiene.
- **Por qué 409 y por qué `detail`.** El 409 es el de `codigos-de-estado`: los datos cumplen las reglas, pero chocan con lo que hay guardado. El cuerpo lleva `detail` porque así responden todos los errores de la tienda hasta `proyecto-api-completa`, que los pasa a Problem Details.
- **Ejemplo.** Del café (producto 42) quedan 2 unidades y Ana pide 5: la respuesta es 409 con `{"detail": "Solo quedan 2 unidades del producto 42"}`. Es el mismo caso que ya cuenta `errores-problem-details` ("Solo quedan 2", `disponible=2`). El stock de la taza y del molinillo no se fija.
- **Quién llama a `comprobar_stock`.** `crear_pedido`, una vez por línea, antes de guardar nada. `proyecto-crear-pedido` no lo muestra y no se cambia: el tema `errores-y-httpexception` dice en una frase que esta comprobación se añade a ese endpoint, y `proyecto-api-completa` muestra el manejador en `app/main.py`.
- **En inglés** se traduce el texto del `detail`, como cualquier texto que el código devuelve (convención 1); los nombres no cambian.

### Versión final de `scripts/importar_catalogo.py`

Decidido por el usuario el 2026-11-17; el validador de `precio`, el 2026-11-23. Es lo que muestra `proyecto-importar-catalogo`. Aquí se fijan los nombres, el orden y qué hace cada pieza; el código exacto lo escribe Opus y lo ejecuta entero antes de publicarlo, porque usa dos librerías que Fable no pudo ejecutar (no están instaladas en la máquina). Los temas `excepciones`, `context-managers` y `modulos-y-paquetes` muestran el script antes de este paso, con el archivo "ya descargado" y diccionarios, y no se cambian: la entrada dice en una frase que esta es su última versión.

| Pieza | Qué se fija | Tema que enlaza |
|---|---|---|
| Dirección | `URL_CATALOGO = "https://proveedor.example/catalogo.csv"`. El dominio `.example` está reservado para ejemplos y documentación (RFC 2606, sección 2), así que no apunta a ningún sitio real. La entrada lo dice en una frase. | — |
| `async def descargar_catalogo(url: str, ruta: str) -> None` | Descarga el archivo con `httpx.AsyncClient` (`async with httpx.AsyncClient() as cliente:` y `await cliente.get(url)`), comprueba la respuesta con `raise_for_status()` y guarda el texto en `ruta` con un `with open(...)`. La descarga va a disco; no se procesa en memoria. | `async-y-event-loop`, `context-managers` |
| `leer_catalogo(ruta: str) -> list[dict]` | Sin cambios respecto a `context-managers`. | `context-managers` |
| `class ProductoImportado(BaseModel)` | Modelo de Pydantic con `nombre: str` y `precio: int`, y un validador del precio que se ejecuta antes de la conversión de Pydantic (decidido por el usuario el 2026-11-23); su código está en "El validador de `precio`", debajo de esta tabla. No lleva `stock`: el archivo del proveedor no lo trae. | `dataclasses-y-pydantic` |
| `validar_filas(filas: list[dict]) -> list[ProductoImportado]` | Crea un `ProductoImportado` por fila; si Pydantic rechaza la fila, atrapa su error de validación, imprime `descartada: <nombre>` y sigue con la siguiente. Devuelve una lista nueva y no modifica `filas` ni sus diccionarios. | `excepciones`, `dataclasses-y-pydantic`, `identidad-copias-mutabilidad` |
| `if __name__ == "__main__":` | `asyncio.run(descargar_catalogo(URL_CATALOGO, "catalogo.csv"))`, después `leer_catalogo`, `validar_filas` y `print` de `productos listos para guardar: N`. | `modulos-y-paquetes`, `async-y-event-loop` |

- **Dependencia nueva de la tienda: `httpx`** (decidido por el usuario el 2026-11-17). El contenido ya la nombraba en `concurrencia`, `endpoints-async-vs-sync` y `pytest-y-testclient`. Fable confirmó el 2026-11-17 en su documentación (https://www.python-httpx.org/async/ y https://www.python-httpx.org/quickstart/) que existen `httpx.AsyncClient` como `async with`, `await client.get(...)`, `response.raise_for_status()` (lanza `HTTPStatusError` si la respuesta no es 2xx) y `response.text`. Opus lo confirma otra vez al escribir, como pide la regla. Pydantic ya es parte de la tienda: lo usan los modelos de entrada y salida.
- **Lo que Opus debe ejecutar y devolver si no sale así.** Con las dos filas de ejemplo y el modelo de "El validador de `precio`", la salida debe ser `descartada: taza` y `productos listos para guardar: 1`. Si no sale así, Opus no cambia el modelo ni la fila de ejemplo por su cuenta: es una pregunta para Fable 5.2.
- **Cómo se ejecuta para verificarlo.** `proveedor.example` no existe, así que la descarga se prueba contra un servidor local que sirva `catalogo.csv`, cambiando solo la dirección durante la prueba. El texto publicado lleva la dirección de ejemplo y la salida pegada es la real de esa ejecución.

### El validador de `precio`

Decidido por el usuario el 2026-11-23, después de que Opus comprobara que un campo `precio: int` sin más convierte el texto `"25.000"` en `25` (`decisiones.md`, "7.4 `proyecto-importar-catalogo`: detenida"). Se conservan la fila `taza,25.000` y las salidas fijadas; lo que cambia es el modelo. Los comentarios los escribe quien redacta; los nombres y la forma son estos.

```python
from pydantic import BaseModel, field_validator

class ProductoImportado(BaseModel):
    nombre: str
    precio: int

    @field_validator("precio", mode="before")
    @classmethod
    def precio_sin_decimales(cls, valor):
        return int(valor)
```

- **Por qué esta forma.** `mode="before"` hace que el validador reciba el texto tal como llega del archivo, antes de que Pydantic lo convierta. Lo convierte con el `int()` de Python, el mismo que ya descarta esa fila en `excepciones`. Se descartó `Annotated[int, BeforeValidator(int)]` porque `Annotated` no se explica hasta los temas de FastAPI, que van después; `field_validator` es materia de `dataclasses-y-pydantic`.
- **Ejecutado por Fable el 2026-11-23** en `scripts/check/entorno/` (Pydantic 2.14.4, CPython 3.14.7). `"38000"` da `38000`. Se rechazan con un `ValidationError` de tipo `value_error`, cuyo mensaje es `Value error, invalid literal for int() with base 10: '25.000'`: `"25.000"`, `"25.0"`, `"25,000"`, `"veinte"` y `""`. Con las dos filas de ejemplo, `validar_filas` imprime `descartada: taza` y `productos listos para guardar: 1`, y no modifica `filas`.
- **Lo que el contenido no puede afirmar.** Este validador no rechaza todo lo raro: `" 38000 "` y `"38_000"` dan `38000` y `"-5"` da `-5`, porque `int()` los admite. Y si el valor es `None` (una fila con menos columnas que la cabecera), `int(None)` lanza `TypeError`, que Pydantic no convierte en `ValidationError`. El texto dice que descarta el precio que no es un entero escrito sin decimales, no que valide "cualquier error".
- **Dónde se explica.** El tema `dataclasses-y-pydantic` cuenta la conversión, la sorpresa de `"25.000"` y la corrección (`content-map.md`, sección 3). La entrada `proyecto-importar-catalogo` usa el modelo ya corregido, enlaza el tema y no repite la sorpresa.

### Versión final de `calcular_total` y de `registrar`

Decidido por el usuario el 2026-11-17. Fable lo ejecutó con `python3` 3.14.7 antes de fijarlo: con café y taza devuelve `63000`, y con molinillo y café, `142200`. Los comentarios los escribe quien redacta la entrada; los nombres, las firmas y los valores son estos.

```python
# app/pedidos/service.py
from app.core.registro import registrar
from app.pedidos.models import LineaPedido

def crear_descuento(porcentaje: int):
    def aplicar(total: int) -> int:
        return total * (100 - porcentaje) // 100
    return aplicar

MINIMO_PARA_DESCUENTO = 100000
diez_por_ciento = crear_descuento(10)

@registrar
def calcular_total(lineas: list[LineaPedido]) -> int:
    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)
    if subtotal >= MINIMO_PARA_DESCUENTO:
        return diez_por_ciento(subtotal)
    return subtotal
```

`registrar` es el `avisar` del paso 4 de `decoradores` con el módulo `logging` de la biblioteca estándar en lugar de `print`. Ningún tema explica `logging`: la entrada lo presenta en una frase, confirmada en la documentación oficial de Python.

```python
# app/core/registro.py
import functools
import logging

logger = logging.getLogger(__name__)

def registrar(func):
    @functools.wraps(func)
    def envoltura(*args, **kwargs):
        logger.info("llamando a %s", func.__name__)
        resultado = func(*args, **kwargs)
        return resultado
    return envoltura
```

Para que la línea del log se vea al ejecutar, hace falta `logging.basicConfig(level=logging.INFO)`; con eso, cada llamada escribe `INFO:<módulo>:llamando a calcular_total`, donde `<módulo>` es el nombre del módulo desde el que se ejecute (la salida que se pega es la real). En inglés, el texto del log se traduce como cualquier texto impreso (convención 1).

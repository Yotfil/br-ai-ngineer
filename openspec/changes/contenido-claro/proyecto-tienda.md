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
| `Pago` | `id`, `pedido_id`, `monto`, `estado`, `clave_idempotencia` | `estado`: `aprobado` o `rechazado`. `clave_idempotencia` es opcional y única (decidido por el usuario el 2026-11-27) |

Cómo se declara cada entidad como tabla (nombres de tabla, claves, la relación `Pedido.lineas`) está en "Las tablas y la conexión".

Modelos de entrada y salida, cuando hagan falta: `PedidoCrear`, `LineaCrear`, `PedidoPublico`, `ProductoPublico`, `ClienteBase`, `ClienteCrear`, `ClientePublico`, `Token`, `PagoCrear`, `PagoPublico`. Son los nombres que el contenido ya usa; los tres de clientes están en "Los modelos de clientes y el registro", `Token` en "El login y el token" y los dos de pagos en "El pago y el correo de confirmación".

## Rutas

| Método y ruta | Qué hace | Respuesta normal |
|---|---|---|
| `GET /v1/productos` | Lista paginada de productos | 200 |
| `GET /v1/productos/{id}` | Un producto | 200, o 404 |
| `POST /v1/pedidos` | Crea un pedido del cliente autenticado | 201, con `Location`; 409 si una línea pide más unidades de las que hay (regla 2) |
| `GET /v1/pedidos` | Pedidos del cliente autenticado | 200 |
| `GET /v1/pedidos/{id}` | Un pedido suyo | 200, 403 o 404 |
| `DELETE /v1/pedidos/{id}` | Cancela un pedido pendiente | 204 |
| `POST /v1/pagos` | Paga un pedido; admite `Idempotency-Key`. El `monto` es lo que devuelve `calcular_total`, con el descuento de la tienda ya aplicado cuando corresponde (ver "Reglas de negocio") | 201; 404 si el pedido no existe, 403 si es de otro cliente, 409 si ya no está pendiente (regla 4) |
| `POST /v1/clientes` | Registra un cliente nuevo; no pide token (decidido por el usuario el 2026-11-27) | 201, o 409 si el email ya existe (regla 3) |
| `GET /v1/clientes/me` | Datos del cliente autenticado | 200 |
| `GET /v1/clientes/{id}` | Datos de un cliente; solo los del propio cliente autenticado (decidido por el usuario el 2026-11-27) | 200, o 403 si el `id` es de otro |
| `PATCH /v1/clientes/{id}` | Modifica datos del cliente | 200 |
| `POST /v1/login` | Devuelve el token de acceso. Recibe el email y la contraseña como formulario, no como JSON (ver "El login y el token") | 200, o 401 si el email o la contraseña no coinciden |

Los ejemplos de "riesgoso" pueden mostrar rutas mal diseñadas (por ejemplo `POST /v1/crearPedido`): ese es su propósito. Fuera de ahí, las rutas son las de esta tabla.

## Reglas de negocio

Son las únicas. Si un tema necesita otra, es una pregunta para Fable 5.2.

1. **Descuento de la tienda** (decidido por el usuario el 2026-11-17). Un pedido cuyas líneas suman 100000 pesos o más paga un 10 % menos. La regla es fija y vale para todos los clientes: no hay cupones, ni campo de descuento en `Pedido` o en `Pago`, ni otro porcentaje. La aplica `calcular_total`, por dentro, con la función que devuelve `crear_descuento(10)`; su forma exacta está en "Detalles ya fijados por el contenido publicado". Con los datos de ejemplo: café y taza suman 63000 y no llevan descuento; molinillo y café suman 158000 y el total es 142200.

2. **Stock suficiente** (decidido por el usuario el 2026-11-27). Una línea de un pedido no puede pedir más unidades de un producto que su `stock`. Si lo hace, `POST /v1/pedidos` responde 409 y no crea el pedido. La regla vive en `app/pedidos/service.py`, que lanza una excepción propia, `StockInsuficiente`, sin nada de HTTP; el manejador de `app/main.py` la convierte en el 409. Su forma está en "La regla del stock y su manejador". No está fijado si crear un pedido descuenta el stock, ni cuándo: ningún tema lo muestra ni lo afirma, y si uno lo necesita es una pregunta para Fable 5.2.
3. **Email único** (decidido por el usuario el 2026-11-27). No puede haber dos clientes con el mismo email. `POST /v1/clientes` con un email que ya existe responde 409. Es el ejemplo de 409 que `codigos-de-estado` ya publica ("registrar un cliente con un email que ya usa otro"). Lo comprueba `guardar_cliente`, en `app/clientes/service.py`, que lanza `EmailYaRegistrado`, sin nada de HTTP; un manejador de `app/main.py` responde el 409 con `{"detail": "Ya existe un cliente con ese email"}`. La columna `email` es además única en la tabla, como última defensa. Su forma está en "El hash, el registro y el email repetido" (decidido por el usuario el 2026-11-27, al cruzar el grupo 9).
4. **Solo se paga un pedido propio y pendiente** (decidido por el usuario el 2026-11-27). `POST /v1/pagos` responde 404 con `"Pedido no encontrado"` si el pedido no existe, 403 con `"No es tu pedido"` si es de otro cliente (los dos textos son los que ya publican `codigos-de-estado` y `errores-y-httpexception`) y 409 con `"El pedido ya no está pendiente"` si su estado no es `pendiente`. Un pago aprobado deja el pedido en `pagado`; uno rechazado no lo cambia. Su forma está en "El pago y el correo de confirmación".

## Carpetas

```text
tienda-api/
├── pyproject.toml
├── uv.lock
├── .env                    # nunca al repositorio
├── alembic.ini
├── migrations/
├── app/
│   ├── main.py             # crea la app, incluye los routers, registra los manejadores de errores y añade los middlewares
│   ├── core/
│   │   ├── config.py       # Settings
│   │   ├── correo.py       # enviar_confirmacion (su interior no se muestra)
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
│   ├── clientes/           # models.py tiene Cliente; schemas.py, ClienteBase, ClienteCrear, ClientePublico y Token;
│   │                       # service.py, guardar_cliente, buscar_por_email, autenticar y EmailYaRegistrado;
│   │                       # router.py, el registro, el login y las dos rutas de consulta
│   └── pagos/              # models.py tiene Pago; schemas.py, PagoCrear y PagoPublico; service.py, cobrar; router.py, crear_pago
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
6. **Datos de ejemplo.** Clientes: Ana (id 1) y Luis (id 2). Productos: café (38000), taza (25000), molinillo (120000). Así los resultados son comparables entre temas.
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
| En `app/clientes/router.py`, la función de `GET /v1/clientes/{id}` se llama `obtener_cliente` y la de `GET /v1/clientes/me`, `obtener_cliente_actual`; la del registro, `crear_cliente`, y la del login, `login`. Ids de ejemplo de los clientes: Ana 1, Luis 2 (fijados por el usuario el 2026-11-27). | `rutas-y-parametros`; `modelos-y-response-model`, pasos 2 a 4 (Ana, id 1) | `autenticacion-en-fastapi` (9.2), `proyecto-pedidos-con-login` (9.4), `proyecto-api-completa` (10.4) |
| El campo de `Cliente` se llama `password_hash`. El objeto de `pwdlib` que calcula los hashes se llama `hasher`, y las dos funciones que lo usan, `crear_hash` y `verificar_password` (decidido por el usuario el 2026-11-27). La documentación de FastAPI llama `hashed_password` al campo y `password_hash` al objeto: en la tienda no se usan esos nombres. | `modelos-y-response-model` (el campo) | `orm-y-sesiones` (9.1), `autenticacion-en-fastapi` (9.2), `proyecto-pedidos-con-login` (9.4) |
| Los nombres de la configuración que el contenido usa: `settings.database_url`, `settings.secret_key`, `settings.token_minutos` (30) y `settings.cors_origins`. Son los del tema `estructura-del-proyecto` anterior a su reescritura. Hasta ese tema, `settings` se da por hecho con un comentario (convención 7). | — | todos los temas del grupo 9; `estructura-del-proyecto` (10.1), que los explica |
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
- **Lo que se da por hecho.** `crear_cliente` llama a `guardar_cliente(session, datos)`, de `app/clientes/service.py`, que guarda el cliente con el hash de su contraseña y devuelve el `Cliente` (`id`, `nombre`, `email`, `password_hash`). El tema no muestra su interior: lo dice un comentario (convención 7). Cómo se calcula el hash es materia de `autenticacion-en-fastapi`; su interior está en "El hash, el registro y el email repetido" (fijado el 2026-11-27).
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

### Base de datos, login y pago: lo que vale para las seis secciones siguientes

Decidido por el usuario el 2026-11-27 ("Todo como recomiendas"), al cruzar con esta ficha los temas de base de datos, migraciones, login, middleware y CORS, tareas en segundo plano y la entrada `proyecto-pedidos-con-login`.

- **Fable no ejecutó ninguno de estos bloques**: las librerías no estaban en el entorno de verificación. Se fijan los nombres, los archivos, las firmas, los códigos de estado, los textos de los `detail` y el reparto entre temas. La forma exacta de cada llamada a una librería la confirma Opus ejecutándola en el entorno de verificación (ver "Dependencias de la tienda y entorno de verificación") o, si no se puede ejecutar, en su documentación oficial. Si la librería no permite algo de lo fijado, Opus se detiene: es una pregunta para Fable 5.2.
- **Fuentes que Fable consultó el 2026-11-27** y de las que salen las formas de abajo. FastAPI: https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/, https://fastapi.tiangolo.com/tutorial/security/first-steps/, https://fastapi.tiangolo.com/tutorial/security/simple-oauth2/, https://fastapi.tiangolo.com/tutorial/sql-databases/, https://fastapi.tiangolo.com/tutorial/middleware/, https://fastapi.tiangolo.com/tutorial/cors/, https://fastapi.tiangolo.com/tutorial/background-tasks/ y https://fastapi.tiangolo.com/tutorial/header-params/. SQLModel: https://sqlmodel.tiangolo.com/tutorial/create-db-and-table/, https://sqlmodel.tiangolo.com/tutorial/fastapi/multiple-models/, https://sqlmodel.tiangolo.com/tutorial/fastapi/update-extra-data/, https://sqlmodel.tiangolo.com/tutorial/relationship-attributes/define-relationships-attributes/, https://sqlmodel.tiangolo.com/tutorial/many-to-many/create-models-with-link/, https://sqlmodel.tiangolo.com/tutorial/automatic-id-none-refresh/ y su código (https://raw.githubusercontent.com/fastapi/sqlmodel/main/sqlmodel/main.py). Alembic: https://alembic.sqlalchemy.org/en/latest/tutorial.html y https://alembic.sqlalchemy.org/en/latest/autogenerate.html. SQLAlchemy: https://docs.sqlalchemy.org/en/20/dialects/postgresql.html (sección de psycopg). Starlette: https://starlette.dev/middleware/ (`www.starlette.io` ya no resuelve). Las leyó a través de un subagente, con citas literales cortas: Opus las abre otra vez al escribir, como pide la regla.
- **Los comentarios** de los bloques los escribe quien redacta.

### Las tablas y la conexión

Para `orm-y-sesiones`, `migraciones-con-alembic` y `proyecto-pedidos-con-login`.

```python
# app/productos/models.py
from sqlmodel import Field, SQLModel

class Producto(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    precio: int
    stock: int
```

```python
# app/clientes/models.py
from sqlmodel import Field, SQLModel

class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    email: str = Field(unique=True)
    password_hash: str
```

```python
# app/pedidos/models.py
from datetime import UTC, datetime

from sqlmodel import Field, Relationship, SQLModel

def ahora() -> datetime:
    return datetime.now(UTC)

class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")
    estado: str
    creado_en: datetime = Field(default_factory=ahora)

    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")

class LineaPedido(SQLModel, table=True):
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int

    pedido: Pedido = Relationship(back_populates="lineas")
```

```python
# app/pagos/models.py
from sqlmodel import Field, SQLModel

class Pago(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id")
    monto: int
    estado: str
    clave_idempotencia: str | None = Field(default=None, unique=True)
```

```python
# app/db.py
from sqlmodel import Session, create_engine

from app.core.config import settings

engine = create_engine(settings.database_url)

def get_session():
    with Session(engine) as session:
        yield session
```

- **Nombres de tabla.** Ningún modelo declara `__tablename__`: SQLModel usa el nombre de la clase en minúsculas (`return cls.__name__.lower()` en su código). Las tablas son `producto`, `cliente`, `pedido`, `lineapedido` y `pago`, y así se escriben en `foreign_key` y en cualquier SQL que el contenido muestre. El tema antiguo escribía `productos`: se corrige.
- **`LineaPedido` no tiene `id`.** Su clave primaria son `pedido_id` y `producto_id` juntos, como en el modelo de enlace de la documentación de SQLModel (dos campos con `foreign_key` y `primary_key=True`). Consecuencia que el contenido no contradice: un pedido no puede tener dos líneas del mismo producto. La documentación declara esos campos como `int | None = Field(default=None, …)`; aquí van como `int` porque el contenido publicado siempre los pasa al crear la línea. Opus lo confirma ejecutándolo; si hace falta la forma de la documentación, la usa y lo anota.
- **`creado_en`** lo pone el modelo con `default_factory`, que es lo que ya afirma `proyecto-crear-pedido` ("`creado_en` lo pone el modelo"). Se fijan el nombre del campo y que lleva `default_factory`; la forma de `ahora` (fecha con zona horaria) la confirma Opus en https://sqlmodel.tiangolo.com/advanced/ ("Datetimes and Timezones") y la ajusta a ella.
- **`unique=True`** existe en el `Field` de SQLModel (su código: `unique: bool | UndefinedType = Undefined`), pero ninguna página del tutorial consultada lo muestra. Opus lo confirma ejecutándolo antes de explicarlo.
- **La relación `Pedido.lineas`** es nueva. La usa `crear_pago` para llamar a `calcular_total(pedido.lineas)`, y es el ejemplo del N+1 en `orm-y-sesiones`: recorrer varios pedidos y leer `pedido.lineas` de cada uno hace una consulta por pedido; cargarla por adelantado, no. El `bad` y el `good` del tema antiguo usaban `Pedido.cliente`, que la tienda no tiene. No hay más relaciones: ni `Pedido.cliente`, ni `LineaPedido.producto`, ni `Pago.pedido`.
- **El N+1 y la inyección SQL se nombran en `orm-y-sesiones`, sin enlace.** Su explicación a fondo y sus conceptos se declaran en la pista SQL (memoria `plan-de-cambios`, compromisos pendientes); hoy un `[[...]]` a ellos rompería la compilación. El tema no declara conceptos nuevos (`content-map.md`, sección 6).
- **La dirección de la base de datos.** `postgresql+psycopg://…` es la forma de SQLAlchemy para el driver `psycopg` (versión 3); `postgresql://` a secas selecciona `psycopg2`. Vive en el archivo `.env` como `DATABASE_URL` y llega como `settings.database_url`. Dirección de ejemplo: `postgresql+psycopg://tienda:<contraseña>@localhost:5432/tienda`, con una contraseña a todas luces de ejemplo que elige quien redacta.
- **Lo que no usa la tienda.** `SQLModel.metadata.create_all(engine)`: las tablas las crea la migración. `orm-y-sesiones` puede usarlo en sus pasos aislados (convención 2) y decir en una frase que la tienda usa migraciones, con enlace a `migraciones-con-alembic`.
- **El paso de proyecto de `orm-y-sesiones`** es el interior de `guardar_cliente` (sección siguiente): `session.add`, `session.commit` y `session.refresh` con un cliente real. `crear_hash` se da por hecha con un comentario (convención 7) y un enlace a `autenticacion-en-fastapi`.
- **`repository.listar` y `repository.buscar`,** que varios temas publicados llaman sin mostrar, siguen sin mostrarse. Si un tema del grupo necesita su interior, es una pregunta para Fable 5.2.

### El hash, el registro y el email repetido

Para `orm-y-sesiones` (el guardado), `autenticacion-en-fastapi` (el hash) y `proyecto-pedidos-con-login`.

```python
# app/core/security.py (la parte del hash)
from pwdlib import PasswordHash

hasher = PasswordHash.recommended()

def crear_hash(password: str) -> str:
    return hasher.hash(password)

def verificar_password(password: str, password_hash: str) -> bool:
    return hasher.verify(password, password_hash)
```

```python
# app/clientes/service.py
from sqlmodel import Session, select

from app.clientes.models import Cliente
from app.clientes.schemas import ClienteCrear
from app.core.security import crear_hash

class EmailYaRegistrado(Exception):
    pass

def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()

def guardar_cliente(session: Session, datos: ClienteCrear) -> Cliente:
    if buscar_por_email(session, datos.email) is not None:
        raise EmailYaRegistrado()
    cliente = Cliente(nombre=datos.nombre, email=datos.email,
                      password_hash=crear_hash(datos.password))
    session.add(cliente)
    session.commit()
    session.refresh(cliente)
    return cliente
```

```python
# app/main.py
from app.clientes.service import EmailYaRegistrado

@app.exception_handler(EmailYaRegistrado)
def responder_email_ya_registrado(request: Request, exc: EmailYaRegistrado):
    return JSONResponse(status_code=409, content={"detail": "Ya existe un cliente con ese email"})
```

- **La librería.** `pwdlib` con Argon2, que es lo que instala la documentación de FastAPI (`uv add "pwdlib[argon2]"`; "The recommended algorithm is "Argon2""). `PasswordHash.recommended()`, `.hash(...)` y `.verify(...)` son los de esa página.
- **El cliente se crea campo por campo** y no con `Cliente.model_validate(datos, update=…)`, que es lo que muestra la documentación de SQLModel para este caso: `ClienteCrear` es un modelo de Pydantic y no de SQLModel, y Fable no pudo confirmar que esa forma lo acepte. Campo por campo no deja duda y se lee mejor.
- **El email repetido** sigue el patrón de `StockInsuficiente`: la función de negocio lanza una excepción sin nada de HTTP y el manejador, con la misma forma que `responder_stock_insuficiente`, la convierte en el 409. El texto no repite el email. En inglés se traduce (convención 1).
- **La columna única es la última defensa.** Si dos registros con el mismo email llegan a la vez, los dos pueden pasar la consulta y la base de datos rechaza el segundo `commit`. El contenido puede decirlo en una frase; no muestra código para ese caso. Si un tema quiere mostrarlo, es una pregunta para Fable 5.2.
- **`buscar_por_email` vive en `service.py`**: la carpeta `clientes/` no tiene `repository.py`.

### El login y el token

Para `autenticacion-en-fastapi` y `proyecto-pedidos-con-login`.

```python
# app/core/security.py (sigue)
from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from sqlmodel import Session

from app.clientes.models import Cliente
from app.core.config import settings
from app.db import get_session

HASH_DE_RELLENO = hasher.hash("relleno")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/v1/login")

def crear_token(cliente_id: int) -> str:
    expira = datetime.now(UTC) + timedelta(minutes=settings.token_minutos)
    return jwt.encode({"sub": str(cliente_id), "exp": expira},
                      settings.secret_key, algorithm="HS256")

def get_cliente_actual(
    token: Annotated[str, Depends(oauth2_scheme)],
    session: Annotated[Session, Depends(get_session)],
) -> Cliente:
    error = HTTPException(status_code=401, detail="Credenciales inválidas",
                          headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
    except InvalidTokenError:
        raise error
    cliente = session.get(Cliente, int(payload["sub"]))
    if cliente is None:
        raise error
    return cliente
```

```python
# app/clientes/service.py (sigue)
from app.core.security import HASH_DE_RELLENO, verificar_password

def autenticar(session: Session, email: str, password: str) -> Cliente | None:
    cliente = buscar_por_email(session, email)
    if cliente is None:
        verificar_password(password, HASH_DE_RELLENO)
        return None
    if not verificar_password(password, cliente.password_hash):
        return None
    return cliente
```

```python
# app/clientes/schemas.py (sigue)
class Token(BaseModel):
    access_token: str
    token_type: str
```

```python
# app/clientes/router.py
@router.post("/v1/login", response_model=Token)
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep):
    cliente = autenticar(session, form.username, form.password)
    if cliente is None:
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos",
                            headers={"WWW-Authenticate": "Bearer"})
    return Token(access_token=crear_token(cliente.id), token_type="bearer")
```

- **El formulario de OAuth2.** El login usa `OAuth2PasswordRequestForm`, como la documentación de FastAPI y como ya publica `http-sin-estado` (`OAuth2PasswordBearer(tokenUrl="/v1/login")`). El tema debe contar dos consecuencias: los datos viajan como formulario y no como JSON, y el email va en un campo llamado `username`, porque así lo llama la especificación de OAuth2. Se descartó un JSON propio con `email` y `password`.
- **`python-multipart`** es dependencia nueva de la tienda: el formulario la necesita y `uv add fastapi`, sin extras, no la trae (documentación de FastAPI, "Security - First Steps": se añade con `uv add python-multipart`). El tema lo dice en una frase.
- **Qué lleva el token.** `sub`, con el id del cliente como texto, y `exp`. Nada más. El tema antiguo ponía el email; el tema `autenticacion-autorizacion` de la pista HTTP y REST ya usa el id. La clave sale de `settings.secret_key` y los minutos, de `settings.token_minutos`.
- **El hash de relleno.** Cuando el email no existe, `autenticar` verifica igualmente la contraseña contra un hash de relleno, para que la respuesta tarde lo mismo exista el email o no. Es lo que hace hoy el ejemplo de la documentación (`DUMMY_HASH`), que lo explica como defensa contra los ataques de tiempo que permiten averiguar qué usuarios existen. El tema lo cuenta en una frase.
- **Los dos 401.** Login fallido: `"Email o contraseña incorrectos"`, sin decir cuál de los dos falló. Token ausente, alterado o vencido, o cliente que ya no existe: `"Credenciales inválidas"`. Los dos llevan `WWW-Authenticate: Bearer`, como el código de la documentación. Si el token falta, quien responde el 401 es `OAuth2PasswordBearer`, con su propio texto: Opus lo confirma en la documentación y no escribe un texto que no haya visto. En inglés se traducen (convención 1).
- **`get_cliente_actual` es `def`,** no `async def` como en la documentación: usa la sesión síncrona, y eso es lo que enseña `endpoints-async-vs-sync`. Pide la sesión con `Annotated[Session, Depends(get_session)]` y no con `SessionDep`, porque `app/deps.py` importa este archivo y habría un import circular. Opus confirma el orden de los imports al ejecutar; si lo resuelve de otra manera sin cambiar nombres ni archivos, lo anota.
- **Autorización: el 403.** La tienda no tiene roles ni administradores: `requiere_admin` y `es_admin`, del tema antiguo, desaparecen. El ejemplo de 403 del tema es `GET /v1/clientes/{id}` con el id de otro cliente, en `obtener_cliente`: compara `id` con `cliente.id`. El texto de ese 403 lo elige quien redacta, en la línea de `"No es tu pedido"`.
- **El ejercicio que nombra `InvalidSignatureError`** se revisa con la sección 7 de `content-map.md`: el código de la tienda atrapa `InvalidTokenError`, y Opus confirma en la documentación de PyJWT la relación entre las dos antes de conservar el nombre.

### Las migraciones

Para `migraciones-con-alembic` y `proyecto-pedidos-con-login`.

- **Los comandos**, desde `tienda-api/`: `uv add alembic`; `uv run alembic init migrations` (el directorio es `migrations`, el del árbol de carpetas; la documentación usa `alembic`); `uv run alembic revision --autogenerate -m "crear las tablas"`; `uv run alembic upgrade head`; `uv run alembic downgrade -1`. `alembic current` y `alembic history` pueden nombrarse.
- **Una sola migración:** la primera, que crea las cinco tablas a partir de los modelos. El tema la genera, la revisa, la aplica y la deshace. No hay un segundo ejemplo con un campo añadido: obligaría a inventar un campo o una historia de la tienda. Lo que el generador automático no detecta (un cambio de nombre de tabla o de columna sale como borrar y crear, según la documentación de Alembic) se cuenta en prosa y como malentendido, sin migración de ejemplo.
- **Lo que hay que conectar.** La documentación de Alembic pide poner en `migrations/env.py` los metadatos de la aplicación en `target_metadata`; con SQLModel son `SQLModel.metadata`, el mismo objeto que usa `create_all`. Los archivos de modelos deben importarse en `env.py` para que sus tablas estén registradas.
- **Un vacío que solo se cierra ejecutando.** La documentación oficial de SQLModel no tiene guía de Alembic (su guía avanzada lo lista como contenido previsto). Todo lo que haga falta para que la migración generada funcione con SQLModel, más allá de `target_metadata`, Opus lo descubre ejecutando los comandos en el entorno de verificación y escribe solo lo que ejecutó, con el error real si hay que mostrar uno. No escribe ajustes "que se suelen hacer" sin haberlos necesitado.
- **De dónde lee Alembic la dirección de la base de datos.** La documentación la pone en `sqlalchemy.url`, dentro de `alembic.ini`, y dice que `env.py` puede tomarla de otro sitio. En la tienda la contraseña no se escribe en `alembic.ini`, que va al repositorio: `env.py` la toma de `settings.database_url`. Cómo se hace exactamente lo confirma Opus en la documentación de Alembic y ejecutándolo; si no encuentra una forma documentada, se detiene.
- **La verificación es contra SQLite**, no contra PostgreSQL (ver la última sección). El contenido muestra los comandos y el archivo de migración generado, y no pega las líneas de la salida que nombran la base de datos. Si el archivo generado tiene algo que solo vale para SQLite, Opus se detiene.

### CORS y el middleware

Para `middleware-y-cors` y `proyecto-pedidos-con-login`.

```python
# app/main.py
import time

from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

@app.middleware("http")
async def medir_tiempo(request: Request, call_next):
    inicio = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(time.perf_counter() - inicio)
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)
```

- **Los orígenes.** `settings.cors_origins` vale `["https://app.tienda.co", "http://localhost:4200"]`: el frontend de la tienda, que es el origen que ya usa el tema `cors` de la pista HTTP y REST, y el de desarrollo. El tema antiguo decía `https://tienda.co`: se corrige.
- **Sin `allow_credentials`.** El token viaja en la cabecera `Authorization`, no en una cookie, y `allow_credentials` es para las cookies ("Indicate that cookies should be supported for cross-origin requests", por defecto `False`). El tema lo dice en una frase.
- **Listas explícitas.** Los métodos son los de la tabla de rutas. Las cabeceras, las que el frontend envía: `Authorization`, `Content-Type` e `Idempotency-Key`.
- **El `bad` del tema** sigue siendo `allow_origins=["*"]` con `allow_credentials=True`. La documentación dice que ninguno de `allow_origins`, `allow_methods` y `allow_headers` puede ser `["*"]` si `allow_credentials` es `True`. El ejemplo principal del tema antiguo combinaba `allow_credentials=True` con `allow_methods=["*"]` y `allow_headers=["*"]`: no se conserva.
- **El orden de los middlewares.** La documentación de FastAPI dice que el último que se añade es el más externo. La de Starlette recomienda que CORS envuelva a toda la aplicación para que también las respuestas de error lleven sus cabeceras. El malentendido antiguo ("registrar CORS después de otros middlewares que pueden responder antes") se reescribe a partir de esas dos fuentes; el orden de los dos bloques de arriba lo confirma Opus con ellas, y si hay que cambiarlo, lo cambia y lo anota.
- **`X-Process-Time`** es el ejemplo de la documentación de FastAPI. Un navegador de otro origen solo puede leerla si se añade a `expose_headers`; el tema puede decirlo en una frase y la tienda no la expone.

### El pago y el correo de confirmación

Para `tareas-en-segundo-plano` y `proyecto-pedidos-con-login`.

```python
# app/pagos/schemas.py
from pydantic import BaseModel

class PagoCrear(BaseModel):
    pedido_id: int

class PagoPublico(BaseModel):
    id: int
    pedido_id: int
    monto: int
    estado: str
```

```python
# app/pagos/router.py
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Header, HTTPException
from sqlmodel import select

from app.core.correo import enviar_confirmacion   # se da por hecho
from app.deps import ClienteActual, SessionDep
from app.pagos.models import Pago
from app.pagos.schemas import PagoCrear, PagoPublico
from app.pagos.service import cobrar               # se da por hecho
from app.pedidos.models import Pedido
from app.pedidos.service import calcular_total

router = APIRouter()

@router.post("/v1/pagos", status_code=201, response_model=PagoPublico)
def crear_pago(datos: PagoCrear, cliente: ClienteActual, session: SessionDep,
               tareas: BackgroundTasks,
               idempotency_key: Annotated[str | None, Header()] = None):
    if idempotency_key is not None:
        previo = session.exec(select(Pago).where(Pago.clave_idempotencia == idempotency_key)).first()
        if previo is not None:
            return previo
    pedido = session.get(Pedido, datos.pedido_id)
    if pedido is None:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if pedido.cliente_id != cliente.id:
        raise HTTPException(status_code=403, detail="No es tu pedido")
    if pedido.estado != "pendiente":
        raise HTTPException(status_code=409, detail="El pedido ya no está pendiente")
    monto = calcular_total(pedido.lineas)
    aprobado = cobrar(pedido.id, monto)
    pago = Pago(pedido_id=pedido.id, monto=monto,
                estado="aprobado" if aprobado else "rechazado",
                clave_idempotencia=idempotency_key)
    session.add(pago)
    if aprobado:
        pedido.estado = "pagado"
    session.commit()
    session.refresh(pago)
    if aprobado:
        tareas.add_task(enviar_confirmacion, cliente.email, pedido.id)
    return pago
```

- **Qué envía el cliente.** Solo `pedido_id`. El `monto` lo calcula el servidor con `calcular_total`, como ya está fijado. El tema `idempotencia-en-la-practica` de la pista HTTP y REST envía hoy también `monto` y `metodo`, y responde un id `pay_501`: se alinea cuando se reescriba (grupo 13); este grupo no lo toca.
- **La clave de idempotencia.** La cabecera `Idempotency-Key` es opcional ("admite", en la tabla de rutas). `Header()` convierte los guiones bajos del nombre del parámetro en guiones (documentación de FastAPI, "Header Parameters"), así que `idempotency_key` lee esa cabecera. Si llega una clave que ya tiene un pago, se devuelve ese pago y no se cobra otra vez. Es la versión mínima: la misma clave con un pedido distinto y dos peticiones simultáneas son materia de `idempotencia-en-la-practica`, y la entrada lo dice en una frase con el enlace. La columna única es la última defensa, como dice ese tema.
- **`cobrar(pedido_id: int, monto: int) -> bool`** vive en `app/pagos/service.py` y representa a la pasarela de pagos: devuelve si el cobro se aprobó. Su interior no se muestra (convención 7). La tienda no nombra ninguna pasarela real.
- **Un pago rechazado también responde 201,** con `estado` `rechazado`: el pago se creó y ese es su resultado. Es una simplificación y la entrada puede decirlo.
- **Las tres comprobaciones** son la regla 4, con `HTTPException` en el endpoint, como `obtener_pedido` en `errores-y-httpexception`.
- **`enviar_confirmacion(email: str, pedido_id: int) -> None`** vive en `app/core/correo.py`; su interior no se muestra. Se encola solo si el pago se aprobó, y FastAPI la ejecuta después de enviar la respuesta. El correo sale al pagar, no al crear el pedido: `proyecto-crear-pedido`, ya publicado, no usa `BackgroundTasks` y no se cambia. El ejemplo del tema antiguo lo colgaba de `POST /pedidos`.
- **El paso de proyecto de `tareas-en-segundo-plano`** es este endpoint, o la parte suya que haga falta para ver `tareas.add_task(...)`.
- **Ejemplo.** Ana (id 1) paga el pedido 1201 (café y taza): `monto` 63000, `estado` `aprobado`, pago con `id` 501.

### Dependencias de la tienda y entorno de verificación

- **Dependencias nuevas de la tienda** (decidido por el usuario el 2026-11-27): `sqlmodel`, `psycopg[binary]`, `alembic`, `pyjwt`, `pwdlib[argon2]` y `python-multipart`. Los comandos que el contenido muestre (`uv add …`) los confirma Opus en la documentación de cada librería. El de `psycopg[binary]` no aparece en la página de SQLAlchemy consultada: se confirma en la documentación de psycopg.
- **Entorno de verificación** (`scripts/check/entorno/`). El usuario instala, guiado por Opus como en las ocasiones anteriores (memoria `aprender-tecleando-guiado-por-opus`): `fastapi`, `sqlmodel`, `alembic`, `pyjwt`, `pwdlib[argon2]` y `python-multipart`. Así Opus ejecuta el hash, el token, los modelos, la sesión y la migración en lugar de solo leer la documentación. `psycopg` no se instala: no hay un PostgreSQL contra el que ejecutar.
- **SQLite para verificar.** Lo que necesite una base de datos se ejecuta contra SQLite. El contenido sigue hablando de PostgreSQL y no pega salida que nombre SQLite. Las salidas que cambian en cada ejecución (un hash, un token, el identificador de una migración) se muestran como lo hacen los temas ya publicados con las salidas que dependen de la máquina.
- **Versiones vistas el 2026-11-27 en PyPI:** `pwdlib` 0.4.2 y `PyJWT` 2.15.1. El contenido no las escribe salvo que haga falta; si las escribe, son las que queden instaladas.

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

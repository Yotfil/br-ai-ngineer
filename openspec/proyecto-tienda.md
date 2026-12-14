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

Modelos de entrada y salida, cuando hagan falta: `PedidoCrear`, `LineaCrear`, `PedidoPublico`, `ProductoPublico`, `ClienteBase`, `ClienteCrear`, `ClientePublico`, `ClienteActualizar`, `Token`, `PagoCrear`, `PagoPublico`. Son los nombres que el contenido ya usa, salvo `ClienteActualizar`, fijado el 2026-12-05; los tres primeros de clientes están en "Los modelos de clientes y el registro", `ClienteActualizar` en "Reemplazar y modificar un cliente", `Token` en "El login y el token" y los dos de pagos en "El pago y el correo de confirmación".

## Rutas

| Método y ruta | Qué hace | Respuesta normal |
|---|---|---|
| `GET /v1/productos` | Lista paginada de productos | 200 |
| `GET /v1/productos/{id}` | Un producto | 200, o 404 |
| `POST /v1/pedidos` | Crea un pedido del cliente autenticado | 201, con `Location`; 409 si una línea pide más unidades de las que hay (regla 2) |
| `GET /v1/pedidos` | Pedidos del cliente autenticado | 200 |
| `GET /v1/pedidos/{id}` | Un pedido suyo | 200, 403 o 404 |
| `DELETE /v1/pedidos/{id}` | Cancela un pedido pendiente: lo deja en `cancelado`, no lo borra (regla 5) | 204; 404 si no existe, 403 si es de otro cliente, 409 si ya no está pendiente |
| `POST /v1/pagos` | Paga un pedido; admite `Idempotency-Key`. El `monto` es lo que devuelve `calcular_total`, con el descuento de la tienda ya aplicado cuando corresponde (ver "Reglas de negocio") | 201; 404 si el pedido no existe, 403 si es de otro cliente, 409 si ya no está pendiente (regla 4); desde `idempotencia-en-la-practica`, 422 si la clave de idempotencia ya se usó con otro pedido (regla 7) |
| `POST /v1/clientes` | Registra un cliente nuevo; no pide token (decidido por el usuario el 2026-11-27) | 201, o 409 si el email ya existe (regla 3) |
| `GET /v1/clientes/me` | Datos del cliente autenticado | 200 |
| `GET /v1/clientes/{id}` | Datos de un cliente; solo los del propio cliente autenticado (decidido por el usuario el 2026-11-27) | 200, o 403 si el `id` es de otro |
| `PUT /v1/clientes/{id}` | Reemplaza los datos del cliente: recibe `nombre` y `email`, los dos obligatorios (decidido por el usuario el 2026-12-05; regla 6) | 200; 422 si falta un campo, 403 si el `id` es de otro, 409 si el email ya lo usa otro cliente |
| `PATCH /v1/clientes/{id}` | Modifica datos del cliente: recibe solo los campos que cambian, `nombre`, `email` o los dos (regla 6) | 200; 403 si el `id` es de otro, 409 si el email ya lo usa otro cliente |
| `POST /v1/login` | Devuelve el token de acceso. Recibe el email y la contraseña como formulario, no como JSON (ver "El login y el token") | 200, o 401 si el email o la contraseña no coinciden |

Los ejemplos de "riesgoso" pueden mostrar rutas mal diseñadas (por ejemplo `POST /v1/crearPedido`): ese es su propósito. Fuera de ahí, las rutas son las de esta tabla.

## Reglas de negocio

Son las únicas. Si un tema necesita otra, es una pregunta para Fable 5.2.

1. **Descuento de la tienda** (decidido por el usuario el 2026-11-17). Un pedido cuyas líneas suman 100000 pesos o más paga un 10 % menos. La regla es fija y vale para todos los clientes: no hay cupones, ni campo de descuento en `Pedido` o en `Pago`, ni otro porcentaje. La aplica `calcular_total`, por dentro, con la función que devuelve `crear_descuento(10)`; su forma exacta está en "Detalles ya fijados por el contenido publicado". Con los datos de ejemplo: café y taza suman 63000 y no llevan descuento; molinillo y café suman 158000 y el total es 142200.

2. **Stock suficiente** (decidido por el usuario el 2026-11-27). Una línea de un pedido no puede pedir más unidades de un producto que su `stock`. Si lo hace, `POST /v1/pedidos` responde 409 y no crea el pedido. La regla vive en `app/pedidos/service.py`, que lanza una excepción propia, `StockInsuficiente`, sin nada de HTTP; el manejador de `app/main.py` la convierte en el 409. Su forma está en "La regla del stock y su manejador"; desde `proyecto-api-completa`, el cuerpo del 409 pasa al formato de "Los errores en formato Problem Details". No está fijado si crear un pedido descuenta el stock, ni cuándo: ningún tema lo muestra ni lo afirma, y si uno lo necesita es una pregunta para Fable 5.2.
3. **Email único** (decidido por el usuario el 2026-11-27). No puede haber dos clientes con el mismo email. `POST /v1/clientes` con un email que ya existe responde 409. Es el ejemplo de 409 que `codigos-de-estado` ya publica ("registrar un cliente con un email que ya usa otro"). Lo comprueba `guardar_cliente`, en `app/clientes/service.py`, que lanza `EmailYaRegistrado`, sin nada de HTTP; un manejador de `app/main.py` responde el 409 con `{"detail": "Ya existe un cliente con ese email"}`. La columna `email` es además única en la tabla, como última defensa. Su forma está en "El hash, el registro y el email repetido" (decidido por el usuario el 2026-11-27, al cruzar el grupo 9).
4. **Solo se paga un pedido propio y pendiente** (decidido por el usuario el 2026-11-27). `POST /v1/pagos` responde 404 con `"Pedido no encontrado"` si el pedido no existe, 403 con `"No es tu pedido"` si es de otro cliente (los dos textos son los que ya publican `codigos-de-estado` y `errores-y-httpexception`) y 409 con `"El pedido ya no está pendiente"` si su estado no es `pendiente`. Un pago aprobado deja el pedido en `pagado`; uno rechazado no lo cambia. Su forma está en "El pago y el correo de confirmación".
5. **Solo se cancela un pedido propio y pendiente** (decidido por el usuario el 2026-12-05). `DELETE /v1/pedidos/{id}` hace las mismas tres comprobaciones que el pago, con los mismos textos: 404 con `"Pedido no encontrado"`, 403 con `"No es tu pedido"` y 409 con `"El pedido ya no está pendiente"`. Si pasa las tres, el pedido queda en `cancelado` y la respuesta es 204, sin cuerpo. El pedido no se borra: `GET /v1/pedidos/{id}` lo sigue devolviendo, con `estado` `cancelado`. Cancelar otra vez un pedido ya cancelado responde 409, porque ya no está pendiente, y el pedido sigue igual. Cancelar no toca el stock (regla 2: no está fijado si un pedido lo descuenta). Su forma está en "Cancelar un pedido".
6. **Un cliente solo modifica sus propios datos** (decidido por el usuario el 2026-12-05). `PUT /v1/clientes/{id}` y `PATCH /v1/clientes/{id}` cambian `nombre` y `email`, nada más: ni la contraseña ni el `id`. Con el `id` de otro cliente responden 403 con `"No puedes modificar los datos de otro cliente"`. Si el email nuevo ya lo usa otro cliente, responden 409 con el texto de la regla 3. Su forma está en "Reemplazar y modificar un cliente".
7. **Una clave de idempotencia vale para un solo pedido** (decidido por el usuario el 2026-12-05, al cruzar los grupos 12 y 13). `POST /v1/pagos` comprueba primero que el pedido existe y es del cliente (404 y 403, regla 4) y solo después busca la clave. Si la clave ya tiene un pago de ese mismo pedido, lo devuelve con 201, sin cobrar otra vez. Si ya tiene un pago de otro pedido, responde 422 con `"Esa clave ya se usó para pagar otro pedido"`. La comprobación de que el pedido sigue pendiente (409) va después de la clave: un reintento con la misma clave recibe su pago aunque el pedido ya esté `pagado`. Es la versión final de `crear_pago`, la de "Versión final de `crear_pago`"; la que publican `proyecto-pedidos-con-login` y `tareas-en-segundo-plano` busca la clave antes de mirar el pedido y no se reescribe: la entrada gana una frase de aviso.

## Carpetas

```text
tienda-api/
├── pyproject.toml
├── uv.lock
├── .env                    # nunca al repositorio
├── .dockerignore
├── Dockerfile
├── compose.yaml
├── alembic.ini
├── migrations/
├── app/
│   ├── __init__.py         # vacío: hace de app/ un paquete
│   ├── main.py             # crea la app, incluye los routers, registra los manejadores de errores y añade los middlewares
│   ├── core/
│   │   ├── __init__.py     # vacío
│   │   ├── config.py       # Settings
│   │   ├── correo.py       # enviar_confirmacion (su interior no se muestra)
│   │   ├── registro.py     # decorador registrar (logs)
│   │   └── security.py     # hash de contraseñas, JWT y get_cliente_actual
│   ├── db.py               # engine y get_session
│   ├── deps.py             # SessionDep, ClienteActual
│   ├── pedidos/
│   │   ├── __init__.py     # vacío; también lo tienen productos/, clientes/ y pagos/
│   │   ├── router.py       # endpoints
│   │   ├── schemas.py      # PedidoCrear, PedidoPublico
│   │   ├── models.py       # Pedido, LineaPedido
│   │   ├── service.py      # reglas de negocio: calcular_total, crear_descuento, comprobar_stock y StockInsuficiente
│   │   └── repository.py   # consultas
│   ├── productos/          # misma forma que pedidos/
│   ├── clientes/           # models.py tiene Cliente; schemas.py, ClienteBase, ClienteCrear, ClientePublico, ClienteActualizar y Token;
│   │                       # service.py, guardar_cliente, modificar_cliente, buscar_por_email, autenticar y EmailYaRegistrado;
│   │                       # router.py, el registro, el login, las dos rutas de consulta y las dos de modificación
│   └── pagos/              # models.py tiene Pago; schemas.py, PagoCrear y PagoPublico; service.py, cobrar; router.py, crear_pago
├── scripts/
│   └── importar_catalogo.py
└── tests/
    ├── conftest.py         # las fixtures session y client
    └── test_clientes.py
```

**Los `__init__.py`** (decidido por el usuario el 2026-12-03). `app/` y cada una de sus carpetas (`core/`, `pedidos/`, `productos/`, `clientes/` y `pagos/`) tienen un `__init__.py` vacío: seis archivos. Es lo que enseña `modulos-y-paquetes` ("Una carpeta con un archivo `__init__.py` es un paquete") y lo que muestra el árbol de la documentación de FastAPI (https://fastapi.tiangolo.com/tutorial/bigger-applications/, leída el 2026-12-03: "There are several `__init__.py` files: one in each directory or subdirectory"). `tests/`, `scripts/` y `migrations/` no lo llevan. Ningún bloque de código cambia: son archivos vacíos y los `import` son los mismos. El único tema que muestra el árbol es `estructura-del-proyecto`: su árbol abreviado gana la línea de `app/` y la de `pedidos/`, y una frase que diga que cada carpeta de `app/` lleva el suyo, con el enlace `[[modulos-y-paquetes]]`. No se enseña que Python admite paquetes sin ese archivo: ni `modulos-y-paquetes` ni la documentación de FastAPI lo dicen.

## Convenciones de los ejemplos

1. **Nombres en español**, iguales en los dos idiomas: `Pedido`, `crear_pedido`, `precio_unitario`. En inglés solo cambian los comentarios y los textos que el código imprime o devuelve al usuario.
2. **Primero la idea, después el proyecto.** Los primeros pasos de un tema pueden usar código mínimo y aislado (una función `saludar`, una lista de tres números) para mostrar una sola idea. El último paso la muestra dentro de la tienda.
3. **El paso de proyecto dice dónde vive.** Su primer renglón es un comentario con la ruta del archivo (`# app/pedidos/service.py`), y la frase que lo acompaña dice quién llama a ese código o cuándo se ejecuta.
4. **En HTTP y REST**, el proyecto aparece en la conversación por la red (las rutas de la tabla) y en el bloque del servidor, que lleva también el comentario con la ruta del archivo.
5. **Cuándo no hay paso de proyecto.** Si el concepto no tiene un lugar natural en la tienda, el tema no lo fuerza. Hoy solo se prevé en `entornos-y-dependencias` (trata de herramientas, no de código) y en temas de HTTP y REST sin bloque de servidor. Cualquier otro caso se anota en `decisiones.md` con el motivo.
6. **Datos de ejemplo.** Clientes: Ana (id 1) y Luis (id 2). Productos: café (38000), taza (25000), molinillo (120000). El catálogo de los ejemplos son esos tres productos y `GET /v1/productos` los devuelve ordenados por id (fijado por el usuario el 2026-12-05). Así los resultados son comparables entre temas.
7. **Lo que se da por hecho se dice.** Si un bloque usa `engine`, `repo` o `settings` sin definirlos, un comentario dice de qué archivo salen.
8. **La cabecera `Host` solo cuando hace falta** (decidido por el usuario el 2026-11-14). Las peticiones de ejemplo llevan `Host: api.tienda.co` en los temas que explican esa cabecera o la necesitan para lo que cuentan (por ejemplo la anatomía de una petición, la de una URL, CORS o TLS). En los demás se omite, para ahorrar líneas.
9. **Ejemplo fuera de la tienda** (decidido por el usuario el 2026-12-05). Cuando un tema de HTTP y REST enseña algo que la tienda no tiene, puede mostrarlo en un momento o en un paso aparte. Solo en los casos que lista "Qué muestra cada tema de estos dos bloques"; cualquier otro es una pregunta para Fable 5.2. Sus condiciones: el título del momento o del paso dice que no es la tienda ("En otra API: …", "Si la tienda lo hiciera: …", "Así sería: …") y termina con la marca ` {fuera}`, que la app convierte en la etiqueta "No está en la tienda" y en un borde de otro color (decidido por el usuario el 2026-12-07; `pista-sql`, `design.md`, decisiones 17 y 19), y la frase que lo acompaña dice qué hace la tienda en su lugar; muestra solo lo que define el estándar o la librería, confirmado en su fuente, o lo que Opus ejecutó; no añade rutas, campos ni reglas a la tienda, y ningún otro tema lo trata después como si existiera. Un ejemplo de este tipo no sustituye al de la tienda: el resto del tema sigue usándola.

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
| `app/main.py` crea la aplicación con `FastAPI(title="API de la tienda", version="1.0.0")` e incluye los cuatro routers con `app.include_router(productos_router, tags=["productos"])` y sus iguales; la configuración es la de "La configuración" (decidido por el usuario el 2026-12-02). | — | `estructura-del-proyecto` (10.1), `openapi-automatico` (10.3), `proyecto-api-completa` (10.4) |
| Las pruebas viven en `tests/conftest.py` (fixtures `session` y `client`) y `tests/test_clientes.py`, con `pytest` y `httpx2`; la tienda arranca con Uvicorn y se empaqueta con el `Dockerfile` y el `compose.yaml` de "El despliegue" (decidido por el usuario el 2026-12-02). | — | `pytest-y-testclient` (10.2), `despliegue-uvicorn-docker` (10.3), `proyecto-api-completa` (10.4) |
| Desde `proyecto-api-completa`, los errores salen como `application/problem+json`, con los manejadores de "Los errores en formato Problem Details" (decidido por el usuario el 2026-12-02). | — | `proyecto-api-completa` (10.4), `errores-problem-details` (13.2), que hoy usa `ErrorDeNegocio` y un `trace_id` que la tienda no tiene |
| La respuesta de `GET /v1/productos/{id}` es `{"id":42,"nombre":"café","precio":38000}`: `id`, `nombre` y `precio`, sin `stock`. El nombre del producto 42 es `café`, no "Café de origen Tolima". | `cache-http`, momento 1 | los temas de HTTP y REST que muestren un producto (11.1, 11.6 y los de los grupos 12 y 13) |
| El pedido 1093 es de Ana (id 1) y tiene una línea: 2 unidades del producto 42. Se crea con `{"lineas":[{"producto_id":42,"cantidad":2}]}`. Un pedido no tiene `total`, ni `cliente_id` en lo que envía el cliente, ni `items`. | `codigos-de-estado`, momento 1 | los temas de HTTP y REST que usen ese pedido |
| En la pista HTTP y REST, el cuerpo de un error se muestra con `{"detail": …}` hasta `diseno-api-rest` (orden 15); `errores-problem-details` (16) muestra el antes y el después; y de `idempotencia-en-la-practica` a `seguridad-api` (17 a 20), en Problem Details. Los 422 de validación, siempre con el formato de FastAPI (decidido por el usuario el 2026-12-05). | `codigos-de-estado` y los temas del grupo 11 (`detail`) | todos los temas de los grupos 12 y 13 |
| La versión final de `crear_pago` es la de "Versión final de `crear_pago`" (regla 7; decidido por el usuario el 2026-12-05). `proyecto-pedidos-con-login` y `tareas-en-segundo-plano` muestran la versión anterior. | — | `idempotencia-en-la-practica` (13.3), que la presenta como la corrección y lo dice en una frase |
| `GET /v1/productos` con una página más allá de la última responde 200 con `[]`. `tamano` no tiene máximo. El interior de `repository.listar` sigue sin mostrarse (fijado por Fable el 2026-12-05). | — | `diseno-api-rest` (13.1) |
| Cancelar un pedido, reemplazar y modificar un cliente son los de "Cancelar un pedido" y "Reemplazar y modificar un cliente" (decidido por el usuario el 2026-12-05). | — | `metodos-http` (11.4), `metodos-seguros-idempotentes` (11.5) y los temas de los grupos 12 y 13 que usen esas rutas |
| `scripts/importar_catalogo.py` se muestra por piezas: `leer_catalogo(ruta: str) -> list[dict]`, con `open(ruta, newline="", encoding="utf-8")` y `csv.DictReader`; `validar_filas(filas: list[dict]) -> list[dict]`, que descarta con `print(f"descartada: {fila['nombre']}")` la fila cuyo precio no es un entero; y el bloque `if __name__ == "__main__":`, que imprime `productos listos para guardar: N`. El archivo es un CSV con la cabecera `nombre,precio`, se llama `catalogo.csv`, está en `tienda-api/` y sus filas de ejemplo son `café,38000` y `taza,25.000`. El script se ejecuta desde `tienda-api/` con `python3 scripts/importar_catalogo.py` (fijado por el usuario el 2026-11-17). Eso vale para las versiones sin librerías; la versión final, que importa httpx y Pydantic, se ejecuta con `uv run python scripts/importar_catalogo.py`, como muestra la parte 6 de `proyecto-importar-catalogo` (ratificado por el usuario el 2026-12-05). Estos temas no se cambian. | `excepciones`, `context-managers` y `modulos-y-paquetes`, paso de proyecto | `proyecto-importar-catalogo` (7.4), que presenta la versión final de debajo y lo dice en una frase |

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
- **Este manejador con `{"detail": …}` no está publicado en ningún tema** (comprobado en `content/` el 2026-12-10): `orm-y-sesiones` lo cuenta en prosa y `proyecto-api-completa` lo muestra ya en formato Problem Details. Una ficha no debe darlo por publicado.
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
- **`PUT` se añade a `allow_methods`** (decidido por el usuario el 2026-12-05): la lista pasa a ser `["GET", "POST", "PUT", "PATCH", "DELETE"]`, porque la tabla de rutas gana `PUT /v1/clientes/{id}`. El bloque de arriba conserva la lista con la que se publicaron `middleware-y-cors` y `proyecto-pedidos-con-login`; esas dos piezas se retocan en español e inglés (tarea 11.4). Ejecutado por Fable el 2026-12-05 con la lista sin `PUT`: el preflight de un `PUT` desde `https://app.tienda.co` responde 400 con `Disallowed CORS method`.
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

- **Qué envía el cliente.** Solo `pedido_id`. El `monto` lo calcula el servidor con `calcular_total`, como ya está fijado. El tema `idempotencia-en-la-practica` de la pista HTTP y REST envía hoy también `monto` y `metodo`, y responde un id `pay_501`: se alinea cuando se reescriba (grupo 13); este grupo no lo toca. Desde el 2026-12-05, ese tema muestra la "Versión final de `crear_pago`" (regla 7).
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

### Estructura, pruebas, documentación y despliegue: lo que vale para las siete secciones siguientes

Decidido por el usuario el 2026-12-02 ("Todo como recomiendas"), al cruzar con esta ficha los temas `estructura-del-proyecto`, `pytest-y-testclient`, `openapi-automatico` y `despliegue-uvicorn-docker` y la entrada `proyecto-api-completa`.

- **Qué ejecutó Fable y qué no.** Ejecutó el 2026-12-02 en `scripts/check/entorno/` (FastAPI 0.165.0, Starlette 1.10.0, SQLModel 0.0.50, Python 3.14.7), con una tienda mínima en el scratchpad: los manejadores de "Los errores en formato Problem Details", `app.include_router(..., tags=[...])`, el cliente de pruebas con SQLite en memoria y `StaticPool`, y la sustitución de `get_session` y de `get_cliente_actual`. No ejecutó `Settings` (falta `pydantic-settings`), ni pytest, ni Uvicorn, ni Docker. Como en el bloque anterior, se fijan los nombres, los archivos, las firmas, los códigos y los textos; la forma exacta de cada llamada la confirma Opus ejecutándola o, si no se puede, en su documentación oficial. Si la librería no permite algo de lo fijado, Opus se detiene: es una pregunta para Fable 5.2.
- **Fuentes que Fable consultó el 2026-11-28**, a través de un subagente de lectura, con citas literales cortas; Opus las abre otra vez al escribir. FastAPI: https://fastapi.tiangolo.com/tutorial/testing/, https://fastapi.tiangolo.com/advanced/testing-dependencies/, https://fastapi.tiangolo.com/advanced/settings/, https://fastapi.tiangolo.com/tutorial/bigger-applications/, https://fastapi.tiangolo.com/tutorial/handling-errors/, https://fastapi.tiangolo.com/tutorial/metadata/, https://fastapi.tiangolo.com/tutorial/path-operation-configuration/, https://fastapi.tiangolo.com/advanced/additional-responses/, https://fastapi.tiangolo.com/tutorial/first-steps/, https://fastapi.tiangolo.com/deployment/docker/, https://fastapi.tiangolo.com/deployment/manually/, https://fastapi.tiangolo.com/deployment/server-workers/, https://fastapi.tiangolo.com/fastapi-cli/, https://fastapi.tiangolo.com/release-notes/ y su `pyproject.toml` (https://raw.githubusercontent.com/fastapi/fastapi/master/pyproject.toml). Starlette: https://starlette.dev/testclient/, https://starlette.dev/release-notes/ y el código de `starlette/testclient.py`. SQLModel: https://sqlmodel.tiangolo.com/tutorial/fastapi/tests/. Pydantic: https://pydantic.dev/docs/validation/latest/concepts/pydantic_settings/. uv: https://docs.astral.sh/uv/guides/integration/docker/ y https://docs.astral.sh/uv/guides/integration/fastapi/. RFC 9457: https://www.rfc-editor.org/rfc/rfc9457.html. `httpx2`: https://pypi.org/project/httpx2/.
- **Los comentarios** de los bloques los escribe quien redacta.
- **`lifespan` no se enseña** (decidido por el usuario el 2026-12-02). La tienda no tiene nada que hacer al arrancar ni al apagar: el engine se crea al importar `app/db.py`. Desaparecen del contenido `lifespan`, `@app.on_event` y el malentendido de `with TestClient(app)`; el tema de despliegue no dice que la forma del `CMD` afecte al `lifespan`.

### La configuración

Para `estructura-del-proyecto`.

```python
# app/core/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    database_url: str
    secret_key: str
    token_minutos: int = 30
    cors_origins: list[str]

settings = Settings()
```

```text
# .env
DATABASE_URL=postgresql+psycopg://tienda:<contraseña>@localhost:5432/tienda
SECRET_KEY=<clave>
CORS_ORIGINS=["https://app.tienda.co","http://localhost:4200"]
```

- **Dependencia nueva de la tienda: `pydantic-settings`.** `uv add fastapi`, sin extras, no la trae; la documentación de FastAPI la añade con `uv add pydantic-settings`. El tema lo dice en una frase.
- **`settings = Settings()` en el módulo**, que es lo que ya importan los temas publicados (`from app.core.config import settings`). La documentación de FastAPI acaba recomendando una función `get_settings` con `@lru_cache`, pedida como dependencia; la tienda no la usa, y el tema no la muestra.
- **Los nombres.** La documentación de Pydantic dice que los nombres de las variables de entorno no distinguen mayúsculas de minúsculas: `DATABASE_URL` llena `database_url`. Un campo `list[str]` se lee de la variable como JSON; por eso `CORS_ORIGINS` lleva corchetes y comillas.
- **`token_minutos`** es el único campo con valor por defecto; los otros tres son obligatorios y, si falta uno, `Settings()` falla al arrancar. El error que el tema muestre es el real de la ejecución.
- **La contraseña y la clave de `.env`** las elige quien redacta, a todas luces de ejemplo, como en `orm-y-sesiones`.
- **Lo que Opus debe confirmar ejecutando.** La documentación de FastAPI dice que leer `.env` necesita además `python-dotenv` ("add python-dotenv to your project"). Si al ejecutar hace falta, pasa a ser dependencia de la tienda y del entorno, con el comando de esa página, y se anota; si no hace falta, no se nombra.

### `app/main.py`: la aplicación y sus routers

Para `estructura-del-proyecto`, `openapi-automatico` y `proyecto-api-completa`.

```python
# app/main.py
from fastapi import FastAPI

from app.clientes.router import router as clientes_router
from app.pagos.router import router as pagos_router
from app.pedidos.router import router as pedidos_router
from app.productos.router import router as productos_router

app = FastAPI(title="API de la tienda", version="1.0.0")

app.include_router(productos_router, tags=["productos"])
app.include_router(clientes_router, tags=["clientes"])
app.include_router(pedidos_router, tags=["pedidos"])
app.include_router(pagos_router, tags=["pagos"])
```

- **El orden del archivo:** la aplicación, los routers, los manejadores de errores y los middlewares. Es el "creada antes en este archivo" de `middleware-y-cors` y de `proyecto-pedidos-con-login`.
- **Cada router se importa con un nombre propio** (`productos_router`), porque los cuatro archivos llaman `router` a su variable. La documentación de FastAPI importa el módulo (`from .routers import items, users`) por ese mismo motivo; aquí se usa `as`, que deja a la vista de qué carpeta sale cada uno.
- **Las etiquetas van en `include_router`,** no en `APIRouter(...)`: los routers publicados son `router = APIRouter()` y no se cambian. La etiqueta agrupa los endpoints en la documentación automática. El login queda bajo `clientes`, porque vive en su router.
- **Sin prefijo.** `APIRouter(prefix=...)` existe y la documentación de FastAPI lo usa; la tienda escribe la ruta completa en cada decorador (detalle ya fijado). El tema puede decirlo en una frase.
- **En inglés** se traducen el título y, si se muestran en una respuesta, las etiquetas no: son nombres del código (convención 1).

### Las capas y `crear_pedido` con la regla del stock

Para `estructura-del-proyecto` y `proyecto-api-completa`.

```python
# app/pedidos/router.py (dentro de crear_pedido, después de buscar_productos)
    productos = buscar_productos(datos, session)
    for linea, producto in zip(datos.lineas, productos):
        comprobar_stock(producto, linea.cantidad)
```

- **Las capas de la tienda son funciones y módulos,** no clases: `service.py` tiene funciones (`calcular_total`, `comprobar_stock`, `guardar_cliente`) y `repository` es un módulo. `PedidoService` y `PedidoServiceDep`, del tema antiguo, no se conservan.
- **El ejemplo del reparto** es este: el router recibe la petición y llama a `comprobar_stock`; el servicio decide y lanza `StockInsuficiente`, sin nada de HTTP; `app/main.py` lo convierte en respuesta. `crear_pedido` es el de `proyecto-crear-pedido` con esas dos líneas añadidas antes de crear el `Pedido`; lo demás no cambia.
- **El interior de `repository` sigue sin mostrarse.** Los temas publicados llaman a `repository.listar(pagina, tamano)` y a `repository.buscar(id)` sin sesión, así que su interior no se puede mostrar sin contradecirlos. La capa se explica en prosa. La tienda es desigual a propósito y el tema lo dice: `productos/` y `pedidos/` tienen `repository.py`; `clientes/` y `pagos/` no, y `crear_pedido` usa la sesión directamente. Es la idea del malentendido antiguo sobre el exceso de capas.
- **`bad` y `good`.** `bad`: todo en el endpoint (la contraseña de la base de datos en el código, el SQL y la regla juntos), con una ruta de la tienda. `good`: el endpoint que delega la regla en el servicio.

### Las pruebas

Para `pytest-y-testclient` y `proyecto-api-completa`.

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
                           poolclass=StaticPool)
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session

@pytest.fixture
def client(session):
    def get_session_de_prueba():
        return session
    app.dependency_overrides[get_session] = get_session_de_prueba
    yield TestClient(app)
    app.dependency_overrides = {}
```

```python
# tests/test_clientes.py
import pytest

from app.clientes.models import Cliente
from app.core.security import get_cliente_actual
from app.main import app

ANA = {"nombre": "Ana", "email": "ana@example.com", "password": "<contraseña de ejemplo>"}

def test_registrar_cliente(client):
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 201
    assert respuesta.json() == {"id": 1, "nombre": "Ana", "email": "ana@example.com"}

def test_email_repetido(client):
    client.post("/v1/clientes", json=ANA)
    respuesta = client.post("/v1/clientes", json=ANA)
    assert respuesta.status_code == 409

@pytest.mark.parametrize("campo, valor", [
    ("nombre", "A"),
    ("email", "no-es-un-email"),
    ("password", "corta"),
])
def test_datos_invalidos(client, campo, valor):
    respuesta = client.post("/v1/clientes", json={**ANA, campo: valor})
    assert respuesta.status_code == 422

def test_cliente_actual(client):
    ana = Cliente(id=1, nombre="Ana", email="ana@example.com", password_hash="sin-usar")
    app.dependency_overrides[get_cliente_actual] = lambda: ana
    respuesta = client.get("/v1/clientes/me")
    assert respuesta.status_code == 200
    assert respuesta.json()["nombre"] == "Ana"
```

- **Qué se prueba y por qué eso.** El registro (`POST /v1/clientes`: 201, 409 por email repetido y 422 por datos inválidos) y `GET /v1/clientes/me`. Son rutas que usan `SessionDep` y `ClienteActual`, las dos dependencias que una prueba sustituye. Las rutas de productos consultan con `repository`, sin sesión: sustituir `get_session` no las alcanza, y por eso no son el ejemplo. `POST /productos` y el parámetro `limite`, del tema antiguo, no existen en la tienda.
- **La librería del cliente de pruebas: `httpx2`.** La documentación de Starlette dice que `TestClient` se apoya en `httpx2` y que `httpx` sigue funcionando, pero obsoleto; con `httpx`, importar el cliente avisa `StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated; install httpx2 instead.` (ejecutado por Fable con Starlette 1.10.0). El tutorial de FastAPI aún dice `uv add httpx`. El tema instala `pytest` y `httpx2` como dependencias de desarrollo y cuenta esa diferencia en una frase. El comando para añadirlas como dependencias de desarrollo lo confirma Opus en la documentación de uv. `httpx` sigue siendo dependencia de la tienda por `scripts/importar_catalogo.py`, que no se cambia.
- **Los nombres** `session`, `client` y `get_session_de_prueba` (el de `inyeccion-con-depends`) se fijan. La forma de las fixtures es la de la guía de SQLModel, que las declara con `@pytest.fixture(name="session")`; si la forma sin `name` da problemas al ejecutar, Opus usa la de la guía y lo anota.
- **SQLite en memoria para las pruebas, PostgreSQL para la tienda.** Es lo que hace la guía de SQLModel, con `StaticPool` y `check_same_thread`, que el tema explica con las frases de esa guía. Aquí sí se usa `SQLModel.metadata.create_all`: la base de datos de prueba nace vacía en cada prueba, y no hay migración que aplicarle.
- **Las pruebas comprueban el código de estado** y, del cuerpo, solo las respuestas correctas. No comprueban el cuerpo de un error: así valen igual antes y después de que `proyecto-api-completa` cambie el formato de los errores.
- **Se limpia con `app.dependency_overrides = {}`,** la forma de la documentación de FastAPI y la que ya publica `inyeccion-con-depends`.
- **Cómo encuentra pytest la carpeta `app`** (decidido por el usuario el 2026-12-03; pregunta de Opus del 2026-12-02). `pyproject.toml` gana estas dos líneas, y el tema las muestra y las explica en un paso:

  ```toml
  # pyproject.toml
  [tool.pytest.ini_options]
  pythonpath = ["."]
  ```

  Sin ellas, `uv run pytest` termina en `ModuleNotFoundError: No module named 'app'` al cargar `tests/conftest.py`: pytest añade a su ruta de búsqueda la carpeta del `conftest.py`, que es `tests/`, y no la raíz del proyecto (https://docs.pytest.org/en/stable/explanation/pythonpath.html); y uv no instala la tienda en su entorno, porque no tiene build system. La opción `pythonpath` añade las carpetas que se le den, relativas a la raíz (https://docs.pytest.org/en/stable/reference/reference.html#confval-pythonpath). El tema puede mostrar el error real antes de la solución, si Opus lo ejecuta. Se descartaron un `tests/__init__.py` vacío (falla con `--import-mode=importlib`) y el comando `uv run python -m pytest`. Los `__init__.py` de `app/` no arreglan esto: con ellos y sin `pythonpath`, el error es el mismo (ejecutado por Fable el 2026-12-03 en una copia mínima: una app con `app/__init__.py` y `app/core/__init__.py`, un `conftest.py` y una prueba; con `pythonpath`, la prueba pasa, también con `--import-mode=importlib`). Con la tienda completa lo ejecutó Opus el 2026-12-02, sin los `__init__.py`: seis pruebas en verde. Opus lo vuelve a ejecutar con la copia completa y los seis `__init__.py`.
- **Cómo se ejecutan:** `uv run pytest`, desde `tienda-api/`. La salida que se pega es la real. La regla de nombres que usa pytest para encontrar las pruebas se confirma en la documentación de pytest: la de FastAPI no la enuncia.
- **Para verificar.** Importar `app.main` crea el engine con `settings.database_url`, y `postgresql+psycopg` necesita `psycopg`, que no está en el entorno. La copia de la tienda del scratchpad usa un `.env` con una dirección de SQLite; el contenido no lo muestra.
- **La entrada `proyecto-api-completa`** muestra `tests/conftest.py` y una o dos de estas pruebas, las que hagan falta para ver la base de datos sustituida.

### La documentación automática

Para `openapi-automatico` y `proyecto-api-completa`.

```python
# app/pedidos/router.py
@router.get(
    "/v1/pedidos/{id}",
    response_model=PedidoPublico,
    summary="Obtener un pedido",
    responses={
        403: {"description": "El pedido es de otro cliente"},
        404: {"description": "El pedido no existe"},
    },
)
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    ...
```

- **El paso de proyecto** es `app/main.py` (el título, la versión y las etiquetas) y este decorador. El interior de `obtener_pedido` es el ya publicado en `errores-y-httpexception` y `codigos-de-estado`, y no se repite si no hace falta. El ejemplo antiguo era `GET /productos/{producto_id}` con un 404, que el `obtener_producto` publicado no tiene.
- **Las tres direcciones** son las de por defecto: `/docs`, `/redoc` y `/openapi.json`. La tienda no las cambia ni las cierra. FastAPI genera OpenAPI 3.1.0 (ejecutado por Fable: `app.openapi()["openapi"]`).
- **Lo que el esquema ya trae sin escribir nada:** el 422 de validación aparece solo en cada endpoint con datos de entrada (ejecutado: las respuestas de `POST /v1/clientes` son `201` y `422`). Los 403, 404 y 409 que el código lanza con `raise` no aparecen si no se declaran en `responses`: es lo que justifica el parámetro.
- **El tema no tiene ejercicios** (`content-map.md`, sección 1) y no muestra la pestaña Practicar.

### El despliegue

Para `despliegue-uvicorn-docker` y `proyecto-api-completa`.

```dockerfile
# Dockerfile
FROM python:3.14-slim

COPY --from=ghcr.io/astral-sh/uv:<versión> /uv /uvx /bin/

COPY . /app
ENV UV_NO_DEV=1
WORKDIR /app
RUN uv sync --locked

CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "80"]
```

```yaml
# compose.yaml
services:
  api:
    build: .
    ports: ["8000:80"]
    env_file: .env
    depends_on: [db]
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: tienda
      POSTGRES_PASSWORD: <contraseña>
      POSTGRES_DB: tienda
    volumes: ["pgdata:/var/lib/postgresql/data"]
volumes:
  pgdata:
```

- **Dependencia nueva de la tienda: Uvicorn** (decidido por el usuario el 2026-12-02). `uv add fastapi`, sin extras, no trae ningún servidor: ni Uvicorn ni el comando `fastapi` están entre sus dependencias base (su `pyproject.toml`). Se añade con `uv add "uvicorn[standard]"`, el comando de la documentación de FastAPI. En desarrollo: `uv run uvicorn app.main:app --reload`. En el contenedor: el `CMD` de arriba.
- **`fastapi dev` y `fastapi run`** se cuentan en un paso, porque el ejercicio del tema los pregunta: son los comandos del extra `standard` (`uv add "fastapi[standard]"`), usan Uvicorn por debajo, `dev` recarga al guardar y escucha en `127.0.0.1`, y `run` no recarga y escucha en `0.0.0.0`. El tema dice que la tienda no instala ese extra y arranca Uvicorn directamente. Se descartó pasar la tienda a `fastapi[standard]`: tres temas publicados explican instalar cada pieza por separado.
- **El Dockerfile es el de la guía de uv,** no el de la documentación de FastAPI, que usa `pip` y un `requirements.txt`: la tienda tiene `uv.lock`. Las piezas (`COPY --from=ghcr.io/astral-sh/uv`, `ENV UV_NO_DEV=1`, `uv sync --locked`) salen de esa guía. La imagen base y la versión de uv las fija Opus con lo que esa guía y la de FastAPI muestren el día que escriba, y el tema dice por qué se fija una versión. El `CMD` va en forma de lista, como pide la documentación de FastAPI.
- **`.dockerignore`** con `.venv` (lo recomienda la guía de uv) y `.env`, para que los secretos no entren en la imagen: llegan como variables de entorno con `env_file`.
- **Dentro de Compose, la base de datos se llama `db`,** no `localhost`: es lo que pregunta el otro ejercicio. La `DATABASE_URL` del `.env` que usa Compose termina en `@db:5432/tienda`; la de `estructura-del-proyecto`, para trabajar sin contenedores, en `@localhost:5432/tienda`. El tema lo dice.
- **La base de datos es `postgres:17`** (elegida por Opus el 2026-12-02 y aceptada por el usuario el 2026-12-03). Desde PostgreSQL 18 la imagen guarda los datos en una ruta que depende de la versión y el volumen se monta en `/var/lib/postgresql` (https://hub.docker.com/_/postgres, consultado por Opus); la línea `pgdata:/var/lib/postgresql/data` de arriba vale hasta la 17, que es la que se levantó de verdad. Pasar a una versión posterior cambia la imagen y la ruta del volumen, y hay que volver a levantarlo.
- **Un proceso por contenedor, `--workers` y `--proxy-headers`** se cuentan en prosa, con lo que dice la documentación de FastAPI; no van en el `CMD` de la tienda.
- **Las migraciones dentro del contenedor.** Las tablas las crea `alembic upgrade head` (`migraciones-con-alembic`). Cómo se ejecuta contra la base de datos de Compose se muestra solo si Opus lo ejecuta de verdad; si no, el tema dice en una frase que falta ese paso y enlaza el tema de migraciones.
- **Para verificar.** La máquina del usuario tiene Docker (29.8.0, visto el 2026-12-02). Construir la imagen y levantar Compose descarga imágenes y abre un puerto: lo teclea el usuario, guiado por Opus, como las instalaciones. Las salidas que se peguen son las reales. Si algo no se puede ejecutar, se confirma en la documentación y se anota.

### Los errores en formato Problem Details

Para `proyecto-api-completa`. Es la versión final de los manejadores de `app/main.py`: sustituye a los dos de "La regla del stock y su manejador" y "El hash, el registro y el email repetido", que respondían `{"detail": …}`, y añade el que convierte las `HTTPException`. La entrada lo presenta como el paso que cambia el formato de los errores vistos hasta entonces. Los temas publicados no se cambian.

```python
# app/main.py
from http import HTTPStatus

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.clientes.service import EmailYaRegistrado
from app.pedidos.service import StockInsuficiente

def problema(request: Request, status: int, detalle: str,
             tipo: str = "about:blank", titulo: str | None = None,
             cabeceras: dict | None = None, **extra) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        media_type="application/problem+json",
        headers=cabeceras,
        content={"type": tipo, "title": titulo or HTTPStatus(status).phrase,
                 "status": status, "detail": detalle,
                 "instance": request.url.path, **extra},
    )

@app.exception_handler(StarletteHTTPException)
def responder_error_http(request: Request, exc: StarletteHTTPException):
    return problema(request, exc.status_code, exc.detail, cabeceras=exc.headers)

@app.exception_handler(StockInsuficiente)
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return problema(
        request, 409,
        f"Solo quedan {exc.disponible} unidades del producto {exc.producto_id}",
        tipo="https://api.tienda.co/errores/stock-insuficiente",
        titulo="Stock insuficiente",
        producto_id=exc.producto_id, disponible=exc.disponible,
    )

@app.exception_handler(EmailYaRegistrado)
def responder_email_ya_registrado(request: Request, exc: EmailYaRegistrado):
    return problema(
        request, 409, "Ya existe un cliente con ese email",
        tipo="https://api.tienda.co/errores/email-ya-registrado",
        titulo="Email ya registrado",
    )
```

- **Ejecutado por Fable el 2026-12-02** (FastAPI 0.165.0), con estos resultados:
  - Stock: `409`, `Content-Type: application/problem+json`, `{"type":"https://api.tienda.co/errores/stock-insuficiente","title":"Stock insuficiente","status":409,"detail":"Solo quedan 2 unidades del producto 42","instance":"/v1/pedidos","producto_id":42,"disponible":2}`.
  - Una `HTTPException` con cabeceras: `401`, con `WWW-Authenticate: Bearer` conservada, `{"type":"about:blank","title":"Unauthorized","status":401,"detail":"Credenciales inválidas","instance":"/v1/clientes/me"}`.
  - Una ruta que no existe: `404`, `{"type":"about:blank","title":"Not Found","status":404,"detail":"Not Found","instance":"/v1/nada"}`.
  - El manejador de `EmailYaRegistrado` no lo ejecutó: tiene la misma forma que el del stock.
- **Por qué `StarletteHTTPException`.** La documentación de FastAPI dice que un manejador de `HTTPException` se registra para la de Starlette, para que atrape también las que lanza Starlette por dentro (el 404 de una ruta que no existe); en los endpoints se sigue lanzando la de FastAPI.
- **`about:blank` y el título.** El RFC 9457 dice que `type` vale `about:blank` cuando no se indica, y que entonces `title` debería ser la frase estándar del código HTTP. Por eso los errores sin tipo propio llevan el título en inglés ("Not Found"), en los dos idiomas: sale de `HTTPStatus(status).phrase`, de la biblioteca estándar.
- **Los campos propios** `producto_id` y `disponible` son los que ya publica `errores-problem-details`. El `trace_id` de ese tema no existe en la tienda.
- **Los 422 de validación no se convierten** (decidido por el usuario el 2026-12-02): siguen con el formato de FastAPI, `{"detail": [...]}` (ejecutado). La entrada lo dice en una frase y nombra `RequestValidationError`, la excepción para la que habría que registrar otro manejador.
- **`def` y no `async def`,** como los manejadores ya publicados.
- **En inglés** se traducen `detail` y los títulos propios (convención 1); las direcciones de `type` y los nombres no cambian.

### El listado de productos del cuarto proyecto

Para `proyecto-api-completa`, que reúne también `diseno-api-rest` y `cache-http`.

```python
# app/productos/router.py
@router.get("/v1/productos")
def listar_productos(response: Response, pagina: int = 1, tamano: int = 20):
    response.headers["Cache-Control"] = "public, max-age=60"
    return repository.listar(pagina, tamano)
```

- **Es el endpoint publicado** (`pagina`, `tamano`, `repository.listar`) con una línea más: la cabecera que deja a cualquier caché guardar la lista 60 segundos, la misma de `cache-http` para un producto. Sin `ETag`: el de `cache-http` necesita el producto como diccionario y un cálculo que aquí no añade nada.
- **De `diseno-api-rest`** la entrada señala lo que el endpoint ya cumple: el recurso en plural, la versión en la ruta y la paginación en la query string. La respuesta es la lista, sin sobre ni cursor: `diseno-api-rest` enseña hoy `limit` y `cursor`, y se alinea con la tienda cuando se reescriba.

### Dependencias y entorno de verificación de este bloque

- **Dependencias nuevas de la tienda** (decidido por el usuario el 2026-12-02): `pydantic-settings` y `uvicorn[standard]`; y, de desarrollo, `pytest` y `httpx2`.
- **Entorno de verificación** (`scripts/check/entorno/`). El usuario instala, guiado por Opus: `pydantic-settings`, `uvicorn[standard]`, `pytest` y `httpx2`. Con `httpx2` instalado, el aviso del cliente de pruebas deja de salir también en los scripts de verificación.
- **Versiones vistas:** `httpx2` 2.16.2 en PyPI (2026-11-28); FastAPI exige `starlette>=1.6.0`. El contenido no las escribe salvo que haga falta.

### HTTP y REST, de la URL a las cabeceras: lo que vale para las tres secciones siguientes

Decidido por el usuario el 2026-12-05 ("Todo como recomiendas"), al cruzar con esta ficha los temas `url-a-respuesta`, `anatomia-peticion-respuesta`, `anatomia-url`, `metodos-http`, `metodos-seguros-idempotentes` y `cabeceras`.

- **Qué ejecutó Fable y qué no.** Ejecutó el 2026-12-05 con el intérprete de `scripts/check/entorno/` (FastAPI 0.165.0, Starlette 1.10.0, SQLModel 0.0.50, Pydantic 2.14.4, `httpx2` 2.17.0, Python 3.14.7) una copia de la tienda en un solo archivo, contra SQLite en memoria y con el cliente de pruebas: los modelos, el hash, el token, el registro, el login, las rutas de productos y de pedidos ya publicadas, el middleware de CORS, y lo nuevo de las dos secciones siguientes. Cada resultado de abajo que dice "ejecutado" sale de ahí. No ejecutó nada contra PostgreSQL ni con un servidor real: lo que añade Uvicorn a una respuesta (por ejemplo `date` y `server`) no se vio y no se escribe sin verlo. Opus vuelve a ejecutar lo que pegue. La copia vivía en el scratchpad de la sesión de Fable y desaparece con ella.
- **Lo que no se pudo ejecutar se confirma en su fuente**, y Fable no abrió ninguna en esta sesión: DNS, TCP y TLS; las partes de una URL (RFC 3986); el formato de un mensaje HTTP/1.1 (RFC 9112); los métodos, cuáles son seguros y cuáles idempotentes, `Content-Type`, `Accept`, `Vary`, `Host`, el 405, el 406 y el 415 (RFC 9110); `PATCH` (RFC 5789); los nombres de cabecera en minúsculas de HTTP/2 (RFC 9113); qué respuestas guarda una caché (RFC 9111); y lo que haga falta de MDN. Opus abre cada una al escribir, como pide la regla, y deja en `decisiones.md` la dirección y la fecha.
- **Datos de ejemplo de los seis temas.** Ana (id 1, `ana@example.com`) y Luis (id 2, `luis@example.com`); la contraseña de ejemplo ya publicada, `clave-de-ejemplo`; el token, como `<token de Ana>` y `<token de Luis>`, igual que en `codigos-de-estado`; el café (42), el pedido 1093. El cliente 7, el teléfono, la categoría, el carrito, las cuentas con saldo, `POST /v1/productos`, el `total` del pedido y `ana@mail.co` no existen en la tienda y desaparecen. El email nuevo de Ana en los ejemplos de modificación es `ana@nuevo.example` (`.example` está reservado, RFC 2606).
- **La IP de ejemplo** es `203.0.113.10`, del rango `203.0.113.0/24`, reservado para documentación (RFC 5737; Opus lo confirma). La del tema antiguo, `104.21.33.10`, es de un rango en uso.
- **La cabecera `Host`** (convención 8) va en `url-a-respuesta`, `anatomia-peticion-respuesta` y `anatomia-url`, y en el primer momento de `cabeceras`. En `metodos-http` y `metodos-seguros-idempotentes` se omite.
- **Los tamaños de los cuerpos** son los reales, en bytes: `{"id":42,"nombre":"café","precio":38000}` mide 41 (la `é` ocupa dos); `{"lineas":[{"producto_id":42,"cantidad":2}]}`, 44; el registro de Ana con `clave-de-ejemplo`, 72, y su respuesta, 49. Un `Content-Length` que no se haya contado no se escribe.
- **Lo que FastAPI responde en la tienda, ejecutado.** Las respuestas llevan `content-type: application/json`, sin `charset`. `HEAD /v1/productos/42` responde 405 con `allow: GET`: FastAPI no añade `HEAD` a una ruta declarada con `get`. `OPTIONS /v1/productos/42` sin `Origin` responde 405; un preflight (con `Origin` y `Access-Control-Request-Method`) lo responde el middleware de CORS con 200. `PUT /v1/pedidos/1093` responde 405 con `allow: GET`. Una petición sin token a una ruta protegida responde 401 con `{"detail":"Not authenticated"}` y `www-authenticate: Bearer`.
- **`HEAD` y `OPTIONS` se explican como parte del estándar** y no como rutas de la tienda. Los dos temas de métodos dicen en una frase que la tienda no responde `HEAD` (el 405 de arriba) y que el `OPTIONS` que se ve en el navegador es el preflight, con el enlace `[[cors]]`. No se añade ninguna ruta `HEAD`.
- **La demo `idempotency-retry`** usa el cliente 7, `ana@mail.co` y un `DELETE` que quita el pedido de la lista. No se toca en este cambio (`content-map.md`, sección 6): se alinea en el cambio de las demos. El tema no describe la demo.
- **Los comentarios** de los bloques los escribe quien redacta. Los bloques de servidor de abajo caben en 15 líneas contando el comentario de la ruta del archivo; si los comentarios que hagan falta los sacan de ahí, se parten en dos pasos.

### Reemplazar y modificar un cliente

Para `metodos-http` y `metodos-seguros-idempotentes`. Es la regla 6.

```python
# app/clientes/schemas.py (sigue)
class ClienteActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=2)
    email: EmailStr | None = None
```

```python
# app/clientes/service.py (sigue)
def modificar_cliente(session: Session, cliente: Cliente, cambios: dict) -> Cliente:
    email = cambios.get("email")
    if email is not None and email != cliente.email and buscar_por_email(session, email) is not None:
        raise EmailYaRegistrado()
    cliente.sqlmodel_update(cambios)
    session.add(cliente)
    session.commit()
    session.refresh(cliente)
    return cliente
```

```python
# app/clientes/router.py
@router.put("/v1/clientes/{id}", response_model=ClientePublico)
def reemplazar_cliente(id: int, datos: ClienteBase, cliente: ClienteActual, session: SessionDep):
    if id != cliente.id:
        raise HTTPException(status_code=403, detail="No puedes modificar los datos de otro cliente")
    return modificar_cliente(session, cliente, datos.model_dump())

@router.patch("/v1/clientes/{id}", response_model=ClientePublico)
def actualizar_cliente(id: int, datos: ClienteActualizar, cliente: ClienteActual, session: SessionDep):
    if id != cliente.id:
        raise HTTPException(status_code=403, detail="No puedes modificar los datos de otro cliente")
    return modificar_cliente(session, cliente, datos.model_dump(exclude_none=True))
```

- **La diferencia está en el modelo de entrada.** `PUT` recibe `ClienteBase`, el modelo ya publicado, con `nombre` y `email` obligatorios: es la representación completa de lo que un cliente puede cambiar. `PATCH` recibe `ClienteActualizar`, con los mismos campos opcionales. La contraseña y el `id` no se cambian por estas rutas.
- **Ejecutado.** Con el token de Ana: `PUT /v1/clientes/1` con `{"nombre":"Ana","email":"ana@nuevo.example"}` responde 200 con `{"nombre":"Ana","email":"ana@nuevo.example","id":1}`, y repetido, lo mismo. `PUT` con solo `{"email":"ana@nuevo.example"}` responde 422, con un error de tipo `missing` en `["body","nombre"]`. `PATCH` con `{"nombre":"Ana María"}` cambia solo el nombre; con `{}`, nada, y responde 200. Con el token de Luis, `PATCH /v1/clientes/1` responde 403 con el texto de arriba. `PATCH` con `{"email":"luis@example.com"}` responde 409 con `{"detail":"Ya existe un cliente con ese email"}`, el manejador ya publicado.
- **Lo que el tema cuenta de `PUT`.** Reemplaza la representación entera, así que hay que enviarla entera: en la tienda, si falta un campo, la respuesta es 422. La frase clásica "los campos que no envíes se pierden" vale para una API cuyo modelo tenga campos opcionales, y el tema puede decirlo en prosa; la tienda no tiene ninguno y no se muestra un ejemplo de pérdida. El `telefono` del tema antiguo no existe.
- **`exclude_none=True` y no `exclude_unset=True`.** La documentación de FastAPI ("Body - Updates") usa `exclude_unset=True`, que deja solo los campos que el cliente envió. Con esa forma, `PATCH` con `{"nombre": null}` termina en un error 500 (ejecutado: `IntegrityError`, `NOT NULL constraint failed: cliente.nombre`), porque el `null` llega hasta la tabla. `exclude_none=True` descarta lo que no llegó y lo que llegó como `null`: ningún dato de un cliente puede quedar vacío. El tema explica la forma de la tienda y nombra la otra en una frase, con su diferencia; Opus confirma las dos en la documentación de Pydantic y de FastAPI.
- **`modificar_cliente` no se muestra**: el bloque del servidor la da por hecha con un comentario (convención 7) que dice qué hace: aplica los cambios, rechaza un email que ya usa otro cliente y guarda. `sqlmodel_update` es el método de la guía de SQLModel para actualizar (https://sqlmodel.tiangolo.com/tutorial/fastapi/update/; Opus lo confirma).
- **El `cliente` que se modifica es el de `ClienteActual`**: como el `id` de la ruta tiene que ser el suyo, no hace falta buscarlo otra vez. `get_cliente_actual` y el endpoint reciben la misma sesión, porque FastAPI ejecuta `get_session` una vez por petición (`inyeccion-con-depends`).
- **`Content-Type` del `PATCH`: `application/json`.** El tema antiguo usaba `application/merge-patch+json`; FastAPI también lo acepta (ejecutado), pero el tema no lo enseña.
- **Nombres fijados:** `ClienteActualizar`, `modificar_cliente`, `reemplazar_cliente`, `actualizar_cliente`. En inglés se traduce el texto del 403 (convención 1).

### Cancelar un pedido

Para `metodos-seguros-idempotentes` y, como ejemplo de `DELETE`, para `metodos-http`. Es la regla 5.

```python
# app/pedidos/router.py
@router.delete("/v1/pedidos/{id}", status_code=204)
def cancelar_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    pedido = session.get(Pedido, id)
    if pedido is None:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if pedido.cliente_id != cliente.id:
        raise HTTPException(status_code=403, detail="No es tu pedido")
    if pedido.estado != "pendiente":
        raise HTTPException(status_code=409, detail="El pedido ya no está pendiente")
    pedido.estado = "cancelado"
    session.commit()
```

- **Ejecutado**, con el pedido 1093 de Ana: con el token de Luis, 403; con el de Ana, 204 sin cuerpo; repetido, 409 con `{"detail":"El pedido ya no está pendiente"}`; después, `GET /v1/pedidos/1093` responde 200 con `"estado":"cancelado"`. `DELETE /v1/pedidos/9999` responde 404. Un pedido en `enviado` responde 409.
- **Es el ejemplo de la idempotencia.** La primera petición responde 204 y la segunda 409, y el pedido queda igual las dos veces: cancelado. Idempotente habla del estado del servidor, no de la respuesta. El "204 y luego 404" del tema antiguo vale para una API que borra de verdad; el tema puede nombrarlo en prosa, sin ruta.
- **Las tres comprobaciones y sus textos** son los de `obtener_pedido` y `crear_pago`, ya publicados.
- **El nombre** `cancelar_pedido` se fija. La función no devuelve nada: con `status_code=204` la respuesta va sin cuerpo.

### Qué muestra cada tema de este bloque

Cada tema sigue el Modelo 3 de la guía: la conversación en momentos (de 2 a 4) y un bloque de servidor que es código de la tienda. Lo que sigue fija el ejemplo de cada uno; la redacción es de Opus.

**`url-a-respuesta`.**
- La conversación: la dirección es `https://api.tienda.co/v1/productos/42`. Los momentos recorren el viaje: el nombre se convierte en una IP (`203.0.113.10`), se abre la conexión (puerto 443), se cifra, y viajan la petición y la respuesta. La petición lleva `Host: api.tienda.co`; la respuesta es `200 OK` con `Content-Type: application/json`, `Content-Length: 41` y el cuerpo del café. Si los pasos no caben en cuatro momentos, la conexión y el cifrado van en uno.
- DNS, TCP y TLS no son HTTP ni se pueden ejecutar para un dominio de ejemplo: se cuentan en prosa o con un esquema dentro del bloque, y no se pega la salida de ninguna herramienta (`dig`, `curl -v`) como si fuera de la tienda. El detalle de TLS es de `[[https-tls]]`: aquí, una frase y el enlace.
- El bloque del servidor es `obtener_producto`, de `app/productos/router.py`, en la forma de `rutas-y-parametros` (`repository.buscar(id)`, sin el caso 404). La frase que lo acompaña dice que, cuando ese código se ejecuta, todo lo anterior ya ocurrió. Que delante suele haber un proxy que termina TLS se dice en general, con la documentación de FastAPI (https://fastapi.tiangolo.com/deployment/https/), sin afirmar qué hay delante de la tienda: su despliegue (`despliegue-uvicorn-docker`) no lo fija.
- Los tres conceptos (`dns`, `tcp`, `ttfb`) se explican en prosa; hoy `ttfb` solo aparece en el puente.

**`anatomia-peticion-respuesta`.**
- La conversación es el registro de Ana, ya publicado en `modelos-y-response-model`: `POST /v1/clientes` con `Host`, `Content-Type: application/json`, `Accept: application/json`, `Content-Length: 72` y el cuerpo `{"nombre":"Ana","email":"ana@example.com","password":"clave-de-ejemplo"}`; la respuesta es `201 Created` con `Content-Type: application/json`, `Content-Length: 49` y `{"nombre":"Ana","email":"ana@example.com","id":1}` (ejecutado). Los momentos señalan las partes: la línea inicial, las cabeceras, la línea en blanco y el cuerpo.
- Por qué el registro y no crear un pedido: la respuesta de `POST /v1/pedidos` lleva `creado_en`, y el formato de esa fecha solo se vio contra SQLite. El pedido se nombra con un enlace a `[[codigos-de-estado]]`, que muestra su 201 con `Location`.
- El bloque del servidor es `crear_cliente`, de `app/clientes/router.py`, tal como está publicado, con comentarios que digan de qué parte del mensaje sale cada cosa: el decorador, del método y la ruta; `datos: ClienteCrear`, del cuerpo; `status_code=201`, a la línea inicial de la respuesta; lo que devuelve, al cuerpo. `PedidoIn`, `Item`, `Request` y `user_agent` no se conservan.
- Un JSON enviado sin `Content-Type: application/json` responde 422 en la tienda, no 415 (ejecutado, sin la cabecera y con `text/plain`: el error es de tipo `model_attributes_type`, "Input should be a valid dictionary or object to extract fields from"). El tema cuenta el 422; el 415 solo se nombra si Opus lo confirma en el RFC 9110 como lo que el estándar prevé.

**`anatomia-url`.**
- La dirección de ejemplo es `https://api.tienda.co:443/v1/productos?pagina=2&tamano=10#taza`. Viaja `GET /v1/productos?pagina=2&tamano=10` con `Host: api.tienda.co`; el fragmento no viaja (ejecutado con el cliente de pruebas: la petición sale sin `#taza`; Opus confirma en el RFC 3986 que es así para cualquier cliente). El parámetro de ruta se muestra con `/v1/productos/42`.
- La tienda solo pagina: `categoria`, `orden` y `precio_max` no existen. Que la query también sirve para filtrar y ordenar se dice en prosa, sin ruta. Un parámetro que el endpoint no declara se ignora (ejecutado: `&orden=precio` no cambia la respuesta); el tema no necesita contarlo.
- El bloque del servidor es el de `rutas-y-parametros`: `listar_productos(pagina: int = 1, tamano: int = 20)` y `obtener_producto(id)`.
- `bad`: `GET /v1/productos/pagina/2/tamano/10` y `GET /v1/obtenerProducto?id=42`. `good`: `GET /v1/productos?pagina=2&tamano=10` y `GET /v1/productos/42`.
- La codificación se cuenta con datos de la tienda: `café` viaja como `caf%C3%A9` y un espacio como `%20` (ejecutado con `urllib.parse.quote`).

**`metodos-http`.**
- La conversación compara `PUT` y `PATCH` sobre `/v1/clientes/1`, con el token de Ana y los resultados ejecutados de "Reemplazar y modificar un cliente": el `PUT` completo, el `PUT` al que le falta el nombre (422) y el `PATCH` con solo el email.
- El bloque del servidor son los dos endpoints de esa sección. Si hace falta mostrar `ClienteActualizar`, va en un paso aparte del mismo bloque de servidor (el formato lo admite; `design.md`, decisión 2), con una frase que recuerde que `ClienteBase` es el de `[[modelos-y-response-model]]`.
- `bad`: `POST /v1/cancelarPedido` y `POST /v1/actualizarCliente`. `good`: `DELETE /v1/pedidos/1093` y `PATCH /v1/clientes/1`.
- La respuesta de entrevista dice que `PUT` es idempotente y `PATCH` no siempre: la idea se resume en una frase con el enlace `[[metodos-seguros-idempotentes]]`.
- Que con `PUT` el cliente puede crear un recurso en una dirección que él elige se dice en prosa, sin la ruta `PUT /archivos/foto.png`. "Los cachés solo guardan GET" se confirma en el RFC 9111 antes de conservarlo, y se escribe lo que diga.
- En la misma tarea, el retoque de las dos piezas publicadas que listan los métodos de CORS (ver "CORS y el middleware").

**`metodos-seguros-idempotentes`.**
- La conversación recorre tres reintentos, con el token de Ana: `DELETE /v1/pedidos/1093` (204 y, repetido, 409: el pedido sigue cancelado); `PUT /v1/clientes/1` con el mismo cuerpo (200 las dos veces, el cliente queda igual); y `POST /v1/pedidos` (201 con `Location: /v1/pedidos/1093` y, repetido, 201 con `Location: /v1/pedidos/1094`: dos pedidos; ejecutado).
- El pago ya no es el ejemplo: en la tienda, pagar dos veces el mismo pedido responde 409 (regla 4), no cobra dos veces. Una frase lo dice y envía a `[[idempotencia-en-la-practica]]`, que cuenta la clave de idempotencia.
- El bloque del servidor es `cancelar_pedido`.
- `bad`: `GET /v1/pedidos/1093/cancelar`, un `GET` con efecto. `good`: `DELETE /v1/pedidos/1093`. El par del `PUT` que suma al saldo no se conserva: la tienda no tiene cuentas. Que un `PATCH` puede no ser idempotente se cuenta en prosa, en el malentendido que ya lo dice.

**`cabeceras`.**
- La conversación tiene tres momentos. Uno: `GET /v1/productos/42` con `Host` y `Accept: application/json`, y su respuesta con `Content-Type: application/json`, `Content-Length: 41`, `Cache-Control: public, max-age=60` y `ETag` (los de `[[cache-http]]`, con el mismo `"a1b2c3"`). Dos: el login, `POST /v1/login` con `Content-Type: application/x-www-form-urlencoded` y el cuerpo `username=ana%40example.com&password=clave-de-ejemplo` (52 bytes, ejecutado), que responde JSON: el mismo servidor recibe dos formatos y `Content-Type` dice cuál llega. Tres: la negociación, con `Accept: application/xml`: la tienda responde 200 con JSON, porque solo sirve JSON y FastAPI no mira `Accept` (ejecutado).
- La negociación de contenido se explica como mecanismo del estándar: qué pide `Accept`, qué puede hacer el servidor cuando no tiene ese formato (el 406, o responder con el que tiene; Opus lo confirma en el RFC 9110) y para qué sirve `Vary`. Todo en prosa: la tienda no negocia ni formato ni idioma, y no se añade un 406. `Accept-Language`, `Content-Language`, `User-Agent`, el XML y los valores `q` no aparecen en la conversación; los que el tema quiera nombrar van en prosa, confirmados.
- El bloque del servidor es `login`, de `app/clientes/router.py`, tal como está publicado en `autenticacion-en-fastapi`: el formulario (`OAuth2PasswordRequestForm`) es lo que hace que espere `application/x-www-form-urlencoded` (ejecutado: con JSON responde 422, con `username` y `password` como campos que faltan), y el 401 lleva la cabecera `WWW-Authenticate`. `POST /v1/productos`, `ProductoIn`, `repo.crear` y el 406 a mano no se conservan.
- El malentendido de `Location` en el 201 se conserva con `POST /v1/pedidos` y el enlace a `[[codigos-de-estado]]`.

### HTTP y REST, del estado a la seguridad: lo que vale para las dos secciones siguientes

Decidido por el usuario el 2026-12-05 ("Todo como recomiendas"), al cruzar con esta ficha los seis temas del grupo 12 (`http-sin-estado`, `autenticacion-autorizacion`, `cors`, `https-tls`, `versiones-http`, `rest-richardson`) y los seis del grupo 13 (`diseno-api-rest`, `errores-problem-details`, `idempotencia-en-la-practica`, `rate-limiting`, `rest-vs-alternativas`, `seguridad-api`).

- **Qué ejecutó Fable y qué no.** Ejecutó el 2026-12-05, con el intérprete de `scripts/check/entorno/` (FastAPI 0.165.0, Starlette 1.10.0, SQLModel 0.0.50, Pydantic 2.14.4, PyJWT 2.15.1, `httpx2` 2.17.0), una copia de la tienda en un solo archivo, contra SQLite en memoria y con el cliente de pruebas: lo publicado, lo del grupo 11, los dos juegos de manejadores (con `detail` y con Problem Details) y las dos versiones de `crear_pago`. Cada resultado de abajo que dice "ejecutado" sale de ahí. Fuera de la tienda ejecutó dos cosas, para saber que el ejemplo es posible: `response.set_cookie` de Starlette y `EventSourceResponse` de `fastapi.sse`. No ejecutó nada contra PostgreSQL ni con un servidor real, y no abrió ninguna fuente. Opus vuelve a ejecutar lo que pegue. La copia vivía en el scratchpad de la sesión de Fable y desaparece con ella; para armar otra, `decisiones.md`, "10.2 La copia de la tienda con los seis `__init__.py`".
- **Lo que no se pudo ejecutar se confirma en su fuente** antes de escribirlo, y Opus deja en `decisiones.md` la dirección y la fecha: las cookies y sus atributos (RFC 6265 y MDN); JWT (RFC 7519); Basic (RFC 7617); OAuth2, su flujo de contraseña y el refresh token (RFC 6749, secciones 4.3, 5.1 y 6), PKCE (RFC 7636), las recomendaciones de seguridad vigentes (RFC 9700) y OpenID Connect; CORS, las peticiones que no llevan preflight y la regla del comodín con credenciales (el estándar Fetch y MDN); TLS 1.3 (RFC 8446), SNI (RFC 6066) y HSTS (RFC 6797); HTTP/2 (RFC 9113), HTTP/3 (RFC 9114), QUIC (RFC 9000) y `Alt-Svc` (RFC 7838); qué versiones habla Uvicorn (su documentación); las restricciones de REST (la tesis de Fielding, capítulo 5) y el modelo de Richardson (el artículo de Martin Fowler); HAL, si se nombra; Problem Details (RFC 9457); el 429 (RFC 6585) y `Retry-After` (RFC 9110); las cabeceras `RateLimit` y la cabecera `Idempotency-Key`, que son borradores del IETF y se citan como borradores, con el nombre que tengan el día que se escriba; GraphQL (su especificación), gRPC y gRPC-Web (su documentación), WebSocket (RFC 6455) y SSE (el estándar HTML y la documentación de FastAPI); y la lista OWASP API Security Top 10 vigente. Si una fuente contradice algo fijado aquí, Opus se detiene en ese tema.
- **Formato de los errores.** Es la fila de "Detalles ya fijados": `detail` en los seis temas del grupo 12 y en `diseno-api-rest`; el antes y el después en `errores-problem-details`; Problem Details en los cuatro últimos. Los resultados de abajo dicen con cuál de los dos se ejecutó; el otro lo ejecuta Opus.
- **Datos de ejemplo.** Los del grupo 11: Ana (id 1, `ana@example.com`) y Luis (id 2, `luis@example.com`), la contraseña `clave-de-ejemplo`, `<token de Ana>` y `<token de Luis>`, el café (42, del que quedan 2 unidades), el pedido 1093 de Ana (2 cafés, 76000 pesos). Nuevos: el pedido 1094 de Ana (una taza, 25000), solo donde haga falta un segundo pedido; el pago 501; la clave de idempotencia `8f14e45f-ceea-467a-9575-0b0d1b2c3a4f`, la del tema antiguo; y un origen ajeno, `https://otra-tienda.example`.
- **Lo que desaparece** por no existir en la tienda: el cliente 7 (`usuario 7`), los roles (`role`, `requiere_admin`), `X-API-Key` como cabecera de la tienda, `/v1/auth/refresh`, el `total` del pedido, `/v1/pedidos/1093/pagos`, `/v1/pedidos/1093/cancelacion`, `/v1/pedidos/1093/items`, `/v1/clientes/7/pedidos`, los filtros `categoria`, `precio_max` y `orden`, `limit` y `cursor` como parámetros de la tienda, el sobre `{"data": …}`, `trace_id`, `ErrorDeNegocio`, `pay_501`, `monto` y `metodo` en lo que envía el pago, `Idempotent-Replayed`, `slowapi`, Redis como código, `GET /v1/pagos/501`, `/v1/clientes/me/email`, `ClienteIn`, `ClienteOut`, la tabla `productos` y `psycopg2`. Los que el tema quiera nombrar como cosas que otras API tienen van en prosa o en un ejemplo fuera de la tienda (convención 9).
- **`creado_en` sigue sin mostrarse.** La respuesta de `POST /v1/pedidos` y de `GET /v1/pedidos/{id}` lleva esa fecha, y su formato solo se vio contra SQLite. Los temas de estos dos grupos muestran un pedido sin su cuerpo (la línea de estado y `Location`, como `codigos-de-estado`) o usan un cliente o un pago. Si un tema necesita el cuerpo de un pedido, se confirma contra el PostgreSQL de Compose, que teclea el usuario, o no se escribe.
- **Los tamaños de los cuerpos**, en bytes, ejecutados: los datos de Ana, 49; `{"detail":"Not authenticated"}`, 30; el 401 del login, 44; el 403 de `obtener_cliente`, 52; el 403 de modificar, 58; un pago, 61; `{"pedido_id":1093}`, 18; la lista de café y taza, 84. En Problem Details: el 409 del stock, 208; el 404 del pedido 9999, 117; el 409 del email, 175; el 409 de un pedido que ya no está pendiente, en `/v1/pagos`, 120; el 422 de la clave, 145. El 422 de validación de `cantidad: 0`, entero, 137. Un `Content-Length` que no esté aquí ni lo cuente Opus no se escribe.
- **Sin bloque de servidor** (decidido por el usuario el 2026-12-05): `https-tls` y `versiones-http` no llevan `code:server`. La tienda no tiene código para eso, y el formato lo permite (las secciones obligatorias son `definition`, `analogy`, `problem`, `interview` y `myths`). El tema lo dice en una frase. Es el caso que prevé la convención 5.
- **Los comentarios** de los bloques los escribe quien redacta. Un bloque de más de 15 líneas se parte en dos pasos.

### Versión final de `crear_pago`

Para `idempotencia-en-la-practica`. Es la regla 7. Sustituye a la versión de "El pago y el correo de confirmación", que publican `proyecto-pedidos-con-login` y `tareas-en-segundo-plano`.

```python
# app/pagos/router.py
@router.post("/v1/pagos", status_code=201, response_model=PagoPublico)
def crear_pago(datos: PagoCrear, cliente: ClienteActual, session: SessionDep,
               tareas: BackgroundTasks,
               idempotency_key: Annotated[str | None, Header()] = None):
    pedido = session.get(Pedido, datos.pedido_id)
    if pedido is None:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if pedido.cliente_id != cliente.id:
        raise HTTPException(status_code=403, detail="No es tu pedido")
    if idempotency_key is not None:
        previo = session.exec(select(Pago).where(Pago.clave_idempotencia == idempotency_key)).first()
        if previo is not None and previo.pedido_id != pedido.id:
            raise HTTPException(status_code=422, detail="Esa clave ya se usó para pagar otro pedido")
        if previo is not None:
            return previo
    if pedido.estado != "pendiente":
        raise HTTPException(status_code=409, detail="El pedido ya no está pendiente")
    # desde aquí, igual que la versión publicada: calcular_total, cobrar, guardar el pago,
    # dejar el pedido en "pagado" si se aprobó y encolar el correo
```

- **Qué cambia respecto a la versión publicada.** Solo el orden y una comprobación: primero el pedido (existe y es tuyo), después la clave, y al final que siga pendiente. Los `import`, la firma y todo lo que va desde `monto = calcular_total(pedido.lineas)` son los publicados. El bloque del servidor del tema lo muestra en dos pasos: hasta la clave, y el resto.
- **El fallo de la versión publicada, ejecutado.** Busca la clave antes de mirar el pedido, así que devuelve el pago de esa clave a quien la envíe. Luis, con su token, la clave de Ana y un pedido suyo, recibe 201 con el pago 501 de Ana (`pedido_id` 1093, `monto` 76000). Ana, con la misma clave y el pedido 1094, recibe ese mismo pago 501: parece que pagó el 1094 y no lo pagó.
- **La versión final, ejecutada con Problem Details.** Ana paga el 1093 con la clave: 201 con `{"id":501,"pedido_id":1093,"monto":76000,"estado":"aprobado"}`. Repetido con la misma clave: el mismo 201 y el mismo cuerpo, y `cobrar` se llamó una sola vez. La misma clave con el pedido 1094: 422 con `{"type":"about:blank","title":"Unprocessable Content","status":422,"detail":"Esa clave ya se usó para pagar otro pedido","instance":"/v1/pagos"}`. Luis con la clave de Ana y el pedido de Ana: 403. Luis con la clave de Ana y un pedido suyo: el mismo 422, sin ver nada de Ana. Ana con una clave nueva y el 1093 ya pagado: 409 con `"El pedido ya no está pendiente"`.
- **Sin clave, ejecutado con `detail`.** El primer pago responde 201; repetido, 409 con `{"detail":"El pedido ya no está pendiente"}`, y `cobrar` se llamó una vez. No hay doble cobro, pero quien perdió la primera respuesta recibe un 409 y no su pago: no sabe con certeza qué pasó. Es el problema que la clave resuelve, y lo que `metodos-seguros-idempotentes` deja pendiente para este tema.
- **Un pago rechazado, ejecutado.** Responde 201 con `estado` `rechazado` y deja el pedido pendiente. Repetido con la misma clave, devuelve ese mismo rechazo, sin volver a cobrar. Para intentarlo otra vez hace falta una clave nueva: la clave identifica una intención de pago, no un pedido. Con la clave nueva, 201 con un pago nuevo y `aprobado`.
- **Por qué 422.** La clave es válida y el pedido también; lo que no se puede procesar es la combinación. Si el borrador del IETF sobre `Idempotency-Key` propone ese código para una clave reutilizada con otra petición, el tema lo dice citándolo como borrador; si propone otro, el tema no lo cita y el código de la tienda no cambia. Fable no lo abrió.
- **Dos peticiones a la vez: el límite del ejemplo** (decidido por el usuario el 2026-12-05). Si dos peticiones con la misma clave llegan a la vez, las dos pueden pasar la búsqueda antes de que ninguna guarde su pago, y las dos llaman a `cobrar`. La columna única de `clave_idempotencia` hace fallar el segundo `commit`, así que solo se guarda un pago, pero el cobro se intentó dos veces. El tema lo cuenta en prosa, como el límite de esta versión, y explica la solución sin código: reservar la clave antes de cobrar (guardar la fila con la clave y solo entonces cobrar; quien no consiga guardarla no cobra) y pasar la clave a la pasarela. La tienda no lo hace, y no se añade un estado nuevo a `Pago`. Qué responde exactamente la segunda petición no se afirma: no se ejecutó.
- **Lo que no tiene la tienda:** la clave no caduca, no se compara el cuerpo entero de la petición (solo el pedido) y la cabecera es opcional. Lo que se diga de una pasarela real (por ejemplo, de Stripe) se confirma en su documentación o no se escribe.
- **En inglés** se traduce el texto del 422 (convención 1).
- **La frase de aviso en `proyecto-pedidos-con-login`** (tarea 13.3), en español e inglés, al final del párrafo de la parte 5, después de "se ve en [[idempotencia-en-la-practica]]": dice que esta versión busca la clave antes de comprobar de quién es el pedido, que por eso devuelve el pago a quien envíe la clave, y que ese tema lo corrige. Una frase; el código de la entrada no se toca. `tareas-en-segundo-plano` solo muestra el final del endpoint y no se cambia.

### Qué muestra cada tema de estos dos bloques

Como en el grupo 11, cada tema sigue el Modelo 3 de la guía: la conversación en momentos (de 2 a 4) y, salvo en los dos temas sin él, un bloque de servidor. Lo que sigue fija el ejemplo de cada uno; la redacción es de Opus. "Fuera de la tienda" es la convención 9.

**`http-sin-estado`.**
- La conversación es el recorrido de Ana, ejecutado. Uno: `GET /v1/clientes/me` sin `Authorization` responde 401 con `WWW-Authenticate: Bearer` y `{"detail":"Not authenticated"}`. Dos: `POST /v1/login` responde 200 con `{"access_token":"<token de Ana>","token_type":"bearer"}`; que los datos viajan como formulario se dice en una frase con el enlace `[[cabeceras]]`. Tres: el mismo `GET`, ahora con `Authorization: Bearer <token de Ana>`, responde 200 con `{"nombre":"Ana","email":"ana@example.com","id":1}`. La idea que debe quedar: el servidor no recordó el login; si la petición siguiente no lleva el token, vuelve el 401.
- Cuatro, fuera de la tienda ("En otra API: una sesión con cookie"): la respuesta del login lleva `Set-Cookie: sid=a8f3c2; HttpOnly; Path=/; SameSite=lax; Secure` y el navegador envía solo `Cookie: sid=a8f3c2` en cada petición siguiente. Es lo que escribe `response.set_cookie("sid", "a8f3c2", httponly=True, secure=True, samesite="lax")` (ejecutado con Starlette, fuera de la tienda). Cada atributo se explica con su fuente. La frase dice que la tienda no usa cookies: su estado viaja en el token.
- El bloque del servidor es `get_cliente_actual`, de `app/core/security.py`, tal como lo publica `autenticacion-en-fastapi` (paso 5): se ejecuta en cada petición, lee el token y busca al cliente. No hay ninguna variable donde el servidor guarde quién entró. El detalle de JWT es de ese tema y de `[[jwt]]`: aquí, el enlace.
- `bad`: guardar a los clientes que entraron en un diccionario en la memoria del proceso; con varios procesos, el que no atendió el login no lo conoce. `good`: lo que hace la tienda, `cliente: ClienteActual` en cada endpoint. `usuario_por_sesion`, `sesiones` y `verificar_jwt` no se conservan.
- En prosa: un almacén compartido para las sesiones (Redis se puede nombrar como ejemplo, sin código); que un token no se puede anular antes de que venza, y que el de la tienda dura 30 minutos y no hay forma de anularlo; y los tres malentendidos actuales, con el enlace `[[jwt]]` en el de "está firmado, no cifrado".

**`autenticacion-autorizacion`.**
- La conversación. Uno: el token por dentro: tres partes separadas por puntos; la primera es `{"alg":"HS256","typ":"JWT"}` y la segunda lleva `sub` (`"1"`) y `exp`, nada más (ejecutado). El valor de `exp` es el que salga al ejecutar, o se describe. Dos: un token vencido, o con el `sub` cambiado, responde 401 con `WWW-Authenticate: Bearer` y `{"detail":"Credenciales inválidas"}` (ejecutados los dos). Tres: Luis pide `GET /v1/clientes/1` y recibe 403 con `{"detail":"No puedes ver los datos de otro cliente"}` (ejecutado). El 401 y el 403 del pedido 1093 ya los muestra `[[codigos-de-estado]]`: por eso aquí el ejemplo es el cliente.
- Cuatro, fuera de la tienda ("En otra API: renovar con un refresh token"): la petición y la respuesta que define el RFC 6749 (secciones 6 y 5.1), con el formulario `grant_type=refresh_token&refresh_token=…` y la respuesta con `access_token`, `token_type`, `expires_in` y `refresh_token`. Solo los campos que el RFC define. La frase dice que la tienda no tiene refresh token: cuando el token vence, a los 30 minutos, el cliente vuelve a hacer login.
- El bloque del servidor tiene dos pasos, los dos publicados en `autenticacion-en-fastapi`: `crear_token` (qué se firma) y `obtener_cliente` (el 403). Verificar el token es el bloque de `[[http-sin-estado]]`: se enlaza.
- `bad`: `jwt.decode(token, options={"verify_signature": False})`, que acepta un token con el `sub` cambiado (ejecutado: devuelve `{'sub': '2'}`). `good`: el `jwt.decode` de la tienda, con la clave y `algorithms`. El rol y la contraseña dentro del payload no se conservan como ejemplo; que el payload no lleva datos sensibles se dice en prosa.
- En prosa, confirmado: Basic y las API keys, en una frase cada una; los roles como otra forma de autorizar, diciendo que la tienda no tiene y que su única regla es "solo lo tuyo"; OAuth2 como autorización delegada, con Authorization Code y PKCE, y OpenID Connect; y qué es el formulario del login de la tienda respecto a OAuth2 (su flujo de contraseña) y qué dicen hoy de ese flujo las recomendaciones vigentes. El malentendido del login lleva un matiz, decidido por el usuario el 2026-12-06 y fiel al RFC 9700 (sección 2.4): en la tienda la aplicación y el servidor son del mismo dueño y la contraseña no llega a un tercero, pero el RFC prohíbe el flujo igual, aunque la aplicación sea de confianza ("Even if the client is benign"), porque la contraseña pasa por más sitios donde puede filtrarse, el usuario se acostumbra a escribirla fuera del servidor que entrega los tokens, y el flujo no está pensado para la verificación en dos pasos. El tema no dice que en la tienda el riesgo no aplique. No se escribe una duración "recomendada" para un token sin fuente.
- `requiere_admin`, `crear_access_token` con rol y `/v1/auth/refresh` no se conservan. A una petición con `Authorization: Basic …`, la tienda responde 401 con `"Not authenticated"` (ejecutado); el tema no necesita contarlo.

**`cors`.**
- La conversación lleva `Host: api.tienda.co`. Uno: el preflight de crear un pedido desde el frontend, `OPTIONS /v1/pedidos` con `Origin: https://app.tienda.co`, `Access-Control-Request-Method: POST` y `Access-Control-Request-Headers: authorization, content-type`. Lo responde el middleware (ejecutado): `200 OK`, no 204, con `Access-Control-Allow-Origin: https://app.tienda.co`, `Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE`, `Access-Control-Allow-Headers: Accept, Accept-Language, Authorization, Content-Language, Content-Type, Idempotency-Key`, `Access-Control-Max-Age: 600` y el cuerpo `OK`, en texto. También lleva una cabecera `Vary` larga; si no se muestra entera, se dice que la respuesta está recortada.
- Dos: la petición real, `POST /v1/pedidos` con `Origin`, responde 201 con `Location: /v1/pedidos/1093`, `Access-Control-Allow-Origin: https://app.tienda.co` y `Vary: Origin` (ejecutado). El cuerpo no se muestra (`creado_en`).
- Tres: desde `https://otra-tienda.example`. El preflight responde 400 con `Disallowed CORS origin`; y un `GET /v1/productos/42`, que no lleva preflight, responde 200 con el producto pero sin `Access-Control-Allow-Origin` (ejecutados). El servidor respondió; es el navegador el que no deja leer la respuesta.
- El bloque del servidor es el `app.add_middleware(CORSMiddleware, …)` de "CORS y el middleware", con la lista de métodos que ya lleva `PUT` y sin `allow_credentials`, como lo publica `[[middleware-y-cors]]` tras el retoque del grupo 11. `allow_methods=["*"]` con `allow_credentials=True` no se conserva.
- `bad` y `good`, como cabeceras: `bad` devuelve en `Access-Control-Allow-Origin` el origen que llegue (`https://sitio-malo.example`) junto a `Access-Control-Allow-Credentials: true`; `good`, la lista de orígenes conocidos.
- El `PUT /v1/pedidos/1093` del tema antiguo no existe. Qué peticiones no llevan preflight se escribe con lo que diga el estándar Fetch o MDN. También ejecutado, por si sirve: un preflight que pide una cabecera que no está en la lista responde 400 con `Disallowed CORS headers`, y un 401 a un origen permitido lleva `Access-Control-Allow-Origin`.

**`https-tls`.**
- La conversación. Uno, sin TLS: el login de Ana tal como viaja, `POST /v1/login` con `Host`, `Content-Type: application/x-www-form-urlencoded` y `username=ana%40example.com&password=clave-de-ejemplo`. Eso es lo que lee cualquiera que esté en la misma red. Dos: el handshake de TLS 1.3, como esquema dentro del bloque, con `api.tienda.co` en el SNI y un certificado para `api.tienda.co` emitido por una autoridad certificadora, sin nombrar ninguna. Tres, con TLS: qué sigue a la vista (el nombre del dominio y la IP) y qué no (la ruta, las cabeceras, el cuerpo).
- No se pega la salida de ninguna herramienta (`openssl s_client`, `curl -v`) como si fuera de la tienda: para un dominio de ejemplo no se puede ejecutar. Cada paso del esquema se confirma en el RFC 8446.
- Sin bloque de servidor. En prosa: TLS no se configura en el código de la tienda; suele terminarlo un proxy delante de la aplicación (documentación de FastAPI, https://fastapi.tiangolo.com/deployment/https/), sin afirmar qué hay delante de la tienda; HSTS se explica como cabecera del estándar, sin decir que la tienda la envía; y `HTTPSRedirectMiddleware` se nombra en una frase solo si se confirma en la documentación de FastAPI. `--proxy-headers` es de `[[despliegue-uvicorn-docker]]`.
- `url-a-respuesta` (grupo 11) le deja a este tema el detalle de TLS: aquí va.

**`versiones-http`.**
- La conversación. Uno: `GET /v1/productos/42` en HTTP/1.1, con `Host: api.tienda.co`. Dos: la misma petición en HTTP/2, con sus pseudocabeceras (`:method`, `:scheme`, `:authority`, `:path`), y una segunda, `GET /v1/clientes/me`, en otro stream de la misma conexión; la frase dice que es una forma de escribirlo para leerlo, porque en la red son tramas binarias. Tres: HTTP/3, con la cabecera `Alt-Svc` con que un servidor anuncia que lo ofrece.
- Nada de esto se puede ejecutar con el cliente de pruebas, que no sale a la red: todo se confirma en los RFC. El límite de conexiones por dominio de los navegadores se escribe solo si se confirma, y como costumbre de los navegadores, no como parte del estándar.
- Sin bloque de servidor. En prosa: el código de la tienda es el mismo con cualquier versión; qué versiones habla Uvicorn, con su documentación; y que HTTP/2 y HTTP/3 los suele ofrecer lo que haya delante, sin afirmar qué hay delante de la tienda.

**`rest-richardson`.**
- La conversación recorre los niveles. Uno, fuera de la tienda ("Nivel 0, en otra API"): `POST /api` con `{"accion":"cancelarPedido","id":1093}`. Dos, la tienda, nivel 2: `DELETE /v1/pedidos/1093` con el token de Ana responde `204 No Content` (ejecutado en el grupo 11). Tres, fuera de la tienda ("Así sería el nivel 3"): la respuesta de `GET /v1/pedidos/1093` con enlaces a lo que se puede hacer con un pedido pendiente: él mismo (`/v1/pedidos/1093`), pagarlo (`/v1/pagos`) y cancelarlo (`/v1/pedidos/1093`). Solo `id`, `estado` y los enlaces; la frase dice que es un ejemplo recortado, que la tienda no envía enlaces, y que con el pedido cancelado los enlaces de pagar y cancelar no estarían. El nivel 1 se cuenta en prosa.
- La forma de los enlaces: si se nombra un formato (HAL), se usa solo lo que su documento define, consultado, y no se le añaden miembros (el `"method"` del tema antiguo no es de HAL si su documento no lo define). Si no se confirma un formato, los enlaces van como ejemplo sin nombrar ninguno ni escribir un `Content-Type` propio.
- El bloque del servidor son los cuatro decoradores de `app/pedidos/router.py` con la línea `def` de cada uno y `...` como cuerpo: `crear_pedido`, `listar_pedidos`, `obtener_pedido` y `cancelar_pedido`. Cada decorador, como está publicado (`proyecto-crear-pedido`, `inyeccion-con-depends`, `codigos-de-estado` y el tema `metodos-seguros-idempotentes` del grupo 11). Sin `APIRouter(prefix=…)`: la tienda escribe la ruta completa.
- `bad` y `good` se conservan, con el nivel 0 y las dos rutas de la tienda.
- En prosa: las restricciones, con la tesis de Fielding, y qué hace la tienda con cada una (sin estado: el token; cacheable: el `Cache-Control` de los productos; interfaz uniforme: sus rutas y métodos). Que un recurso puede ser un proceso se cuenta con `POST /v1/pagos`.

**`diseno-api-rest`.**
- La conversación. Uno: las rutas de la tienda, como lista de método y ruta (las de la tabla de rutas). Dos: la paginación, `GET /v1/productos?pagina=1&tamano=2`, que responde 200 con `Cache-Control: public, max-age=60` y `[{"id":42,"nombre":"café","precio":38000},{"id":43,"nombre":"taza","precio":25000}]`; y una página más allá del final, que responde 200 con `[]` (ejecutado con un `repository` mínimo, que el contenido no muestra). Tres, fuera de la tienda ("En otra API: paginar con cursor"): una petición con un cursor y una respuesta que trae los datos y el cursor siguiente. Los nombres de ese ejemplo son de ejemplo y el tema lo dice: no hay un estándar que los fije.
- El bloque del servidor son los decoradores de `app/clientes/router.py`, en el orden del archivo, con la línea `def` de cada uno y `...`: `crear_cliente`, `login`, `obtener_cliente_actual` (antes que la ruta con parámetro), `obtener_cliente`, `reemplazar_cliente` y `actualizar_cliente`. El listado de productos ya lo muestran `anatomia-url` y `proyecto-api-completa`: se enlaza.
- `bad`: `GET /v1/obtenerClientes`, `POST /v1/cliente/crear` y `GET /v1/clientes/1/pedidos/1093/lineas/42/producto`. `good`: `POST /v1/clientes`, `GET /v1/pedidos/1093` y `GET /v1/productos?pagina=2&tamano=10`.
- En prosa, porque los ejercicios lo preguntan y la tienda no lo tiene: filtrar y ordenar en la query string; anidar un nivel (`/clientes/{id}/pedidos`), diciendo que la tienda no anida porque los pedidos son siempre los del cliente del token; un sub-recurso frente a una ruta propia con el id en el cuerpo, diciendo que la tienda eligió `POST /v1/pagos` y que las dos formas son válidas; que paginar por número de página es paginar por desplazamiento (offset), y qué cuesta en tablas grandes; el cursor; y el versionado por cabecera. Que `tamano` no tiene máximo en la tienda y que una API real lo limita se dice en una frase.
- Los ocho ejercicios se conservan (`content-map.md`, sección 7).

**`errores-problem-details`.**
- La conversación, con Ana pidiendo 5 cafés cuando quedan 2. Uno, el antes: `409 Conflict`, `Content-Type: application/json`, `{"detail":"Solo quedan 2 unidades del producto 42"}`, como en `[[errores-y-httpexception]]`. Dos, el después: `409 Conflict`, `Content-Type: application/problem+json` y el cuerpo ejecutado de "Los errores en formato Problem Details" (208 bytes). Tres: un error sin tipo propio, `GET /v1/pedidos/9999`, que responde 404 con `{"type":"about:blank","title":"Not Found","status":404,"detail":"Pedido no encontrado","instance":"/v1/pedidos/9999"}` (ejecutado). Cuatro: el 422 de validación, que sigue con el formato de FastAPI (ejecutado); puede ir en prosa, con `RequestValidationError`, si los momentos no caben.
- El bloque del servidor es el de "Los errores en formato Problem Details", en dos pasos: `problema`, y los manejadores `responder_error_http` y `responder_stock_insuficiente`. Es el mismo código de `[[proyecto-api-completa]]`. `ErrorDeNegocio`, con el código HTTP dentro de la excepción, y `async def` no se conservan.
- `bad`: `200 OK` con `{"ok":false,"error":"sin stock"}`, un error escondido en un 200. `good`: el 409 del email repetido, `{"type":"https://api.tienda.co/errores/email-ya-registrado","title":"Email ya registrado","status":409,"detail":"Ya existe un cliente con ese email","instance":"/v1/clientes"}` (ejecutado).
- Sin `trace_id` (decidido por el usuario el 2026-12-05). En prosa: el RFC permite campos propios, como `producto_id` y `disponible`, y algunas API añaden un identificador para encontrar el error en sus logs. La frase de la respuesta de entrevista y el malentendido que lo nombran se reescriben.
- Que un error no debe enseñar el interior del servidor se dice en prosa. No se pega el texto de un error de la base de datos: no se ejecutó contra PostgreSQL.

**`idempotencia-en-la-practica`.**
- La conversación, con el token de Ana, el cuerpo `{"pedido_id":1093}` y los errores en Problem Details; los resultados son los de "Versión final de `crear_pago`". Uno, el problema: sin clave, el pago responde 201, la respuesta se pierde, y el reintento recibe 409: no se cobró dos veces, pero el cliente no recibe su pago. Dos, empezando de nuevo y con `Idempotency-Key`: 201 con el pago 501. Tres: el reintento con la misma clave, el mismo 201 y el mismo pago, cobrado una sola vez. Cuatro: la misma clave con el pedido 1094, 422.
- El bloque del servidor es la versión final de `crear_pago`, en dos pasos. Una frase dice qué corrige respecto a `[[proyecto-pedidos-con-login]]`.
- `bad`: reintentar con una clave nueva (en la tienda, 409: el cliente sigue sin su pago). `good`: reintentar con la misma (201, el pago).
- En prosa: el pago rechazado y la clave nueva; las dos peticiones a la vez, como límite del ejemplo; y los reintentos con espera creciente, que es el concepto `reintentos`.
- El `monto` y el `metodo` en lo que envía el cliente, `pay_501`, `Idempotent-Replayed`, `claves.get`, `hash_de` y `pasarela.cobrar` no se conservan.

**`rate-limiting`.**
- La tienda no limita peticiones, y no se le añade (decidido por el usuario el 2026-12-05). Toda la conversación va fuera de la tienda ("Si la tienda limitara el login"), y el tema lo dice al empezar. Uno: un login fallido, el 401 real de la tienda. Dos: el intento que pasa del límite, `429 Too Many Requests` con `Retry-After: 60` y un cuerpo en Problem Details, `{"type":"about:blank","title":"Too Many Requests","status":429,"detail":"Demasiados intentos. Espera 60 segundos.","instance":"/v1/login"}`. La forma está ejecutada: una `HTTPException(429, …, headers={"Retry-After": "60"})` lanzada en la copia sale así por `responder_error_http`, con la cabecera conservada. El límite (cuántos intentos, en cuánto tiempo) es de ejemplo.
- Las cabeceras que informan del cupo: se escriben con el nombre que tengan en el borrador vigente del IETF, citado como borrador, o no se escriben. `X-API-Key` no se conserva.
- El bloque del servidor es un paso fuera de la tienda: el algoritmo token bucket en Python puro, sin FastAPI, ejecutado y con su salida. Nombres en español, 15 líneas como máximo, y con el tiempo como dato de entrada en lugar de esperas reales, para que la salida sea siempre la misma. La frase dice que no es código de la tienda y que en una API real esto lo hace una librería o lo que haya delante. `slowapi` y Redis no se muestran; que el contador tiene que estar en un almacén compartido cuando hay varios procesos se dice en prosa.
- `bad` y `good`: responder 503 o 500 al pasar el límite, frente a 429 con `Retry-After`.
- La demo `token-bucket` no se toca (`content-map.md`, sección 6).

**`rest-vs-alternativas`.**
- La tienda no usa ninguna alternativa. La conversación muestra el mismo dato, el pedido 1093 de Ana, con cada una. Uno, la tienda: `GET /v1/pedidos/1093`, 200, sin el cuerpo. Dos a cuatro, fuera de la tienda: GraphQL, con una consulta que pide `estado` y el `nombre` del cliente y la respuesta con la forma que define su especificación; SSE, con dos eventos de cambio de estado, `pagado` y `enviado` (los estados de la tienda; `en_preparacion` no existe); y un webhook, la pasarela avisando de un pago aprobado. La cabecera de firma del webhook no tiene un nombre estándar: se dice en prosa, o con un nombre que el tema declare de ejemplo. gRPC y WebSockets, en prosa.
- El formato de SSE, ejecutado fuera de la tienda con `fastapi.sse`: `Content-Type: text/event-stream; charset=utf-8` y, por evento, `event: estado`, `data: {"estado": "pagado"}` y una línea en blanco.
- El bloque del servidor es un paso fuera de la tienda: un endpoint de SSE mínimo con `EventSourceResponse` y `ServerSentEvent`, de `fastapi.sse` (existen en FastAPI 0.165.0; Opus confirma su uso en la documentación de FastAPI), ejecutado con el cliente de pruebas. El endpoint de WebSocket no se conserva.
- `pay_501`, el `total` y `X-Signature` como si fuera de la tienda no se conservan. Que el pago de la tienda es síncrono (`cobrar` devuelve si se aprobó) se dice en la frase del webhook.

**`seguridad-api`.**
- La conversación son tres ataques a la tienda, que los rechaza, con los errores en Problem Details. Uno, inyección SQL en el login: `username` y `password` con `' OR '1'='1`, codificados como formulario; responde 401 con "Email o contraseña incorrectos" (ejecutado con `detail`). Dos, cambiar el id: Luis envía `PATCH /v1/clientes/1` y recibe 403 con "No puedes modificar los datos de otro cliente" (ejecutado con `detail`). Tres, campos de más: Ana envía `PATCH /v1/clientes/1` con `{"id":2,"password_hash":"x","rol":"admin"}` y recibe 200 con sus datos sin cambiar (ejecutado): el modelo de entrada solo declara `nombre` y `email`.
- Cuatro, fuera de la tienda ("En otra API, que identifica con cookies: CSRF"): el formulario de otra página que envía una petición con las cookies de la víctima. La frase dice que la tienda no usa cookies y por eso este ataque no le alcanza.
- El bloque del servidor son cuatro fragmentos ya publicados, en uno o dos pasos: `ClienteCrear` (validar la entrada), `buscar_por_email` (la consulta con parámetros), la comprobación de `actualizar_cliente` (autorizar el objeto, no solo la ruta) y `response_model=ClientePublico` (no devolver `password_hash`).
- `bad`: armar el SQL con el texto que llega, `text(f"SELECT * FROM cliente WHERE email = '{email}'")`. `good`: `select(Cliente).where(Cliente.email == email)`. La inyección SQL se nombra sin enlace: su concepto se declara en la pista SQL (memoria `plan-de-cambios`).
- En prosa, confirmado: dónde guarda el frontend el token (el concepto `almacenamiento-del-token`) y XSS; que guardar el token en memoria es mejor que en `localStorage` pero no basta, y el patrón que describe el RFC 10017 (un backend propio del frontend guarda los tokens y el navegador solo tiene una cookie de sesión), en lugar del patrón "token corto en memoria y refresh token en una cookie" que esta ficha pedía y que Opus no encontró en las fuentes (aceptado por el usuario el 2026-12-05); las cabeceras defensivas, sin decir que la tienda las envía; y la lista de OWASP, con el orden y los nombres de la edición vigente.
- El 404 en lugar del 403 para no revelar que algo existe ya lo cuenta `[[codigos-de-estado]]`; la tienda responde 403.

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

## La base de datos de la tienda en la pista SQL

Añadido por Fable 5.2 el 2026-12-07 para el cambio `pista-sql`, con las decisiones del usuario de ese día ("Todo como recomiendas"). Vale para los 16 temas y las 2 entradas de proyecto de la pista SQL.

- **Fable no ejecutó nada de esta sección**: no había un PostgreSQL disponible. Se fijan las tablas que se usan, las filas de ejemplo, los nombres y el reparto entre temas. Todo resultado de una consulta, todo mensaje de error y la forma exacta de las tablas los obtiene Opus ejecutando contra PostgreSQL 17. Si lo que sale contradice un detalle de esta sección, Opus escribe lo que salió, lo anota como "por ratificar" y sigue (`design.md` de `pista-sql`, decisión 2).

### La pista no cambia la tienda publicada

Decidido por el usuario el 2026-12-07.

1. **Las tablas son las cinco de "Las tablas y la conexión"**, con sus nombres reales: `cliente`, `producto`, `pedido`, `lineapedido` y `pago`. No se usan los nombres ni las columnas de la guía original de SQL (`clientes` con `ciudad`, `pedidos` con `total` y `fecha`, `pedido_productos`).
2. **No se añade ninguna columna, tabla, ruta ni regla de negocio.** Un pedido sigue sin guardar su total: se calcula con sus líneas (`cantidad * precio_unitario`), y lo cobrado es `pago.monto`.
3. **El esquema real manda.** La forma de cada tabla en SQL (tipos de columna, nombres de las restricciones, si una columna admite NULL) es la que PostgreSQL 17 muestra después de crear las tablas a partir de los modelos de la tienda. Opus la obtiene al montar el entorno (tarea 1.5 de `pista-sql`) y la guarda en `scripts/check/sql/esquema.sql`. Ningún tema escribe un `CREATE TABLE` de la tienda distinto de ese.
4. **Lo que la tienda no tiene va como ejemplo aparte**, con la convención 9 de esta ficha, que desde hoy vale también para la pista SQL: el título del paso dice que no es la tienda ("Si la tienda lo hiciera: …", "En otra base de datos: …") y termina con la marca ` {fuera}`, la frase que lo acompaña dice qué hace la tienda en su lugar, y ningún otro tema lo trata después como si existiera. Si el ejemplo aparte ocupa varios pasos seguidos (los que siguen trabajando sobre lo que la tienda no tiene), todos llevan la marca, no solo el primero (decidido por el usuario el 2026-12-08; `pista-sql`, `design.md`, decisión 20). Los casos previstos están en la tabla "Ejemplos fuera de la tienda"; cualquier otro lo decide Opus como "por ratificar" si es del mismo tipo (una sentencia que no cambia lo publicado), y es pregunta para Fable 5.2 si cambia una regla de negocio o una ruta.
5. **Un archivo nuevo en el árbol:** `scripts/informe_ventas.sql`, la consulta de la entrada `proyecto-informe-de-ventas`. No lo llama ninguna ruta: se ejecuta a mano contra la base de datos.

### Filas de ejemplo

Es una foto propia de la pista SQL. Usa los clientes, los productos y los pedidos 1201 y 1202 que ya publica la pista Python y FastAPI, y añade filas. No continúa las conversaciones de la pista HTTP y REST: los pedidos 1093 y 1094 no aparecen.

**`cliente`**

| id | nombre | email | Notas |
|---|---|---|---|
| 1 | Ana | `ana@example.com` | |
| 2 | Luis | `luis@correo.co` | |
| 3 | Marta | `marta@example.com` | nueva |
| 4 | Pedro | `pedro@example.com` | nuevo; no tiene pedidos |

`password_hash` es obligatoria en la tabla. En las filas de ejemplo lleva un texto de relleno que elige Opus y que ningún tema muestra: las consultas de la pista no seleccionan esa columna, salvo donde el tema explique por qué no se hace `SELECT *`.

**`producto`**

| id | nombre | precio | stock | Notas |
|---|---|---|---|---|
| 42 | café | 38000 | 30 | |
| 43 | taza | 25000 | 12 | |
| 44 | molinillo | 120000 | 4 | |
| 45 | filtro | 12000 | 80 | nuevo; no está en ningún pedido |

El stock no estaba publicado en ningún tema: estos valores son nuevos.

**`pedido` y `lineapedido`**

| pedido | cliente | estado | creado_en | líneas | suma de las líneas |
|---|---|---|---|---|---|
| 1201 | Ana (1) | `pagado` | 2026-10-01 10:00 | 1 café, 1 taza | 63000 |
| 1202 | Ana (1) | `pagado` | 2026-10-05 16:30 | 1 molinillo, 1 café | 158000 |
| 1203 | Luis (2) | `pagado` | 2026-10-07 09:15 | 2 cafés | 76000 |
| 1204 | Luis (2) | `pendiente` | 2026-10-09 11:00 | 1 taza | 25000 |
| 1205 | Marta (3) | `enviado` | 2026-10-09 18:45 | 2 tazas | 50000 |
| 1206 | Marta (3) | `pendiente` | 2026-10-11 08:20 | 1 molinillo | 120000 |
| 1207 | Marta (3) | `cancelado` | 2026-10-12 13:05 | 2 cafés | 76000 |

- Son 7 pedidos y 9 líneas. `precio_unitario` es el precio del producto de la tabla de arriba.
- Hechos que los temas aprovechan: Pedro no tiene pedidos y el filtro no está en ninguna línea (filas sin pareja en un JOIN); los pedidos 1203 y 1207 suman lo mismo (un empate para `RANK`); los pedidos 1204 y 1205 son del mismo día; Marta tiene tres pedidos y los demás dos (top N por grupo).
- Las horas son UTC. Cómo se escriben en un `INSERT` y cómo las muestra PostgreSQL depende del tipo real de la columna (punto 3 de arriba).

**`pago`**

| id | pedido | monto | estado | clave_idempotencia |
|---|---|---|---|---|
| 501 | 1201 | 63000 | `aprobado` | NULL |
| 502 | 1202 | 142200 | `aprobado` | una clave |
| 503 | 1203 | 76000 | `aprobado` | NULL |
| 504 | 1205 | 50000 | `aprobado` | una clave |
| 505 | 1206 | 108000 | `rechazado` | una clave |

- Los montos siguen la regla 1: 1202 y 1206 suman 100000 o más y pagan un 10 % menos. El pago 501 es el que ya publica la pista Python y FastAPI.
- El pago rechazado no cambia el pedido 1206, que sigue `pendiente` (regla 4). Los pedidos 1204 y 1207 no tienen pago.
- Las tres claves son textos con forma de UUID que elige Opus, distintos de la clave publicada en `idempotencia-en-la-practica`.
- **El NULL de la pista es `pago.clave_idempotencia`**, que es opcional en el modelo. Hay dos pagos sin clave: sirve además para mostrar qué hace una columna única con varios NULL, que Opus confirma ejecutando y en la documentación de PostgreSQL.

### Entorno de verificación de la pista SQL

- **PostgreSQL 17 en Docker**, la imagen `postgres:17` del `compose.yaml` de la tienda. Docker está instalado en la máquina del usuario, pero el 2026-12-07 no estaba en marcha y no hay `psql` fuera del contenedor. Abrir Docker Desktop, descargar la imagen y levantar el contenedor lo teclea el usuario, guiado por Opus (memoria `aprender-tecleando-guiado-por-opus`).
- **`psycopg[binary]` entra en `scripts/check/entorno/`**, para crear las tablas desde los modelos y para ejecutar el código de Python de los temas `inyeccion-sql` y `n-mas-1-y-orm` contra PostgreSQL. Lo instala el usuario, guiado por Opus.
- **Tres archivos en `scripts/check/sql/`:** `esquema.sql` (punto 3 de arriba), `datos.sql` (las filas de ejemplo, como sentencias `INSERT`) y el script que ejecuta los bloques del contenido y compara resultados (`design.md` de `pista-sql`, decisión 7).
- La verificación de la pista Python y FastAPI contra SQLite no cambia.

### Ejemplos fuera de la tienda

| Tema | Qué se muestra aparte | Qué hace la tienda en su lugar |
|---|---|---|
| `tablas-tipos-y-null` | Tipos que la tienda no usa y se preguntan en entrevista (un número con decimales exactos para dinero, `BIGINT`, texto con límite, booleano, UUID, JSONB) | Los precios son enteros en pesos; el resto, lo que diga el esquema real. La fecha con zona horaria **no** es un ejemplo aparte: `pedido.creado_en` es `TIMESTAMP WITH TIME ZONE` en `scripts/check/sql/esquema.sql` (corregido el 2026-12-08: la versión anterior de esta fila la ponía entre los tipos que la tienda no usa) |
| `joins` | El self join (una tabla unida consigo misma), con una tabla de empleados y jefes | Ninguna tabla de la tienda se refiere a sí misma |
| `joins` | `FULL OUTER JOIN` solo muestra filas sin pareja de los dos lados si las hay: se usa `cliente` con `pedido` (Pedro) y `producto` con `lineapedido` (el filtro); si hace falta un ejemplo con huérfanos de los dos lados, va aparte | Las claves foráneas impiden un pedido sin cliente |
| `ctes-y-union` | La CTE recursiva, con una tabla de categorías y subcategorías | La tienda no tiene jerarquías |
| `claves-y-constraints` | `CHECK` (stock no negativo, cantidad mayor que cero) y las tres opciones de `ON DELETE` | La tienda no declara ningún `CHECK`. De esos valores solo comprueba la cantidad, en su modelo de entrada `LineaCrear` (`Field(gt=0)`); el precio solo se exige entero y el stock no tiene modelo de entrada (corregido el 2026-12-07: la versión anterior de esta fila decía que validaba los tres, y no es así). Qué pasa al borrar un cliente con pedidos lo dice el esquema real |
| `relaciones-entre-tablas` | La relación 1:1 (un perfil de facturación por cliente) | La tienda solo tiene relaciones 1:N y una N:M |
| `normalizacion` | La tabla plana sin normalizar de la que se parte, y la vista materializada | La tienda ya está normalizada |
| `indices-y-explain` | Una copia grande de `pedido`, creada con filas generadas, para que el plan cambie al crear el índice | Con siete pedidos PostgreSQL recorre la tabla entera, con índice o sin él |
| `aislamiento-y-concurrencia` | Descontar el stock al crear un pedido, con dos peticiones a la vez (la actualización perdida) | No está fijado si la tienda descuenta el stock (regla 2), y esta pista no lo fija |
| `inyeccion-sql` | La consulta armada pegando texto, el ataque, la misma consulta con un parámetro escrita a mano y el `ORDER BY` con una columna que elige el cliente (pasos 1 a 4, todos con la marca) | La tienda consulta con SQLModel, que envía los valores como parámetros |

### Dónde aparece el proyecto en un tema de SQL

- **Todos los pasos consultan la base de datos de la tienda**, con las filas de ejemplo, salvo los de la tabla anterior.
- **El paso "En el proyecto:"** muestra dónde vive esa idea en el código de Python de la tienda, cuando lo tiene; qué código es, lo dice la ficha de cada tema en `content-map.md` de `pista-sql`. Empieza con el comentario de la ruta del archivo, como en las demás pistas, y puede llevar debajo el SQL que ese código envía.
- **Los temas `joins`, `group-by-y-having`, `subconsultas`, `ctes-y-union`, `window-functions` e `indices-y-explain` no llevan paso de proyecto**: la tienda no tiene código que haga esas consultas, y `repository.listar` y `repository.buscar` siguen sin mostrarse. Cuatro de ellos se ven juntos en la entrada `proyecto-informe-de-ventas`. El motivo se anota una vez en `decisiones.md`.
- **En las dos entradas de proyecto**, cada parte empieza con un comentario que nombra un archivo de la tienda: en `proyecto-informe-de-ventas`, `-- scripts/informe_ventas.sql`; en `proyecto-esquema-de-la-tienda`, el archivo de modelos que declara esa tabla (por ejemplo `-- app/clientes/models.py: la tabla cliente`), porque el SQL que se muestra es el que sale de ese modelo.

## La tienda en la pista POO

Añadido por Fable 5.2 el 2026-12-10 para el cambio `pista-poo`, con las decisiones del usuario de ese día ("Todo como recomiendas"). Vale para los 14 temas y las 2 entradas de proyecto de la pista POO.

- **Fable ejecutó, con Python 3.14.7, los comportamientos del lenguaje que las fichas fijan** (la tabla "Lo que Fable ejecutó" de `content-map.md` de `pista-poo`). No ejecutó ningún bloque de la tienda: todo el código de la tienda que la pista muestra es el ya publicado, y Opus lo copia del tema que cada fila nombra.

### La pista no cambia la tienda publicada

Decidido por el usuario el 2026-12-10.

1. **La tienda sigue hecha con funciones y módulos.** No se añade ninguna clase, ningún método a una tabla, ninguna ruta ni ninguna regla de negocio. `service.py` sigue teniendo funciones, y `repository`, siendo un módulo cuyo interior no se muestra.
2. **Las clases de la tienda son las que ya hay:** las cinco tablas, los modelos de entrada y salida, `StockInsuficiente`, `EmailYaRegistrado`, `Settings` y `ProductoImportado` (del script de importación). Ninguna tiene propiedades, métodos de negocio, clases abstractas ni protocolos.
3. **Regla de los nombres.** En un tema de POO, un bloque que no está en un paso marcado ` {fuera}` ni es el paso de proyecto no define una clase con el nombre de una clase de la tienda. Los pasos aislados usan clases pequeñas que la tienda no tiene (`Carrito`, `Inventario`, `Envio`, `Notificador`, `Factura`…): la lista está en `content-map.md` de `pista-poo`, sección 3. Ningún tema las presenta como parte de la tienda, y ningún otro tema las trata después como si existieran en ella.
4. **Lo que la tienda no tiene va como ejemplo aparte**, con la convención 9 de esta ficha, que desde hoy vale también para la pista POO: el título del paso empieza por "Si la tienda lo hiciera: …" y termina con la marca ` {fuera}`, y la frase que lo acompaña dice qué hace la tienda en su lugar. Los casos previstos están en la tabla "Ejemplos fuera de la tienda en la pista POO"; otro del mismo tipo (una clase que envuelve código publicado sin cambiar lo que hace) lo decide Opus como `[por ratificar]`, y es pregunta para Fable 5.2 si cambia una regla de negocio, una ruta o un nombre publicado.
5. **Ningún archivo nuevo en el árbol.**

### Dónde aparece cada idea en la tienda

El paso "En el proyecto:" de cada tema muestra este código, copiado del tema publicado de la última columna, sin cambiar nada (puede acortarse a las líneas que hacen falta). Empieza con el comentario de la ruta del archivo.

| Tema de POO | Archivo y código | Qué se ve | Publicado en |
|---|---|---|---|
| `clases-y-objetos` | `app/pedidos/service.py`: `StockInsuficiente` y el `raise` de `comprobar_stock` | Una clase propia con su `__init__`, y el momento en que se crea el objeto | `errores-y-httpexception` |
| `atributos-y-metodos-de-clase` | `scripts/importar_catalogo.py`: el validador `precio_sin_decimales` de `ProductoImportado` | Un método que recibe la clase, no un objeto | `dataclasses-y-pydantic`, `proyecto-importar-catalogo` |
| `encapsulamiento-y-abstraccion` | `app/pagos/router.py`: `aprobado = cobrar(pedido.id, monto)` | El endpoint usa la pasarela sin ver su interior (abstracción con una función) | `proyecto-pedidos-con-login` |
| `herencia` | `app/clientes/schemas.py`: `ClienteBase`, `ClienteCrear` y `ClientePublico` | Dos hijas que heredan los campos comunes | `modelos-y-response-model` |
| `polimorfismo` | `tests/conftest.py`: la sesión de las pruebas | El mismo `session.exec(...)` contra PostgreSQL o contra SQLite | `pytest-y-testclient` |
| `cuatro-pilares` | — | Sin paso de proyecto: cada pilar tiene el suyo en su tema | — |
| `clases-abstractas-y-protocolos` | — | Sin paso de proyecto: la tienda no define clases abstractas ni protocolos | — |
| `composicion-vs-herencia` | `app/pedidos/models.py`: `Pedido.lineas` | Un pedido tiene líneas | `orm-y-sesiones` |
| `solid` | `app/pedidos/service.py`: `comprobar_stock` | Quien decide no sabe de HTTP; quien responde está en `app/main.py` | `errores-y-httpexception`, `estructura-del-proyecto` |
| `inyeccion-de-dependencias` | `app/clientes/service.py`: `guardar_cliente(session, datos)` | La función recibe la sesión; no la crea | `orm-y-sesiones`; el cambio de sesión, en `pytest-y-testclient` |
| `acoplamiento-y-cohesion` | `app/pedidos/service.py`: los `import` y `comprobar_stock` | El servicio no importa nada de FastAPI | `errores-y-httpexception`, `estructura-del-proyecto` |
| `inmutabilidad-por-diseno` | `app/pedidos/models.py`: `LineaPedido.precio_unitario` | El precio se copia al crear el pedido y no se vuelve a tocar | `orm-y-sesiones` |
| `strategy-y-factory` | `app/pedidos/service.py`: `crear_descuento` y `calcular_total` | Una fábrica que devuelve una función, y quien la usa sin saber cómo calcula | `closures-y-lambdas`, `proyecto-total-del-pedido` |
| `observer-y-singleton` | `app/core/config.py`: `settings = Settings()` | Un objeto creado una vez en el módulo, que todos importan | `estructura-del-proyecto` |

- **Lo que estos pasos no pueden afirmar.** Que la tabla impide cambiar `precio_unitario` (no lo impide: es la tienda la que no lo modifica). Qué pasarela hay detrás de `cobrar` (la tienda no nombra ninguna). Que `Settings` sea un Singleton hecho con `__new__` (es un objeto de módulo).
- **`polimorfismo` e `inmutabilidad-por-diseno` son los dos casos dudosos:** su ficha dice cuándo se omite el paso.

### Ejemplos fuera de la tienda en la pista POO

Cada uno ocupa un solo paso, con la marca ` {fuera}`.

| Tema | Qué se muestra aparte | Qué hace la tienda en su lugar |
|---|---|---|
| `encapsulamiento-y-abstraccion` | Una clase con el estado de un pedido y sus transiciones permitidas (`pendiente` a `pagado` o `cancelado`; `pagado` a `enviado`), con el estado de solo lectura | `Pedido` es una tabla sin métodos; los endpoints comprueban que el pedido está `pendiente` antes de pagarlo o cancelarlo (reglas 4 y 5) |
| `herencia` | Un padre común para los errores de la tienda, con un código HTTP por clase | `StockInsuficiente` y `EmailYaRegistrado` heredan cada uno de `Exception` y tienen cada uno su manejador |
| `clases-abstractas-y-protocolos` | La pasarela de pagos detrás de un `Protocol`, con una implementación falsa para pruebas | `cobrar` es una función de `app/pagos/service.py`; su interior no se muestra |
| `observer-y-singleton` | Un evento "pedido pagado" con varias funciones suscritas | `crear_pago` encola `enviar_confirmacion` directamente con `tareas.add_task(...)` |

- Estos ejemplos no fijan nada de la tienda: los estados y sus transiciones son los que ya implican las reglas 4 y 5 (el paso de `enviado` no lo hace ninguna ruta, y el ejemplo no afirma lo contrario); el código HTTP de cada error es el publicado (409 en los dos).
- El nombre de la clase de cada ejemplo no puede ser el de una clase de la tienda ni parecer que la reemplaza: `PedidoConEstados`, `ErrorDeTienda`, `Pasarela`, `Evento`.

## El repositorio de la tienda en la pista Git

Añadido por Fable 5.2 el 2026-12-11 para el cambio `pista-git`, con las decisiones del usuario de ese día ("Todo como recomiendas"). Vale para los 19 temas y las 2 entradas de proyecto de la pista Git.

- **Fable ejecutó, con Git 2.54.0, la historia de esta sección y los comportamientos que las fichas fijan** (la tabla "Lo que Fable ejecutó" de `content-map.md` de `pista-git`). Los hashes que obtuvo son orientativos: cambian con un solo byte de un archivo o de un mensaje. Los definitivos son los que obtuvo Opus al escribir el comprobador (`scripts/check/git/`), y están en la tabla "Hashes definitivos" de abajo.

### La pista no cambia la tienda publicada

Decidido por el usuario el 2026-12-11.

1. **El repositorio de ejemplo es una copia reducida del de `tienda-api`:** pocos archivos y una historia corta, lo justo para que se lean los comandos. Es una foto propia de la pista Git, como las filas de ejemplo de la pista SQL. Ningún tema de otra pista la da por hecha, y no fija en qué orden se escribió de verdad la tienda.
2. **Todo su código es código ya publicado,** copiado del tema que cada fila de "La historia de ejemplo" nombra, sin los comentarios de la lección. No se añade ninguna función, clase, ruta ni regla de negocio. La versión de un archivo en un commit puede combinar dos cambios publicados por separado (el cuerpo de `calcular_total` de `comprehensions` con el decorador de `decoradores`, por ejemplo): la historia cuenta cómo se llega al código final, que sí es el publicado.
3. **Ningún archivo nuevo en el árbol de la tienda.** El `.gitignore` ya existe (lo crea `uv init`, según `entornos-y-dependencias`); su contenido en el repositorio de ejemplo son las dos líneas de abajo, las únicas que lo publicado justifica.
4. **Lo que la tienda no tiene va como ejemplo aparte,** con la convención 9 de esta ficha, que desde hoy vale también para la pista Git: el título del paso dice que no es la tienda ("En otro equipo: …", "En otro repositorio: …", "Si la tienda lo hiciera: …", "Si la tienda mantuviera …") y termina con la marca ` {fuera}`, y la frase que lo acompaña dice qué hace la tienda en su lugar. Si ocupa varios pasos seguidos, todos llevan la marca. Los casos previstos están en "Ejemplos fuera de la tienda en la pista Git"; otro del mismo tipo lo decide Opus como `[por ratificar]`.
5. **Lo que se hace con Git puro dentro del repositorio de ejemplo es la tienda** y no lleva marca: una rama, un tag, un stash, un merge, un rebase, o un accidente que el propio tema deshace.

### Las personas

- **Carla** (`carla@example.com`) es quien teclea: el lector. Los temas le hablan de tú; su nombre aparece solo en las salidas de Git.
- **Diego** (`diego@example.com`) es su compañero: el autor de los commits que llegan de fuera.
- Ana, Luis, Marta y Pedro son clientes de la tienda (convención 6): no son autores de ningún commit.

### Cómo trabaja el equipo

GitHub Flow: una sola rama permanente, `main`, protegida (sin push directo ni push forzado); ramas cortas, una por cambio; cada cambio entra por un pull request, que se integra con squash; los mensajes siguen Conventional Commits, en español. Es lo que un tema dice cuando necesita afirmar "en la tienda se hace así". No hay rama `develop`, ramas de versión, forks ni hooks.

El remoto se llama `origin`. En los ejemplos es una carpeta junto al repositorio (`../tienda-api.git`), no una dirección de GitHub: el tema `remotos` lo dice en su primer paso.

### La historia de ejemplo

Los archivos del repositorio de ejemplo:

```text
tienda-api/
├── .gitignore              # dos líneas: .venv/ y .env
└── app/
    ├── __init__.py         # vacío
    ├── core/
    │   ├── __init__.py     # vacío
    │   └── registro.py     # el decorador registrar (desde el commit E)
    └── pedidos/
        ├── __init__.py     # vacío
        └── service.py      # calcular_total, en la versión de cada commit
```

Los commits, con la letra que llevan en los dibujos:

| Letra | Rama | Autor | Mensaje | Qué cambia | El código está publicado en |
|---|---|---|---|---|---|
| A | `main` | Carla | `chore: estructura inicial de la tienda` | `.gitignore`, `app/__init__.py` y `app/pedidos/__init__.py` | `entornos-y-dependencias` y `estructura-del-proyecto` (qué no se sube); `modulos-y-paquetes` (los `__init__.py`) |
| B | `main` | Carla | `feat(pedidos): calcular el total` | Crea `app/pedidos/service.py` con `calcular_total` hecha con una comprehension: `subtotales = […]` y `return sum(subtotales)` | `comprehensions`, paso de proyecto |
| C | `descuento` | Carla | `feat(pedidos): crear_descuento` | Añade `crear_descuento` encima de `calcular_total` | `closures-y-lambdas`; "Versión final de `calcular_total` y de `registrar`" |
| D | `descuento` | Carla | `feat(pedidos): descuento desde 100000` | Añade `MINIMO_PARA_DESCUENTO` y `diez_por_ciento`, y cambia el final de `calcular_total`: `subtotal = sum(subtotales)`, el `if` y los dos `return` | `proyecto-total-del-pedido` (con la suma aún sobre la lista `subtotales`) |
| E | `main` | Diego | `feat(core): decorador registrar` | Crea `app/core/__init__.py` y `app/core/registro.py` | "Versión final de `calcular_total` y de `registrar`"; `proyecto-total-del-pedido` |
| F | `main` | Diego | `refactor(pedidos): sumar sin crear la lista` | Cambia las dos líneas del cuerpo de `calcular_total` por `return sum(… for linea in lineas)` | `generadores`, paso de proyecto |

- C y D salen de B; E, y F cuando está, siguen a B en `main`.
- **E no toca `service.py`:** por eso `descuento` se integra en `main` sin conflicto en el estado `base` (ejecutado: merge de tres vías, rebase y squash, los tres limpios).
- **F y D cambian las mismas líneas de `calcular_total`:** es el conflicto de la pista (ejecutado: `CONFLICT (content)` en `app/pedidos/service.py`). Su resolución combina las dos intenciones, `subtotal = sum(… for linea in lineas)` seguido del `if`, y el resultado es el `calcular_total` de "Versión final de `calcular_total` y de `registrar`", sin la línea `@registrar`.
- D se publica aquí con la suma sobre la lista (`subtotal = sum(subtotales)`), que es el paso intermedio entre `comprehensions` y la versión final. Ningún tema publicado muestra exactamente ese cuerpo: es la combinación de dos publicados, y solo vive en la rama `descuento` del repositorio de ejemplo.
- Cada commit tiene su propia fecha, fija, un día después del anterior, a partir del 2026-10-01 a las 10:00 UTC.

**Hashes definitivos** (añadido por Fable el 2026-12-13, al revisar la bitácora de `pista-git`; obtenidos por Opus con Git 2.54.0, iguales en cada ejecución). La fuente de verdad es `scripts/check/git/historia.ts`: si cambia un byte de un archivo o de un mensaje, cambian, y con ellos todas las salidas publicadas.

| Letra | Hash |
|---|---|
| A | `bce4b0e` |
| B | `328b2d1` |
| C | `c43326f` |
| D | `f671a8a` |
| E | `f2e6e9b` |
| F | `f386dee` |

Las demás letras las fija cada tema en su declaración (`scripts/check/git/piezas/<id>.ts`): G, H e I para los commits que el tema añade, `M` para un merge, `S` para un squash, `R` para un revert y la letra con `'` para la copia de un commit.

Los estados de partida:

| Estado | Qué contiene | Dónde está HEAD |
|---|---|---|
| `vacio` | La carpeta `tienda-api/` con los archivos del commit A, sin repositorio | — |
| `base` | A, B y E en `main`; C y D en `descuento` | `main` |
| `conflicto` | `base`, con F en `main` | `main` |
| `remoto` | `base`, con el remoto `origin` (`../tienda-api.git`), `main` subida y enlazada con `origin/main`, y un clon de Diego (`../diego`) desde el que la preparación de un tema puede subir F u otro commit | `main` |

Un tema puede partir de un estado propio si su ficha lo dice, con las mismas reglas: solo código publicado, y descrito en `decisiones.md`. El único es `largo`, de `bisect-blame-y-log` (vive en `scripts/check/git/piezas/bisect-blame-y-log.ts`): `base` más seis commits en `main` (el squash de `descuento`, la suma sin crear la lista, el decorador sobre `calcular_total`, los comentarios del descuento, `__pycache__/` en `.gitignore` y los comentarios de `registrar`). El commit de los comentarios del descuento lleva el error que el tema busca, `MINIMO_PARA_DESCUENTO = 10000`, con un cero de menos: es el único valor del repositorio de ejemplo que difiere a propósito del publicado, y no sale de ese tema.

**Excepciones a "ningún archivo nuevo"** (ratificadas por el usuario el 2026-12-13, al revisar la bitácora de `pista-git`). Ninguna entra en la historia de ejemplo ni la usa otro tema:

- `notas.txt`, en `cherry-pick-y-stash`: una línea de apuntes de Carla, sin rastrear, para que `git stash -u` tenga un archivo nuevo que guardar. Un tema puede crear un archivo de notas desechable así cuando el comando que enseña lo exige; no es código.
- La línea `print(subtotal)` del commit "print para depurar" de `reescribir-historia`, que existe para tener algo que quitar con el rebase interactivo.
- El `.env` de `estructura-del-proyecto`, con sus valores de ejemplo, que `gitignore-y-secretos` y `hooks-y-ci` llevan a un commit con `git add -f` para mostrar el accidente.

### Ejemplos fuera de la tienda en la pista Git

| Tema | Qué se muestra aparte | Qué hace la tienda en su lugar |
|---|---|---|
| `estrategias-de-ramas` | Git Flow (`develop`, `release/…`, `hotfix/…`) y trunk-based development con feature flags; un paso cada uno | GitHub Flow: una rama permanente y ramas cortas |
| `cherry-pick-y-stash` | Llevar un arreglo de `main` a una rama `release/1.0` con `cherry-pick -x` | No mantiene versiones anteriores: no tiene ramas de versión |
| `hooks-y-ci` | Un hook `pre-commit` que impide confirmar el `.env`, compartirlo con `core.hooksPath` y saltárselo con `--no-verify`; tres pasos seguidos | No tiene hooks; el `.env` no se sube porque está en `.gitignore` |
| `repos-grandes` | Monorepo y multirepo, submódulos, Git LFS, clon parcial y `sparse-checkout`; cuatro pasos seguidos | Es un solo repositorio pequeño, sin submódulos ni archivos pesados |

- Se cuentan en prosa, sin paso propio y sin marca: `upstream` y los forks (`remotos`), el pull request y las ramas protegidas, que son de la plataforma (`pull-requests`), y la integración continua (`hooks-y-ci`).
- Estos ejemplos no fijan nada de la tienda, y ningún otro tema los trata después como si existieran en ella.

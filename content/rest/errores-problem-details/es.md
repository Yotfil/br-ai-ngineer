---
title: Diseño de respuestas y errores (Problem Details)
summary: "Problem Details (RFC 9457) da a todos los errores de una API la misma forma: type, title, status, detail e instance."
concepts:
  problem-details:
    name: Problem Details
    aliases: []
---

## definition

Cuando algo sale mal, una API responde con un código de estado (4xx si el error parece del cliente, 5xx si es del servidor) y un cuerpo que lo explica. **Problem Details** (RFC 9457) es el formato estándar de ese cuerpo: un JSON con el tipo de contenido `application/problem+json` y cinco campos.

`type` es una dirección que identifica la clase de error, y es lo que el código del cliente compara. `title` la resume en una frase; `status` repite el código; `detail` explica este caso concreto; e `instance` dice dónde ocurrió (en la tienda, la ruta). Un error sin `type` vale como `about:blank`: no significa nada más que su código.

## analogy

El tablero de un carro. Cada testigo tiene un símbolo fijo que el manual explica (`type`) y un nombre, «presión de aceite» (`title`); el lector del mecánico dice qué pasó esta vez (`detail`). Todos los carros de la marca usan los mismos símbolos, así que se aprenden a leer una sola vez.

## problem

Si cada endpoint escribe sus errores a su manera (`{"error": …}` en uno, `{"mensaje": …}` en otro), el frontend necesita una forma de leerlos para cada uno. Si para decidir qué hacer tiene que leer el texto del mensaje, se rompe el día que alguien corrige una palabra. Y si el error enseña el interior del servidor, como la traza de la pila (la lista de funciones que estaban en marcha al fallar), le da pistas a un atacante.

## code:wire

### Momento 1. Antes: el 409 del stock con `{"detail": …}`

```http
POST /v1/pedidos HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"lineas":[{"producto_id":42,"cantidad":5}]}

HTTP/1.1 409 Conflict
Content-Type: application/json

{"detail":"Solo quedan 2 unidades del producto 42"}
```

Ana pide 5 cafés y quedan 2. Es la respuesta de [[errores-y-httpexception]], con el formato propio de FastAPI: un objeto con `detail`. A una persona le basta, pero un programa que quiera saber cuántas unidades quedan tiene que sacar el 2 de la frase.

### Momento 2. Después: el mismo error en Problem Details

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{"type":"https://api.tienda.co/errores/stock-insuficiente",
 "title":"Stock insuficiente",
 "status":409,
 "detail":"Solo quedan 2 unidades del producto 42",
 "instance":"/v1/pedidos",
 "producto_id":42,
 "disponible":2}
```

La misma petición, con los manejadores de [[proyecto-api-completa]] (el cuerpo va en varias líneas para leerlo). Cambian el tipo de contenido y el cuerpo. `type` es la dirección que la tienda le da a este error: el frontend decide por ella, no por el texto. `producto_id` y `disponible` son **campos propios**: el RFC deja añadirlos a un tipo de error, y quien no los conozca debe ignorarlos. Ahora el 2 está en un campo.

### Momento 3. Un error sin tipo propio: `about:blank`

```http
GET /v1/pedidos/9999 HTTP/1.1
Authorization: Bearer <token de Ana>

HTTP/1.1 404 Not Found
Content-Type: application/problem+json

{"type":"about:blank","title":"Not Found","status":404,
 "detail":"Pedido no encontrado","instance":"/v1/pedidos/9999"}
```

El 404 de `obtener_pedido` es una `HTTPException` como las de [[codigos-de-estado]], sin tipo propio, así que su `type` es `about:blank`. En ese caso el RFC pide que `title` sea la frase estándar del código: por eso sale en inglés, «Not Found», también en la tienda en español. `detail` sigue siendo el texto de la excepción.

### Momento 4. El 422 de validación no cambia

```http
POST /v1/pedidos HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"lineas":[{"producto_id":42,"cantidad":0}]}

HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{"detail":[{"type":"greater_than","loc":["body","lineas",0,"cantidad"],
  "msg":"Input should be greater than 0","input":0,"ctx":{"gt":0}}]}
```

Cuando lo que llega no cumple el modelo, FastAPI lanza su propia excepción, `RequestValidationError`, y responde con su formato: en `detail`, una lista con cada campo que falló y por qué. La tienda no lo convierte; para hacerlo haría falta otro manejador, registrado para `RequestValidationError`.

## code:server

### Paso 1. Una sola función arma todos los errores: `problema`

```python
# app/main.py
from http import HTTPStatus   # las frases estándar: HTTPStatus(404).phrase es "Not Found"

def problema(request: Request, status: int, detalle: str,
             tipo: str = "about:blank", titulo: str | None = None,
             cabeceras: dict | None = None, **extra) -> JSONResponse:
    return JSONResponse(                          # Request y JSONResponse salen de fastapi
        status_code=status,
        media_type="application/problem+json",    # 1. el tipo de contenido del RFC
        headers=cabeceras,                        # 2. conserva, por ejemplo, WWW-Authenticate
        content={"type": tipo, "title": titulo or HTTPStatus(status).phrase,   # 3. sin título: la frase estándar
                 "status": status, "detail": detalle,
                 "instance": request.url.path, **extra},   # 4. la ruta, y los campos propios
    )
```

`**extra` recoge los campos propios que le pase cada manejador (`producto_id=42`) y los añade al cuerpo.

### Paso 2. Los manejadores que la llaman

```python
# app/main.py (sigue)
@app.exception_handler(StarletteHTTPException)   # 1. la de Starlette: atrapa también sus 404
def responder_error_http(request: Request, exc: StarletteHTTPException):
    return problema(request, exc.status_code, exc.detail, cabeceras=exc.headers)

@app.exception_handler(StockInsuficiente)        # 2. el error de la tienda, con su tipo propio
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return problema(
        request, 409,
        f"Solo quedan {exc.disponible} unidades del producto {exc.producto_id}",
        tipo="https://api.tienda.co/errores/stock-insuficiente",
        titulo="Stock insuficiente",
        producto_id=exc.producto_id, disponible=exc.disponible,   # 3. campos propios
    )
```

Es el mismo código de [[proyecto-api-completa]], que muestra también el manejador del email repetido. `StarletteHTTPException` es la `HTTPException` de Starlette, importada con ese nombre: la documentación de FastAPI pide registrar el manejador para ella, porque Starlette lanza la suya por dentro (por ejemplo, el 404 de una ruta que no existe). Los endpoints siguen lanzando la de FastAPI, y este manejador convierte las dos. Cómo se lanza `StockInsuficiente` está en [[errores-y-httpexception]].

## bad

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":false,"error":"sin stock"}
```

Un error escondido en un 200: todo lo que mira el código de estado (un caché, un reintento automático, tu función que envuelve `fetch`) cree que salió bien, y el cliente solo se entera si lee el cuerpo.

## good

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{"type":"https://api.tienda.co/errores/email-ya-registrado","title":"Email ya registrado",
 "status":409,"detail":"Ya existe un cliente con ese email","instance":"/v1/clientes"}
```

El registro con un email que ya existe: el código dice qué clase de error es, `type` dice cuál y `detail` explica este caso.

## bridge:typescript

Tu función que envuelve `fetch` mira `response.ok` y, si es `false`, lee el cuerpo. Con Problem Details en toda la API lo hace una sola vez: reconoce el formato por `Content-Type: application/problem+json`, muestra `title` o `detail` y decide por `type`; por ejemplo, ofrece bajar la cantidad cuando `type` es el del stock y `disponible` dice cuántas quedan.

## interview

Uso el código HTTP correcto para cada error, 4xx si el error es del cliente y 5xx si es del servidor, y un mismo formato para el cuerpo: Problem Details, el RFC 9457, con el tipo de contenido application/problem+json y los campos type, title, status, detail e instance. type identifica la clase de error, así que el cliente decide por él y no leyendo el texto; detail explica el caso concreto. Los datos útiles, como las unidades que quedan, van en campos propios. No devuelvo el interior del servidor, como la traza de la pila. En FastAPI lo centralizo con manejadores de excepciones, para que ningún endpoint arme su error a mano.

## myths

- **"Un error de negocio es un 500."** Un 5xx dice que el servidor falló o no puede atender la petición; un 4xx, que el error parece del cliente (RFC 9110). Si Ana pide 5 cafés y quedan 2, el servidor funcionó bien: lo que no se puede hacer es la petición, y por eso es un 409.
- **"Con `detail` basta: el frontend lee el mensaje."** El RFC 9457 dice que quien recibe el error no debería sacar información de `detail`: es texto para una persona y puede cambiar. Para decidir está `type`, y los datos van en campos propios, como `disponible`.
- **"El error tiene que contar qué falló por dentro, para depurar."** El RFC dice que Problem Details no es una herramienta para depurar la implementación, y pide no mostrar por HTTP detalles internos, como un volcado de la pila. Al cliente le sirve saber qué hacer; lo demás se queda en el servidor. Para encontrar un error en los registros, algunas API devuelven un identificador de la petición: Stripe, por ejemplo, lo envía en la cabecera `Request-Id` y pide dárselo a su soporte. La tienda no lo tiene.

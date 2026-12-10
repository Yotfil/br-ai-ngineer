---
title: REST vs. GraphQL, gRPC, WebSockets, SSE y webhooks
summary: "REST no es la única forma de una API: GraphQL, gRPC, WebSockets, SSE y webhooks resuelven otros problemas."
concepts:
  graphql:
    name: GraphQL
    aliases: []
  grpc:
    name: gRPC
    aliases: []
  websockets:
    name: WebSockets
    aliases: []
  sse:
    name: SSE
    aliases:
      - Server-Sent Events
  webhooks:
    name: webhooks
    aliases: []
---

## definition

REST es la forma de una API de recursos como la tienda, pero no la única. Con **GraphQL** hay una sola dirección, a la que el cliente envía una consulta con los campos exactos que quiere. Con **gRPC** un servicio llama a funciones de otro como si fueran suyas. Con **WebSockets** queda una conexión abierta por la que los dos lados envían mensajes; con **SSE** (*Server-Sent Events*), una respuesta que no termina, por la que el servidor envía eventos; y un **webhook** es una petición HTTP que otro sistema le envía a tu API cuando ocurre algo.

La tienda no usa ninguna de estas formas. Este tema muestra el mismo dato, el pedido 1093 de Ana, con REST y con tres de ellas.

## analogy

REST es un restaurante con carta: pides platos que ya existen. GraphQL, un bufé: armas tu plato con lo que quieres. gRPC, los códigos cortos que se dicen la cocina y la barra. Un WebSocket, una llamada telefónica abierta: hablan los dos. SSE, la radio: solo escuchas. Y un webhook, «te llamamos cuando tu mesa esté lista».

## problem

Elegir mal cuesta. Preguntar cada pocos segundos «¿cambió mi pedido?» gasta una petición tras otra aunque casi nunca cambie nada, cuando con SSE bastaría una sola conexión. Un WebSocket para algo que solo va del servidor al cliente mantiene abierto un canal de vuelta que nadie usa. Y un webhook que no comprueba la firma deja que cualquiera le diga a tu API que un pago se aprobó.

## code:wire

### Momento 1. La tienda, con REST: el pedido tiene su dirección

```http
GET /v1/pedidos/1093 HTTP/1.1
Authorization: Bearer <token de Ana>

HTTP/1.1 200 OK
Content-Type: application/json
```

El pedido tiene su propia dirección y el método dice qué se hace con él ([[rest-richardson]]); el cuerpo no se muestra aquí. La respuesta trae siempre los mismos campos del pedido. Si el cliente quiere además el nombre de Ana, hace otra petición, `GET /v1/clientes/me`: dos viajes para una pantalla.

### Momento 2. En otra API: GraphQL, una consulta con los campos que quieres {fuera}

```http
POST /graphql HTTP/1.1
Content-Type: application/json
Accept: application/graphql-response+json

{"query":"{ pedido(id: 1093) { estado cliente { nombre } } }"}

HTTP/1.1 200 OK
Content-Type: application/graphql-response+json

{"data":{"pedido":{"estado":"pendiente","cliente":{"nombre":"Ana"}}}}
```

No es la tienda. Todo va a una sola dirección, que por costumbre termina en `/graphql`, con un `POST` cuyo cuerpo lleva la consulta en el campo `query`. La consulta elige los campos (el `estado` del pedido y el `nombre` de su cliente) y la respuesta trae exactamente esos, dentro de `data`; si algo falla, llega además una lista `errors`. Un viaje en lugar de dos. Que un pedido tenga `cliente` es de este ejemplo: lo define el esquema de cada API GraphQL. El tipo `application/graphql-response+json` es el de la especificación de GraphQL sobre HTTP, que todavía es un borrador.

### Momento 3. En otra API: SSE, el servidor avisa de cada cambio {fuera}

```http
GET /pedidos/1093/eventos HTTP/1.1

HTTP/1.1 200 OK
Content-Type: text/event-stream; charset=utf-8

event: estado
data: {"estado": "pagado"}

event: estado
data: {"estado": "enviado"}
```

No es la tienda: no tiene esta ruta. La respuesta es un flujo de eventos, de tipo `text/event-stream`, que sigue abierto mientras haya algo que contar. Cada evento son unas líneas: `event` dice qué clase de evento es y `data`, su contenido; una línea en blanco lo cierra. En el navegador lo recibe `EventSource`, que se vuelve a conectar solo si la conexión se corta. Todo va del servidor al cliente.

### Momento 4. En otra API: un webhook, la pasarela avisa del pago {fuera}

```http
POST /webhooks/pagos HTTP/1.1
Content-Type: application/json

{"evento":"pago.aprobado","pedido_id":1093}
```

No es la tienda. Aquí la petición va al revés: la envía la pasarela de pagos a tu API cuando el pago se aprueba, en lugar de que tu API pregunte. Los nombres del cuerpo son de este ejemplo. La tienda no lo necesita, porque su pago es síncrono: `cobrar` responde en el momento si se aprobó ([[idempotencia-en-la-practica]]). Como cualquiera podría enviar esa petición, la pasarela la firma con una huella del cuerpo calculada con una clave secreta, un HMAC, y la envía en una cabecera propia: Stripe la llama `Stripe-Signature` y GitHub, `X-Hub-Signature-256`. Tu API calcula la misma huella y, si no coincide, descarta la petición.

## code:server

En otra API, no en la tienda, el momento 3 sale de un endpoint como este, con la ayuda de FastAPI para SSE (`fastapi.sse`, desde la versión 0.135.0).

```python
# en otra API: un endpoint de SSE (no es código de la tienda)
from collections.abc import Iterable

from fastapi.sse import EventSourceResponse, ServerSentEvent

@app.get("/pedidos/{id}/eventos", response_class=EventSourceResponse)   # 1. tipo text/event-stream
def eventos(id: int) -> Iterable[ServerSentEvent]:
    for estado in ["pagado", "enviado"]:       # en una API real: cada cambio, cuando ocurre
        yield ServerSentEvent(event="estado", data={"estado": estado})   # 2. un evento por yield
```

`response_class=EventSourceResponse` hace que la respuesta sea un flujo de eventos, y cada `yield` envía uno: `ServerSentEvent` escribe sus líneas `event` y `data`, y convierte `data` a JSON. Ejecutado con el cliente de pruebas, responde lo del momento 3, con una cabecera más, `Cache-Control: no-cache`.

## bridge:typescript

Ya conoces el lado del navegador de casi todas: un cliente de GraphQL que hace el `POST` por ti, `new WebSocket()` para un WebSocket y `new EventSource()` para SSE. Los webhooks no tienen lado de navegador: van de un servidor a otro.

## interview

REST es mi opción por defecto para una API de recursos: es simple, usa la caché de HTTP y todo el mundo la conoce. GraphQL lo considero cuando hay clientes con necesidades de datos muy distintas y quiero que cada uno pida solo los campos que usa, sabiendo que la caché de HTTP ya no sirve igual. gRPC, entre servicios internos, con contratos definidos en Protocol Buffers. WebSockets cuando los dos lados envían mensajes en tiempo real, como un chat; SSE cuando solo el servidor envía novedades, como el estado de un pedido. Y webhooks para avisar a otros sistemas de un evento, siempre firmados y comprobados.

## myths

- **"GraphQL reemplaza a REST."** Resuelve otro problema: clientes que necesitan datos muy distintos del mismo servidor. Y pierde algo que REST tiene de serie, la caché de HTTP: en REST cada recurso tiene su dirección y un caché la usa para guardar la respuesta, mientras que en GraphQL, como dice su propia documentación, no hay nada parecido a una URL que identifique cada objeto.
- **"gRPC funciona directamente desde el navegador."** gRPC hace que un programa llame a una función de otro servidor como si fuera local, con mensajes definidos en Protocol Buffers y sobre HTTP/2. Desde el navegador se usa gRPC-Web, cuyos clientes se conectan a través de un proxy especial, Envoy por defecto.
- **"Para avisos en tiempo real hace falta un WebSocket."** Un WebSocket empieza como una petición HTTP con `Upgrade: websocket`; el servidor responde `101 Switching Protocols` y desde ahí la conexión queda abierta para que los dos lados envíen mensajes cuando quieran. Si solo habla el servidor, como con el estado de un pedido, SSE basta: es HTTP normal, y `EventSource` se reconecta solo.

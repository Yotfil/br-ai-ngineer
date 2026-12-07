---
title: REST vs. GraphQL, gRPC, WebSockets, SSE and webhooks
summary: "REST is not the only shape of an API: GraphQL, gRPC, WebSockets, SSE and webhooks solve other problems."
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

REST is the shape of an API of resources like the store, but not the only one. With **GraphQL** there is a single address, to which the client sends a query with the exact fields it wants. With **gRPC** one service calls functions of another as if they were its own. With **WebSockets** a connection stays open through which both sides send messages; with **SSE** (*Server-Sent Events*), a response that never ends, through which the server sends events; and a **webhook** is an HTTP request that another system sends to your API when something happens.

The store uses none of these forms. This topic shows the same piece of data, Ana's order 1093, with REST and with three of them.

## analogy

REST is a restaurant with a fixed menu: you order dishes that already exist. GraphQL, a buffet: you build your plate with what you want. gRPC, the short codes that the kitchen and the bar say to each other. A WebSocket, an open phone call: both talk. SSE, the radio: you only listen. And a webhook, "we will call you when your table is ready".

## problem

Choosing badly is costly. Asking every few seconds "did my order change?" wastes one request after another even though almost nothing changes, when with SSE a single connection would be enough. A WebSocket for something that only goes from the server to the client keeps open a channel back that nobody uses. And a webhook that does not check the signature lets anyone tell your API that a payment was approved.

## code:wire

### Moment 1. The store, with REST: the order has its own address

```http
GET /v1/pedidos/1093 HTTP/1.1
Authorization: Bearer <Ana's token>

HTTP/1.1 200 OK
Content-Type: application/json
```

The order has its own address and the method says what is done with it ([[rest-richardson]]); the body is not shown here. The response always brings the same fields of the order. If the client also wants Ana's name, it makes another request, `GET /v1/clientes/me`: two trips for one screen.

### Moment 2. In another API: GraphQL, a query with the fields you want {fuera}

```http
POST /graphql HTTP/1.1
Content-Type: application/json
Accept: application/graphql-response+json

{"query":"{ pedido(id: 1093) { estado cliente { nombre } } }"}

HTTP/1.1 200 OK
Content-Type: application/graphql-response+json

{"data":{"pedido":{"estado":"pendiente","cliente":{"nombre":"Ana"}}}}
```

This is not the store. Everything goes to a single address, which by convention ends in `/graphql`, with a `POST` whose body carries the query in the `query` field. The query chooses the fields (the order's `estado` and its customer's `nombre`) and the response brings exactly those, inside `data`; if something fails, a list `errors` arrives as well. One trip instead of two. That an order has a `cliente` is from this example: it is defined by the schema of each GraphQL API. The `application/graphql-response+json` type comes from the GraphQL over HTTP specification, which is still a draft.

### Moment 3. In another API: SSE, the server announces each change {fuera}

```http
GET /pedidos/1093/eventos HTTP/1.1

HTTP/1.1 200 OK
Content-Type: text/event-stream; charset=utf-8

event: estado
data: {"estado": "pagado"}

event: estado
data: {"estado": "enviado"}
```

Not the store: it has no such route. The response is a stream of events, of type `text/event-stream`, that stays open as long as there is something to report. Each event is a few lines: `event` says what kind of event it is and `data`, its content; a blank line closes it. In the browser it is received by `EventSource`, which reconnects by itself if the connection drops. Everything goes from the server to the client.

### Moment 4. In another API: a webhook, the gateway announces the payment {fuera}

```http
POST /webhooks/pagos HTTP/1.1
Content-Type: application/json

{"evento":"pago.aprobado","pedido_id":1093}
```

This is not the store. Here the request goes the other way around: the payment gateway sends it to your API when the payment is approved, instead of your API asking. The names in the body are from this example. The store does not need it, because its payment is synchronous: `cobrar` answers right away whether it was approved ([[idempotencia-en-la-practica]]). Since anyone could send that request, the gateway signs it with a fingerprint of the body calculated with a secret key, an HMAC, and sends it in a header of its own: Stripe calls it `Stripe-Signature` and GitHub, `X-Hub-Signature-256`. Your API calculates the same fingerprint and, if it does not match, discards the request.

## code:server

In another API, not in the store, moment 3 comes out of an endpoint like this one, with the help of FastAPI for SSE (`fastapi.sse`, since version 0.135.0).

```python
# in another API: an SSE endpoint (not store code)
from collections.abc import Iterable

from fastapi.sse import EventSourceResponse, ServerSentEvent

@app.get("/pedidos/{id}/eventos", response_class=EventSourceResponse)   # 1. text/event-stream type
def eventos(id: int) -> Iterable[ServerSentEvent]:
    for estado in ["pagado", "enviado"]:       # in a real API: each change, when it happens
        yield ServerSentEvent(event="estado", data={"estado": estado})   # 2. one event per yield
```

`response_class=EventSourceResponse` makes the response a stream of events, and each `yield` sends one: `ServerSentEvent` writes its `event` and `data` lines, and converts `data` to JSON. Run with the test client, it answers what moment 3 shows, with one more header, `Cache-Control: no-cache`.

## bridge:typescript

You already know the browser side of almost all of them: a GraphQL client that makes the `POST` for you, `new WebSocket()` for a WebSocket and `new EventSource()` for SSE. Webhooks have no browser side: they go from one server to another.

## interview

REST is my default option for an API of resources: it is simple, it uses the HTTP cache and everyone knows it. I consider GraphQL when there are clients with very different data needs and I want each one to ask only for the fields it uses, knowing that the HTTP cache no longer works the same way. gRPC, between internal services, with contracts defined in Protocol Buffers. WebSockets when both sides send messages in real time, like a chat; SSE when only the server sends updates, like the status of an order. And webhooks to notify other systems of an event, always signed and checked.

## myths

- **"GraphQL replaces REST."** It solves a different problem: clients that need very different data from the same server. And it loses something that REST has built in, the HTTP cache: in REST each resource has its address and a cache uses it to store the response, while in GraphQL, as its own documentation says, there is nothing like a URL that identifies each object.
- **"gRPC works directly from the browser."** gRPC makes one program call a function of another server as if it were local, with messages defined in Protocol Buffers and over HTTP/2. From the browser, gRPC-Web is used, whose clients connect through a special proxy, Envoy by default.
- **"For real-time notices you need a WebSocket."** A WebSocket starts as an HTTP request with `Upgrade: websocket`; the server answers `101 Switching Protocols` and from there the connection stays open so both sides can send messages whenever they want. If only the server speaks, as with the status of an order, SSE is enough: it is normal HTTP, and `EventSource` reconnects by itself.

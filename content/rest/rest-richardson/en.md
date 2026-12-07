---
title: "REST: constraints and the Richardson model"
summary: REST is an architectural style defined by six constraints; the Richardson model ranks in levels how close an API gets to it.
concepts:
  restricciones-rest:
    name: REST constraints
    aliases:
      - restricciones REST
  modelo-de-richardson:
    name: Richardson maturity model
    aliases:
      - modelo de Richardson
  hateoas:
    name: HATEOAS
    aliases: []
---

## definition

**REST** is an architectural style, not a protocol or a standard: a set of rules, the **constraints**, that Roy Fielding described in his doctoral dissertation in 2000. There are six: client-server (the interface and the data are kept separate), stateless, cacheable, uniform interface, layered system and, as an optional one, code on demand (the server can send code, such as a script, for the client to run).

The **Richardson model**, by Leonard Richardson, ranks the steps toward a REST API in levels from 0 to 3: resources with their own address (level 1), the HTTP methods and codes (level 2) and responses with links that say what can be done next (level 3). That level 3 idea is called **HATEOAS** (*Hypertext As The Engine Of Application State*): the links guide the client.

## analogy

A library. Each book has its own call number (the resource with its address, level 1); all of them are requested with the same forms, one to take it away and another to return it (the HTTP methods, level 2); and the book's card tells you what you can do now: "available: take it" or "on loan: reserve it" (the level 3 links). A level 0 library would have a single counter, where you hand in a note that says what you want.

## problem

With a level 0 API, everything goes through a single `POST` to a single address: the method does not say whether the operation only reads or changes something, so neither a cache nor an automatic retry can rely on it ([[metodos-seguros-idempotentes]]). With REST, the request itself says what it is: the method, the address of the resource and the code of the response.

## code:wire

### Moment 1. Level 0, in another API: everything through a single `POST` {fuera}

```http
POST /api HTTP/1.1
Content-Type: application/json

{"accion":"cancelarPedido","id":1093}
```

A single address and a single method; what is wanted goes inside the body. Martin Fowler, in his article about the model, describes it as using HTTP only as a tunnel. Level 1 already gives each resource its own address, but it still does everything with `POST`. The store is not like this: it is at level 2, like the next moment.

### Moment 2. Level 2, the store: the resource, the method and the code

```http
DELETE /v1/pedidos/1093 HTTP/1.1
Authorization: Bearer <Ana's token>

HTTP/1.1 204 No Content
```

The resource is order 1093, with its address; the method says what is done with it, cancel it ([[metodos-seguros-idempotentes]]); and the code, how it went: 204, with no body. With another customer's order it would be 403, and if it were no longer pending, 409. This is how the **uniform interface** is used: all the resources of the store are handled with the same methods and respond with the same codes.

### Moment 3. This is what level 3 would look like: the response says what you can do {fuera}

```http
GET /v1/pedidos/1093 HTTP/1.1
Authorization: Bearer <Ana's token>

HTTP/1.1 200 OK
Content-Type: application/json

{"id":1093,"estado":"pendiente",
 "enlaces":{"self":{"href":"/v1/pedidos/1093"},
            "pagar":{"href":"/v1/pagos","metodo":"POST"},
            "cancelar":{"href":"/v1/pedidos/1093","metodo":"DELETE"}}}
```

It is a trimmed example, not the store: the store does not send links. The links say what can be done now with the order: view it, pay it or cancel it, each with its address and its method. With the order cancelled, the pay and cancel ones would not be there, and the client would not need to know the rule: it is enough to see which links arrive. The names (`enlaces`, `href`, `metodo`) are from this example: according to Fowler, there is no absolute standard for writing them.

## code:server

In the store, level 2 is in the decorators of `app/pedidos/router.py`. Each one brings together the method, the full path (the store's routers use no prefix) and, if it is not 200, the status code.

```python
# app/pedidos/router.py
@router.post("/v1/pedidos", status_code=201, response_model=PedidoPublico)   # create: 201
def crear_pedido(datos: PedidoCrear, cliente: ClienteActual, session: SessionDep, response: Response): ...

@router.get("/v1/pedidos")                                                   # the collection
def listar_pedidos(cliente: ClienteActual, session: SessionDep): ...

@router.get("/v1/pedidos/{id}")                                              # one element
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep): ...

@router.delete("/v1/pedidos/{id}", status_code=204)                          # cancel: 204
def cancelar_pedido(id: int, cliente: ClienteActual, session: SessionDep): ...
```

The bodies (`...`) are in [[proyecto-crear-pedido]], [[inyeccion-con-depends]], [[codigos-de-estado]] and [[metodos-seguros-idempotentes]]. The collection and each order are two resources, with two addresses: `/v1/pedidos` and `/v1/pedidos/{id}`.

## bad

```http
POST /api   {"accion":"obtenerPedido","id":1093}
POST /api   {"accion":"cancelarPedido","id":1093}
```

Level 0: a single address and a single method. Reading and cancelling look the same from the outside, so a cache does not know that the first one is a read it could store, and a retry does not know whether repeating is safe.

## good

```http
GET    /v1/pedidos/1093   → 200
DELETE /v1/pedidos/1093   → 204
```

Level 2: the address says on which resource, the method what is done, and the code how it went.

## bridge:typescript

A client module with `getAll`, `getById`, `create`, `update` and `remove` maps almost one to one to a level 2 API. If your client has a single function `ejecutarAccion(tipo, datos)` against a single address, you are consuming a level 0. And with a level 3 API, your code does not build the addresses: it follows the links that arrive in the response.

## interview

REST is an architectural style that Roy Fielding defined in 2000 with six constraints: client-server, stateless, cacheable, uniform interface, layered system and code on demand, which is optional. The Richardson model makes it practical: at level 0 there is a single endpoint where everything arrives by POST; at level 1, each resource has its address; at level 2 the HTTP methods and codes are used; and at level 3, HATEOAS, the responses carry links that say what can be done next. My API is at level 2: routes like `/v1/pedidos/{id}` with GET and DELETE, and 201, 204, 403 or 409 depending on the case. For Fielding, without hypermedia there is no complete REST, so a level 2 API comes close to REST but does not fully meet it.

## myths

- **"REST is HTTP with JSON."** REST is a set of constraints, not a format, and an API with JSON over HTTP can be level 0. The store meets several: it is stateless, because each request carries its token ([[http-sin-estado]]); it is cacheable, because it marks with `Cache-Control` which responses can be stored ([[cache-http]]); it has a uniform interface; and it allows layers, because a proxy can sit in front without the client noticing ([[https-tls]]).
- **"A level 2 API is already REST."** Fowler recounts that, for Fielding, level 3 is a precondition of REST: hypermedia is one of its constraints. The levels are a way of moving toward REST, not its definition. The store is level 2.
- **"REST is CRUD: each resource is a table the client edits."** For Fielding, a resource is any information that can be named, and it can be a process. `POST /v1/pagos` does not store what the client sends: it starts the charge for an order, and the payment created is the result.

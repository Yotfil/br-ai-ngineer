---
title: Designing responses and errors (Problem Details)
summary: "Problem Details (RFC 9457) gives every error of an API the same shape: type, title, status, detail and instance."
concepts:
  problem-details:
    name: Problem Details
    aliases: []
---

## definition

When something goes wrong, an API responds with a status code (4xx if the error looks like the client's, 5xx if it is the server's) and a body that explains it. **Problem Details** (RFC 9457) is the standard format for that body: a JSON with the content type `application/problem+json` and five fields.

`type` is an address that identifies the class of error, and it is what the client's code compares. `title` sums it up in one sentence; `status` repeats the code; `detail` explains this specific case; and `instance` says where it happened (in the store, the path). An error without `type` counts as `about:blank`: it means nothing more than its code.

## analogy

The dashboard of a car. Each warning light has a fixed symbol that the manual explains (`type`) and a name, "oil pressure" (`title`); the mechanic's reader says what happened this time (`detail`). All the cars of the brand use the same symbols, so you learn to read them only once.

## problem

If each endpoint writes its errors its own way (`{"error": …}` in one, `{"mensaje": …}` in another), the frontend needs a way to read each of them. If, to decide what to do, it has to read the text of the message, it breaks the day someone fixes a word. And if the error shows the inside of the server, like the stack trace (the list of functions that were running when it failed), it gives clues to an attacker.

## code:wire

### Moment 1. Before: the stock 409 with `{"detail": …}`

```http
POST /v1/pedidos HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json

{"lineas":[{"producto_id":42,"cantidad":5}]}

HTTP/1.1 409 Conflict
Content-Type: application/json

{"detail":"Only 2 units left of product 42"}
```

Ana orders 5 coffees and there are 2 left. It is the response from [[errores-y-httpexception]], in FastAPI's own format: an object with `detail`. For a person it is enough, but a program that wants to know how many units are left has to pull the 2 out of the sentence.

### Moment 2. After: the same error in Problem Details

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{"type":"https://api.tienda.co/errores/stock-insuficiente",
 "title":"Insufficient stock",
 "status":409,
 "detail":"Only 2 units left of product 42",
 "instance":"/v1/pedidos",
 "producto_id":42,
 "disponible":2}
```

The same request, with the handlers from [[proyecto-api-completa]] (the body is on several lines to make it readable). The content type and the body change. `type` is the address the store gives this error: the frontend decides by it, not by the text. `producto_id` and `disponible` are the store's own fields, which the RFC calls **extension members**: it allows adding them to an error type, and whoever does not know them must ignore them. Now the 2 is in a field.

### Moment 3. An error without a type of its own: `about:blank`

```http
GET /v1/pedidos/9999 HTTP/1.1
Authorization: Bearer <Ana's token>

HTTP/1.1 404 Not Found
Content-Type: application/problem+json

{"type":"about:blank","title":"Not Found","status":404,
 "detail":"Order not found","instance":"/v1/pedidos/9999"}
```

The 404 of `obtener_pedido` is an `HTTPException` like the ones in [[codigos-de-estado]], with no type of its own, so its `type` is `about:blank`. In that case the RFC asks for `title` to be the standard phrase of the code: that is why it comes out in English, "Not Found", even in the Spanish-language store. `detail` is still the text of the exception.

### Moment 4. The validation 422 does not change

```http
POST /v1/pedidos HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json

{"lineas":[{"producto_id":42,"cantidad":0}]}

HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{"detail":[{"type":"greater_than","loc":["body","lineas",0,"cantidad"],
  "msg":"Input should be greater than 0","input":0,"ctx":{"gt":0}}]}
```

When what arrives does not meet the model, FastAPI raises its own exception, `RequestValidationError`, and responds in its format: in `detail`, a list with each field that failed and why. The store does not convert it; to do so another handler would be needed, registered for `RequestValidationError`.

## code:server

### Step 1. A single function builds all the errors: `problema`

```python
# app/main.py
from http import HTTPStatus   # the standard phrases: HTTPStatus(404).phrase is "Not Found"

def problema(request: Request, status: int, detalle: str,
             tipo: str = "about:blank", titulo: str | None = None,
             cabeceras: dict | None = None, **extra) -> JSONResponse:
    return JSONResponse(                          # Request and JSONResponse come from fastapi
        status_code=status,
        media_type="application/problem+json",    # 1. the RFC's content type
        headers=cabeceras,                        # 2. keeps, for example, WWW-Authenticate
        content={"type": tipo, "title": titulo or HTTPStatus(status).phrase,   # 3. no title: the standard phrase
                 "status": status, "detail": detalle,
                 "instance": request.url.path, **extra},   # 4. the path, and the extension members
    )
```

`**extra` collects the extension members that each handler passes it (`producto_id=42`) and adds them to the body.

### Step 2. The handlers that call it

```python
# app/main.py (continued)
@app.exception_handler(StarletteHTTPException)   # 1. Starlette's: it also catches its own 404s
def responder_error_http(request: Request, exc: StarletteHTTPException):
    return problema(request, exc.status_code, exc.detail, cabeceras=exc.headers)

@app.exception_handler(StockInsuficiente)        # 2. the store's error, with its own type
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return problema(
        request, 409,
        f"Only {exc.disponible} units left of product {exc.producto_id}",
        tipo="https://api.tienda.co/errores/stock-insuficiente",
        titulo="Insufficient stock",
        producto_id=exc.producto_id, disponible=exc.disponible,   # 3. extension members
    )
```

It is the same code as in [[proyecto-api-completa]], which also shows the handler for the repeated email. `StarletteHTTPException` is Starlette's `HTTPException`, imported with that name: FastAPI's documentation asks to register the handler for it, because Starlette raises its own internally (for example, the 404 of a route that does not exist). The endpoints keep raising FastAPI's, and this handler converts both. How `StockInsuficiente` is raised is in [[errores-y-httpexception]].

## bad

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":false,"error":"sin stock"}
```

An error hidden in a 200: everything that looks at the status code (a cache, an automatic retry, your function that wraps `fetch`) believes it went well, and the client only finds out if it reads the body.

## good

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{"type":"https://api.tienda.co/errores/email-ya-registrado","title":"Email already registered",
 "status":409,"detail":"A customer with that email already exists","instance":"/v1/clientes"}
```

Registration with an email that already exists: the code says what class of error it is, `type` says which one, and `detail` explains this case.

## bridge:typescript

Your function that wraps `fetch` checks `response.ok` and, if it is `false`, reads the body. With Problem Details across the whole API it does so only once: it recognizes the format by `Content-Type: application/problem+json`, shows `title` or `detail` and decides by `type`; for example, it offers to lower the quantity when `type` is the stock one and `disponible` says how many are left.

## interview

I use the correct HTTP code for each error, 4xx if the error is the client's and 5xx if it is the server's, and the same format for the body: Problem Details, RFC 9457, with the application/problem+json content type and the fields type, title, status, detail and instance. type identifies the class of error, so the client decides by it and not by reading the text; detail explains the specific case. Useful data, such as the units left, goes in extension members. I do not return the inside of the server, such as the stack trace. In FastAPI I centralize it with exception handlers, so that no endpoint builds its error by hand.

## myths

- **"A business error is a 500."** A 5xx says the server failed or cannot serve the request; a 4xx, that the error looks like the client's (RFC 9110). If Ana orders 5 coffees and there are 2 left, the server worked fine: what cannot be done is the request, and that is why it is a 409.
- **"`detail` is enough: the frontend reads the message."** RFC 9457 says that whoever receives the error should not take information from `detail`: it is text for a person and it can change. To decide there is `type`, and the data goes in extension members, like `disponible`.
- **"The error has to say what failed inside, to debug."** The RFC says that Problem Details is not a tool for debugging the implementation, and asks not to show internal details over HTTP, such as a stack dump. For the client it is enough to know what to do; the rest stays on the server. To find an error in the logs, some APIs return a request identifier: Stripe, for example, sends it in the `Request-Id` header and asks to give it to its support. The store does not have it.

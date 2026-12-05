---
title: Essential headers and content negotiation
summary: Headers are data about the message, one per line, saying what it carries, what is expected and who sends it.
concepts:
  content-type:
    name: Content-Type
    aliases: []
  negociacion-de-contenido:
    name: content negotiation
    aliases:
      - negociación de contenido
---

## definition

Headers are data about the message, one per line, in the form `Name: value`. Some describe the body: `Content-Type` says its format and `Content-Length`, how many bytes it is. Others say what the client expects (`Accept`), who it is (`Authorization`), how long the response can be stored (`Cache-Control`) or where something that was created ended up (`Location`).

**Content negotiation** is the mechanism by which the client asks for a format, with `Accept`, and the server chooses what to send.

## analogy

The notes on the bag of a home delivery order. "Contains soup" describes what is inside (`Content-Type`). "I prefer no spice" says what you want to receive (`Accept`). "I show my customer card" says who you are (`Authorization`), and "consume within an hour", how long it lasts (`Cache-Control`).

## problem

If `Content-Type` does not tell the truth, the server does not know how to read the body: the store's login expects a form, and if JSON arrives it responds 422. Without content negotiation, to serve the same resource in two formats you would have to invent routes like `/v1/productos/42.xml`.

## code:wire

### Moment 1. A product: headers of the request and of the response

```http
GET /v1/productos/42 HTTP/1.1
Host: api.tienda.co
Accept: application/json                # which format the client wants

HTTP/1.1 200 OK
Content-Type: application/json          # which format the body is in
Content-Length: 41                      # how many bytes it is
Cache-Control: public, max-age=60       # it can be stored for 60 seconds
ETag: "a1b2c3"                          # the version of this product

{"id":42,"nombre":"café","precio":38000}
```

The request headers are set by the client and the response headers, by the server. `Cache-Control` and `ETag` are the cache ones, explained in [[cache-http]].

### Moment 2. The login: the same server receives another format

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded   # a form, not JSON
Content-Length: 52

username=ana%40example.com&password=clave-de-ejemplo

HTTP/1.1 200 OK
Content-Type: application/json                    # the response, on the other hand, is JSON

{"access_token":"<Ana's token>","token_type":"bearer"}
```

`application/x-www-form-urlencoded` is the format of a form: `key=value` pairs joined by `&`, with special characters encoded, like the `@` that travels as `%40` ([[anatomia-url]]). The store's registration receives JSON and the login, a form: `Content-Type` is what tells the server which of the two is arriving.

### Moment 3. Negotiation: it asks for XML and receives JSON

```http
GET /v1/productos/42 HTTP/1.1
Accept: application/xml                 # asks for XML...

HTTP/1.1 200 OK
Content-Type: application/json          # ...and receives JSON: the store only serves JSON

{"id":42,"nombre":"café","precio":38000}
```

`Accept` says which formats the client wants. If the server has none of them, the standard gives it two paths: respond `406 Not Acceptable` or ignore `Accept` and send the format it has. FastAPI does not look at `Accept`, so the store does the second: the client must read the `Content-Type` of the response. A server that does choose the format according to `Accept` adds `Vary: Accept` to the response, so that a cache does not hand the JSON copy to someone who asked for XML.

## code:server

In the store, moment 2 is handled by this endpoint, the one from [[autenticacion-en-fastapi]]. `Token`, `autenticar`, `crear_token` and `SessionDep` are imported from other files of the store.

```python
# app/clientes/router.py (continued)
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm

@router.post("/v1/login", response_model=Token)
# 1. OAuth2PasswordRequestForm makes FastAPI read the body as a form: with JSON, 422.
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep):
    cliente = autenticar(session, form.username, form.password)   # 2. username carries the email
    if cliente is None:                 # 3. they do not match: 401 with the WWW-Authenticate header
        raise HTTPException(status_code=401, detail="Incorrect email or password",
                            headers={"WWW-Authenticate": "Bearer"})
    return Token(access_token=crear_token(cliente.id), token_type="bearer")   # 4. it goes out as JSON
```

`headers=` is how an endpoint adds headers to an error response: the `WWW-Authenticate: Bearer` header tells the client what kind of credential the API expects, and the standard requires it on a 401.

## bridge:typescript

In DevTools, under **Response Headers**, you see the ones the server set; under **Request Headers**, those of your request. The `Content-Type` of the request depends on what you pass as `body` to `fetch`: with a text, such as `JSON.stringify(datos)`, it sends `text/plain;charset=UTF-8` if you say nothing else, so for JSON you have to set `"Content-Type": "application/json"`. The difference that confuses people most: with `body: new URLSearchParams({ username, password })`, `fetch` sends `application/x-www-form-urlencoded` on its own, exactly what the store's login expects.

## interview

`Content-Type` says the format of the body that goes in the message; `Accept` says which formats the client wants to receive, and if the server has none it can respond 406 or send the one it has. `Authorization` carries the credentials, normally a Bearer token, and the 401 that asks for them carries `WWW-Authenticate`. `Cache-Control` and `ETag` control the cache. `Location` says where the created resource ended up in a 201. Content negotiation is the mechanism by which the server chooses what to send according to `Accept`, and in that case it responds with `Vary` so that caches keep one copy for each value.

## myths

- **"`Content-Type` and `Accept` are the same."** `Content-Type` describes the body that goes in that message, whether request or response. `Accept` only goes in the request and says what the client wants to receive. The store's login receives a form and responds JSON.
- **"If I ask for XML, the server gives me XML or an error."** It can also ignore `Accept` and send what it has, like the store, which responds JSON. That is why the client looks at the `Content-Type` of the response before reading it.
- **"`Location` in a 201 is optional."** Without it, the standard says the created resource is the one at the address of the request: after `POST /v1/pedidos`, it would be the list of orders and not the new order. That is why the store responds `Location: /v1/pedidos/1093` ([[codigos-de-estado]]).

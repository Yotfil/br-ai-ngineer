---
title: CORS and the OPTIONS preflight
summary: CORS is the mechanism by which the server tells the browser which other origins can read its responses.
concepts:
  cors-concepto:
    name: CORS
    aliases: []
  preflight:
    name: preflight
    aliases: []
  origen:
    name: origin
    aliases:
      - origen
---

## definition

An **origin** is the combination of scheme, domain and port of an address: `https://app.tienda.co` and `https://api.tienda.co` are different origins, because the domain changes. For security, the browser does not let a page's JavaScript read the responses of another origin. **CORS** (*Cross-Origin Resource Sharing*) is the mechanism by which the server tells the browser which other origins can read them, with the `Access-Control-Allow-*` headers.

Before some requests, the browser first asks whether it can send them: that is the **preflight**, an `OPTIONS` request that it launches on its own.

## analogy

A building with a doorman (the browser). If you arrive from another tower (another origin) with a big package, the doorman first calls the apartment: "Does it accept packages from tower B?" (the preflight), and only lets you go up if the resident (the server) says yes. With a short visit he does not call, but he only lets you see the resident's answer if the resident said they accept visits from your tower (`Access-Control-Allow-Origin`).

## problem

Without that browser rule, any page you visit could ask another site for your data, with your cookies, and read it. Without CORS in the API, the store's frontend, which lives at `https://app.tienda.co`, could not read a single response from `https://api.tienda.co`. And badly configured, for example accepting any origin together with cookies, the protection disappears.

## code:wire

### Moment 1. The preflight: the browser asks before creating an order

```http
OPTIONS /v1/pedidos HTTP/1.1
Host: api.tienda.co
Origin: https://app.tienda.co                       # where the page comes from
Access-Control-Request-Method: POST                 # which method it wants to use
Access-Control-Request-Headers: authorization, content-type   # and with which headers

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.tienda.co
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE
Access-Control-Allow-Headers: Accept, Accept-Language, Authorization, Content-Language, Content-Type, Idempotency-Key
Access-Control-Max-Age: 600                         # it can reuse this response for 600 seconds
Content-Type: text/plain; charset=utf-8

OK
```

The browser sends it on its own, before the `POST`, because the request carries `Authorization` and a `Content-Type: application/json`, which are not among what is sent without asking. The store's CORS middleware answers it, without reaching the endpoint: 200 and the text `OK`. During the 600 seconds of `Access-Control-Max-Age`, the browser does not ask again for that request. The response is trimmed: it also carries a long `Vary` header.

### Moment 2. The real request

```http
POST /v1/pedidos HTTP/1.1
Host: api.tienda.co
Origin: https://app.tienda.co
Authorization: Bearer <Ana's token>
Content-Type: application/json

{"lineas":[{"producto_id":42,"cantidad":2}]}

HTTP/1.1 201 Created
Location: /v1/pedidos/1093
Access-Control-Allow-Origin: https://app.tienda.co  # this page can read the response
Vary: Origin                                         # the response depends on the origin
```

It is the order from [[codigos-de-estado]], now from the frontend. With `Access-Control-Allow-Origin` equal to its origin, the browser lets the page read the response. `Vary: Origin` warns a cache that this header changes depending on who asks ([[cabeceras]]). The response is trimmed: the new order goes in the body, which is not shown here.

### Moment 3. From another origin: the server responds, the browser does not let it be read

```http
OPTIONS /v1/pedidos HTTP/1.1
Host: api.tienda.co
Origin: https://otra-tienda.example
Access-Control-Request-Method: POST
Access-Control-Request-Headers: authorization, content-type

HTTP/1.1 400 Bad Request                             # without Access-Control-Allow-Origin
Content-Type: text/plain; charset=utf-8

Disallowed CORS origin
```

The middleware rejects the preflight with 400, and the browser no longer sends the `POST`. The response is trimmed: it also carries the other headers from moment 1, except `Access-Control-Allow-Origin`.

```http
GET /v1/productos/42 HTTP/1.1
Host: api.tienda.co
Origin: https://otra-tienda.example

HTTP/1.1 200 OK                                      # without Access-Control-Allow-Origin
Content-Type: application/json

{"id":42,"nombre":"café","precio":38000}
```

A `GET` with no custom headers has no preflight: it arrives, and the store responds 200 with the product. But without `Access-Control-Allow-Origin`, the browser does not let the page read the response; your code only receives an error with no details, and the reason appears in the console. The server responded: the one that blocks is the browser.

## code:server

In the store, everything above is done by this middleware in `app/main.py`, the one from [[middleware-y-cors]].

```python
# app/main.py
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings     # cors_origins: the frontend and the development one

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,   # 1. to these it returns Access-Control-Allow-Origin
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],             # 2. the store's
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],  # 3. the frontend's
)
```

`settings.cors_origins` is `["https://app.tienda.co", "http://localhost:4200"]`. It has no `allow_credentials`, the option that allows sending cookies to another origin, because the store's token travels in `Authorization`. `Accept`, `Accept-Language`, `Content-Language` and `Content-Type` are always accepted: that is why they appear in moment 1 without being in the list. And `max_age` is not written: 600 is its default value.

## bad

```http
Origin: https://sitio-malo.example

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://sitio-malo.example   # returns whatever origin arrives
Access-Control-Allow-Credentials: true                   # and allows sending the cookies
```

Returning the origin that arrives is the same as allowing them all. With `Access-Control-Allow-Credentials: true`, any page can call the API with the cookies of whoever visits it and read their data.

## good

```http
Origin: https://app.tienda.co

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.tienda.co        # only if it is in the list
Vary: Origin
```

The API compares the origin with a list of known origins and only returns `Access-Control-Allow-Origin` to those.

## bridge:typescript

The CORS error you see in the console does not mean your request did not arrive: in moment 3, the store responded 200 and the browser hid the response. Your `fetch` only receives an error with no details; the why is in the console. With curl or Postman you never see it, because CORS is applied by the browser. And a proxy on the development server "fixes" it because the request leaves from the same origin as the page, not because anything changes in the API.

## interview

An origin is the scheme, the domain and the port, and the browser does not let a page read responses from another origin. CORS is the way the server authorizes specific origins, with `Access-Control-Allow-Origin`. If the request uses a method or a header that is not in a short list, such as `Authorization` or a JSON `Content-Type`, the browser first sends an `OPTIONS` preflight with the method and the headers it wants to use, and the server responds with what it allows. It protects the browser's user, so that another page does not read their data, but it does not protect the API from curl or from another server, so it does not replace authentication. In FastAPI I configure it with `CORSMiddleware` and an explicit list of origins.

## myths

- **"CORS protects my API."** It protects the browser's user: it prevents another page from reading their responses. A request from curl or from another server does not go through that rule, and in moment 3 the store responded all the same. What protects the API is authentication.
- **"The CORS error is fixed in the frontend."** The browser decides with the headers the server sends, so it is fixed in the API, with `allow_origins`. The development proxy does not fix it: it avoids it, because it makes the request leave from the same origin.
- **"Every request to another origin has a preflight."** Only the ones that go beyond the basics. A `GET`, `HEAD` or `POST` whose only custom headers are `Accept`, `Accept-Language`, `Content-Language` or a form or text `Content-Type` is sent directly; that is why the `GET` in moment 3 did not have one. With `Authorization` or with `Content-Type: application/json`, it does.

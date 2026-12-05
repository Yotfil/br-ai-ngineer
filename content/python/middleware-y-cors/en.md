---
title: Middleware and CORS in FastAPI
short: Middleware and CORS
summary: "A middleware wraps every endpoint: it sees each request and each response. CORSMiddleware says which origins can read the API."
concepts:
  middleware:
    name: middleware
    aliases: []
  cors-middleware:
    name: CORSMiddleware
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: What is the Express middleware equivalent of `await call_next(request)`?
        options:
          - "`req.clone()`"
          - "`next()`"
          - "`res.send()`"
          - "`app.use()`"
        answer: 1
        why: "Both pass the request to the next link in the chain: in Express, `next()` calls the next middleware, and in FastAPI, `call_next` takes it to the endpoint. `call_next` also returns the response to you, so you can change it before it goes out. `app.use()` registers a middleware, `res.send()` sends a response and `clone()` copies a `fetch` request."
---

## definition

A **middleware** is a function that runs on every request before it reaches its endpoint, and on every response before it goes out. It is for whatever applies to all of them equally: measuring times, writing logs or adding headers.

`CORSMiddleware` is FastAPI's middleware for CORS ([[cors-concepto]]), the browser rule that does not let a page read the response of an API from another *origin* (another combination of protocol, domain and port), unless the API allows it with some headers.

## analogy

The doorman of an office building. Everyone goes past him on the way in and on the way out (every request and every response), and the offices (the endpoints) do not have to do anything. `CORSMiddleware` is a doorman with the list of authorized companies (the origins): to their visitors he gives the pass (the CORS headers) that the browser requires to let them read the response.

## problem

Without a middleware, measuring the time of each response forces you to copy the same lines into every endpoint. And without CORS configured, the store's application, at `https://app.tienda.co`, cannot read the responses from `api.tienda.co`: the browser blocks them, even though the API answered correctly.

## code:example

### Step 1. A middleware runs before and after each endpoint

`@app.middleware("http")` registers a middleware. It receives the request (`request`) and `call_next`, a function that passes the request to the endpoint it belongs to and returns its response. What comes before `call_next` happens before the endpoint; what comes after, with the response already made. It is written with `async def`, because `call_next` is awaited with `await` ([[async-y-event-loop]]).

```python
from fastapi import FastAPI, Request

app = FastAPI()

@app.middleware("http")
async def avisar(request: Request, call_next):
    print("1. arrives", request.url.path)       # before the endpoint
    response = await call_next(request)         # 2. FastAPI runs the endpoint
    print("3. leaves", response.status_code)    # after, with the response already made
    return response

@app.get("/v1/productos")
def listar_productos():
    print("2. endpoint")
    return []
```

With `GET /v1/productos`, the console shows:

```text
1. arrives /v1/productos
2. endpoint
3. leaves 200
```

### Step 2. A middleware can change the response

The example in the FastAPI documentation measures how long each request takes and adds it to the response as a header, `X-Process-Time`. `time.perf_counter()` is a clock for measuring intervals, in seconds; the documentation prefers it to `time.time()` because it can be more precise.

```python
import time

@app.middleware("http")
async def medir_tiempo(request: Request, call_next):
    inicio = time.perf_counter()
    response = await call_next(request)                # the endpoint, and its response
    response.headers["X-Process-Time"] = str(time.perf_counter() - inicio)
    return response

# GET /v1/productos
# X-Process-Time: 0.0003672500606626272
```

The number changes on every request.

### Step 3. `CORSMiddleware` lets the frontend read the responses

When the page at `https://app.tienda.co` calls the API, the browser sends the `Origin` header with its origin. `CORSMiddleware` compares it with `allow_origins` and, if it is there, adds `Access-Control-Allow-Origin` to the response; without that header, the browser does not let the page read the response. `app.add_middleware` is the other way to add a middleware: it receives its class, `CORSMiddleware`, and its options.

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://app.tienda.co"],                   # who can read the responses
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],   # by default, only GET
    allow_headers=["Authorization", "Content-Type"],           # the ones the page can send
)
# GET /v1/productos   Origin: https://app.tienda.co
# Access-Control-Allow-Origin: https://app.tienda.co
```

`allow_headers` are the headers the page can send; besides those, `Accept`, `Accept-Language`, `Content-Language` and `Content-Type` are always accepted. Before a `POST` with the `Authorization` header, the browser asks whether it can send it with an `OPTIONS` request, the preliminary check ([[preflight]]). `CORSMiddleware` answers it itself, without reaching the endpoint: 200 if the origin is in the list and 400 with "Disallowed CORS origin" if not. To a normal request from an origin that is not there, the API answers just the same, but without `Access-Control-Allow-Origin`, and the browser does not let the page read the response.

### Step 4. In the project: the two middlewares in `app/main.py`

FastAPI passes every request through these two middlewares before it reaches the routers. `settings.cors_origins` is `["https://app.tienda.co", "http://localhost:4200"]`: the store's frontend and the one used in development.

```python
# app/main.py
import time

from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings   # taken for granted: cors_origins

@app.middleware("http")                 # app: the FastAPI() one, created earlier in this file
async def medir_tiempo(request: Request, call_next):
    inicio = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(time.perf_counter() - inicio)
    return response
```

```python
# app/main.py (continued)
app.add_middleware(                     # added afterwards: it ends up outside medir_tiempo
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],                # the store's ones
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],   # the frontend's
)
```

The methods are those of the store's routes, and the headers are the ones its frontend sends, including `Idempotency-Key`, the payment one. It has no `allow_credentials`, the option that lets the browser send cookies to another origin (by default it is `False`), because the store's token travels in the `Authorization` header, not in a cookie. The order matters: the FastAPI documentation says that the last middleware added is the outermost one, the one that receives the request first and delivers the response last. That is why CORS goes last: its headers also reach the endpoints' error responses, like a 404, and it answers `OPTIONS` requests without going through `medir_tiempo`. `X-Process-Time` is a custom header: a browser from another origin can only read it if it is added to `expose_headers`, and the store does not expose it.

## bad

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # any origin...
    allow_credentials=True,       # ...and with the cookies of whoever is browsing
)
```

With this combination, the response returns as allowed whatever origin arrives, along with `Access-Control-Allow-Credentials: true`: any page can make requests with your customers' cookies and read the responses. The FastAPI documentation says that neither `allow_origins`, nor `allow_methods`, nor `allow_headers` can be `["*"]` if `allow_credentials` is `True`.

## good

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,   # the store's frontend and the development one
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)
```

An explicit list of origins, methods and headers, without `allow_credentials`, because the store does not use cookies.

## bridge:typescript

A FastAPI middleware is like an Express one. In Express you register it with `app.use()`, it receives `(req, res, next)` and calls `next()` to pass the request to the next middleware; here, `await call_next(request)` plays that role. The difference that confuses the most: `call_next` returns the response to you, so you can change it before it goes out, as `medir_tiempo` does; in Express, whoever responds calls `res.send()`, which sends the response. `clone()`, on the other hand, is the method of the `fetch` `Request` that creates a copy of the request. And the CORS error you used to see in the browser console gets fixed here, in the API, not in the frontend.

## interview

A middleware wraps every endpoint: it receives the request, passes it on with `call_next` and can change the response; I use it for whatever applies to all of them equally, like measuring times or adding headers. CORS is a browser rule: with `CORSMiddleware` I say which origins can read the responses, with an explicit list and no `*`, and which methods and headers I accept; the preliminary `OPTIONS` requests are answered by it. I do not use `allow_credentials` if the token travels in `Authorization` and not in a cookie. And I add it last, so that it is the outermost one and its headers also go in the responses of the other middlewares.

## myths

- **"CORS protects my API."** Browsers enforce it, and it only protects whoever is browsing: it keeps another page from reading their data. A program that is not a browser, like `curl`, calls the API and reads the response without looking at those headers. The API is protected by authentication ([[autenticacion-en-fastapi]]).
- **"The order in which I add the middlewares does not matter."** The last one added is the outermost. If a middleware responds on its own, without calling `call_next`, and is outside CORS, its response does not go through CORS and goes out without `Access-Control-Allow-Origin`: the browser does not let it be read. With CORS last, the same response does carry its headers.
- **"With CORS configured, all responses carry its headers."** The endpoints' ones and those of the middlewares that CORS wraps, yes. But when nobody catches an error, the 500 is sent by `ServerErrorMiddleware`, a layer of Starlette, the library FastAPI is built on, which always sits outside all the other middlewares: that 500 goes out without the CORS headers, and the browser shows a CORS error instead of the 500.

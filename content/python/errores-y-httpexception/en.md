---
title: Error handling and HTTPException
short: HTTPException
summary: "raise HTTPException(code, detail) stops the endpoint and FastAPI responds with that code and {\"detail\": ...}. What nobody catches gives 500."
concepts:
  httpexception:
    name: HTTPException
    aliases: []
  exception-handler:
    name: exception handler
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: What does the client get with `raise HTTPException(404, "Order not found")`?
        options:
          - 200 with null
          - '404 and `{"detail": "Order not found"}`'
          - '404 and `{"error": "Order not found"}`'
          - "500"
        answer: 1
        why: "FastAPI catches the exception and builds the response from its two pieces of data: the code goes in the status and the text goes in the JSON, always under the `detail` key. There is no 200 because the `raise` cut the function short before it returned anything."
  - type: choice
    prompt: Which status code does it return?
    items:
      - q: An endpoint divides by zero and nobody catches the exception.
        options:
          - "400"
          - "422"
          - "500"
          - "503"
        answer: 2
        why: "Dividing by zero raises `ZeroDivisionError`, which is not an `HTTPException`. Since nobody catches it, FastAPI has no code to give it and responds 500: it was the server that failed, not the request."
---

## definition

`HTTPException` is FastAPI's exception for responding with an error. `raise HTTPException(status_code=404, detail="Order not found")` cuts the function short, and FastAPI responds with that code and the JSON `{"detail": "Order not found"}`. It is raised with `raise`, like any Python exception ([[excepciones]]).

An **exception handler** is a function you register with `@app.exception_handler(...)` for a type of exception: when one of that type comes out of the endpoint, FastAPI calls it so that it builds the response.

## analogy

A waiter (your endpoint) whom you ask for a dish that is not on the menu. The right thing is for them to tell you "that dish does not exist" (a 404 with its `detail`), not to bring you an empty plate as if everything were fine (a 200 with `null`). If something nobody foresaw happens in the kitchen, like the oven breaking, the restaurant only tells you "there was a problem" (a 500), without telling you what happened inside. And if you order five coffees and only two are left, the kitchen just says "we're short on coffee" without worrying about how to tell you (`StockInsuficiente`), and it is the floor manager, the same one for every table, who explains it to you (the handler that responds 409).

## problem

If an endpoint answers its errors as a normal response, for example `{"error": "Order not found"}` with a 200, the frontend thinks everything went well and the monitoring counts it as a success. And if an unexpected error slips out, the client receives a 500 that does not tell it what happened: you will only know it if you look at the error in the server's terminal.

## code:example

### Step 1. `raise HTTPException` responds with an error code

`HTTPException` is imported from `fastapi` and takes the status code ([[codigos-de-estado]]) and a `detail`, the text that explains to the client what happened. Here a dictionary stands in for the database.

```python
from fastapi import FastAPI, HTTPException

app = FastAPI()
PEDIDOS = {1201: {"id": 1201}}           # instead of the database

@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    if id not in PEDIDOS:                # it does not exist: cut short here
        raise HTTPException(status_code=404, detail="Order not found")
    return PEDIDOS[id]                   # it only gets here if it exists

# GET /v1/pedidos/1201  →  200 {"id":1201}
# GET /v1/pedidos/7     →  404 {"detail":"Order not found"}
```

The code and the text can also be passed in that order, without their names: `HTTPException(404, "Order not found")` does the same. And `detail` does not have to be a string: anything that can be converted to JSON works, like a dictionary or a list.

### Step 2. It is raised with `raise`, so it also works from another function

`HTTPException` is a normal Python exception with the data of the response, so it is not returned: it is raised. That is why it also works from a helper function: the `raise` leaves it and the endpoint at the same time, and the rest of the endpoint is no longer run.

```python
def buscar_pedido(id: int) -> dict:      # a helper function, outside the endpoint
    if id not in PEDIDOS:
        raise HTTPException(status_code=404, detail="Order not found")
    return PEDIDOS[id]

@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    pedido = buscar_pedido(id)           # with 7, the raise inside cuts short here
    print("order found")                 # and this line is not run
    return pedido

# GET /v1/pedidos/7  →  404 {"detail":"Order not found"}
```

### Step 3. What nobody catches ends up as a 500

If an exception that is not an `HTTPException` comes out of the endpoint and nobody catches it, like a `KeyError` or a division by zero (`ZeroDivisionError`), FastAPI responds 500 with a single text: `Internal Server Error`. The client does not see what failed; the full error comes out in the terminal where the server runs.

```python
@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    pedido = buscar_pedido(id)
    return {"id": id, "total": pedido["total"]}   # the order has no "total": KeyError

# GET /v1/pedidos/1201  →  500 Internal Server Error
```

It is a 500, and not a 400 or a 422, which say that the client's request was wrong, nor a 503, which warns that the service cannot handle requests for now: it was your code that failed.

### Step 4. An error of the store's own, and a single place that turns it into a response

A rule of the store says that a line of an order cannot ask for more units of a product than there are. The function that checks it lives with the other business rules and raises an exception of its own, `StockInsuficiente`, which knows nothing about HTTP codes: it only keeps which product is short and how many units are left.

```python
# app/pedidos/service.py
from app.productos.models import Producto

class StockInsuficiente(Exception):          # a store error, with nothing about HTTP
    def __init__(self, producto_id: int, disponible: int):
        self.producto_id = producto_id       # which product is short
        self.disponible = disponible         # how many units are left

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # asks for more than there are
        raise StockInsuficiente(producto.id, producto.stock)
```

There are 2 units of `café` (product 42) left. If Ana orders 5, `comprobar_stock` raises `StockInsuficiente` with `producto_id` 42 and `disponible` 2. For that exception to reach the client as a response, a handler is registered in `app/main.py`:

```python
# app/main.py
from fastapi import Request
from fastapi.responses import JSONResponse

from app.pedidos.service import StockInsuficiente

@app.exception_handler(StockInsuficiente)    # app: the application, created earlier in this file
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return JSONResponse(
        status_code=409,
        content={"detail": f"Only {exc.disponible} units left of product {exc.producto_id}"},
    )
```

When a `StockInsuficiente` comes out of any endpoint, FastAPI calls this function with the request (`request`) and the exception (`exc`), and sends what it returns. `JSONResponse` is a JSON response with the code you choose: here, a 409, because the order's data follows the rules but clashes with what is in the warehouse. Ana receives 409 and `{"detail":"Only 2 units left of product 42"}`. This check is added to the `crear_pedido` of [[proyecto-crear-pedido]], which calls `comprobar_stock` once per line, before saving anything.

### Step 5. In the project: a customer's order, with 404 and 403

`router` is the `APIRouter` of the file, and `ClienteActual` and `SessionDep` are the dependencies from `app/deps.py` ([[inyeccion-con-depends]]): the customer making the request and an open database session.

```python
# app/pedidos/router.py
from fastapi import HTTPException

from app.deps import ClienteActual, SessionDep
from app.pedidos.models import Pedido

@router.get("/v1/pedidos/{id}")
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    pedido = session.get(Pedido, id)                     # None if it does not exist
    if pedido is None:                                   # 1. it does not exist: 404
        raise HTTPException(status_code=404, detail="Order not found")
    if pedido.cliente_id != cliente.id:                  # 2. it belongs to another customer: 403
        raise HTTPException(status_code=403, detail="Not your order")
    return pedido                                        # 3. it is theirs: 200
```

It is the store's `GET /v1/pedidos/{id}` endpoint, the same one that explains each code in [[codigos-de-estado]]. FastAPI calls it on every request; the first `raise` whose condition is met cuts the function short, and the client receives that code with its `detail`.

## bad

```python
@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    if id not in PEDIDOS:
        return {"error": "Order not found"}   # it goes out with 200, as if everything were fine
    return PEDIDOS[id]
```

The client receives a 200. For `fetch`, `response.ok` is `true` and the request was a success, so the frontend only finds out about the error if it looks at the body, and the monitoring counts it as a good response.

## good

```python
@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    if id not in PEDIDOS:
        raise HTTPException(status_code=404, detail="Order not found")
    return PEDIDOS[id]
```

With `raise`, the client receives a 404 with `{"detail": "Order not found"}`: `response.ok` is `false`, and the code already says what happened.

## bridge:typescript

In Express, an error you throw in a handler is caught by Express, and its default error handler responds with the code that it carries in `err.status`. For your own errors, Express lets you register an error-handling middleware, a function with four parameters, `(err, req, res, next)`, which plays the role of the exception handler. On the other side, in your frontend, `fetch` does not throw any error for a 404 or a 500: it returns a response with `response.ok` set to `false`, and the reason is in the `detail` field of the body. The difference that confuses most: in FastAPI the error is not returned with `return`, it is raised with `raise`, and even so the client receives a normal response, with its code.

## interview

For an error the client has to know about, I raise `HTTPException` with its code and a clear `detail`, for example 404 if the order does not exist or 403 if it belongs to another customer, and FastAPI responds with `{"detail": ...}`. It is raised with `raise`, not returned, and that is why it cuts the request short even when it comes out of a helper function. For business rules, the logic raises exceptions of its own, like `StockInsuficiente`, which know nothing about HTTP, and a single place, an exception handler registered in the app, turns them into responses, here a 409. What nobody catches ends up as a 500, with no details for the client. And I never answer an error with a 200: the code has to say what happened.

## myths

- **"`return HTTPException(...)` and `raise HTTPException(...)` are the same."** With `return`, FastAPI receives the object as if it were a normal result: it converts it to JSON with its data and responds 200, with `{"status_code":404,"detail":"Order not found","headers":null}` in the body. The code the client sees is the 200.
- **"If I do not catch an error, FastAPI tells the client what happened."** It responds 500 with only `Internal Server Error`, as in step 3. The detail, with the line that failed, goes to the server's terminal, which is where you look for it.
- **"`detail` can only be a string."** It can be any value that can be converted to JSON, like a dictionary or a list. The client receives it just the same, under the `detail` key.
- **"The endpoint has to catch the exception and call the handler."** The endpoint does not even name it. You register it once with `@app.exception_handler(StockInsuficiente)`, and FastAPI calls it every time that exception comes out of an endpoint, also when a helper function like `comprobar_stock` raises it.

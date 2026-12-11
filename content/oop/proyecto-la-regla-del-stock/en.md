---
title: "Project: the stock rule, piece by piece"
summary: The stock rule from request to response, and which piece knows what; adding another rule touches none of the existing ones.
---

## context

We are going to follow a business rule from end to end: when Ana creates an order with `POST /v1/pedidos`, the store checks that there are enough units of each product and, if there are not, responds 409. What matters is which piece knows what: who receives the data, who decides, who raises the error and who responds. The store is built with functions and modules, not classes, and even so the ideas of this group show in it: composition, dependency injection, low coupling and a single reason to change per piece. You will see five files: `app/pedidos/schemas.py`, `app/pedidos/router.py`, `app/pedidos/service.py`, `app/main.py` and `app/clientes/service.py`.

## walkthrough

### Part 1. An order that arrives has lines

```python
# app/pedidos/schemas.py
from pydantic import BaseModel, Field

class LineaCrear(BaseModel):
    producto_id: int
    cantidad: int = Field(gt=0)                      # 0 units makes no sense: it is rejected on its own

class PedidoCrear(BaseModel):                        # what the customer sends
    lineas: list[LineaCrear] = Field(min_length=1)   # at least one product
```

`PedidoCrear` has a list of `LineaCrear`: an order has lines, it does not inherit from them ([[composicion-vs-herencia]]). FastAPI compares what the customer sends with these models before running the endpoint, and a quantity of 0 never reaches the stock rule ([[modelos-y-response-model]]).

### Part 2. The endpoint receives what it needs and calls the rule

```python
# app/pedidos/router.py
@router.post("/v1/pedidos", status_code=201, response_model=PedidoPublico)
def crear_pedido(datos: PedidoCrear, cliente: ClienteActual, session: SessionDep, response: Response):
    productos = buscar_productos(datos, session)              # 1. they all exist, or it already responded 404
    for linea, producto in zip(datos.lineas, productos):
        comprobar_stock(producto, linea.cantidad)             # the rule lives in the service
    pedido = Pedido(cliente_id=cliente.id, estado="pendiente")   # the model sets creado_en
    session.add(pedido)
    session.flush()                                           # 2. the database gives it an id, without saving yet
    for linea, producto in zip(datos.lineas, productos):
        session.add(LineaPedido(pedido_id=pedido.id, producto_id=producto.id,
                                cantidad=linea.cantidad,
                                precio_unitario=producto.precio))   # the price is copied from the product
    session.commit()                                          # 3. the order and its lines are saved together
    session.refresh(pedido)                                   # reads it again, now saved
    response.headers["Location"] = f"/v1/pedidos/{pedido.id}"   # 4. where the new order ended up
    return pedido                                             # 5. FastAPI turns it into PedidoPublico
```

`crear_pedido` does not open the session or look up the customer: it receives them in its parameters, `SessionDep` and `ClienteActual`, and FastAPI hands them over on each request ([[inyeccion-de-dependencias]], [[inyeccion-con-depends]]). Before creating the order it calls `comprobar_stock` once per line: if one asks for more than there is, the order never gets saved. It is the endpoint from [[proyecto-crear-pedido]] with the two lines of the rule that [[estructura-del-proyecto]] adds.

### Part 3. The rule decides and knows nothing about HTTP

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

`comprobar_stock` decides and raises an error of its own: it imports nothing from FastAPI and does not know what a 409 is. That is why it has low coupling with the web framework, and it can be tested by calling the function, without any request ([[acoplamiento-y-cohesion]]). The error is studied in [[errores-y-httpexception]].

### Part 4. A single place responds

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

The handler is the only piece that knows about HTTP: if Ana asks for 5 coffees and there are 2 left, it responds 409 with `{"detail":"Only 2 units left of product 42"}`. Each piece has one reason to change: the model, what is sent; the endpoint, the route; the service, the rule; the handler, the response ([[solid]]). Since [[proyecto-api-completa]], this same handler responds in Problem Details format, the standard for the body of an error ([[errores-problem-details]]).

### Part 5. Another rule, without touching the existing ones

```python
# app/clientes/service.py
class EmailYaRegistrado(Exception):         # a store error, with nothing about HTTP
    pass

def guardar_cliente(session: Session, datos: ClienteCrear) -> Cliente:
    if buscar_por_email(session, datos.email) is not None:
        raise EmailYaRegistrado()           # app/main.py turns it into a 409
    cliente = Cliente(nombre=datos.nombre, email=datos.email,
                      password_hash=crear_hash(datos.password))   # never the password
    session.add(cliente)                    # 1. notes it down in the session
    session.commit()                        # 2. saves it: the database gives it an id
    session.refresh(cliente)                # 3. reads it again, now with its id
    return cliente
```

The store has a second rule just like it: an email is not registered twice ([[orm-y-sesiones]]). Adding it took only a new error class, which `guardar_cliente` raises, and a new handler in `app/main.py`, which responds 409 with "A customer with that email already exists"; `comprobar_stock` and its handler did not change. It is the open/closed principle: what is new is added with new code ([[solid]]).

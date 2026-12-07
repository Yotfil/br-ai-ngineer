---
title: "Project: orders with a database and login"
short: "Project: DB and login"
summary: "The tables, the migration, the login, the dependency that identifies the customer, CORS and the payment with an idempotency key and email."
---

## context

We are going to see what it takes for only the owner of an order to be able to pay it: the tables, the login, the dependency that identifies the customer, CORS for the frontend and the payment. The store's application uses it, at `https://app.tienda.co`: Ana logs in with her email and her password, receives a token and pays her order 1201. If she repeats the payment with the same key, she is not charged twice, and the confirmation email reaches her after the response. You will see six parts from five files: `app/pedidos/models.py`, `app/clientes/router.py`, `app/core/security.py`, `app/main.py` and `app/pagos/router.py`.

## walkthrough

### Part 1. The order tables

```python
# app/pedidos/models.py
from datetime import UTC, datetime

from sqlmodel import Field, Relationship, SQLModel

def ahora() -> datetime:
    return datetime.now(UTC)

class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")   # whose order it is
    estado: str                                         # pendiente, pagado, enviado or cancelado
    creado_en: datetime = Field(default_factory=ahora)

    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")   # to add up the order

class LineaPedido(SQLModel, table=True):
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int                                # copied from the product when the order is created

    pedido: Pedido = Relationship(back_populates="lineas")
```

`cliente_id` is what makes it possible to know whether an order belongs to the person paying for it, and `Pedido.lineas`, to add up its lines ([[orm-y-sesiones]]). The other tables, `producto`, `cliente` and `pago`, are in the `models.py` of their own folder, and `Pago` has `clave_idempotencia`, a unique column. A single migration creates all five: `uv run alembic revision --autogenerate -m "crear las tablas"` and `uv run alembic upgrade head` ([[migraciones-con-alembic]]).

### Part 2. The login hands out the token

```python
# app/clientes/router.py (the login)
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm

from app.clientes.schemas import Token
from app.clientes.service import autenticar   # compares the password with its hash
from app.core.security import crear_token     # signs a JWT with the customer's id in sub
from app.deps import SessionDep

router = APIRouter()

@router.post("/v1/login", response_model=Token)
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep):
    cliente = autenticar(session, form.username, form.password)   # username carries the email
    if cliente is None:
        raise HTTPException(status_code=401, detail="Incorrect email or password",
                            headers={"WWW-Authenticate": "Bearer"})
    return Token(access_token=crear_token(cliente.id), token_type="bearer")
```

Ana sends her email, in the `username` field, and her password as a form, and receives a token that expires after 30 minutes. `autenticar`, from `app/clientes/service.py`, compares the password with its Argon2 hash, and if the email does not exist it takes the same time, thanks to the filler hash; all of this is explained in [[autenticacion-en-fastapi]].

### Part 3. The dependency that says who is making the request

```python
# app/core/security.py (oauth2_scheme and crear_token are higher up)
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from sqlmodel import Session

from app.clientes.models import Cliente
from app.core.config import settings   # taken as given: secret_key
from app.db import get_session

def get_cliente_actual(token: Annotated[str, Depends(oauth2_scheme)],
                       session: Annotated[Session, Depends(get_session)]) -> Cliente:
    error = HTTPException(status_code=401, detail="Invalid credentials",
                          headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
    except InvalidTokenError:          # signature that does not match, expired or malformed token
        raise error
    cliente = session.get(Cliente, int(payload["sub"]))
    if cliente is None:                # the token is valid, but that customer no longer exists
        raise error
    return cliente
```

`get_cliente_actual` reads the token from the `Authorization: Bearer` header, checks the signature and the date, and looks up the customer; if anything fails, it responds 401. `ClienteActual`, from `app/deps.py`, is this dependency with a short name, the same one [[proyecto-crear-pedido]] uses. Knowing who the customer is is authentication; deciding what they can do, authorization ([[autenticacion-autorizacion]]).

### Part 4. CORS for the store's frontend

```python
# app/main.py (the middlewares)
import time

from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings   # taken as given: cors_origins

@app.middleware("http")                 # app: the FastAPI() one, created earlier in this file
async def medir_tiempo(request: Request, call_next):
    inicio = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(time.perf_counter() - inicio)
    return response

app.add_middleware(                     # the last one: it ends up outside medir_tiempo
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)
```

The store's frontend lives on another origin, so the browser only lets it read the responses if the API sends the CORS headers ([[cors]]). `CORSMiddleware` adds them for the origins in `settings.cors_origins` and accepts `Idempotency-Key`, the payment's header; it is added last so that it wraps `medir_tiempo` ([[middleware-y-cors]]).

### Part 5. The payment: the same key, the same payment

```python
# app/pagos/router.py
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Header, HTTPException
from sqlmodel import select

from app.core.correo import enviar_confirmacion   # taken as given: sends the email
from app.deps import ClienteActual, SessionDep
from app.pagos.models import Pago
from app.pagos.schemas import PagoCrear, PagoPublico
from app.pagos.service import cobrar               # taken as given: the payment gateway
from app.pedidos.models import Pedido
from app.pedidos.service import calcular_total

router = APIRouter()

@router.post("/v1/pagos", status_code=201, response_model=PagoPublico)
def crear_pago(datos: PagoCrear, cliente: ClienteActual, session: SessionDep,
               tareas: BackgroundTasks,
               idempotency_key: Annotated[str | None, Header()] = None):
    if idempotency_key is not None:      # a key already used: the same payment, without charging again
        previo = session.exec(select(Pago).where(Pago.clave_idempotencia == idempotency_key)).first()
        if previo is not None:
            return previo
```

The customer sends only `pedido_id`, in `PagoCrear`. `Header()` reads the `Idempotency-Key` header: FastAPI turns the underscore in `idempotency_key` into a hyphen. If the key already has a payment, it returns it as it is; this is the minimal version, and what happens with the same key and a different order, or with two requests at the same time, is covered in [[idempotencia-en-la-practica]]. This version looks up the key before checking whose order it is, so it returns the payment to anyone who sends the key; that topic fixes it.

### Part 6. Charging only an order that is yours and pending, and confirming by email

```python
# app/pagos/router.py (continued: the rest of crear_pago)
    pedido = session.get(Pedido, datos.pedido_id)
    if pedido is None:
        raise HTTPException(status_code=404, detail="Order not found")
    if pedido.cliente_id != cliente.id:                  # you only pay for your own order...
        raise HTTPException(status_code=403, detail="Not your order")
    if pedido.estado != "pendiente":                      # ...and one that is still pending
        raise HTTPException(status_code=409, detail="The order is no longer pending")
    monto = calcular_total(pedido.lineas)                 # with the store's discount
    aprobado = cobrar(pedido.id, monto)
    pago = Pago(pedido_id=pedido.id, monto=monto,
                estado="aprobado" if aprobado else "rechazado",
                clave_idempotencia=idempotency_key)       # to recognize a retry
    session.add(pago)
    if aprobado:
        pedido.estado = "pagado"
    session.commit()                                      # the payment and the order, together
    session.refresh(pago)
    if aprobado:
        tareas.add_task(enviar_confirmacion, cliente.email, pedido.id)   # after the response
    return pago
```

It responds 404 if the order does not exist, 403 if it belongs to another customer and 409 if it is no longer pending. `calcular_total` works out the amount, with the store's discount ([[proyecto-total-del-pedido]]): Ana pays order 1201 and receives 201 with `{"id":501,"pedido_id":1201,"monto":63000,"estado":"aprobado"}`; a rejected payment also responds 201, with `estado` `rechazado`, and leaves the order as it was. The email is queued only if the charge was approved, and it goes out after the response ([[tareas-en-segundo-plano]]).

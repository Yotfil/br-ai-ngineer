---
title: "Proyecto: pedidos con base de datos y login"
short: "Proyecto: BD y login"
summary: "Las tablas, la migración, el login, la dependencia que identifica al cliente, CORS y el pago con clave de idempotencia y correo."
---

## context

Vamos a ver lo que hace falta para que solo el dueño de un pedido pueda pagarlo: las tablas, el login, la dependencia que identifica al cliente, CORS para el frontend y el pago. Lo usa la aplicación de la tienda, en `https://app.tienda.co`: Ana inicia sesión con su email y su contraseña, recibe un token y paga su pedido 1201. Si repite el pago con la misma clave, no se le cobra dos veces, y el correo de confirmación le llega después de la respuesta. Verás seis partes de cinco archivos: `app/pedidos/models.py`, `app/clientes/router.py`, `app/core/security.py`, `app/main.py` y `app/pagos/router.py`.

## walkthrough

### Parte 1. Las tablas de los pedidos

```python
# app/pedidos/models.py
from datetime import UTC, datetime

from sqlmodel import Field, Relationship, SQLModel

def ahora() -> datetime:
    return datetime.now(UTC)

class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")   # de quién es el pedido
    estado: str                                         # pendiente, pagado, enviado o cancelado
    creado_en: datetime = Field(default_factory=ahora)

    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")   # para sumar el pedido

class LineaPedido(SQLModel, table=True):
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int                                # copiado del producto al crear el pedido

    pedido: Pedido = Relationship(back_populates="lineas")
```

`cliente_id` es lo que permite saber si un pedido es de quien lo paga, y `Pedido.lineas`, sumar sus líneas ([[orm-y-sesiones]]). Las otras tablas, `producto`, `cliente` y `pago`, están en el `models.py` de su carpeta, y `Pago` lleva `clave_idempotencia`, una columna única. Las cinco las crea una sola migración: `uv run alembic revision --autogenerate -m "crear las tablas"` y `uv run alembic upgrade head` ([[migraciones-con-alembic]]).

### Parte 2. El login entrega el token

```python
# app/clientes/router.py (el login)
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm

from app.clientes.schemas import Token
from app.clientes.service import autenticar   # compara la contraseña con su hash
from app.core.security import crear_token     # firma un JWT con el id del cliente en sub
from app.deps import SessionDep

router = APIRouter()

@router.post("/v1/login", response_model=Token)
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep):
    cliente = autenticar(session, form.username, form.password)   # username trae el email
    if cliente is None:
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos",
                            headers={"WWW-Authenticate": "Bearer"})
    return Token(access_token=crear_token(cliente.id), token_type="bearer")
```

Ana envía su email, en el campo `username`, y su contraseña como un formulario, y recibe un token que vence a los 30 minutos. `autenticar`, de `app/clientes/service.py`, compara la contraseña con su hash de Argon2, y si el email no existe tarda lo mismo, gracias al hash de relleno; todo esto se explica en [[autenticacion-en-fastapi]].

### Parte 3. La dependencia que dice quién hace la petición

```python
# app/core/security.py (oauth2_scheme y crear_token van más arriba)
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from sqlmodel import Session

from app.clientes.models import Cliente
from app.core.config import settings   # se da por hecho: secret_key
from app.db import get_session

def get_cliente_actual(token: Annotated[str, Depends(oauth2_scheme)],
                       session: Annotated[Session, Depends(get_session)]) -> Cliente:
    error = HTTPException(status_code=401, detail="Credenciales inválidas",
                          headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
    except InvalidTokenError:          # firma que no coincide, token vencido o mal formado
        raise error
    cliente = session.get(Cliente, int(payload["sub"]))
    if cliente is None:                # el token vale, pero ese cliente ya no existe
        raise error
    return cliente
```

`get_cliente_actual` lee el token de la cabecera `Authorization: Bearer`, comprueba la firma y la fecha y busca al cliente; si algo falla, responde 401. `ClienteActual`, de `app/deps.py`, es esta dependencia con un nombre corto, el mismo que usa [[proyecto-crear-pedido]]. Saber quién es el cliente es autenticación; decidir qué puede hacer, autorización ([[autenticacion-autorizacion]]).

### Parte 4. CORS para el frontend de la tienda

```python
# app/main.py (los middlewares)
import time

from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings   # se da por hecho: cors_origins

@app.middleware("http")                 # app: la de FastAPI(), creada antes en este archivo
async def medir_tiempo(request: Request, call_next):
    inicio = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(time.perf_counter() - inicio)
    return response

app.add_middleware(                     # el último: queda por fuera de medir_tiempo
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)
```

El frontend de la tienda vive en otro origen, así que el navegador solo le deja leer las respuestas si la API envía las cabeceras de CORS ([[cors]]). `CORSMiddleware` las añade para los orígenes de `settings.cors_origins` y acepta `Idempotency-Key`, la cabecera del pago; se añade el último para envolver a `medir_tiempo` ([[middleware-y-cors]]).

### Parte 5. El pago: la misma clave, el mismo pago

```python
# app/pagos/router.py
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Header, HTTPException
from sqlmodel import select

from app.core.correo import enviar_confirmacion   # se da por hecho: envía el correo
from app.deps import ClienteActual, SessionDep
from app.pagos.models import Pago
from app.pagos.schemas import PagoCrear, PagoPublico
from app.pagos.service import cobrar               # se da por hecho: la pasarela de pagos
from app.pedidos.models import Pedido
from app.pedidos.service import calcular_total

router = APIRouter()

@router.post("/v1/pagos", status_code=201, response_model=PagoPublico)
def crear_pago(datos: PagoCrear, cliente: ClienteActual, session: SessionDep,
               tareas: BackgroundTasks,
               idempotency_key: Annotated[str | None, Header()] = None):
    if idempotency_key is not None:      # una clave ya usada: el mismo pago, sin cobrar otra vez
        previo = session.exec(select(Pago).where(Pago.clave_idempotencia == idempotency_key)).first()
        if previo is not None:
            return previo
```

El cliente envía solo `pedido_id`, en `PagoCrear`. `Header()` lee la cabecera `Idempotency-Key`: FastAPI cambia el guion bajo de `idempotency_key` por un guion. Si la clave ya tiene un pago, lo devuelve tal cual; es la versión mínima, y lo que pasa con la misma clave y otro pedido, o con dos peticiones a la vez, se ve en [[idempotencia-en-la-practica]]. Esta versión busca la clave antes de comprobar de quién es el pedido, así que devuelve el pago a cualquiera que envíe la clave; ese tema lo corrige.

### Parte 6. Cobrar solo un pedido propio y pendiente, y confirmar por correo

```python
# app/pagos/router.py (sigue: el resto de crear_pago)
    pedido = session.get(Pedido, datos.pedido_id)
    if pedido is None:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if pedido.cliente_id != cliente.id:                  # solo se paga un pedido propio...
        raise HTTPException(status_code=403, detail="No es tu pedido")
    if pedido.estado != "pendiente":                      # ...y que siga pendiente
        raise HTTPException(status_code=409, detail="El pedido ya no está pendiente")
    monto = calcular_total(pedido.lineas)                 # con el descuento de la tienda
    aprobado = cobrar(pedido.id, monto)
    pago = Pago(pedido_id=pedido.id, monto=monto,
                estado="aprobado" if aprobado else "rechazado",
                clave_idempotencia=idempotency_key)       # para reconocer un reintento
    session.add(pago)
    if aprobado:
        pedido.estado = "pagado"
    session.commit()                                      # el pago y el pedido, juntos
    session.refresh(pago)
    if aprobado:
        tareas.add_task(enviar_confirmacion, cliente.email, pedido.id)   # tras la respuesta
    return pago
```

Responde 404 si el pedido no existe, 403 si es de otro cliente y 409 si ya no está pendiente. El monto lo calcula `calcular_total`, con el descuento de la tienda ([[proyecto-total-del-pedido]]): Ana paga el pedido 1201 y recibe 201 con `{"id":501,"pedido_id":1201,"monto":63000,"estado":"aprobado"}`; un pago rechazado también responde 201, con `estado` `rechazado`, y deja el pedido como estaba. El correo se encola solo si el cobro se aprobó, y sale después de la respuesta ([[tareas-en-segundo-plano]]).

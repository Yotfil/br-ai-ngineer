---
title: "Proyecto: la regla del stock, pieza por pieza"
summary: La regla del stock de la petición a la respuesta, y qué pieza sabe qué; añadir otra regla no toca ninguna de las que ya hay.
---

## context

Vamos a seguir una regla de negocio de punta a punta: cuando Ana crea un pedido con `POST /v1/pedidos`, la tienda comprueba que haya unidades suficientes de cada producto y, si no las hay, responde 409. Lo que interesa es qué pieza sabe qué: quién recibe los datos, quién decide, quién lanza el error y quién responde. La tienda está hecha con funciones y módulos, no con clases, y aun así se ven en ella las ideas de este grupo: composición, inyección de dependencias, bajo acoplamiento y una sola razón para cambiar por pieza. Verás cinco archivos: `app/pedidos/schemas.py`, `app/pedidos/router.py`, `app/pedidos/service.py`, `app/main.py` y `app/clientes/service.py`.

## walkthrough

### Parte 1. Un pedido que llega tiene líneas

```python
# app/pedidos/schemas.py
from pydantic import BaseModel, Field

class LineaCrear(BaseModel):
    producto_id: int
    cantidad: int = Field(gt=0)                      # 0 unidades no tiene sentido: se rechaza solo

class PedidoCrear(BaseModel):                        # lo que envía el cliente
    lineas: list[LineaCrear] = Field(min_length=1)   # al menos un producto
```

`PedidoCrear` tiene una lista de `LineaCrear`: un pedido tiene líneas, no hereda de ellas ([[composicion-vs-herencia]]). FastAPI compara lo que envía el cliente con estos modelos antes de ejecutar el endpoint, y una cantidad de 0 ya no llega a la regla del stock ([[modelos-y-response-model]]).

### Parte 2. El endpoint recibe lo que necesita y llama a la regla

```python
# app/pedidos/router.py
@router.post("/v1/pedidos", status_code=201, response_model=PedidoPublico)
def crear_pedido(datos: PedidoCrear, cliente: ClienteActual, session: SessionDep, response: Response):
    productos = buscar_productos(datos, session)              # 1. todos existen, o ya respondió 404
    for linea, producto in zip(datos.lineas, productos):
        comprobar_stock(producto, linea.cantidad)             # la regla vive en el servicio
    pedido = Pedido(cliente_id=cliente.id, estado="pendiente")   # creado_en lo pone el modelo
    session.add(pedido)
    session.flush()                                           # 2. la base de datos le da un id, sin guardar aún
    for linea, producto in zip(datos.lineas, productos):
        session.add(LineaPedido(pedido_id=pedido.id, producto_id=producto.id,
                                cantidad=linea.cantidad,
                                precio_unitario=producto.precio))   # el precio se copia del producto
    session.commit()                                          # 3. el pedido y sus líneas se guardan juntos
    session.refresh(pedido)                                   # vuelve a leerlo, ya guardado
    response.headers["Location"] = f"/v1/pedidos/{pedido.id}"   # 4. dónde quedó el pedido nuevo
    return pedido                                             # 5. FastAPI lo convierte en PedidoPublico
```

`crear_pedido` no abre la sesión ni busca al cliente: los recibe en sus parámetros, `SessionDep` y `ClienteActual`, y FastAPI se los entrega en cada petición ([[inyeccion-de-dependencias]], [[inyeccion-con-depends]]). Antes de crear el pedido llama a `comprobar_stock` una vez por línea: si una pide más de lo que hay, el pedido no llega a guardarse. Es el endpoint de [[proyecto-crear-pedido]] con las dos líneas de la regla que añade [[estructura-del-proyecto]].

### Parte 3. La regla decide y no sabe nada de HTTP

```python
# app/pedidos/service.py
from app.productos.models import Producto

class StockInsuficiente(Exception):          # un error de la tienda, sin nada de HTTP
    def __init__(self, producto_id: int, disponible: int):
        self.producto_id = producto_id       # qué producto falta
        self.disponible = disponible         # cuántas unidades quedan

def comprobar_stock(producto: Producto, cantidad: int) -> None:
    if cantidad > producto.stock:            # pide más de las que hay
        raise StockInsuficiente(producto.id, producto.stock)
```

`comprobar_stock` decide y lanza un error propio: no importa nada de FastAPI ni sabe qué es un 409. Por eso tiene bajo acoplamiento con el framework web, y se puede probar llamando a la función, sin ninguna petición ([[acoplamiento-y-cohesion]]). El error se estudia en [[errores-y-httpexception]].

### Parte 4. Un solo lugar responde

```python
# app/main.py
from fastapi import Request
from fastapi.responses import JSONResponse

from app.pedidos.service import StockInsuficiente

@app.exception_handler(StockInsuficiente)    # app: la aplicación, creada más arriba en este archivo
def responder_stock_insuficiente(request: Request, exc: StockInsuficiente):
    return JSONResponse(
        status_code=409,
        content={"detail": f"Solo quedan {exc.disponible} unidades del producto {exc.producto_id}"},
    )
```

El manejador es la única pieza que sabe de HTTP: si Ana pide 5 cafés y quedan 2, responde 409 con `{"detail":"Solo quedan 2 unidades del producto 42"}`. Cada pieza tiene una razón para cambiar: el modelo, lo que se envía; el endpoint, la ruta; el servicio, la regla; el manejador, la respuesta ([[solid]]). Desde [[proyecto-api-completa]], este mismo manejador responde en formato Problem Details, el estándar para el cuerpo de un error ([[errores-problem-details]]).

### Parte 5. Otra regla, sin tocar las que ya hay

```python
# app/clientes/service.py
class EmailYaRegistrado(Exception):         # un error de la tienda, sin nada de HTTP
    pass

def guardar_cliente(session: Session, datos: ClienteCrear) -> Cliente:
    if buscar_por_email(session, datos.email) is not None:
        raise EmailYaRegistrado()           # app/main.py lo convierte en un 409
    cliente = Cliente(nombre=datos.nombre, email=datos.email,
                      password_hash=crear_hash(datos.password))   # nunca la contraseña
    session.add(cliente)                    # 1. lo apunta en la sesión
    session.commit()                        # 2. lo guarda: la base de datos le da un id
    session.refresh(cliente)                # 3. lo vuelve a leer, ya con su id
    return cliente
```

La tienda tiene una segunda regla igual: un email no se registra dos veces ([[orm-y-sesiones]]). Para añadirla bastó una clase de error nueva, que lanza `guardar_cliente`, y un manejador nuevo en `app/main.py`, que responde 409 con "Ya existe un cliente con ese email"; `comprobar_stock` y su manejador no cambiaron. Es el principio abierto/cerrado: lo nuevo se añade con código nuevo ([[solid]]).

---
title: "Proyecto: las clases de la tienda"
summary: Las clases que la tienda ya tiene, de sus tablas a su configuración, y qué idea de la POO se ve en cada una.
---

## context

Vamos a ver las clases que la tienda ya tiene y para qué usa cada una. La tienda está hecha con funciones y módulos: sus reglas de negocio, como comprobar el stock o cobrar un pago, son funciones, no métodos de una clase. Aun así hay objetos por todas partes: cada tabla es una clase, los datos que entran y salen se describen con clases, y sus errores y su configuración también lo son. Verás cinco archivos: `app/productos/models.py`, `app/clientes/schemas.py`, `app/pedidos/service.py`, `app/core/config.py` y un trozo de `app/pagos/router.py`.

## walkthrough

### Parte 1. Una tabla es una clase, y cada fila, un objeto

```python
# app/productos/models.py
from sqlmodel import Field, SQLModel

class Producto(SQLModel, table=True):      # table=True: además de un modelo, es una tabla
    id: int | None = Field(default=None, primary_key=True)   # None hasta que se guarda
    nombre: str
    precio: int
    stock: int
```

`Producto` es una clase que además describe la tabla `producto` ([[orm-y-sesiones]]). Cada producto de la tienda, el café o la taza, es un objeto de esta clase con sus propios datos, como cada carrito de [[clases-y-objetos]]: cuando la tienda lee un producto con `session.get(Producto, ...)`, al crear un pedido, recibe uno de esos objetos.

### Parte 2. Los modelos de clientes heredan los campos comunes

```python
# app/clientes/schemas.py
from pydantic import BaseModel, EmailStr, Field

class ClienteBase(BaseModel):               # lo que comparten la entrada y la salida
    nombre: str = Field(min_length=2)
    email: EmailStr

class ClienteCrear(ClienteBase):            # hereda nombre y email, y añade la contraseña
    password: str = Field(min_length=8)

class ClientePublico(ClienteBase):          # hereda nombre y email, y añade el id
    id: int
```

`ClienteCrear` es lo que envía quien se registra, y `ClientePublico`, lo que la API devuelve de un cliente ([[modelos-y-response-model]]). Las dos son hijas de `ClienteBase` y heredan sus campos, `nombre` y `email`, y la herencia empieza más arriba: `ClienteBase` es hija de `BaseModel`, de Pydantic ([[herencia]]).

### Parte 3. Un error propio: una clase con su `__init__` que hereda de `Exception`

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

`StockInsuficiente` es una clase propia: su `__init__` guarda en el objeto qué producto falta y cuántas unidades quedan ([[clases-y-objetos]]). Hereda de `Exception`, y por eso se puede lanzar con `raise` ([[herencia]]). La regla del stock, en cambio, es una función, `comprobar_stock`, y no un método de `Producto`: así está hecha la tienda ([[errores-y-httpexception]]).

### Parte 4. La configuración: un atributo de la clase y los datos de cada objeto

```python
# app/core/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")   # además del entorno, lee este archivo

    database_url: str
    secret_key: str
    token_minutos: int = 30
    cors_origins: list[str]       # en el .env, una lista en JSON: con corchetes y comillas
```

`model_config` es un atributo de la clase: dice cómo leen la configuración todos los objetos `Settings`, y vive en la clase, no en cada objeto. Los campos, como `database_url`, son en cambio datos de cada objeto: debajo de la clase, en el mismo archivo, `settings = Settings()` crea al arrancar el objeto que importan los demás archivos, y ese objeto guarda los valores que leyó de las variables de entorno ([[atributos-y-metodos-de-clase]]). Cómo los lee se explica en [[estructura-del-proyecto]].

### Parte 5. Cobrar sin ver cómo, y guardar un objeto de otra clase con la misma llamada

```python
# app/pagos/router.py (dentro de crear_pago)
    monto = calcular_total(pedido.lineas)                 # con el descuento de la tienda
    aprobado = cobrar(pedido.id, monto)
    pago = Pago(pedido_id=pedido.id, monto=monto,
                estado="aprobado" if aprobado else "rechazado",
                clave_idempotencia=idempotency_key)       # para reconocer un reintento
    session.add(pago)
```

El endpoint de pago llama a `cobrar` y usa lo que devuelve sin saber qué pasarela hay detrás ni cómo se habla con ella ([[encapsulamiento-y-abstraccion]]). Después crea un objeto `Pago` con sus datos y lo apunta con `session.add`, la misma llamada con la que `guardar_cliente` apunta un `Cliente`: la sesión no pregunta de qué clase es el objeto, porque cada clase de tabla lleva su propia descripción de la tabla y sus columnas ([[polimorfismo]]). El endpoint completo está en [[proyecto-pedidos-con-login]].

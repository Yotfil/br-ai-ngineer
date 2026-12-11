---
title: "Project: the store's classes"
summary: The classes the store already has, from its tables to its configuration, and which OOP idea shows in each one.
---

## context

We are going to look at the classes the store already has and what each one is used for. The store is built with functions and modules: its business rules, such as checking the stock or charging a payment, are functions, not methods of a class. Even so, there are objects everywhere: each table is a class, the data that comes in and goes out is described with classes, and its errors and its configuration are classes too. You will see five files: `app/productos/models.py`, `app/clientes/schemas.py`, `app/pedidos/service.py`, `app/core/config.py` and a piece of `app/pagos/router.py`.

## walkthrough

### Part 1. A table is a class, and each row, an object

```python
# app/productos/models.py
from sqlmodel import Field, SQLModel

class Producto(SQLModel, table=True):      # table=True: besides a model, it is a table
    id: int | None = Field(default=None, primary_key=True)   # None until it is saved
    nombre: str
    precio: int
    stock: int
```

`Producto` is a class that also describes the `producto` table ([[orm-y-sesiones]]). Each product in the store, the coffee or the mug, is an object of this class with its own data, like each cart in [[clases-y-objetos]]: when the store reads a product with `session.get(Producto, ...)`, when creating an order, it receives one of those objects.

### Part 2. The customer models inherit the common fields

```python
# app/clientes/schemas.py
from pydantic import BaseModel, EmailStr, Field

class ClienteBase(BaseModel):               # what the input and the output share
    nombre: str = Field(min_length=2)
    email: EmailStr

class ClienteCrear(ClienteBase):            # inherits nombre and email, and adds the password
    password: str = Field(min_length=8)

class ClientePublico(ClienteBase):          # inherits nombre and email, and adds the id
    id: int
```

`ClienteCrear` is what the person signing up sends, and `ClientePublico` is what the API returns for a customer ([[modelos-y-response-model]]). Both are children of `ClienteBase` and inherit its fields, `nombre` and `email`, and the inheritance starts higher up: `ClienteBase` is a child of Pydantic's `BaseModel` ([[herencia]]).

### Part 3. An error of our own: a class with its `__init__` that inherits from `Exception`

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

`StockInsuficiente` is a class of our own: its `__init__` keeps in the object which product is short and how many units are left ([[clases-y-objetos]]). It inherits from `Exception`, and that is why it can be raised with `raise` ([[herencia]]). The stock rule, on the other hand, is a function, `comprobar_stock`, and not a method of `Producto`: that is how the store is built ([[errores-y-httpexception]]).

### Part 4. The configuration: an attribute of the class and the data of each object

```python
# app/core/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")   # besides the environment, it reads this file

    database_url: str
    secret_key: str
    token_minutos: int = 30
    cors_origins: list[str]       # in the .env, a JSON list: with brackets and quotes
```

`model_config` is an attribute of the class: it says how all the `Settings` objects read the configuration, and it lives in the class, not in each object. The fields, such as `database_url`, are instead the data of each object: below the class, in the same file, `settings = Settings()` creates at startup the object that the other files import, and that object keeps the values it read from the environment variables ([[atributos-y-metodos-de-clase]]). How it reads them is explained in [[estructura-del-proyecto]].

### Part 5. Charging without seeing how, and saving an object of another class with the same call

```python
# app/pagos/router.py (inside crear_pago)
    monto = calcular_total(pedido.lineas)                 # with the store's discount
    aprobado = cobrar(pedido.id, monto)
    pago = Pago(pedido_id=pedido.id, monto=monto,
                estado="aprobado" if aprobado else "rechazado",
                clave_idempotencia=idempotency_key)       # to recognize a retry
    session.add(pago)
```

The payment endpoint calls `cobrar` and uses what it returns without knowing which payment gateway is behind it or how it is talked to ([[encapsulamiento-y-abstraccion]]). Then it creates a `Pago` object with its data and notes it down with `session.add`, the same call with which `guardar_cliente` notes down a `Cliente`: the session does not ask which class the object is, because each table class carries its own description of the table and its columns ([[polimorfismo]]). The full endpoint is in [[proyecto-pedidos-con-login]].

---
title: "Database: ORM, SQLModel and sessions"
short: ORM and sessions
summary: "An ORM lets you use tables as classes. SQLModel joins SQLAlchemy and Pydantic, and the session saves changes when you commit."
concepts:
  orm:
    name: ORM
    aliases: []
  sqlalchemy:
    name: SQLAlchemy
    aliases: []
  sqlmodel:
    name: SQLModel
    aliases: []
  session-orm:
    name: Session
    aliases:
      - sesión de base de datos
      - database session
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You did `session.add(producto)` and responded 201, but the product does not show up in the database. What was missing?
        options:
          - refresh()
          - commit()
          - flush()
          - close()
        answer: 1
        why: "`add` only notes the product down in the session. What saves it is `commit`: without it, when the session closes the transaction is undone, even though the endpoint has already responded. `flush` sends it without confirming it, `refresh` reads it again and `close` closes the session."
---

## definition

An **ORM** (*object-relational mapper*) lets you use the tables of a database as Python classes: each class is a table, each object is a row and each attribute is a column. **SQLAlchemy** is the most widely used database library in Python. **SQLModel**, from the same author as FastAPI, is built on top of SQLAlchemy and Pydantic: one class is both a table and a Pydantic model.

The **session** (`Session`) is the object you use to read rows and note down changes. Nothing is saved in the database until you call `commit`.

## analogy

A shopping cart. You put products in the cart (`session.add`), but nothing is charged until you go through the checkout (`session.commit`). If you leave the store without paying (the session closes without `commit`), the cart is emptied and you bought nothing.

## problem

Without an ORM, every query is a piece of SQL text, and it is easy to put into that text what the user typed: that is how SQL injection is born ([[inyeccion-sql]]). With the ORM used badly, another problem appears: a page that lists 100 orders and reads the lines of each one makes 101 queries to the database.

## code:example

### Step 1. A class with `table=True` is a table

A class that inherits from `SQLModel` is a Pydantic model ([[dataclasses-y-pydantic]]). With `table=True`, it also describes a table: each field is a column. `Field(primary_key=True)` marks the primary key, the column that identifies each row; it is `None` until the database assigns it a number. `Field(unique=True)` asks the database not to accept two rows with the same value in that column. SQLModel is added to the project with `uv add sqlmodel`.

```python
from sqlmodel import Field, SQLModel

class Producto(SQLModel, table=True):      # table=True: besides a model, it is a table
    id: int | None = Field(default=None, primary_key=True)   # None until it is saved
    nombre: str
    precio: int
    stock: int

class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    email: str = Field(unique=True)        # the database rejects a repeated email
    password_hash: str
```

These are two tables of the store: they live in `app/productos/models.py` and in `app/clientes/models.py`.

### Step 2. The engine knows how to connect, and `create_all` creates the tables

`create_engine` receives the address of the database and returns the *engine*, the object that opens connections. It does not connect when it is created: it does so the first time it is needed. In the address, `postgresql+psycopg` says which database it is (PostgreSQL) and which library is used to talk to it (psycopg, in its version 3), which is added separately with `uv add "psycopg[binary]"`. `SQLModel.metadata` is the registry of all the declared tables, and `create_all` creates in the database the ones that do not exist yet. Each table is named like its class, in lowercase.

```python
from sqlmodel import create_engine

DATABASE_URL = "postgresql+psycopg://tienda:clave-de-ejemplo@localhost:5432/tienda"
engine = create_engine(DATABASE_URL)       # taken for granted: that PostgreSQL is running
SQLModel.metadata.create_all(engine)       # creates the tables that do not exist yet
print(list(SQLModel.metadata.tables))      # the tables SQLModel knows about
# ['producto', 'cliente']
```

In the store, this address lives in the `.env` file and arrives as `settings.database_url`, and the engine is created only once, in `app/db.py`. The store does not use `create_all`: it creates and changes its tables with migrations ([[migraciones-con-alembic]]). Here it is useful for trying things out.

### Step 3. The session saves the changes when you `commit`

`session.add` notes down a new object in the session. `session.commit` sends to the database everything that was noted down and confirms it. `session.refresh` reads the object again, to get what the database set, like the `id`. The `with` closes the session at the end, just like calling `session.close()` ([[context-manager]]).

```python
from sqlmodel import Session

ana = Cliente(nombre="Ana", email="ana@example.com", password_hash="hash-de-ejemplo")
print(ana.id)
# None
with Session(engine) as session:   # on leaving the with, the session is closed
    session.add(ana)                # 1. notes it down: it is not in the database yet
    session.commit()                # 2. saves it: the database gives it an id
    session.refresh(ana)            # 3. reads it again, now with that id
print(ana.id)
# 1
```

The changes travel inside a [[transaccion]], a group of changes that the database either confirms or discards as a whole. `session.flush()` sends the noted-down changes without confirming them. If the session closes without `commit`, the transaction is undone and nothing is saved, even if you did a `flush`.

### Step 4. Reading: `get` looks up by the key and `select` builds any other query

`session.get` looks up a row by its primary key. For everything else, `select` writes the query with Python, `session.exec` runs it and `.first()` returns the first result, or `None` if there is none.

```python
from sqlmodel import select

with Session(engine) as session:
    cliente = session.get(Cliente, 1)                  # looks up by the primary key
    consulta = select(Cliente).where(Cliente.email == "ana@example.com")
    por_email = session.exec(consulta).first()         # the first one, or None if there is none
print(cliente.nombre, por_email.nombre)
# Ana Ana
print(consulta)                                        # the SQL of the query
# SELECT cliente.id, cliente.nombre, cliente.email, cliente.password_hash
# FROM cliente
# WHERE cliente.email = :email_1
```

Look at the last line: the email is not inside the SQL. In its place goes `:email_1`, a *parameter*, and the value travels separately. This way, a value with quotes or with SQL code cannot change the query. Pasting the value inside the SQL text, on the other hand, is what allows *SQL injection* ([[inyeccion-sql]]): someone writes SQL in a form field and the database runs it.

### Step 5. A relationship: an order and its lines

`foreign_key="pedido.id"` says that the column stores the `id` of a row of the `pedido` table. `Relationship` adds an attribute that is not a column: `pedido.lineas` is the list of lines of that order, and `linea.pedido`, the order of a line; `back_populates` connects the two sides. `"LineaPedido"` goes in quotes because that class does not exist yet when Python reads `Pedido`.

```python
from datetime import UTC, datetime

from sqlmodel import Relationship

def ahora() -> datetime:
    return datetime.now(UTC)          # this instant, in UTC: universal time

class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")      # the id of a customer that exists
    estado: str
    creado_en: datetime = Field(default_factory=ahora)     # set by the model when it is created

    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")
```

`default_factory=ahora` calls `ahora` every time an order is created, so each one carries its own time.

```python
class LineaPedido(SQLModel, table=True):
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int

    pedido: Pedido = Relationship(back_populates="lineas")

SQLModel.metadata.create_all(engine)   # creates the two new tables; the others already exist
```

`LineaPedido` has no `id`: it is identified by its order and its product together, so an order cannot have two lines of the same product. The first time you read `pedido.lineas`, SQLModel makes a query to fetch them.

### Step 6. In the project: saving a new customer

It is `guardar_cliente`, from `app/clientes/service.py`. It is called by `crear_cliente`, the endpoint of `POST /v1/clientes` ([[modelos-y-response-model]]), with the session that `get_session` opens for that request ([[inyeccion-con-depends]]). `crear_hash` calculates the hash of the password, a transformation from which the original cannot be recovered; how it does it is covered in [[autenticacion-en-fastapi]].

```python
# app/clientes/service.py
from sqlmodel import Session, select

from app.clientes.models import Cliente
from app.clientes.schemas import ClienteCrear
from app.core.security import crear_hash   # taken for granted: the hash of the password

class EmailYaRegistrado(Exception):         # a store error, with nothing about HTTP
    pass

def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

```python
# app/clientes/service.py (continued)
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

If the email is already used by another customer, `guardar_cliente` raises `EmailYaRegistrado`, and a handler in `app/main.py` responds 409 with "A customer with that email already exists", just as the store does with `StockInsuficiente` in [[errores-y-httpexception]]. The unique column from step 1 is the last line of defense: if two sign-ups with the same email arrive at the same time, both can pass the query, and the database rejects the second `commit`.

## bad

```python
with Session(engine) as session:
    pedidos = session.exec(select(Pedido)).all()   # 1 query: all the orders
    totales = {}
    for pedido in pedidos:
        totales[pedido.id] = calcular_total(pedido.lineas)   # 1 more query per order
```

`calcular_total`, from `app/pedidos/service.py`, adds up the lines of an order ([[proyecto-total-del-pedido]]). With two orders that is three queries; with 100, it is 101. It is the [[n-mas-1]]: one query for the list and another for each of its N elements. With a little test data you do not notice it; you notice it when the list grows and the page gets slow.

## good

```python
from sqlalchemy.orm import selectinload

with Session(engine) as session:
    consulta = select(Pedido).options(selectinload(Pedido.lineas))   # the lines, now
    pedidos = session.exec(consulta).all()         # 2 queries: orders and all their lines
    totales = {}
    for pedido in pedidos:
        totales[pedido.id] = calcular_total(pedido.lineas)   # already loaded: no more
```

`selectinload` fetches the lines of all the orders in one more query: that is two queries, whether there are two orders or 100. It is imported from SQLAlchemy, the library SQLModel is built on.

## bridge:typescript

SQLModel plays the role of TypeORM or Prisma: classes that represent tables, with which you query and save without writing SQL. The session is similar to TypeORM's `EntityManager`, the object you use to insert, change, delete and load entities. What confuses most on arrival: `session.add` does not write anything to the database. The changes wait in the session until `commit`, and if the session closes before that, they are lost.

## interview

I use SQLModel, which joins SQLAlchemy and Pydantic: each class with `table=True` is a table and also a model. I work with one session per request, which a dependency gives me and which closes at the end: `add` notes down the changes, `commit` saves them in a transaction and `refresh` fetches what the database set, like the `id`. To avoid N+1, I load the relationships in advance with `selectinload`. I never paste values inside the SQL text: I pass them as parameters, so there is no SQL injection. And I create and change the tables with Alembic migrations, not with `create_all`.

## myths

- **"`session.add` already saves the object in the database."** It only notes it down in the session. `commit` saves it; if the session closes before that, the transaction is undone and the object is not saved, even though the endpoint has already responded 201 and nobody has seen an error.
- **"I can use a single session for the whole application."** The session holds the changes you have not confirmed yet and the objects it has already read: if it is shared, the changes of one request get mixed with those of another. The SQLAlchemy documentation also says that a session cannot be shared between threads working at the same time, and FastAPI runs `def` endpoints in threads ([[threadpool]]). That is why the store opens one session per request, with `get_session`.
- **"`create_all` updates the tables when I change a model."** It only creates the tables that do not exist. If you add a field to `Cliente` and the `cliente` table already exists, it does not touch it, and the new field does not reach the database. To change tables that already exist, SQLAlchemy points to its migration tool, Alembic ([[migraciones-con-alembic]]).

---
title: "Base de datos: ORM, SQLModel y sesiones"
short: ORM y sesiones
summary: "Un ORM te deja usar las tablas como clases. SQLModel une SQLAlchemy y Pydantic, y la sesión guarda los cambios al hacer commit."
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
    prompt: Pregunta rápida
    items:
      - q: Hiciste `session.add(producto)` y respondiste 201, pero el producto no aparece en la base de datos. ¿Qué faltó?
        options:
          - refresh()
          - commit()
          - flush()
          - close()
        answer: 1
        why: "`add` solo apunta el producto en la sesión. Lo que lo guarda es `commit`: sin él, al cerrarse la sesión la transacción se deshace, aunque el endpoint ya haya respondido. `flush` lo envía sin confirmarlo, `refresh` lo vuelve a leer y `close` cierra la sesión."
---

## definition

Un **ORM** (*object-relational mapper*) te deja usar las tablas de una base de datos como clases de Python: cada clase es una tabla, cada objeto es una fila y cada atributo es una columna. **SQLAlchemy** es la librería de base de datos más usada en Python. **SQLModel**, del mismo autor que FastAPI, está hecha sobre SQLAlchemy y Pydantic: una misma clase es a la vez una tabla y un modelo de Pydantic.

La **sesión** (`Session`) es el objeto con el que lees filas y apuntas cambios. Nada se guarda en la base de datos hasta que llamas a `commit`.

## analogy

Un carrito de compras. Echas productos al carrito (`session.add`), pero nada se cobra hasta que pasas por la caja (`session.commit`). Si sales de la tienda sin pagar (la sesión se cierra sin `commit`), el carrito se vacía y no compraste nada.

## problem

Sin un ORM, cada consulta es un texto de SQL, y es fácil meter dentro de ese texto lo que escribió el usuario: así nace la inyección SQL ([[inyeccion-sql]]). Con el ORM mal usado aparece otro problema: una página que lista 100 pedidos y lee las líneas de cada uno hace 101 consultas a la base de datos.

## code:example

### Paso 1. Una clase con `table=True` es una tabla

Una clase que hereda de `SQLModel` es un modelo de Pydantic ([[dataclasses-y-pydantic]]). Con `table=True`, además, describe una tabla: cada campo es una columna. `Field(primary_key=True)` marca la clave primaria, la columna que identifica cada fila; vale `None` hasta que la base de datos le asigna un número. `Field(unique=True)` le pide a la base de datos que no admita dos filas con el mismo valor en esa columna. SQLModel se añade al proyecto con `uv add sqlmodel`.

```python
from sqlmodel import Field, SQLModel

class Producto(SQLModel, table=True):      # table=True: además de un modelo, es una tabla
    id: int | None = Field(default=None, primary_key=True)   # None hasta que se guarda
    nombre: str
    precio: int
    stock: int

class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    email: str = Field(unique=True)        # la base de datos rechaza un email repetido
    password_hash: str
```

Son dos tablas de la tienda: viven en `app/productos/models.py` y en `app/clientes/models.py`.

### Paso 2. El engine sabe conectarse y `create_all` crea las tablas

`create_engine` recibe la dirección de la base de datos y devuelve el *engine*, el objeto que abre las conexiones. No se conecta al crearse: lo hace la primera vez que hace falta. En la dirección, `postgresql+psycopg` dice qué base de datos es (PostgreSQL) y con qué librería se habla con ella (psycopg, en su versión 3), que se añade aparte con `uv add "psycopg[binary]"`. `SQLModel.metadata` es el registro de todas las tablas declaradas, y `create_all` crea en la base de datos las que aún no existen. Cada tabla se llama como su clase, en minúsculas.

```python
from sqlmodel import create_engine

DATABASE_URL = "postgresql+psycopg://tienda:clave-de-ejemplo@localhost:5432/tienda"
engine = create_engine(DATABASE_URL)       # se da por hecho: ese PostgreSQL está en marcha
SQLModel.metadata.create_all(engine)       # crea las tablas que aún no existan
print(list(SQLModel.metadata.tables))      # las tablas que conoce SQLModel
# ['producto', 'cliente']
```

En la tienda, esta dirección vive en el archivo `.env` y llega como `settings.database_url`, y el engine se crea una sola vez, en `app/db.py`. La tienda no usa `create_all`: crea y cambia sus tablas con migraciones ([[migraciones-con-alembic]]). Aquí sirve para probar.

### Paso 3. La sesión guarda los cambios cuando haces `commit`

`session.add` apunta un objeto nuevo en la sesión. `session.commit` envía a la base de datos todo lo apuntado y lo confirma. `session.refresh` vuelve a leer el objeto, para tener lo que puso la base de datos, como el `id`. El `with` cierra la sesión al terminar, igual que llamar a `session.close()` ([[context-manager]]).

```python
from sqlmodel import Session

ana = Cliente(nombre="Ana", email="ana@example.com", password_hash="hash-de-ejemplo")
print(ana.id)
# None
with Session(engine) as session:   # al salir del with, la sesión se cierra
    session.add(ana)                # 1. la apunta: todavía no está en la base de datos
    session.commit()                # 2. la guarda: la base de datos le da un id
    session.refresh(ana)            # 3. la vuelve a leer, ya con ese id
print(ana.id)
# 1
```

Los cambios viajan dentro de una [[transaccion]], un grupo de cambios que la base de datos confirma o descarta entero. `session.flush()` envía los cambios apuntados sin confirmarlos. Si la sesión se cierra sin `commit`, la transacción se deshace y nada queda guardado, aunque hayas hecho `flush`.

### Paso 4. Leer: `get` busca por la clave y `select` arma cualquier otra consulta

`session.get` busca una fila por su clave primaria. Para lo demás, `select` escribe la consulta con Python, `session.exec` la ejecuta y `.first()` devuelve el primer resultado, o `None` si no hay ninguno.

```python
from sqlmodel import select

with Session(engine) as session:
    cliente = session.get(Cliente, 1)                  # busca por la clave primaria
    consulta = select(Cliente).where(Cliente.email == "ana@example.com")
    por_email = session.exec(consulta).first()         # el primero, o None si no hay
print(cliente.nombre, por_email.nombre)
# Ana Ana
print(consulta)                                        # el SQL de la consulta
# SELECT cliente.id, cliente.nombre, cliente.email, cliente.password_hash
# FROM cliente
# WHERE cliente.email = :email_1
```

Fíjate en la última línea: el email no está dentro del SQL. En su lugar va `:email_1`, un *parámetro*, y el valor viaja aparte. Así, un valor con comillas o con código SQL no puede cambiar la consulta. Pegar el valor dentro del texto del SQL, en cambio, es lo que permite la *inyección SQL* ([[inyeccion-sql]]): alguien escribe SQL en un campo de un formulario y la base de datos lo ejecuta.

### Paso 5. Una relación: un pedido y sus líneas

`foreign_key="pedido.id"` dice que la columna guarda el `id` de una fila de la tabla `pedido`. `Relationship` añade un atributo que no es una columna: `pedido.lineas` es la lista de líneas de ese pedido, y `linea.pedido`, el pedido de una línea; `back_populates` conecta los dos lados. `"LineaPedido"` va entre comillas porque esa clase aún no existe cuando Python lee `Pedido`.

```python
from datetime import UTC, datetime

from sqlmodel import Relationship

def ahora() -> datetime:
    return datetime.now(UTC)          # este instante, en UTC: la hora universal

class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")      # el id de un cliente que existe
    estado: str
    creado_en: datetime = Field(default_factory=ahora)     # lo pone el modelo al crearse

    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")
```

`default_factory=ahora` llama a `ahora` cada vez que se crea un pedido, así que cada uno lleva su propia hora.

```python
class LineaPedido(SQLModel, table=True):
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int

    pedido: Pedido = Relationship(back_populates="lineas")

SQLModel.metadata.create_all(engine)   # crea las dos tablas nuevas; las otras ya existen
```

`LineaPedido` no tiene `id`: la identifican su pedido y su producto juntos, así que un pedido no puede tener dos líneas del mismo producto. La primera vez que lees `pedido.lineas`, SQLModel hace una consulta para traerlas.

### Paso 6. En el proyecto: guardar un cliente nuevo

Es `guardar_cliente`, de `app/clientes/service.py`. La llama `crear_cliente`, el endpoint de `POST /v1/clientes` ([[modelos-y-response-model]]), con la sesión que `get_session` abre para esa petición ([[inyeccion-con-depends]]). `crear_hash` calcula el hash de la contraseña, una transformación de la que no se puede recuperar la original; cómo lo hace se ve en [[autenticacion-en-fastapi]].

```python
# app/clientes/service.py
from sqlmodel import Session, select

from app.clientes.models import Cliente
from app.clientes.schemas import ClienteCrear
from app.core.security import crear_hash   # se da por hecho: el hash de la contraseña

class EmailYaRegistrado(Exception):         # un error de la tienda, sin nada de HTTP
    pass

def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

```python
# app/clientes/service.py (sigue)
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

Si el email ya lo usa otro cliente, `guardar_cliente` lanza `EmailYaRegistrado`, y un manejador de `app/main.py` responde 409 con "Ya existe un cliente con ese email", como hace la tienda con `StockInsuficiente` en [[errores-y-httpexception]]. La columna única del paso 1 es la última defensa: si dos registros con el mismo email llegan a la vez, los dos pueden pasar la consulta, y la base de datos rechaza el segundo `commit`.

## bad

```python
with Session(engine) as session:
    pedidos = session.exec(select(Pedido)).all()   # 1 consulta: todos los pedidos
    totales = {}
    for pedido in pedidos:
        totales[pedido.id] = calcular_total(pedido.lineas)   # 1 consulta más por pedido
```

`calcular_total`, de `app/pedidos/service.py`, suma las líneas de un pedido ([[proyecto-total-del-pedido]]). Con dos pedidos son tres consultas; con 100, son 101. Es el [[n-mas-1]]: una consulta para la lista y otra por cada uno de sus N elementos. Con pocos datos de prueba no se nota; se nota cuando la lista crece y la página se vuelve lenta.

## good

```python
from sqlalchemy.orm import selectinload

with Session(engine) as session:
    consulta = select(Pedido).options(selectinload(Pedido.lineas))   # las líneas, ya
    pedidos = session.exec(consulta).all()         # 2 consultas: pedidos y todas sus líneas
    totales = {}
    for pedido in pedidos:
        totales[pedido.id] = calcular_total(pedido.lineas)   # ya cargadas: ninguna más
```

`selectinload` trae las líneas de todos los pedidos en una sola consulta más: son dos consultas, haya dos pedidos o 100. Se importa de SQLAlchemy, la librería sobre la que está hecho SQLModel.

## bridge:typescript

SQLModel cumple el papel de TypeORM o de Prisma: clases que representan tablas, con las que consultas y guardas sin escribir SQL. La sesión se parece al `EntityManager` de TypeORM, el objeto con el que insertas, cambias, borras y cargas entidades. Lo que más confunde al llegar: `session.add` no escribe nada en la base de datos. Los cambios esperan en la sesión hasta `commit`, y si la sesión se cierra antes, se pierden.

## interview

Uso SQLModel, que une SQLAlchemy y Pydantic: cada clase con `table=True` es una tabla y también un modelo. Trabajo con una sesión por petición, que me da una dependencia y se cierra al terminar: `add` apunta los cambios, `commit` los guarda en una transacción y `refresh` trae lo que puso la base de datos, como el `id`. Para no caer en el N+1, cargo las relaciones por adelantado con `selectinload`. Nunca pego valores dentro del texto del SQL: los paso como parámetros, para que no haya inyección SQL. Y las tablas las creo y las cambio con migraciones de Alembic, no con `create_all`.

## myths

- **"`session.add` ya guarda el objeto en la base de datos."** Solo lo apunta en la sesión. Lo guarda `commit`; si la sesión se cierra antes, la transacción se deshace y el objeto no queda guardado, aunque el endpoint ya haya respondido 201 y nadie haya visto un error.
- **"Puedo usar una sola sesión para toda la aplicación."** La sesión guarda los cambios que aún no confirmaste y los objetos que ya leyó: compartida, los cambios de una petición se mezclan con los de otra. La documentación de SQLAlchemy dice además que una sesión no se puede compartir entre hilos que trabajan a la vez, y FastAPI ejecuta los endpoints `def` en hilos ([[threadpool]]). Por eso la tienda abre una sesión por petición, con `get_session`.
- **"`create_all` actualiza las tablas cuando cambio un modelo."** Solo crea las tablas que no existen. Si añades un campo a `Cliente` y la tabla `cliente` ya existe, no la toca, y el campo nuevo no llega a la base de datos. Para cambiar tablas que ya existen, SQLAlchemy remite a su herramienta de migraciones, Alembic ([[migraciones-con-alembic]]).

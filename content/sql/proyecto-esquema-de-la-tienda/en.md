---
title: "Project: the store's schema"
summary: "The store's five tables as PostgreSQL created them from the models: keys, relationships, unique columns and the one that allows NULL."
---

## context

We are going to read the store's five tables as PostgreSQL created them: `cliente`, `producto`, `pedido`, `lineapedido` and `pago`. Nobody wrote them by hand: the Alembic migration generated them from the SQLModel models ([[migraciones-con-alembic]]), and what you will see is the SQL it sent. In each table you will look at which column is the key, which one points to another table, which one is unique and which one allows NULL, and which line of the model each thing comes from. Each part starts with the models file that declares that table; the last one is not a file, but the command that describes a table from `psql`, the PostgreSQL client.

## walkthrough

### Part 1. `cliente`: the primary key and the unique email

```sql sin-ejecutar
-- app/clientes/models.py: the cliente table
CREATE TABLE cliente (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    email VARCHAR NOT NULL,
    password_hash VARCHAR NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (email)               -- from Field(unique=True)
);
```

`id: int | None = Field(default=None, primary_key=True)` gives `SERIAL`, an integer that the database numbers by itself, and `PRIMARY KEY (id)`; the `None` only says that the id does not exist until it is saved. `email: str = Field(unique=True)` gives `UNIQUE (email)`, the constraint from [[claves-y-constraints]]. Every field without `None` in its type comes out `NOT NULL`, and every `str`, `VARCHAR` ([[tablas-tipos-y-null]]).

### Part 2. `producto`: the table with no relationships of its own

```sql sin-ejecutar
-- app/productos/models.py: the producto table
CREATE TABLE producto (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    precio INTEGER NOT NULL,     -- whole pesos, no decimals
    stock INTEGER NOT NULL,
    PRIMARY KEY (id)
);
```

`precio: int` and `stock: int` give `INTEGER`. `producto` does not point to any table or store anything about the orders: it is the lines of each order that point to the product.

### Part 3. `pedido`: the foreign key to `cliente`

```sql sin-ejecutar
-- app/pedidos/models.py: the pedido table
CREATE TABLE pedido (
    id SERIAL NOT NULL,
    cliente_id INTEGER NOT NULL,
    estado VARCHAR NOT NULL,
    creado_en TIMESTAMP WITH TIME ZONE NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY(cliente_id) REFERENCES cliente (id)   -- from foreign_key
);
```

`cliente_id: int = Field(foreign_key="cliente.id")` gives the foreign key, on the many side of the one-to-many relationship between customer and orders ([[relaciones-entre-tablas]]). The customer's email is not here: the order stores only `cliente_id` ([[normalizacion]]). And `Pedido.lineas` does not appear either, because it is a `Relationship`, not a column ([[orm-y-sesiones]]).

### Part 4. `lineapedido`: two foreign keys and the composite primary key

```sql sin-ejecutar
-- app/pedidos/models.py: the lineapedido table
CREATE TABLE lineapedido (
    pedido_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario INTEGER NOT NULL,
    PRIMARY KEY (pedido_id, producto_id),   -- both primary_key=True
    FOREIGN KEY(pedido_id) REFERENCES pedido (id),
    FOREIGN KEY(producto_id) REFERENCES producto (id)
);
```

It is the junction table between orders and products: one foreign key for each `foreign_key` in the model, and a primary key made of the two columns together, which comes from its two `primary_key=True` ([[relaciones-entre-tablas]]). It has no `SERIAL`, because its key is not a number of its own. `precio_unitario` is the price of that sale, not a copy of the one in `producto` ([[normalizacion]]).

### Part 5. `pago`: the column that allows NULL and is unique

```sql sin-ejecutar
-- app/pagos/models.py: the pago table
CREATE TABLE pago (
    id SERIAL NOT NULL,
    pedido_id INTEGER NOT NULL,
    monto INTEGER NOT NULL,
    estado VARCHAR NOT NULL,
    clave_idempotencia VARCHAR,      -- no NOT NULL: allows NULL
    PRIMARY KEY (id),
    FOREIGN KEY(pedido_id) REFERENCES pedido (id),
    UNIQUE (clave_idempotencia)
);
```

`clave_idempotencia: str | None = Field(default=None, unique=True)` is the only column in the store without `NOT NULL`, because of the `None` in its type, and it is also `UNIQUE`. Payments 501 and 503 have no key and do not clash: in PostgreSQL, two NULLs do not count as equal ([[claves-y-constraints]]).

### Part 6. Looking at a table from `psql`

```bash
# in the terminal, in the tienda-api/ folder,
# with the compose.yaml database running
docker compose exec db psql -U tienda -d tienda -c '\d pedido'
```

```text
                                       Table "public.pedido"
   Column   |           Type           | Collation | Nullable |              Default
------------+--------------------------+-----------+----------+------------------------------------
 id         | integer                  |           | not null | nextval('pedido_id_seq'::regclass)
 cliente_id | integer                  |           | not null |
 estado     | character varying        |           | not null |
 creado_en  | timestamp with time zone |           | not null |
Indexes:
    "pedido_pkey" PRIMARY KEY, btree (id)
Foreign-key constraints:
    "pedido_cliente_id_fkey" FOREIGN KEY (cliente_id) REFERENCES cliente(id)
Referenced by:
    TABLE "lineapedido" CONSTRAINT "lineapedido_pedido_id_fkey" FOREIGN KEY (pedido_id) REFERENCES pedido(id)
    TABLE "pago" CONSTRAINT "pago_pedido_id_fkey" FOREIGN KEY (pedido_id) REFERENCES pedido(id)
```

`\d pedido` is a `psql` command, not SQL: it describes the table with its columns, its [[indice]]es (the structure that speeds up searching by a column; it is explained, with an example, in a later topic of the track) and its foreign keys, including the ones that arrive from other tables (`Referenced by`). `SERIAL` shows up as `integer` with a `nextval(…)`, which asks for the next number, and the constraints carry the names PostgreSQL gave them, the same ones that appear in error messages. If you change a model, this description does not change until a new migration applies it ([[migraciones-con-alembic]]).

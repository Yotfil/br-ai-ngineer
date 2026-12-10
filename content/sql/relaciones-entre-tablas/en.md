---
title: 1:1, 1:N and N:M relationships
short: Table relationships
summary: "One-to-many, many-to-many and one-to-one: which table holds the foreign key and why N:M needs a junction table."
concepts:
  uno-a-muchos:
    name: one-to-many relationship
    aliases:
      - relación uno a muchos
      - "1:N"
  muchos-a-muchos:
    name: many-to-many relationship
    aliases:
      - relación muchos a muchos
      - "N:M"
  uno-a-uno:
    name: one-to-one relationship
    aliases:
      - relación uno a uno
      - "1:1"
  tabla-intermedia:
    name: junction table
    aliases:
      - tabla intermedia
      - tabla de enlace
      - link table
      - clave compuesta
      - composite key
exercises:
  - type: classify
    prompt: What type of relationship is it?
    categories:
      - "1:1"
      - "1:N"
      - "N:M"
    items:
      - text: A customer and their orders
        category: "1:N"
        why: "A customer has many orders and each order belongs to a single customer: the foreign key goes in `pedido`, the many side."
      - text: An order and its products
        category: "N:M"
        why: "An order has several products and a product is in many orders: you need the junction table `lineapedido`."
      - text: A customer and their billing profile, one per customer
        category: "1:1"
        why: "Each customer has at most one profile: a foreign key to `cliente` that is also `UNIQUE`."
      - text: An order and its payments
        category: "1:N"
        why: "If a payment is rejected, the order can be paid again with a new payment: each payment belongs to one order, and the foreign key goes in `pago`."
  - type: choice
    prompt: Quick question
    items:
      - q: In the junction table `lineapedido`, why is the primary key `(pedido_id, producto_id)`?
        options:
          - For looks
          - To prevent the same product from appearing twice in the same order
          - Because PostgreSQL requires it
          - So it can't be deleted
        answer: 1
        why: "The composite key makes each pair of order and product unique: the coffee can't go into order 1201 twice. If someone buys three coffees, a single row is saved with `cantidad` 3."
---

## definition

A **relationship** says how many rows of one table can go with how many rows of another. There are three types: **one-to-many** (1:N), like a customer and their orders; **many-to-many** (N:M), like orders and products; and **one-to-one** (1:1), like a person and their passport. All three are stored with a [[clave-foranea]], a column that points to a row in another table: what changes is which table it goes in.

## analogy

Think of a school. Each course has a single teacher, and a teacher teaches several courses: each course's record notes who teaches it (one-to-many: the key goes on the many side, the course). Each student has a single ID card, and each card belongs to one student (one-to-one). And a student takes several courses and a course has several students: the school keeps a list of enrollments, one line per student and course, where it also notes the final grade (many-to-many: the junction table, with its own data).

## problem

Modeling a relationship badly forces you into detours. The most common mistake in a many-to-many is storing the list in a column: `productos = '42,43'`. For the database it's a text: it doesn't check that those products exist, it has nowhere to store how many units of each one there are, and it can't join that text with the `producto` table.

## code:example

### Step 1. One-to-many: the foreign key goes on the many side

A customer can have many orders, and each order belongs to a single customer: it's a one-to-many relationship. These are the orders of Marta, customer 3.

```sql
SELECT id, cliente_id, estado
FROM pedido
WHERE cliente_id = 3
ORDER BY id;
```

```text
  id  | cliente_id |  estado
------+------------+-----------
 1205 |          3 | enviado
 1206 |          3 | pendiente
 1207 |          3 | cancelado
(3 rows)
```

Each order stores in `cliente_id` the customer it belongs to. The key goes in `pedido`, the many side: an order has a single customer, so one column is enough. The other way around doesn't fit: `cliente` would need a column with the list of Marta's orders, and a cell holds a single value. The same happens with `pago.pedido_id`: if a payment is rejected, the order can be paid again with a new payment, so an order can have several payments.

### Step 2. Many-to-many: a junction table

An order has several products, and the same product is in many orders: it's a many-to-many relationship. Here neither table can store the other's key, because both would need a list. The solution is a **junction table**, with one row for each pair of order and product. In the store it's `lineapedido`, and it has two foreign keys: `pedido_id` and `producto_id`. The [[inner-join]] joins each line with its product, to see its name.

```sql
SELECT l.pedido_id, p.nombre
FROM lineapedido l
JOIN producto p ON p.id = l.producto_id
WHERE l.pedido_id IN (1201, 1202)
ORDER BY l.pedido_id, p.nombre;
```

```text
 pedido_id |  nombre
-----------+-----------
      1201 | café
      1201 | taza
      1202 | café
      1202 | molinillo
(4 rows)
```

Order 1201 has two products, and the coffee is in both orders: each row is a pair.

### Step 3. The junction table's primary key is its two columns

The primary key of `lineapedido` isn't one column, but two together: `(pedido_id, producto_id)`. It's called a **composite key**. This way, the same pair can't repeat: the coffee can't go into order 1201 twice.

```sql
INSERT INTO lineapedido (pedido_id, producto_id, cantidad, precio_unitario)
VALUES (1201, 42, 1, 38000);   -- the coffee is already in 1201
```

```text
ERROR:  duplicate key value violates unique constraint "lineapedido_pkey"
DETAIL:  Key (pedido_id, producto_id)=(1201, 42) already exists.
```

Each column on its own does repeat: 1201 has two lines and the coffee is in several orders. What doesn't repeat is the pair. If someone buys three coffees, that's not three rows: it's one row with `cantidad` 3.

### Step 4. The relationship stores its own data

`cantidad` and `precio_unitario` don't belong to the order or to the product: they belong to the pair. How many coffees order 1203 has doesn't fit in `producto`, because the coffee is in several orders, or in `pedido`, because an order can have several products.

```sql
SELECT pedido_id, cantidad, precio_unitario AS precio
FROM lineapedido
WHERE producto_id = 42   -- the coffee, order by order
ORDER BY pedido_id;
```

```text
 pedido_id | cantidad | precio
-----------+----------+--------
      1201 |        1 |  38000
      1202 |        1 |  38000
      1203 |        2 |  38000
      1207 |        2 |  38000
(4 rows)
```

`precio_unitario` is the price the coffee had at the time of purchase: if it goes up tomorrow, these rows don't change.

### Step 5. If the store did it: one profile per customer, one-to-one {fuera}

The store only has one-to-many relationships and one many-to-many. In a one-to-one relationship, each row has at most one partner in the other table: for example, one billing profile per customer. It's modeled like the one-to-many, with a foreign key, and also with `UNIQUE` on that column, so a customer can't have two profiles. `BEGIN` opens a [[transaccion]], a group of changes that is saved or undone as a whole, and `ROLLBACK` undoes it: the table `perfil_facturacion` exists only during the example.

```sql
BEGIN;
CREATE TABLE perfil_facturacion (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER NOT NULL UNIQUE REFERENCES cliente (id),
    direccion VARCHAR NOT NULL
);
INSERT INTO perfil_facturacion (cliente_id, direccion)
VALUES (1, 'Calle 10 # 5-20');    -- Ana's profile
INSERT INTO perfil_facturacion (cliente_id, direccion)
VALUES (1, 'Carrera 7 # 1-15');   -- a second profile for Ana
ROLLBACK;
```

```text
BEGIN
CREATE TABLE
INSERT 0 1
ERROR:  duplicate key value violates unique constraint "perfil_facturacion_cliente_id_key"
DETAIL:  Key (cliente_id)=(1) already exists.
ROLLBACK
```

`UNIQUE` rejects Ana's second profile. Without it, the table would accept it and the relationship would be one-to-many.

### Step 6. In the project: `Pedido.lineas` and the composite key of `LineaPedido`

In the store, both relationships come from the models in `app/pedidos/models.py` ([[orm-y-sesiones]]). `foreign_key` is a foreign key, and the two `primary_key=True` in `LineaPedido` form the composite key from step 3.

```python
# app/pedidos/models.py
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")   # 1:N, many side
    estado: str
    creado_en: datetime = Field(default_factory=ahora)
    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")

class LineaPedido(SQLModel, table=True):   # the junction table
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int             # the relationship's data
    precio_unitario: int
    pedido: Pedido = Relationship(back_populates="lineas")
```

`lineas` isn't a column: it doesn't exist in the table. It's a `Relationship`, an attribute SQLModel uses to build the list of an order's lines: the first time you read `pedido.lineas`, it queries `lineapedido` with that order's `id`. This way, flat rows become an object with its list inside. `crear_pago` uses it, and it calculates the amount with `calcular_total(pedido.lineas)`.

## bad

```python
# app/pedidos/models.py, if the order stored its products in one column
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")
    productos: str                 # "43,99": the ids, separated by commas
    estado: str
```

For the database, `productos` is a text: it stores `"43,99"` even though product 99 doesn't exist, it has nowhere to put the quantity and it can't be joined with `producto`. To find out which orders have the mug you have to read the text of every row, and an [[indice]], the structure that speeds up searches by a column (it's explained, with its example, in a later topic of the track), stores the whole text, not each product.

## good

```python
# app/pedidos/models.py
class LineaPedido(SQLModel, table=True):   # one row per product in the order
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int
```

Each product in the order is a row with its foreign key: a line with product 99 fails when it's saved (`IntegrityError`, because of `lineapedido_producto_id_fkey`), the quantity has its own column and joining with `producto` is a `JOIN`.

## bridge:typescript

In TypeScript, a customer arrives with their orders inside (`cliente.pedidos[]`) and an order with its products (`pedido.productos[]`). In the database there are no lists inside a row: each order points to its customer with `cliente_id`, and each pair of order and product is a row of `lineapedido`. The nested object is built by your API or the ORM when reading. The temptation is to store that array as is in a column, and that's exactly what loses the foreign key.

## interview

In one-to-many I put the foreign key on the many side, for example `pedido.cliente_id`. In one-to-one I use a foreign key that is also `UNIQUE`, like `perfil_facturacion.cliente_id`. In many-to-many I create a junction table with two foreign keys and a primary key made of both, and there I store the relationship's data, like the quantity or the price at the time of purchase. I don't store lists in a column: the database can't check that what's pointed to exists, there's no place for the quantity and you can't join it with a `JOIN`.

## myths

- **"The foreign key of a one-to-many can go in either of the two tables."** It goes on the many side. In `pedido`, each row stores a single `cliente_id`; in `cliente`, Marta's row would have to store her three orders in one cell, which is the list in a column from `bad`.
- **"The junction table needs its own `id`."** It doesn't need one: its primary key can be the pair. If you give it its own `id` as the primary key, the pair stops being unique: the coffee goes into order 1201 twice with no error, unless you add `UNIQUE (pedido_id, producto_id)`.
- **"A foreign key between two tables already makes the relationship one-to-one."** Without `UNIQUE`, the same table from step 5 accepts two profiles for Ana: it's one-to-many. What makes it one-to-one is that the foreign key's column can't repeat.

## engines

- **The modeling is the same.** MySQL, SQL Server and Oracle model the three relationships the same way: all three have foreign keys, `UNIQUE` and multi-column primary keys.
- **Arrays and JSONB in PostgreSQL.** PostgreSQL lets you store a list in a column, with an array (`INTEGER[]`) or with `JSONB`, but that column can't be a foreign key to `producto`: PostgreSQL answers `foreign key constraint … cannot be implemented`. Its documentation puts it this way: searching for elements inside an array can be a sign of bad design, and a separate table with one row per element is better.
- **Document databases.** In a document database like MongoDB, which stores documents and not rows, its documentation recommends putting the many side inside the document of the one side (embedding it) when they are read together, to bring everything in a single operation. If that side is very large or grows without limit, it recommends storing it separately and pointing to it with a reference, like a foreign key.

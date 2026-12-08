---
title: Normalization (1NF, 2NF, 3NF) and when to denormalize
short: Normalization
summary: "Each fact in one place: the three normal forms, the anomalies they prevent and when to denormalize on purpose."
concepts:
  formas-normales:
    name: normal forms
    aliases:
      - formas normales
      - 1FN
      - 2FN
      - 3FN
      - 1NF
      - 2NF
      - 3NF
  desnormalizacion:
    name: denormalization
    aliases:
      - desnormalización
  vista-materializada:
    name: materialized view
    aliases:
      - vista materializada
      - vista
      - view
exercises:
  - type: classify
    prompt: Which normal form is violated?
    categories:
      - 1NF
      - 2NF
      - 3NF
    items:
      - text: "A column `productos` with the text `'café, taza'`"
        category: 1NF
        why: "There is a list inside a cell: 1NF asks for a single value per cell."
      - text: "In `lineapedido`, a column `nombre_producto`, which depends only on `producto_id`"
        category: 2NF
        why: "The key of `lineapedido` is the pair `(pedido_id, producto_id)`, and the name depends on only part of it."
      - text: "In `pedido`, a column `email_cliente`, which depends on the customer and not on the order"
        category: 3NF
        why: "The order determines the customer and the customer determines the email: it's a transitive dependency, because `cliente_id` is not the key of `pedido`."
  - type: choice
    prompt: Quick question
    items:
      - q: Which of these is a reasonable case for denormalizing?
        options:
          - Copying the customer's email into every order "just in case"
          - A dashboard that adds up millions of orders per day and takes 20 seconds; a daily summary table is created
          - Storing the products as comma-separated text
          - You should never denormalize
        answer: 1
        why: "Denormalizing is justified by a measured read problem (the 20 seconds) and a clear mechanism to keep the copy up to date. Copying the email \"just in case\" solves nothing that was measured, and the comma-separated list doesn't even meet 1NF."
---

## definition

**Normalizing** means splitting the data into tables so each fact lives in a single place. It's done in steps, called **normal forms**: the first (1NF) asks for a single value per cell; the second (2NF), that each column depend on the whole key; and the third (3NF), that no column depend on another column that isn't the key. **Denormalizing** is the opposite: deliberately copying a fact that already lives in another table, to read faster.

A table's key is the column, or columns, that identify each row: its [[clave-primaria]].

## analogy

It's like an address book where you write your mom's address on every appointment with her (the same fact copied across many rows). If she moves, you have to fix forty appointments, and you're sure to miss one (the update anomaly). Normalizing is keeping her address in a single contact and having each appointment point to that contact (a `cliente` table and a foreign key to it).

## problem

A fact copied across several rows ends up saying two different things. If Ana's email is in each of her orders and you change it in only one, you no longer know which one is right. And with the data mixed in a single table, you can't store a customer who hasn't bought yet, and when you delete their orders you lose their email.

## code:example

### Step 1. In another database: a flat table {fuera}

The store is already normalized. This is the starting point it avoids: a single table, `pedido_plano`, with the customer's email copied into every order and all the products in one cell. `BEGIN` opens a [[transaccion]], a group of changes that is saved or undone as a whole, and `ROLLBACK` undoes it: the table exists only during the example.

```sql
BEGIN;
CREATE TABLE pedido_plano (
    pedido_id INTEGER,
    email VARCHAR,          -- the customer's email, on every order
    productos VARCHAR       -- all the products in one cell
);
INSERT INTO pedido_plano VALUES
    (1201, 'ana@example.com', 'café, taza'),
    (1202, 'ana@example.com', 'molinillo, café');
UPDATE pedido_plano SET email = 'ana@nuevo.co'
WHERE pedido_id = 1202;    -- changed in one order, not in the other
SELECT pedido_id, email FROM pedido_plano ORDER BY pedido_id;
ROLLBACK;
```

```text
BEGIN
CREATE TABLE
INSERT 0 2
UPDATE 1
 pedido_id |      email
-----------+-----------------
      1201 | ana@example.com
      1202 | ana@nuevo.co
(2 rows)

ROLLBACK
```

Ana now has two emails, and nothing says which one is right: it's an **update anomaly**. The table has two more problems. You can't store Pedro, who hasn't bought yet, because here an email exists only inside an order (**insertion anomaly**). And if you delete Ana's two orders, her email disappears with them (**deletion anomaly**).

### Step 2. 1NF: a single value per cell

The first normal form asks for a single value in each cell: no lists like `'café, taza'`. In the store, each product in an order is a row of `lineapedido`, the junction table from [[relaciones-entre-tablas]].

```sql
SELECT pedido_id, producto_id, cantidad
FROM lineapedido
WHERE pedido_id = 1201
ORDER BY producto_id;
```

```text
 pedido_id | producto_id | cantidad
-----------+-------------+----------
      1201 |          42 |        1
      1201 |          43 |        1
(2 rows)
```

With one row per product, what identifies each row is the pair `(pedido_id, producto_id)`: it's the key of `lineapedido`.

### Step 3. 2NF: each column depends on the whole key

The second normal form asks that each column that isn't part of the key depend on the entire key, not on a part of it. `cantidad` depends on both columns: how many coffees are in order 1201. The product's name, on the other hand, would depend only on `producto_id`. If `lineapedido` had a `nombre_producto` column, `café` would be repeated on every line of the coffee. `GROUP BY` gathers the lines of each product and `count(*)` counts them ([[group-by-y-having]]):

```sql
SELECT producto_id, count(*) AS lineas
FROM lineapedido
GROUP BY producto_id
ORDER BY producto_id;
```

```text
 producto_id | lineas
-------------+--------
          42 |      4
          43 |      3
          44 |      2
(3 rows)
```

That's why the name lives in `producto`, just once:

```sql
SELECT id, nombre, precio
FROM producto
WHERE id = 42;
```

```text
 id | nombre | precio
----+--------+--------
 42 | café   |  38000
(1 row)
```

### Step 4. 3NF: no column depends on another that isn't the key

The third normal form asks that no column depend on another column that isn't the key. If `pedido` had an `email_cliente` column, the email would depend on `cliente_id`, not on the order's `id`: the order determines the customer, and the customer determines the email. That chain is called a **transitive dependency**. That's why the email lives in `cliente` and the order stores only `cliente_id`. To see the email next to the order, the two tables are joined with an [[inner-join]]:

```sql
SELECT p.id, c.email
FROM pedido p
JOIN cliente c ON c.id = p.cliente_id   -- the email is read from cliente
WHERE p.cliente_id = 1
ORDER BY p.id;
```

```text
  id  |      email
------+-----------------
 1201 | ana@example.com
 1202 | ana@example.com
(2 rows)
```

The email shows up twice in the result, but it's stored once: changing it is updating one row. The three forms together give the store's tables. William Kent summed them up in one sentence: every non-key column must provide a fact about the key, the whole key (2NF) and nothing but the key (3NF).

### Step 5. If the store did it: a materialized view {fuera}

Denormalizing makes sense when reads dominate and you've measured it, and it needs something that keeps the copy up to date: for example, a summary table that your code updates, or a **materialized view**. A view (`CREATE VIEW`) is a saved query with a name: PostgreSQL runs it every time you read it. A materialized view stores the result, like a table: reading it is faster, but it doesn't find out about changes until you refresh it with `REFRESH MATERIALIZED VIEW`. The store has none: it adds up its lines every time it needs to.

```sql
BEGIN;
CREATE MATERIALIZED VIEW ventas_por_producto AS
SELECT producto_id, sum(cantidad) AS unidades
FROM lineapedido
GROUP BY producto_id;
INSERT INTO lineapedido VALUES (1204, 42, 3, 38000);   -- 3 more coffees
SELECT unidades FROM ventas_por_producto WHERE producto_id = 42;
REFRESH MATERIALIZED VIEW ventas_por_producto;
SELECT unidades FROM ventas_por_producto WHERE producto_id = 42;
ROLLBACK;
```

```text
BEGIN
SELECT 3
INSERT 0 1
 unidades
----------
        6
(1 row)

REFRESH MATERIALIZED VIEW
 unidades
----------
        9
(1 row)

ROLLBACK
```

`SELECT 3` says the view stored three rows, one per product. After adding three coffees, it still says 6: it's a snapshot of the moment it was created. After the `REFRESH`, 9. A normal view would have said 9 without refreshing, because it runs its query again.

### Step 6. In the project: `precio_unitario` is the price of that sale

`LineaPedido.precio_unitario` looks like a copy of `producto.precio`, and it isn't. `crear_pedido` copies it from the product when saving each line ([[proyecto-crear-pedido]]):

```python
# app/pedidos/router.py, inside crear_pedido
for linea, producto in zip(datos.lineas, productos):
    session.add(LineaPedido(pedido_id=pedido.id, producto_id=producto.id,
                            cantidad=linea.cantidad,
                            precio_unitario=producto.precio))   # as of today
```

From that moment on, they are two different facts. If the coffee goes up to 40000, the product changes and the line of order 1201 keeps the price it was sold at:

```sql
BEGIN;
UPDATE producto SET precio = 40000 WHERE id = 42;   -- the coffee goes up
SELECT l.pedido_id, l.precio_unitario, p.precio
FROM lineapedido l
JOIN producto p ON p.id = l.producto_id
WHERE l.producto_id = 42 AND l.pedido_id = 1201;
ROLLBACK;
```

```text
BEGIN
UPDATE 1
 pedido_id | precio_unitario | precio
-----------+-----------------+--------
      1201 |           38000 |  40000
(1 row)

ROLLBACK
```

## bad

```python
# app/pedidos/models.py, if the order copied the email
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")
    email_cliente: str                   # copied from cliente on every order
    estado: str
    creado_en: datetime = Field(default_factory=ahora)
```

Each order stores its own copy of the email. You notice when Ana changes hers: her old orders still have the previous one, and the same fact says two things, as in step 1.

## good

```python
# app/pedidos/models.py
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")   # email: in cliente
    estado: str
    creado_en: datetime = Field(default_factory=ahora)
```

The order stores only `cliente_id`. The email lives in `cliente`, it's read with a `JOIN` when needed, and changing it is updating a single row.

## bridge:typescript

In the frontend, a normalized state stores each entity once, by its id (`{ clientes: { 1: {...} }, pedidos: { 1201: { clienteId: 1 } } }`), instead of copying the same customer in five places. It's the same idea: each fact in a single place. A derived value that you calculate once and store so you don't recalculate it is equivalent to denormalizing: it reads fast, but you have to recalculate it when the data it comes from changes.

## interview

Normalizing is splitting the data into tables so each fact lives in a single place and to avoid update, insertion and deletion anomalies. 1NF asks for one value per cell; 2NF, that each column depend on the whole key; and 3NF, that there be no transitive dependencies, like the customer's email stored in the order. In the tables of an application like the store, I aim for 3NF. I denormalize only with a measured read problem and with a mechanism that keeps the copy up to date, like a materialized view that gets refreshed. And the price copied into the order line isn't duplication: it's the price of that sale.

## myths

- **"`precio_unitario` is a repeated fact: the table isn't normalized."** It's a different fact: the price of that sale, which depends on the pair of order and product. If the coffee goes up to 40000, the line of order 1201 stays at 38000 (step 6). If the line read the price from the product, old orders would change their total every time the catalog changes.
- **"A view stores a copy of the data."** A normal view stores nothing: PostgreSQL runs its query every time you read it, so it's always up to date. The one that stores the result is the materialized view, and that's why it goes stale until the `REFRESH`. You can't change it by hand either: an `UPDATE` on it gives `cannot change materialized view`.
- **"Denormalizing is a design mistake."** It's a decision: copying data to read faster. It's reasonable when reads dominate and you've measured it, and if something keeps the copy up to date, like the `REFRESH` or the code that writes the summary table. Without that, the copy ends up saying something different from the original, like the email in step 1.

## engines

- **The theory is the same.** The normal forms talk about tables, columns and keys, not about an engine: they apply equally in MySQL, SQL Server and Oracle.
- **Materialized views.** PostgreSQL has them, and they are refreshed with `REFRESH MATERIALIZED VIEW`. MySQL doesn't have them: its `CREATE VIEW` has no such option.
- **`JSONB`.** In PostgreSQL, a `JSONB` column stores a JSON document inside the row, with data that has no column of its own: it's a way of denormalizing. Its documentation says it can coexist with normal tables in the same application, and recommends that those documents have a more or less fixed structure.

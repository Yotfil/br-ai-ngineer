---
title: The N+1 problem and SQL vs. an ORM
short: N+1 & SQL vs. ORM
summary: "Reading a relation in a loop sends one query per row: the N+1. Fix it by loading it first, with selectinload or joinedload."
concepts:
  n-mas-1:
    name: N+1 problem
    aliases:
      - problema N+1
      - N+1
      - n+1 queries
  carga-anticipada:
    name: eager loading
    aliases:
      - carga anticipada
      - selectinload
      - joinedload
  carga-perezosa:
    name: lazy loading
    aliases:
      - carga perezosa
      - lazy
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: A page lists 200 orders with their number of lines and it is slow. The SQL log shows 201 queries. What do you do?
        options:
          - Create an index on the `pedido` table
          - Load the lines up front with `selectinload`, or count them with one query using `LEFT JOIN`, `COUNT` and `GROUP BY`
          - Show only 10 orders per page and change nothing else
          - Switch to MySQL
        answer: 1
        why: "It is an N+1: one query for the orders and one more for each of them. If you only need the number of lines, the most efficient way is a single query with `LEFT JOIN`, `COUNT` and `GROUP BY`."
      - q: What is a real disadvantage of `joinedload` for a large collection?
        options:
          - It does not work in PostgreSQL
          - It repeats the order's data in every row of the result, and what the database returns grows
          - It runs N+1 queries
          - It does not allow filtering
        answer: 1
        why: "A `JOIN` with a collection returns one row per line, with the order's columns repeated in each one. For collections, `selectinload` (two queries, the second with `IN`) is usually the best option."
---

## definition

The **N+1 problem** appears when a query brings a list of N rows and then one more query is sent for each of them, to bring their related data: N+1 trips to the database instead of one or two. It happens mostly with an [[orm]], which by default loads a relation the first time you read it: that is **lazy loading**. **Eager loading** brings it in advance, for all the rows at once.

## analogy

You go to the supermarket with a list of 20 ingredients (the query that brings the list) and go back home after buying each one (one query per item). You end up with everything, but you made 20 trips. Taking the whole list and buying everything in one trip is eager loading.

## problem

With two orders you do not notice it: three queries. With a thousand it is a thousand and one, each with its own trip to the database, and the page gets slow. And the code gives no warning: reading the lines of an order looks like reading one more attribute.

## code:example

### Step 1. One query brings Ana's orders

This is the store seen from Python, as in [[orm-y-sesiones]]: `Pedido` and `LineaPedido` are the tables `pedido` and `lineapedido`, and the relation `Pedido.lineas` is the list of lines of an order. The `engine` was created with `echo=True`, so SQLAlchemy writes to its log every query it sends. Ana has two orders, 1201 and 1202.

```python
from sqlmodel import Session, select

with Session(engine) as session:          # engine with echo=True
    consulta = select(Pedido).where(Pedido.cliente_id == 1)   # Ana's
    pedidos = session.exec(consulta).all()
    print(len(pedidos))
# 2
```

This is the SQL it sends, according to the log (without the date and time, or the `BEGIN` and `ROLLBACK` around it):

```text
SELECT pedido.id, pedido.cliente_id, pedido.estado, pedido.creado_en
FROM pedido
WHERE pedido.cliente_id = %(cliente_id_1)s::INTEGER
[generated in 0.00006s] {'cliente_id_1': 1}
```

One query, with the columns of `pedido`. The lines do not come: the relation has not been read yet.

### Step 2. Reading `pedido.lineas` in a loop sends one query per order

Inside the same `with`, the loop reads the lines of each order:

```python
    for pedido in pedidos:                  # inside the with of step 1
        print(pedido.id, len(pedido.lineas))   # lineas: goes to the database
# 1201 2
# 1202 2
```

`pedido.lineas` looks like an attribute, like `pedido.id`, but the first time it is read, SQLAlchemy sends a query to bring those lines. This is what the log adds: a `SELECT` right before printing each order.

```text
SELECT lineapedido.pedido_id, lineapedido.producto_id, lineapedido.cantidad, lineapedido.precio_unitario
FROM lineapedido
WHERE %(param_1)s::INTEGER = lineapedido.pedido_id
[generated in 0.00004s] {'param_1': 1201}
SELECT lineapedido.pedido_id, lineapedido.producto_id, lineapedido.cantidad, lineapedido.precio_unitario
FROM lineapedido
WHERE %(param_1)s::INTEGER = lineapedido.pedido_id
[cached since 0.0009967s ago] {'param_1': 1202}
```

Together with step 1, that is three queries for two orders: one for the list and one for each order. That is the N+1, and this is how you detect it: by looking at the SQL log. Each query is fast; what weighs is how many there are, and an [[indice]] does not reduce that number.

### Step 3. `selectinload` brings all the lines in a second query

`pedido.lineas` is a *collection*: a list of related objects. `selectinload` tells SQLAlchemy to load it up front, for all the orders in the list. It is imported from [[sqlalchemy]], the library SQLModel is built on.

```python
from sqlalchemy.orm import selectinload

with Session(engine) as session:
    consulta = (select(Pedido).where(Pedido.cliente_id == 1)
                .options(selectinload(Pedido.lineas)))   # the lines, now
    pedidos = session.exec(consulta).all()
    for pedido in pedidos:
        print(pedido.id, len(pedido.lineas))   # already loaded: no query
# 1201 2
# 1202 2
```

The log shows two queries, both before the loop: the one for the orders, the same as in step 1, and this one, which asks for the lines of all of them with `IN`, a list with the `id`s of the orders ([[in-vs-exists]]).

```text
SELECT lineapedido.pedido_id, lineapedido.producto_id, lineapedido.cantidad, lineapedido.precio_unitario
FROM lineapedido
WHERE lineapedido.pedido_id IN (%(primary_keys_1)s::INTEGER, %(primary_keys_2)s::INTEGER)
[generated in 0.00006s] {'primary_keys_1': 1201, 'primary_keys_2': 1202}
```

It is two queries, whether there are two orders or a thousand: the second one carries more `id`s inside the `IN`.

### Step 4. `joinedload` brings everything in one query, and repeats each order

`joinedload` joins the two tables with a `JOIN` in the same query.

```python
from sqlalchemy.orm import joinedload

with Session(engine) as session:
    consulta = (select(Pedido).where(Pedido.cliente_id == 1)
                .options(joinedload(Pedido.lineas)))     # one JOIN
    pedidos = session.exec(consulta).unique().all()   # each order, once
    for pedido in pedidos:
        print(pedido.id, len(pedido.lineas))
# 1201 2
# 1202 2
```

The log shows a single query, with a `LEFT OUTER JOIN`, which is the [[left-join]]:

```text
SELECT pedido.id, pedido.cliente_id, pedido.estado, pedido.creado_en, lineapedido_1.pedido_id, lineapedido_1.producto_id, lineapedido_1.cantidad, lineapedido_1.precio_unitario
FROM pedido LEFT OUTER JOIN lineapedido AS lineapedido_1 ON pedido.id = lineapedido_1.pedido_id
WHERE pedido.cliente_id = %(cliente_id_1)s::INTEGER
[generated in 0.00003s] {'cliente_id_1': 1}
```

A `JOIN` returns one row per line, and each one carries the data of its order again. This shorter query shows the shape of what arrives:

```sql
SELECT p.id, p.estado, l.producto_id
FROM pedido p
LEFT JOIN lineapedido l ON l.pedido_id = p.id
WHERE p.cliente_id = 1
ORDER BY p.id, l.producto_id;
```

```text
  id  | estado | producto_id
------+--------+-------------
 1201 | pagado |          42
 1201 | pagado |          43
 1202 | pagado |          42
 1202 | pagado |          44
(4 rows)
```

Four rows for two orders: each order appears as many times as it has lines. That is why `.unique()`: it leaves each order only once. Without it, SQLAlchemy gives an error, `The unique() method must be invoked on this Result, as it contains results that include joined eager loads against collections`. With orders that have many lines, what the `JOIN` repeats makes what the database returns grow; for collections, the SQLAlchemy documentation recommends `selectinload`.

### Step 5. If you only need a number, one SQL query

To show how many lines each order has you do not need to load the lines: it is enough to count them in the database, with `LEFT JOIN`, `COUNT` and `GROUP BY` ([[group-by]]).

```sql
SELECT p.id, count(l.producto_id) AS lineas
FROM pedido p
LEFT JOIN lineapedido l ON l.pedido_id = p.id
GROUP BY p.id
ORDER BY p.id;
```

```text
  id  | lineas
------+--------
 1201 |      2
 1202 |      2
 1203 |      1
 1204 |      1
 1205 |      1
 1206 |      1
 1207 |      1
(7 rows)
```

One query for the seven orders, and only the numbers reach the application. This is the usual split between the ORM and SQL: the ORM for the day to day, because it writes simple queries quickly, passes the values as parameters ([[inyeccion-sql]]) and works well with migrations ([[migraciones-con-alembic]]); hand-written SQL for reports, aggregations, [[window-function]]s and changes over many rows at once, like [[proyecto-informe-de-ventas]]. And in both cases, knowing how to read the SQL the ORM sends.

### Step 6. In the project: `crear_pago` reads the lines of a single order

The relation lives in `app/pedidos/models.py`, inside `Pedido` ([[orm-y-sesiones]]):

```python
# app/pedidos/models.py, inside Pedido
    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")
```

It is used by `crear_pago`, the endpoint for `POST /v1/pagos`, to work out how much to charge ([[proyecto-pedidos-con-login]]):

```python
# app/pagos/router.py, inside crear_pago
    pedido = session.get(Pedido, datos.pedido_id)
    monto = calcular_total(pedido.lineas)   # with the store's discount
```

With order 1204, the log shows two queries: the one from `session.get`, which looks up the order by its key, and the one for the lines, the same as in step 2. Here it is fine: N is 1, a single order. The N+1 would appear in a loop that worked out the total of many orders, like the one in the risky example.

## bad

```python
with Session(engine) as session:
    pedidos = session.exec(select(Pedido)).all()   # 1 query: the orders
    totales = {}
    for pedido in pedidos:
        totales[pedido.id] = calcular_total(pedido.lineas)  # 1 per order
```

It is the example from [[orm-y-sesiones]]. `calcular_total`, from `app/pedidos/service.py`, adds up the lines of an order. With two orders that is three queries; with the seven orders of this track, eight; with 100, 101.

## good

```python
from sqlalchemy.orm import selectinload

with Session(engine) as session:
    consulta = select(Pedido).options(selectinload(Pedido.lineas))
    pedidos = session.exec(consulta).all()   # 2 queries: orders and lines
    totales = {}
    for pedido in pedidos:
        totales[pedido.id] = calcular_total(pedido.lineas)   # already loaded
```

With the seven orders, two queries: the one for the orders and the one for their lines, with the seven `id`s inside the `IN`.

## bridge:typescript

A list of 50 cards where each card asks the server for its own data with a `fetch`: one request for the list and 50 more, 51 in total. It is the same N+1, with HTTP requests instead of queries. And the fix is the same: an endpoint that returns the list with what each card needs, or a single request with all the `id`s together, like the `IN` of `selectinload`.

## interview

The N+1 happens when I bring a list with one query and the ORM sends another one for each element when I read a relation: with a thousand orders, a thousand and one. It is easy to introduce because reading `pedido.lineas` looks like reading an attribute, and I detect it by looking at the SQL log. I solve it with eager loading: `selectinload`, a second query with `IN` for all the rows, which is usually the best one for collections; or `joinedload`, a single `JOIN`, which repeats the parent's data in every row. If I only need a number, one query with `LEFT JOIN`, `COUNT` and `GROUP BY`. I use the ORM for the day to day and drop down to SQL for reports, aggregations and bulk changes, and I know how to read the SQL the ORM generates.

## myths

- **"Reading `pedido.lineas` does not query anything: it is an attribute."** The first time you read it, SQLAlchemy sends a `SELECT` to bring the lines (step 2). So that it does not happen without you noticing, `raiseload(Pedido.lineas)`, in `.options()` like `selectinload`, makes reading it without having loaded it give an error, `'Pedido.lineas' is not available due to lazy='raise'`, instead of a hidden query.
- **"`joinedload` is always better, because it makes a single query."** With a collection, the `JOIN` repeats the order's data in every line, and you have to add `.unique()` (step 4). For collections, the SQLAlchemy documentation says `selectinload` is, in most cases, the simplest and most efficient way.
- **"`selectinload` makes one query per order, just before the loop."** It makes a single query for the lines of all the orders, with their `id`s inside an `IN` (step 3): with two orders and with seven, two queries in total.

## engines

- **It does not depend on the engine.** The N+1 is caused by the queries the code sends, not by the database: with MySQL, SQL Server or Oracle the loop in step 2 would send one query per order just the same, and changing engines does not fix it.
- **Other ORMs.** Django loads up front with `select_related`, which does a `JOIN`, and `prefetch_related`, which does a separate query per relation and joins the results in Python. In Hibernate, `join fetch`; in Entity Framework, `Include`; in TypeORM, `leftJoinAndSelect`.

---
title: "SELECT, WHERE, ORDER BY, LIMIT and execution order"
short: SELECT & execution order
summary: "SELECT picks columns, WHERE filters rows, ORDER BY sorts and LIMIT cuts. PostgreSQL doesn't run them in the order they are written."
concepts:
  select:
    name: SELECT
    aliases:
      - WHERE
      - consulta
      - query
  orden-de-ejecucion-sql:
    name: query execution order
    aliases:
      - orden de ejecución de una consulta
      - orden lógico
      - logical order
  order-by-y-limit:
    name: ORDER BY and LIMIT
    aliases:
      - ORDER BY y LIMIT
      - OFFSET
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You want the three approved payments with the highest amount, with their `id` and their `monto`. Which query returns them?
        options:
          - "`SELECT id, monto FROM pago ORDER BY monto DESC LIMIT 3;`"
          - "`SELECT id, monto FROM pago WHERE estado = 'aprobado' ORDER BY monto DESC LIMIT 3;`"
          - "`SELECT id, monto FROM pago WHERE estado = 'aprobado' ORDER BY monto ASC LIMIT 3;`"
          - "`SELECT id, monto FROM pago HAVING monto > 0 ORDER BY monto DESC LIMIT 3;`"
        answer: 1
        why: "`WHERE` keeps only the approved ones, `ORDER BY monto DESC` puts the largest on top and `LIMIT 3` keeps three: payments 502, 503 and 501. Without the `WHERE`, payment 505 sneaks in, and it was rejected. With `ASC` you get the three smallest amounts. And the fourth gives an error: `HAVING` filters groups, not rows, and `id` and `monto` are neither grouped nor inside an aggregation."
      - q: This query fails. In which clause could you use the alias `subtotal`?
        code: |
          SELECT pedido_id, cantidad * precio_unitario AS subtotal
          FROM lineapedido
          WHERE subtotal > 50000;
        lang: sql
        options:
          - In WHERE
          - In HAVING
          - In ORDER BY
          - In FROM
        answer: 2
        why: "The alias is born in the `SELECT`, which runs after `FROM`, `WHERE`, `GROUP BY` and `HAVING`. `ORDER BY` runs after the `SELECT`, so the alias already exists there. In `WHERE` you have to repeat the expression."
---

## definition

A **query** is a question you ask the database, written in SQL. **`SELECT`** says which columns you want to see and `FROM`, which table they come from; **`WHERE`** says which rows get through, **`ORDER BY`** in which order they go and **`LIMIT`** how many you want at most.

They are written in that order, but PostgreSQL runs them in a different one: first it takes the table, then it filters, then it computes the columns, and at the end it sorts and cuts. Knowing that **execution order** explains two very common errors.

## analogy

It's like serving a dish from a recipe. You take the ingredients out of the fridge (`FROM`, the table), throw away the spoiled ones (`WHERE`, the filter), cut only what you'll use (`SELECT`, the columns), arrange it on the plate (`ORDER BY`) and serve two portions (`LIMIT`). The restaurant menu, on the other hand, names the dish first, just as the query starts with `SELECT`.

## problem

If you don't know the execution order, you run into two errors. You use in `WHERE` a name you made up in the `SELECT`, and PostgreSQL answers that the column doesn't exist. Or you ask for a page of results without saying in which order, and two pages in a row repeat or skip rows with no error to warn you.

## code:example

### Step 1. `SELECT` picks the columns of a table

The `pago` table stores the store's payments: each row is a payment, with its `id`, the order it pays (`pedido_id`), the `monto` (amount) in pesos and its `estado` (status), `aprobado` (approved) or `rechazado` (rejected). This query asks for those four columns from every row. The table's fifth column, `clave_idempotencia`, doesn't appear because you don't name it.

```sql
SELECT id, pedido_id, monto, estado   -- the columns, in this order
FROM pago;                            -- the table the rows come from
```

```text
 id  | pedido_id | monto  |  estado
-----+-----------+--------+-----------
 501 |      1201 |  63000 | aprobado
 502 |      1202 | 142200 | aprobado
 503 |      1203 |  76000 | aprobado
 504 |      1205 |  50000 | aprobado
 505 |      1206 | 108000 | rechazado
(5 rows)
```

Below each query is what PostgreSQL answered, as is: the rows and, at the end, how many there are (`5 rows`).

### Step 2. `WHERE` lets through only the rows that meet a condition

`WHERE` is checked row by row: a row that meets the condition stays and one that doesn't disappears from the result. A text value is written in single quotes, like `'aprobado'`. Payment 505, rejected, no longer appears.

```sql
SELECT id, pedido_id, monto, estado
FROM pago
WHERE estado = 'aprobado';   -- only the payments that were charged
```

```text
 id  | pedido_id | monto  |  estado
-----+-----------+--------+----------
 501 |      1201 |  63000 | aprobado
 502 |      1202 | 142200 | aprobado
 503 |      1203 |  76000 | aprobado
 504 |      1205 |  50000 | aprobado
(4 rows)
```

### Step 3. `ORDER BY` sorts and `LIMIT` cuts

`ORDER BY monto` sorts from smallest to largest: that's ascending order, `ASC`, the one used if you don't say anything. With `DESC`, descending, it goes from largest to smallest. `LIMIT 2` keeps the first two rows of that order: the two highest payments, approved or not.

```sql
SELECT id, monto, estado
FROM pago
ORDER BY monto DESC   -- the highest first
LIMIT 2;              -- and only two rows
```

```text
 id  | monto  |  estado
-----+--------+-----------
 502 | 142200 | aprobado
 505 | 108000 | rechazado
(2 rows)
```

### Step 4. It's written in one order and run in another

PostgreSQL first takes the rows from `FROM` and filters them with `WHERE`. Then it puts the rows that share a value into groups, with `GROUP BY`, and drops the groups that don't meet a condition, with `HAVING`. Both are explained, with an example, in a later topic of the track ([[group-by-y-having]]). Only then does it compute the `SELECT` columns, sort with `ORDER BY` and cut with `LIMIT`. That's why an alias, the name you give a column with `AS`, doesn't exist yet when the `WHERE` runs. Here, in `lineapedido`, each row is one line of an order: which product (`producto_id`), how many units (`cantidad`) and at what price (`precio_unitario`).

```sql
SELECT pedido_id, producto_id, cantidad * precio_unitario AS subtotal
FROM lineapedido
WHERE subtotal > 50000;
```

```text
ERROR:  column "subtotal" does not exist
LINE 3: WHERE subtotal > 50000;
              ^
```

PostgreSQL answers that the column `subtotal` doesn't exist, and the `^` arrow points to where you used it. In `WHERE` you repeat the expression. In `ORDER BY`, on the other hand, the alias works, because it runs after the `SELECT`. If the expression is long, there's another way out: a CTE, a named query written before the main one, which the main one uses like a table that exists only for that query. [[cte]]s are also explained, with an example, in a later topic of the track.

```sql
SELECT pedido_id, producto_id, cantidad * precio_unitario AS subtotal
FROM lineapedido
WHERE cantidad * precio_unitario > 50000   -- in WHERE, the whole expression
ORDER BY subtotal DESC, pedido_id;         -- in ORDER BY, the alias already exists
```

```text
 pedido_id | producto_id | subtotal
-----------+-------------+----------
      1202 |          44 |   120000
      1206 |          44 |   120000
      1203 |          42 |    76000
      1207 |          42 |    76000
(4 rows)
```

Two lines are worth 120000 and two others, 76000: `pedido_id`, after the comma, decides the order among the ones that tie.

### Step 5. Paging: `LIMIT` and `OFFSET`, always with `ORDER BY`

A long list is delivered in pages. `OFFSET` says how many rows to skip before starting: with pages of two customers, the second one is `LIMIT 2 OFFSET 2`. The PostgreSQL documentation warns that, without an `ORDER BY` that leaves a unique order, `LIMIT` returns an unpredictable subset of rows. Sorting by `id`, which never repeats, makes each page always the same.

```sql
SELECT id, nombre
FROM cliente
ORDER BY id         -- a unique order: the id never repeats
LIMIT 2 OFFSET 2;   -- page 2: skips two customers and brings two
```

```text
 id | nombre
----+--------
  3 | Marta
  4 | Pedro
(2 rows)
```

`OFFSET` has a cost: PostgreSQL computes the rows it skips anyway, so a very distant page is slow. The alternative is [[paginacion-por-cursor]]: remember the last `id` you saw and ask for the next ones with `WHERE id > 2 ORDER BY id LIMIT 2`, which brings the same two customers without skipping any row.

### Step 6. In the project: finding a customer by email

It's `buscar_por_email`, from `app/clientes/service.py`. It's called by `guardar_cliente`, before registering someone, so an email isn't repeated, and by the login, to find the customer who signs in. It doesn't write SQL: SQLModel builds it from `select(Cliente).where(Cliente.email == email)` ([[orm-y-sesiones]]).

```python
# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    # .where(...) is the WHERE; .first() takes the first row, or None
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

This is the SQL it sends when you look up Ana. SQLAlchemy writes it to its log if you create the engine with `echo=True`; the log adds the date and time to each line, which aren't shown here.

```text
SELECT cliente.id, cliente.nombre, cliente.email, cliente.password_hash
FROM cliente
WHERE cliente.email = %(email_1)s::VARCHAR
[generated in 0.00005s] {'email_1': 'ana@example.com'}
```

It's the same `SELECT … FROM … WHERE` from the previous steps, with each column preceded by its table's name. The email doesn't go inside the query text: `%(email_1)s` is a placeholder, and the value travels separately, on the last line, as a parameter (`::VARCHAR` tells PostgreSQL it's text). That way, an email with quotes can't change the query: it's the defense against SQL injection ([[inyeccion-sql]]).

## bad

```sql
SELECT *              -- every column, password_hash too
FROM cliente
LIMIT 2 OFFSET 2;     -- page 2, but in what order?
```

```text
 id | nombre |       email       | password_hash
----+--------+-------------------+---------------
  3 | Marta  | marta@example.com | relleno
  4 | Pedro  | pedro@example.com | relleno
(2 rows)
```

`*` brings every column, including `password_hash`, the password hash, which no screen should receive. And without `ORDER BY`, PostgreSQL decides which are "the next two": today Marta and Pedro come out, but it only takes one row changing for the page to repeat or skip a customer.

## good

```sql
SELECT id, nombre, email   -- only what the screen shows
FROM cliente
ORDER BY id                -- a unique, stable order
LIMIT 2 OFFSET 2;
```

```text
 id | nombre |       email
----+--------+-------------------
  3 | Marta  | marta@example.com
  4 | Pedro  | pedro@example.com
(2 rows)
```

You name the columns you need and sort by one that doesn't repeat: each page is always the same.

## bridge:typescript

A query looks like chaining array methods: `WHERE` is `filter`, `SELECT` is `map`, `ORDER BY` is `sort` and `LIMIT` with `OFFSET` is `slice`. `pagos.filter(p => p.estado === 'aprobado').sort((a, b) => b.monto - a.monto).slice(0, 3)` gives the three highest approved payments. What confuses most: in TypeScript the calls run in the order you write them, and in SQL the `SELECT` goes first but runs almost last. Also, SQL is declarative: you say which rows you want, not how to find them, and PostgreSQL chooses the path.

## interview

Even though I write `SELECT` first, PostgreSQL takes the rows from `FROM`, filters with `WHERE`, groups with `GROUP BY` and `HAVING`, computes the `SELECT`, sorts with `ORDER BY` and cuts with `LIMIT` at the end. That's why an alias from the `SELECT` doesn't exist in `WHERE`, where I repeat the expression, and does exist in `ORDER BY`. To paginate I always sort by a unique column, because without `ORDER BY` the order isn't guaranteed and pages can repeat or skip rows. If the table is large, I prefer a cursor, `WHERE id > last`, to a large `OFFSET`, because the rows it skips are computed anyway. And I name the columns I need instead of using `SELECT *`.

## myths

- **"I can use in `WHERE` the alias I set in the `SELECT`."** `WHERE` runs before the `SELECT`, so the alias doesn't exist yet: PostgreSQL answers `column "subtotal" does not exist`. In `WHERE` you repeat the expression; the alias works in `ORDER BY`, which comes later.
- **"Without `ORDER BY`, rows come out in the order I saved them."** They come out in whatever order is fastest for PostgreSQL, and its documentation says you must not rely on it. For example, if you change the coffee's stock and repeat `SELECT id, nombre FROM producto`, the coffee moves from first place to last. If the order matters, you ask for it with `ORDER BY`.
- **"`OFFSET` is free: page 1000 costs the same as the first one."** PostgreSQL computes every row it skips before returning the ones you asked for, and its documentation warns that a large `OFFSET` might be inefficient. With a cursor, `WHERE id > last`, the query has no rows to skip.

## engines

- **Limiting rows.** PostgreSQL and MySQL use `LIMIT`. SQL Server uses `TOP` or `OFFSET … ROWS FETCH NEXT … ROWS ONLY`, and Oracle, `OFFSET` and `FETCH FIRST … ROWS ONLY`. PostgreSQL also accepts `FETCH FIRST`.
- **Where an empty value goes when sorting.** A column with no value, [[null-sql]], goes last in ascending order in PostgreSQL and Oracle, and first in MySQL and SQL Server. PostgreSQL lets you choose with `NULLS FIRST` and `NULLS LAST`.
- **`ILIKE`.** It compares a text with a pattern without distinguishing upper from lower case. It's specific to PostgreSQL: its documentation states it isn't in the SQL standard.

---
title: "CTEs (WITH), UNION and UNION ALL"
short: CTEs & UNION
summary: "A CTE is a named query written first with WITH. UNION joins two results and removes duplicates; UNION ALL keeps them."
concepts:
  cte:
    name: CTE
    aliases:
      - WITH
      - common table expression
      - expresión de tabla común
  cte-recursiva:
    name: recursive CTE
    aliases:
      - CTE recursiva
      - WITH RECURSIVE
  union-vs-union-all:
    name: UNION vs. UNION ALL
    aliases:
      - UNION frente a UNION ALL
      - UNION
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You need to list a category and all its subcategories, at any depth. What do you use?
        options:
          - A GROUP BY
          - A correlated subquery
          - A recursive CTE (WITH RECURSIVE)
          - A UNION ALL of the table with itself
        answer: 2
        why: "A hierarchy of variable depth is walked with `WITH RECURSIVE`: a base part and a part that joins with what has already been found, until no new rows appear."
  - type: choice
    prompt: What does it return?
    items:
      - q: With UNION ALL, this query returns two rows. How many would it return with UNION?
        code: |
          SELECT producto_id FROM lineapedido WHERE pedido_id = 1203
          UNION ALL
          SELECT producto_id FROM lineapedido WHERE pedido_id = 1207;
        lang: sql
        options:
          - "One: both orders are for the same product, 42"
          - Two, the same as with UNION ALL
          - Four
          - None
        answer: 0
        why: "Each order has a single line, and both are for coffee, product 42. `UNION ALL` keeps both rows; `UNION` removes the duplicates and keeps one."
---

## definition

A **CTE** (*common table expression*) is a named query written before the main one, with `WITH name AS (…)`. The main query uses it as if it were a table, a table that exists only for that query. It lets you split a long query into named steps, which read from top to bottom.

**`UNION`** joins the rows of two queries into a single result and removes the duplicates. **`UNION ALL`** joins them without removing anything.

## analogy

It's like writing a calculation in the margin of the page with a title, "spending per customer", before solving the exercise: afterwards you refer to it by its title, as many times as you need (the CTE). `UNION` is joining two guest lists and crossing out the repeated names; `UNION ALL` is stapling one list behind the other, without checking anything.

## problem

Without a CTE, a multi-step query is written with subqueries nested inside one another: you read it from the inside out and, if a result is needed twice, you have to write it twice. And using `UNION` where there can't be duplicates forces PostgreSQL to look for them anyway: it's work that serves no purpose.

## code:example

### Step 1. A CTE is a named query, written first with `WITH`

In [[select-y-orden-de-ejecucion]], the alias `subtotal` couldn't be used in the `WHERE`, because the `WHERE` runs before the `SELECT` ([[orden-de-ejecucion-sql]]). With a CTE, the `lineas` query computes `subtotal` first, and for the main query it is already one more column.

```sql
WITH lineas AS (                      -- 1. the named query
  SELECT pedido_id, producto_id, cantidad * precio_unitario AS subtotal
  FROM lineapedido
)
SELECT pedido_id, producto_id, subtotal
FROM lineas                           -- 2. used like a table
WHERE subtotal > 50000                -- here subtotal already exists
ORDER BY subtotal DESC, pedido_id;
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

These are the same four lines you got by repeating the expression in the `WHERE`.

### Step 2. The CTE is used like a table, even twice

This is a two-step question: which customers spend more than the average. The `gasto` CTE adds up each customer's approved payments, with a `JOIN` and a `GROUP BY` ([[group-by-y-having]]), and the main query uses it twice: to read each total and, in a subquery, to get their average ([[subconsultas]]).

```sql
WITH gasto AS (
  SELECT p.cliente_id, SUM(pa.monto) AS total
  FROM pago pa
  JOIN pedido p ON p.id = pa.pedido_id
  WHERE pa.estado = 'aprobado'
  GROUP BY p.cliente_id
)
SELECT cliente_id, total
FROM gasto
WHERE total > (SELECT AVG(total) FROM gasto);   -- gasto, a second time
```

```text
 cliente_id | total
------------+--------
          1 | 205200
(1 row)
```

Ana spent 205200, Luis 76000 and Marta 50000: the average is 110400 and only Ana is above it. Without the CTE, you would have to write the sum per customer twice. The subquery in the `WHERE` uses nothing from the outer query: it is not a correlated subquery, the kind that is repeated for each row, so the average is computed once.

### Step 3. Several chained CTEs read from top to bottom

A CTE can use the ones that come before it, separated by commas. Here, the first adds up the lines of each order; the second keeps the ones of 100000 pesos or more and subtracts the store's 10 % discount, with integer division, like the prices.

```sql
WITH totales AS (                -- 1. the sum of each order
  SELECT pedido_id, SUM(cantidad * precio_unitario) AS total
  FROM lineapedido
  GROUP BY pedido_id
),
con_descuento AS (               -- 2. uses totales: the ones with a discount
  SELECT pedido_id, total, total - total / 10 AS a_pagar
  FROM totales
  WHERE total >= 100000
)
SELECT pedido_id, total, a_pagar
FROM con_descuento
ORDER BY pedido_id;
```

```text
 pedido_id | total  | a_pagar
-----------+--------+---------
      1202 | 158000 |  142200
      1206 | 120000 |  108000
(2 rows)
```

`a_pagar` is exactly the amount of payments 502 and 505: the same thing the store computes. Chained CTEs are also the backbone of [[proyecto-informe-de-ventas]].

### Step 4. `UNION` joins two results and removes duplicates; `UNION ALL` doesn't

The products of order 1201 (coffee and cup) and those of order 1202 (grinder and coffee). `UNION` joins them and removes the repeated coffee. The `ORDER BY` at the end sorts the whole result.

```sql
SELECT producto_id FROM lineapedido WHERE pedido_id = 1201
UNION                                 -- removes the duplicates
SELECT producto_id FROM lineapedido WHERE pedido_id = 1202
ORDER BY producto_id;
```

```text
 producto_id
-------------
          42
          43
          44
(3 rows)
```

`UNION ALL` keeps all four rows, with the coffee twice:

```sql
SELECT producto_id FROM lineapedido WHERE pedido_id = 1201
UNION ALL                             -- keeps everything
SELECT producto_id FROM lineapedido WHERE pedido_id = 1202
ORDER BY producto_id;
```

```text
 producto_id
-------------
          42
          42
          43
          44
(4 rows)
```

To remove the duplicates, `UNION` has to compare all the rows with each other, and that costs; `UNION ALL` compares nothing. The two queries being joined have to return the same number of columns, with compatible types.

### Advanced. In another database: a recursive CTE {fuera}

The store has no hierarchies. A typical case is categories: each one points to its parent category, and you don't know how many levels there are. `WITH RECURSIVE` has two parts joined by `UNION ALL`: the base part, which gives the starting point, and the recursive part, which looks for the children of what has already been found. It repeats until no new rows appear.

```sql
BEGIN;
CREATE TABLE categoria (
  id INTEGER PRIMARY KEY, nombre VARCHAR, padre_id INTEGER
);
INSERT INTO categoria VALUES
  (1, 'Cocina', NULL), (2, 'Café', 1), (3, 'Molinillos', 2), (4, 'Tazas', 1);
WITH RECURSIVE arbol AS (
  SELECT id, nombre, 1 AS nivel FROM categoria WHERE id = 1   -- 1. the base
  UNION ALL
  SELECT c.id, c.nombre, a.nivel + 1                          -- 2. children
  FROM categoria c JOIN arbol a ON c.padre_id = a.id
)
SELECT nombre, nivel FROM arbol ORDER BY nivel, id;
ROLLBACK;
```

```text
BEGIN
CREATE TABLE
INSERT 0 4
   nombre   | nivel
------------+-------
 Cocina     |     1
 Café       |     2
 Tazas      |     2
 Molinillos |     3
(4 rows)

ROLLBACK
```

## bad

```sql
SELECT id FROM pedido WHERE estado = 'pagado'
UNION                          -- looks for duplicates that can't exist
SELECT id FROM pedido WHERE estado = 'pendiente'
ORDER BY id;
```

```text
  id
------
 1201
 1202
 1203
 1204
 1206
(5 rows)
```

An order can't be paid and pending at the same time, so there are no duplicates to remove. Even so, `UNION` compares all the rows to look for them: with many rows, that's wasted work.

## good

```sql
SELECT id FROM pedido
WHERE estado IN ('pagado', 'pendiente')   -- a single query
ORDER BY id;
```

```text
  id
------
 1201
 1202
 1203
 1204
 1206
(5 rows)
```

The same rows, without joining two queries. If they had to be two queries, `UNION ALL` would give the same without looking for duplicates.

## bridge:typescript

A CTE is like pulling out a named variable instead of nesting calls: `const gasto = sumarPorCliente(pagos); const promedio = media(gasto); gasto.filter(g => g.total > promedio)`. `UNION ALL` is `[...a, ...b]`, and `UNION`, `[...new Set([...a, ...b])]`. The difference: in TypeScript the variable exists in the whole block; a CTE exists only inside the query that declares it.

## interview

A CTE is a named query, declared with `WITH` before the main one, that is used like a table that only exists inside that query. I prefer it to nested subqueries when there are several steps or when I need the same result twice, because it reads from top to bottom. For hierarchies of variable depth I use `WITH RECURSIVE`: a base part and a recursive part joined by `UNION ALL`. `UNION` joins two results and removes the duplicates, which has a cost; `UNION ALL` keeps them and is cheaper, so I use `UNION ALL` unless I need to remove duplicates. Both parts have to have the same number of columns and compatible types.

## myths

- **"`UNION` and `UNION ALL` give the same."** Only if there are no duplicate rows. `UNION` removes them and `UNION ALL` keeps them: the products of orders 1201 and 1202 are three with `UNION` and four with `UNION ALL`. And even if there are no duplicates, `UNION` looks for them anyway.
- **"A CTE is always computed separately, like a temporary table."** Since PostgreSQL 12, a CTE that is not recursive, doesn't change data and is used only once is merged into the main query, and PostgreSQL optimizes it as a whole. The `lineas` in step 1 is merged; the `gasto` in step 2, which is used twice, is computed separately. `MATERIALIZED` forces it to be computed separately, and `NOT MATERIALIZED`, to be merged.
- **"With `UNION` I can join any two queries."** They have to return the same number of columns, with compatible types. Joining `SELECT id, nombre FROM cliente` with `SELECT id FROM producto` gives `each UNION query must have the same number of columns`, and joining `nombre` with `precio`, `UNION types character varying and integer cannot be matched`.

## engines

- **CTE in MySQL.** MySQL supports them, recursive ones too, since version 8.0.
- **Recursive CTE in SQL Server.** It is written without the word `RECURSIVE`: `WITH arbol AS (…)`, with the base part and the recursive part joined by `UNION ALL`, as in PostgreSQL.

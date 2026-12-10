---
title: "Window functions: ROW_NUMBER, RANK, LAG and LEAD"
short: Window functions
summary: "A window function computes a value per row by looking at a group of related rows, without merging them into one as GROUP BY does."
concepts:
  window-function:
    name: window function
    aliases:
      - función de ventana
      - OVER
  partition-by:
    name: PARTITION BY
  row-number-rank-dense-rank:
    name: ROW_NUMBER, RANK and DENSE_RANK
    aliases:
      - ROW_NUMBER, RANK y DENSE_RANK
  lag-y-lead:
    name: LAG and LEAD
    aliases:
      - LAG y LEAD
exercises:
  - type: choice
    prompt: What does it return?
    items:
      - q: Sorted from highest to lowest subtotal, the order lines are worth 120000, 120000, 76000, 76000, 50000 and some smaller ones. What does `DENSE_RANK()` return for the 50000 one?
        options:
          - "3"
          - "5"
          - "4"
          - "2"
        answer: 0
        why: "`DENSE_RANK` leaves no gaps: 120000 is 1, 76000 is 2 and 50000 is 3. `RANK` does leave them and would give it a 5, because there are four lines before it."
  - type: choice
    prompt: Quick question
    items:
      - q: Which expression computes how much the total changed compared with the same customer's previous order?
        options:
          - "`ROW_NUMBER() OVER (PARTITION BY cliente_id)`"
          - "`total - LAG(total) OVER (PARTITION BY cliente_id ORDER BY creado_en)`"
          - "`SUM(total)` with `GROUP BY cliente_id`"
          - "`LEAD(total)` without `OVER`"
        answer: 1
        why: "`LAG` brings the value of the previous row within the partition, in the order that `ORDER BY` says: the same customer's previous order. `ROW_NUMBER` only numbers rows, `GROUP BY` leaves one row per customer and `LEAD` looks at the next row, and without `OVER` it is not a window function."
---

## definition

A **window function** computes a value for each row by looking at a group of rows related to it, the **window**. Unlike `GROUP BY`, it does not merge those rows into one: every row is still there and gains a computed column.

They are written with **`OVER (…)`**. Inside, **`PARTITION BY`** says which rows make up each group and `ORDER BY`, in which order they are walked. The most common ones number rows (`ROW_NUMBER`, `RANK`, `DENSE_RANK`) or look at the previous or the next row (`LAG` and `LEAD`).

## analogy

It's the standings table of a league. Each team keeps its row (they are not merged as in a `GROUP BY`), but you see its position within its group (`PARTITION BY` by group, `ORDER BY` by points) and how many points it is ahead of the team above (`LAG`).

## problem

Without window functions, questions like "each customer's last order", "everyone's rank" or "how much it changed compared with the previous one" force you to join the table with itself or to write correlated subqueries, long and slow. And since they are computed after the `WHERE`, filtering by them in the same query gives an error.

## code:example

### Step 1. All the rows are still there, with one more column

With `GROUP BY`, the sum of the approved payments is a single row ([[group-by-y-having]]). With `OVER ()`, the same sum appears in each of the four payments: the empty parentheses say that the window is the whole result.

```sql
SELECT id, monto,
       SUM(monto) OVER () AS total   -- the sum, without merging the rows
FROM pago
WHERE estado = 'aprobado'
ORDER BY id;
```

```text
 id  | monto  | total
-----+--------+--------
 501 |  63000 | 331200
 502 | 142200 | 331200
 503 |  76000 | 331200
 504 |  50000 | 331200
(4 rows)
```

This way you can put each payment next to the total, without another query.

### Step 2. `ORDER BY` inside `OVER`: numbering and accumulating

`ORDER BY` inside `OVER` walks the rows in an order. `ROW_NUMBER()` numbers them from 1, and `SUM` with an order adds up to the current row: it is a running total.

```sql
SELECT id, monto,
       ROW_NUMBER() OVER (ORDER BY id) AS n,         -- 1, 2, 3…
       SUM(monto) OVER (ORDER BY id) AS acumulado    -- up to this row
FROM pago
WHERE estado = 'aprobado'
ORDER BY id;
```

```text
 id  | monto  | n | acumulado
-----+--------+---+-----------
 501 |  63000 | 1 |     63000
 502 | 142200 | 2 |    205200
 503 |  76000 | 3 |    281200
 504 |  50000 | 4 |    331200
(4 rows)
```

### Step 3. `PARTITION BY` restarts the count in each group

`PARTITION BY cliente_id` splits the rows into one group per customer, and the numbering starts over in each one. Here, each customer's orders, from the most recent to the oldest by `creado_en`, their creation date. `creado_en::date` shows only the day, without the time: `::` converts a value to another type ([[tablas-tipos-y-null]]).

```sql
SELECT cliente_id, id AS pedido, creado_en::date AS dia,
       ROW_NUMBER() OVER (PARTITION BY cliente_id
                          ORDER BY creado_en DESC) AS n
FROM pedido
ORDER BY cliente_id, n;
```

```text
 cliente_id | pedido |    dia     | n
------------+--------+------------+---
          1 |   1202 | 2026-10-05 | 1
          1 |   1201 | 2026-10-01 | 2
          2 |   1204 | 2026-10-09 | 1
          2 |   1203 | 2026-10-07 | 2
          3 |   1207 | 2026-10-12 | 1
          3 |   1206 | 2026-10-11 | 2
          3 |   1205 | 2026-10-09 | 3
(7 rows)
```

The 1 of each customer is their most recent order.

### Step 4. Each customer's last order: compute in a CTE and filter outside

To keep the 1 of each customer you can't write `WHERE n = 1` in the same query: window functions are computed after the `WHERE` ([[orden-de-ejecucion-sql]]), and PostgreSQL answers with an error (you see it in the risky example). The way out is to compute them in a [[cte]] and filter in the outer query, where `n` is already a column.

```sql
WITH ordenados AS (
  SELECT cliente_id, id, creado_en,
         ROW_NUMBER() OVER (PARTITION BY cliente_id
                            ORDER BY creado_en DESC) AS n
  FROM pedido
)
SELECT cliente_id, id AS ultimo, creado_en::date AS dia
FROM ordenados
WHERE n = 1                -- here n already exists
ORDER BY cliente_id;
```

```text
 cliente_id | ultimo |    dia
------------+--------+------------
          1 |   1202 | 2026-10-05
          2 |   1204 | 2026-10-09
          3 |   1207 | 2026-10-12
(3 rows)
```

It's the classic "the last one of each group". With `WHERE n <= 2` you would get the last two of each customer: the "top N per group".

### Step 5. `RANK` and `DENSE_RANK` with a tie, and `LAG` to look at the previous row

Orders 1203 and 1207 add up to the same amount, 76000. `ROW_NUMBER` gives them different numbers, and that's why it carries `pedido_id` to break the tie: otherwise, which one goes first would be decided by PostgreSQL. `RANK` gives them the same position and skips the next one; `DENSE_RANK`, the same position without skipping. The `totales` CTE adds up the lines of each order.

```sql
WITH totales AS (
  SELECT pedido_id, SUM(cantidad * precio_unitario) AS total
  FROM lineapedido
  GROUP BY pedido_id
)
SELECT pedido_id, total,
       ROW_NUMBER() OVER (ORDER BY total DESC, pedido_id),
       RANK() OVER (ORDER BY total DESC),
       DENSE_RANK() OVER (ORDER BY total DESC)
FROM totales
ORDER BY total DESC, pedido_id;
```

```text
 pedido_id | total  | row_number | rank | dense_rank
-----------+--------+------------+------+------------
      1202 | 158000 |          1 |    1 |          1
      1206 | 120000 |          2 |    2 |          2
      1203 |  76000 |          3 |    3 |          3
      1207 |  76000 |          4 |    3 |          3
      1201 |  63000 |          5 |    5 |          4
      1205 |  50000 |          6 |    6 |          5
      1204 |  25000 |          7 |    7 |          6
(7 rows)
```

`LAG(column)` brings the value of the previous row of the window, and `LEAD(column)`, that of the next one. Subtracting the previous one tells you how much the total changed compared with the same customer's previous order.

```sql
WITH totales AS (
  SELECT pedido_id, SUM(cantidad * precio_unitario) AS total
  FROM lineapedido
  GROUP BY pedido_id
)
SELECT p.cliente_id AS cliente, t.pedido_id AS pedido, t.total,
       t.total - LAG(t.total) OVER (PARTITION BY p.cliente_id
                                    ORDER BY p.creado_en) AS cambio
FROM totales t
JOIN pedido p ON p.id = t.pedido_id      -- to know the customer and the date
ORDER BY p.cliente_id, p.creado_en;
```

```text
 cliente | pedido | total  | cambio
---------+--------+--------+--------
       1 |   1201 |  63000 |
       1 |   1202 | 158000 |  95000
       2 |   1203 |  76000 |
       2 |   1204 |  25000 | -51000
       3 |   1205 |  50000 |
       3 |   1206 | 120000 |  70000
       3 |   1207 |  76000 | -44000
(7 rows)
```

Each customer's first order has no previous one: `LAG` gives `NULL` and the change comes out empty. Each customer's rank, with `RANK`, is the last piece of [[proyecto-informe-de-ventas]].

## bad

```sql
SELECT id, monto
FROM pago
WHERE ROW_NUMBER() OVER (ORDER BY monto DESC) <= 3;
```

```text
ERROR:  window functions are not allowed in WHERE
LINE 3: WHERE ROW_NUMBER() OVER (ORDER BY monto DESC) <= 3;
              ^
```

You wanted the three highest payments. But the `WHERE` runs before the window functions: when it filters, each payment's rank doesn't exist yet. With an alias, `WHERE puesto <= 3`, the error is a different one, `column "puesto" does not exist`, for the same reason.

## good

```sql
WITH ranking AS (
  SELECT id, monto, ROW_NUMBER() OVER (ORDER BY monto DESC) AS puesto
  FROM pago
)
SELECT id, monto, puesto
FROM ranking
WHERE puesto <= 3         -- outside the CTE, the rank already exists
ORDER BY puesto;
```

```text
 id  | monto  | puesto
-----+--------+--------
 502 | 142200 |      1
 505 | 108000 |      2
 503 |  76000 |      3
(3 rows)
```

The CTE computes the rank and the outer query filters by it. A subquery in the `FROM` would do the same.

## bridge:typescript

A window function is like a `map` that receives the whole array: `pedidos.map((p, i, arr) => ({ ...p, anterior: arr[i - 1]?.total ?? null }))` is `LAG(total)`. `PARTITION BY` is doing that `map` inside each group separately, and `GROUP BY`, on the other hand, a `reduce` that leaves a single value per group. The difference: the `map` depends on the order the array is already in; in SQL the order is set by `ORDER BY` inside `OVER`.

## interview

A window function computes a value per row over a set of related rows, without merging them like `GROUP BY`. `PARTITION BY` defines the groups and `ORDER BY`, the order inside each one. `ROW_NUMBER` numbers without ties; `RANK` gives ties the same position and skips numbers, and `DENSE_RANK` doesn't skip. `LAG` and `LEAD` look at the previous or the next row, useful to see how much something changed, and `SUM` with `ORDER BY` gives a running total. For a top N per group, or the last one of each group, I compute `ROW_NUMBER` in a CTE and filter outside, because they can't be used in the `WHERE`: they are computed after it.

## myths

- **"A window function groups the rows, like `GROUP BY`."** It leaves them all. `SUM(monto) OVER ()` returns the four approved payments, each with the sum 331200; `GROUP BY` would return a single row.
- **"`ROW_NUMBER` and `RANK` give the same thing."** Only if there are no ties. Orders 1203 and 1207 add up to the same amount: `RANK` gives both a 3 and skips to 5, and `ROW_NUMBER` gives them the 3 and the 4. Without a column that breaks the tie, which of the two gets the 3 is decided by PostgreSQL.
- **"`LAG` on the first row gives 0."** It gives `NULL`, because there is no previous row. And any calculation with `NULL` gives `NULL`: the change for each customer's first order comes out empty. If you want another value, `LAG` accepts a default one as the third argument.
- **"With `ORDER BY`, `SUM … OVER` adds up row by row."** It adds up to the current row and also the ones that tie with it in the order. If you sort the lines by their subtotal, the two of 25000 both give a running total of 50000. To add up strictly row by row, the order has to break the ties.

## engines

- **MySQL.** It has window functions since version 8.0.
- **The frame.** In PostgreSQL, `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` inside `OVER` limits the window to the current row and the two before it: it's the form of a moving average.
- **`WINDOW`.** If several columns use the same window, PostgreSQL lets you name it once, `WINDOW w AS (ORDER BY monto DESC)`, and write `OVER w` in each one.

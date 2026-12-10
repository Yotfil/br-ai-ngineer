---
title: "Aggregations: GROUP BY, HAVING, and WHERE vs. HAVING"
short: GROUP BY & HAVING
summary: "Aggregate functions summarize many rows into one value; GROUP BY computes them per group, and HAVING filters the groups already computed."
concepts:
  funciones-de-agregacion:
    name: aggregate functions
    aliases:
      - funciones de agregación
      - COUNT
      - SUM
      - AVG
      - MIN
      - MAX
  group-by:
    name: GROUP BY
    aliases:
      - agrupar
      - grouping
  where-vs-having:
    name: WHERE vs. HAVING
    aliases:
      - WHERE frente a HAVING
      - HAVING
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You want the customers who have more than two orders, and how many each one has. Which query returns them?
        options:
          - "`SELECT cliente_id, COUNT(*) AS pedidos FROM pedido GROUP BY cliente_id;`"
          - "`SELECT cliente_id, COUNT(*) AS pedidos FROM pedido GROUP BY cliente_id HAVING COUNT(*) > 2;`"
          - "`SELECT cliente_id, COUNT(*) AS pedidos FROM pedido WHERE COUNT(*) > 2 GROUP BY cliente_id;`"
          - "`SELECT cliente_id, COUNT(*) AS pedidos FROM pedido HAVING COUNT(*) > 2;`"
        answer: 1
        why: "The filter on the count goes in `HAVING`, after grouping: only Marta comes out, with three. Without `HAVING`, all three customers come out. `COUNT(*)` in the `WHERE` gives an error, because the `WHERE` runs before grouping. And without `GROUP BY`, `cliente_id` is neither grouped nor inside an aggregation: another error."
  - type: choice
    prompt: What does it return?
    items:
      - q: What does this query return over the store's five payments?
        code: |
          SELECT COUNT(*), COUNT(clave_idempotencia)
          FROM pago;
        lang: sql
        options:
          - 5 and 5
          - 5 and 3
          - 3 and 3
          - 5 and 2
        answer: 1
        why: "`COUNT(*)` counts the five rows. `COUNT(clave_idempotencia)` only counts the ones that have a value: payments 501 and 503 have no key, so it gives 3."
---

## definition

An **aggregate function** summarizes many rows into a single value: `COUNT` counts them, `SUM` adds up a column, `AVG` gives the average, and `MIN` and `MAX` give the smallest and the largest. **`GROUP BY`** puts the rows that share a value into groups and computes the aggregation once per group: for example, how many payments there are in each status.

**`HAVING`** filters those groups once they are computed, just as `WHERE` filters rows. The difference is the timing: `WHERE` goes before grouping and `HAVING` goes after.

## analogy

Counting the votes in an election. You separate the ballots by polling station (`GROUP BY`), you count each pile (`COUNT`) and then you discard the stations with fewer than 50 votes (`HAVING`). Setting aside the torn ballots before counting is the `WHERE`: it acts on each ballot, not on the pile.

## problem

Without aggregations you would have to bring all the rows into your application and add them up in code: more data over the network, more memory and slower. And PostgreSQL rejects the two typical mistakes: putting in the `SELECT` a column that is neither grouped nor inside an aggregation, and using `SUM` or `COUNT` in the `WHERE`.

## code:example

### Step 1. An aggregate function summarizes many rows into one value

The store's five payments, in a single row: how many there are and how much they add up to.

```sql
SELECT COUNT(*) AS pagos,      -- COUNT(*) counts the rows
       SUM(monto) AS cobrado   -- SUM adds up the column
FROM pago;
```

```text
 pagos | cobrado
-------+---------
     5 |  439200
(1 row)
```

`MIN`, `MAX` and `AVG` work the same way. The average comes out with decimals even though the amounts are integers.

```sql
SELECT MIN(monto) AS menor, MAX(monto) AS mayor, AVG(monto) AS promedio
FROM pago;
```

```text
 menor | mayor  |      promedio
-------+--------+--------------------
 50000 | 142200 | 87840.000000000000
(1 row)
```

### Step 2. `GROUP BY` computes the aggregation per group

`GROUP BY estado` puts together the payments that have the same status and computes the count and the sum of each group: one row per status.

```sql
SELECT estado, COUNT(*) AS pagos, SUM(monto) AS cobrado
FROM pago
GROUP BY estado      -- one group for each distinct status
ORDER BY estado;
```

```text
  estado   | pagos | cobrado
-----------+-------+---------
 aprobado  |     4 |  331200
 rechazado |     1 |  108000
(2 rows)
```

Every column in the `SELECT` has to be in the `GROUP BY` or inside an aggregation. If you ask for the payment's `id`, PostgreSQL doesn't know which of the four approved `id`s to put in the group's row.

```sql
SELECT estado, id, COUNT(*)
FROM pago
GROUP BY estado;
```

```text
ERROR:  column "pago.id" must appear in the GROUP BY clause or be used in an aggregate function
LINE 1: SELECT estado, id, COUNT(*)
                       ^
```

### Step 3. `WHERE` filters rows before grouping; `HAVING` filters groups after

Both can go in the same query. Here, the customers with at least two paid orders: `WHERE` keeps only the rows of the paid orders, `GROUP BY cliente_id` puts them together by customer and `HAVING` discards the groups with fewer than two. It's the order in which PostgreSQL runs the clauses ([[orden-de-ejecucion-sql]]).

```sql
SELECT cliente_id, COUNT(*) AS pagados
FROM pedido
WHERE estado = 'pagado'     -- 1. rows: only the paid orders
GROUP BY cliente_id         -- 2. one group per customer
HAVING COUNT(*) >= 2;       -- 3. groups: the ones with two or more
```

```text
 cliente_id | pagados
------------+---------
          1 |       2
(1 row)
```

Luis has only one paid order and his group falls out in the `HAVING`. Marta has none: her rows fall out in the `WHERE` and she doesn't even form a group.

The alias of a column, the name you give it with `AS` in the `SELECT`, follows the same order. With `subtotal`, the one from [[select-y-orden-de-ejecucion]], PostgreSQL accepts the alias in `GROUP BY`, as an exception, and groups the lines by what they are worth.

```sql
SELECT cantidad * precio_unitario AS subtotal, COUNT(*) AS lineas
FROM lineapedido
GROUP BY subtotal      -- here the alias does work
ORDER BY subtotal;
```

```text
 subtotal | lineas
----------+--------
    25000 |      2
    38000 |      2
    50000 |      1
    76000 |      2
   120000 |      2
(5 rows)
```

In `HAVING`, on the other hand, it doesn't: it runs before the `SELECT`, and the alias doesn't exist yet. There you repeat the expression.

```sql
SELECT cantidad * precio_unitario AS subtotal, COUNT(*) AS lineas
FROM lineapedido
GROUP BY subtotal
HAVING subtotal > 50000;
```

```text
ERROR:  column "subtotal" does not exist
LINE 4: HAVING subtotal > 50000;
               ^
```

### Step 4. `COUNT(*)`, `COUNT(column)` and `COUNT(DISTINCT column)`

`COUNT(*)` counts rows. `COUNT(column)` only counts the rows where that column has a value: it skips the `NULL`s ([[tablas-tipos-y-null]]). `COUNT(DISTINCT column)` counts the distinct values.

```sql
SELECT COUNT(*) AS filas,
       COUNT(clave_idempotencia) AS con_clave,   -- skips 501 and 503
       COUNT(DISTINCT estado) AS estados         -- aprobado and rechazado
FROM pago;
```

```text
 filas | con_clave | estados
-------+-----------+---------
     5 |         3 |       2
(1 row)
```

`SUM` and `AVG` do the same: according to the PostgreSQL documentation, most aggregate functions ignore `NULL`s.

### Step 5. Grouping the result of a JOIN

`GROUP BY` also groups rows that come from several tables ([[joins]]). The payment doesn't know which customer it belongs to: you have to go through its order. This is what each customer has paid, counting only the approved payments. It groups by `c.id`, and not just by the name, because two customers could have the same name.

```sql
SELECT c.nombre, COUNT(*) AS pagos, SUM(pa.monto) AS gastado
FROM pago pa
JOIN pedido p ON p.id = pa.pedido_id     -- the payment, with its order
JOIN cliente c ON c.id = p.cliente_id    -- and the order, with its customer
WHERE pa.estado = 'aprobado'
GROUP BY c.id, c.nombre
ORDER BY c.id;
```

```text
 nombre | pagos | gastado
--------+-------+---------
 Ana    |     2 |  205200
 Luis   |     1 |   76000
 Marta  |     1 |   50000
(3 rows)
```

Pedro doesn't come out: he has no payments to form a group with. In [[proyecto-informe-de-ventas]], a `LEFT JOIN` from `cliente` includes him, with 0.

## bad

```sql
SELECT pedido_id, SUM(cantidad * precio_unitario) AS total
FROM lineapedido
WHERE SUM(cantidad * precio_unitario) >= 100000
GROUP BY pedido_id;
```

```text
ERROR:  aggregate functions are not allowed in WHERE
LINE 3: WHERE SUM(cantidad * precio_unitario) >= 100000
              ^
```

You wanted the orders of 100000 pesos or more, the ones that get the store's discount. But `WHERE` runs before grouping: when it checks each line, the sum for its order doesn't exist yet.

## good

```sql
SELECT pedido_id, SUM(cantidad * precio_unitario) AS total
FROM lineapedido
GROUP BY pedido_id
HAVING SUM(cantidad * precio_unitario) >= 100000   -- after adding up each order
ORDER BY pedido_id;
```

```text
 pedido_id | total
-----------+--------
      1202 | 158000
      1206 | 120000
(2 rows)
```

`HAVING` runs after `GROUP BY`, when each order already has its sum: orders 1202 and 1206 come out.

## bridge:typescript

`GROUP BY` with `SUM` is a `reduce` that accumulates into an object by key: `pagos.reduce((acc, p) => { acc[p.estado] = (acc[p.estado] ?? 0) + p.monto; return acc }, {})`. The `WHERE` is a `filter` before the `reduce`, and the `HAVING` is a `filter` over the entries of the already accumulated object. The difference: in TypeScript you do that loop yourself in your program, with all the rows already fetched; in SQL PostgreSQL does it and only the summary reaches you.

## interview

`GROUP BY` puts together the rows that share a value, and the aggregate functions, `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`, compute one result per group. Every column in the `SELECT` has to be grouped or inside an aggregation. The difference between `WHERE` and `HAVING` is the timing: `WHERE` filters rows before grouping and doesn't allow aggregations; `HAVING` filters the groups after. If a filter can go in the `WHERE`, I put it there, because it leaves fewer rows to group. And I remember that `COUNT(column)` doesn't count the `NULL`s, unlike `COUNT(*)`.

## myths

- **"`COUNT(column)` counts all the rows."** It only counts the ones that have a value in that column. There are five payments, but `COUNT(clave_idempotencia)` gives 3, because 501 and 503 have no key. To count rows, use `COUNT(*)`.
- **"It makes no difference whether you filter in `WHERE` or in `HAVING`."** An aggregation can only go in `HAVING`. And a filter on the rows, like `estado = 'pagado'`, can go in either, but it's better in the `WHERE`: according to the PostgreSQL documentation, that way it doesn't group or compute the rows the filter was going to discard.
- **"`DISTINCT` and `GROUP BY` are the same thing."** For removing duplicates, yes: `SELECT DISTINCT estado FROM pedido` and `SELECT estado FROM pedido GROUP BY estado` give the same four statuses. But only `GROUP BY` lets you compute something per group, like how many orders there are in each status.
- **"If there are no rows, `SUM` gives 0."** It gives `NULL`: the sum of no `'reembolsado'` payment comes out empty. If you want a 0, use `COALESCE(SUM(monto), 0)`.

## engines

- **Columns that aren't grouped.** PostgreSQL rejects a `SELECT` column that is neither grouped nor aggregated. MySQL rejects it too with the `ONLY_FULL_GROUP_BY` mode, which is on today by default; without it, it lets the query through and picks any value from the group. PostgreSQL has an exception: if you group by a table's primary key, it accepts its other columns without grouping them, because in each group they have a single value. In step 5, `GROUP BY c.id` would be enough.
- **Joining the texts of a group.** Each engine calls it something different: `string_agg` in PostgreSQL, `GROUP_CONCAT` in MySQL, `STRING_AGG` in SQL Server (since version 2017) and `LISTAGG` in Oracle.
- **`FILTER`.** PostgreSQL lets an aggregation count only some rows: `COUNT(*) FILTER (WHERE estado = 'aprobado')` gives 4 and, in the same query, `COUNT(*) FILTER (WHERE estado = 'rechazado')` gives 1.

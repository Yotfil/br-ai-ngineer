---
title: "Subqueries, EXISTS and IN"
short: Subqueries
summary: "A subquery is a query inside another. IN compares with its list; EXISTS only asks whether there are rows and avoids the NULL trap."
concepts:
  subconsulta:
    name: subquery
    aliases:
      - subconsulta
      - consulta anidada
      - nested query
  subconsulta-correlacionada:
    name: correlated subquery
    aliases:
      - subconsulta correlacionada
  in-vs-exists:
    name: IN vs. EXISTS
    aliases:
      - IN frente a EXISTS
      - NOT IN
      - NOT EXISTS
exercises:
  - type: choice
    prompt: What does it return?
    items:
      - q: What does this query do?
        code: |
          SELECT p.id
          FROM pedido p
          WHERE NOT EXISTS (
            SELECT 1 FROM pago pa WHERE pa.pedido_id = p.id
          );
        lang: sql
        options:
          - The orders that have at least one payment
          - "The orders with no payment at all: 1204 and 1207"
          - The payments that have no order
          - It gives an error because of the SELECT 1
        answer: 1
        why: "`NOT EXISTS` is true when the subquery returns no rows: orders 1204 and 1207 have no payment. `SELECT 1` is the usual way: `EXISTS` only cares whether there are rows, not which columns they have."
      - q: "`pago.clave_idempotencia` has `NULL` in payments 501 and 503. What does this query return?"
        code: |
          SELECT 'otra-clave' NOT IN (
            SELECT clave_idempotencia FROM pago
          ) AS libre;
        lang: sql
        options:
          - "true: the key is not in the table"
          - "NULL, unknown: the list has NULL"
          - "false"
          - A syntax error
        answer: 1
        why: "The key is different from the three keys in the list, but comparing it with each `NULL` gives unknown, and then the whole `NOT IN` gives unknown. In a `WHERE`, the row would not pass. With `NOT EXISTS` it comes out true."
---

## definition

A **subquery** is a query written in parentheses inside another one. It lets you solve a question in two steps: first compute something (an average, a list of customers) and then use it to filter.

It can return a single value, which is compared like any other; a list, which is walked through with **`IN`**; or it can matter only whether it returns rows, which you ask with **`EXISTS`**. If it uses a column of the outer query, it is a **correlated subquery**.

## analogy

It's doing a calculation in the margin of the page before finishing the exercise. To know which payments are above the average, you first compute the average on the side (the subquery) and then compare each payment with that number (the outer query). If the margin calculation has to be redone for each line, because it depends on it, it's a correlated subquery.

## problem

Without subqueries, two-step questions ("the ones above the average") force you to make two queries from your application and pass the result of one to the other. Used badly, they cost: a correlated subquery written in the `SELECT` is evaluated again for each row. And `NOT IN` with a `NULL` in the list returns nothing, with no error to warn you.

## code:example

### Step 1. A subquery that returns a single value

The average amount of the five payments is 87840 ([[group-by-y-having]]). The subquery computes it in parentheses and the outer query compares each payment with it: you don't need to write the number.

```sql
SELECT id, monto
FROM pago
WHERE monto > (SELECT AVG(monto) FROM pago)   -- first, the average
ORDER BY id;
```

```text
 id  | monto
-----+--------
 502 | 142200
 505 | 108000
(2 rows)
```

A subquery used as a value has to return one row and one column. If it returned several rows, PostgreSQL would answer with an error.

### Step 2. A subquery that returns a list, with `IN`

`IN` checks whether a value is in a list. Here the list comes from the subquery: the `cliente_id` of the paid orders. They are the customers who have bought something.

```sql
SELECT id, nombre
FROM cliente
WHERE id IN (SELECT cliente_id FROM pedido WHERE estado = 'pagado')
ORDER BY id;
```

```text
 id | nombre
----+--------
  1 | Ana
  2 | Luis
(2 rows)
```

Ana has two paid orders and comes out only once: `IN` only asks whether her `id` is in the list.

### Step 3. `EXISTS` only asks whether there are rows

`EXISTS (subquery)` is true if the subquery returns at least one row, and `NOT EXISTS`, if it returns none. What the subquery selects doesn't matter, so you write `SELECT 1`: the PostgreSQL documentation says it's the usual convention. This is the other way to look for customers with no orders, the one that in [[joins]] was done with `LEFT JOIN` and `IS NULL`.

```sql
SELECT id, nombre
FROM cliente c
WHERE NOT EXISTS (
  SELECT 1 FROM pedido p WHERE p.cliente_id = c.id   -- any order?
);
```

```text
 id | nombre
----+--------
  4 | Pedro
(1 row)
```

### Step 4. A correlated subquery in the `SELECT` is evaluated for each row

The subquery in step 3 uses `c.id`, a column of the outer query: it's a correlated subquery. Its result changes with each customer, so it can't be computed just once. This other one, written in the `SELECT`, counts each customer's orders, and PostgreSQL evaluates it once for each outer row.

```sql
SELECT c.nombre,
       (SELECT COUNT(*) FROM pedido p
        WHERE p.cliente_id = c.id) AS pedidos   -- changes with each customer
FROM cliente c
ORDER BY c.id;
```

```text
 nombre | pedidos
--------+---------
 Ana    |       2
 Luis   |       2
 Marta  |       3
 Pedro  |       0
(4 rows)
```

With four customers, PostgreSQL ran it four times. With thousands, it would be thousands: that's why a correlated subquery can be slow, and often a JOIN gives the same result in a single pass. The one in step 1, on the other hand, uses nothing from outside: the average is computed once. With `EXISTS` and `NOT EXISTS` this doesn't happen: PostgreSQL resolves the one in step 3 as a join between the two tables, in a single pass, so there's no need to avoid them for being correlated.

### Step 5. The `NOT IN` trap with a `NULL` in the list

Before saving a payment, you want to know whether an idempotency key is new. With `NOT IN`, the list is the keys of the five payments, the `pago.clave_idempotencia` column, and two of them are `NULL`.

```sql
SELECT 'clave-nueva' NOT IN (
  SELECT clave_idempotencia FROM pago   -- three keys and two NULLs
) AS es_nueva;
```

```text
 es_nueva
----------

(1 row)
```

The cell comes out empty: unknown. `'clave-nueva'` is different from the three keys, but comparing it with a `NULL` gives unknown ([[tablas-tipos-y-null]]), and one is enough for the whole `NOT IN` to give unknown. In a `WHERE`, that row would not pass: zero rows, with no error. `NOT EXISTS` doesn't have that problem, because it only asks whether there is some equal row.

```sql
SELECT NOT EXISTS (
  SELECT 1 FROM pago WHERE clave_idempotencia = 'clave-nueva'
) AS es_nueva;
```

```text
 es_nueva
----------
 t
(1 row)
```

To choose between the forms in this topic:

- A value to compare, like the average: subquery.
- Does something related exist?: `EXISTS`, or `NOT EXISTS` for what is missing.
- Several steps, or the same result used twice: a CTE, a named query written before the main one. It's explained, with its example, in the next topic of the track ([[ctes-y-union]]).
- A hierarchy of variable depth, like categories and subcategories: a [[cte-recursiva]], in that same topic.

## bad

```sql
SELECT c.nombre,
       (SELECT SUM(pa.monto)
        FROM pago pa JOIN pedido p ON p.id = pa.pedido_id
        WHERE p.cliente_id = c.id
          AND pa.estado = 'aprobado') AS pagado   -- another sum for each customer
FROM cliente c
ORDER BY c.id;
```

```text
 nombre | pagado
--------+--------
 Ana    | 205200
 Luis   |  76000
 Marta  |  50000
 Pedro  |
(4 rows)
```

It works, but the subquery is correlated: it's evaluated once per customer, with its own JOIN and its own sum. With four customers you don't notice; with thousands, you do.

## good

```sql
SELECT c.nombre, SUM(pa.monto) AS pagado
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id
LEFT JOIN pago pa ON pa.pedido_id = p.id AND pa.estado = 'aprobado'
GROUP BY c.id, c.nombre     -- a single pass for everyone
ORDER BY c.id;
```

```text
 nombre | pagado
--------+--------
 Ana    | 205200
 Luis   |  76000
 Marta  |  50000
 Pedro  |
(4 rows)
```

The same result with a `LEFT JOIN` and a `GROUP BY`: PostgreSQL joins the tables and adds up once. The `LEFT JOIN`s keep Pedro, who has no payments.

## bridge:typescript

`IN` is `ids.includes(id)`, and `EXISTS` is `pedidos.some(p => p.cliente_id === c.id)`: it only asks whether there is any. The average subquery is computing the average before the `filter`: `const promedio = …; pagos.filter(p => p.monto > promedio)`. A correlated subquery is putting that calculation inside the `filter`, which repeats it for each element. What confuses the most: `includes` answers `false` if the value isn't there, even if the array has `null`; `NOT IN` with a `NULL` in the list doesn't answer true.

## interview

A subquery is a query inside another, in parentheses. It can return a value, a list for `IN`, or serve only to know whether there are rows with `EXISTS`. If it uses columns of the outer query it is correlated: written in the `SELECT` it is evaluated for each row and can be slow, so many times I rewrite it with a JOIN and `GROUP BY`; with `EXISTS`, PostgreSQL resolves it as a join. For "what is missing" I use `NOT EXISTS` and not `NOT IN`, because `NOT IN` with a single `NULL` in the list returns nothing. I use a subquery for something one-off, like comparing with an average, and a CTE when there are several steps.

## myths

- **"`NOT IN` and `NOT EXISTS` always give the same."** As long as the list has no `NULL`, yes. With a single `NULL`, `NOT IN` gives unknown for everything that isn't in the list, and the query returns zero rows. `NOT EXISTS` doesn't compare with the list: it only asks whether there is an equal row, and answers correctly.
- **"What the `EXISTS` subquery selects changes the result."** No: `EXISTS` only looks at whether there are rows. That's why you write `SELECT 1`; any other column would give the same.
- **"A subquery compared with `>` can return several rows."** Used as a value, it has to return a single one. `WHERE monto > (SELECT monto FROM pago WHERE estado = 'aprobado')` answers `more than one row returned by a subquery used as an expression`, because there are four approved payments. If you want to compare with several rows, the subquery goes with `IN` or with `EXISTS`.

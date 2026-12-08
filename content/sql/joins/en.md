---
title: "JOINs: INNER, LEFT, RIGHT, FULL, CROSS and self join"
short: JOINs
summary: "A JOIN combines the rows of two tables by a condition. The type of JOIN decides what happens to the rows that find no match."
concepts:
  inner-join:
    name: INNER JOIN
    aliases:
      - JOIN
  left-join:
    name: LEFT JOIN
    aliases:
      - RIGHT JOIN
      - outer join
  full-outer-join:
    name: FULL OUTER JOIN
    aliases:
      - FULL JOIN
  cross-join:
    name: CROSS JOIN
    aliases:
      - producto cartesiano
      - cartesian product
  self-join:
    name: self join
    aliases:
      - autounión
exercises:
  - type: choice
    prompt: What does it return?
    items:
      - q: How many rows does this query return?
        code: |
          SELECT c.nombre, p.id
          FROM cliente c
          LEFT JOIN pedido p ON p.cliente_id = c.id;
        lang: sql
        options:
          - "4"
          - "7"
          - "8"
          - "28"
        answer: 2
        why: "All seven orders have a customer, so seven rows come out with a match: Ana twice, Luis twice and Marta three times. `LEFT JOIN` adds Pedro, who has no orders, with `NULL` in `p.id`. In total, eight."
  - type: choice
    prompt: Quick question
    items:
      - q: You need every combination of 4 sizes and 5 colors. Which JOIN do you use?
        options:
          - FULL OUTER JOIN
          - CROSS JOIN
          - LEFT JOIN
          - Self join
        answer: 1
        why: "`CROSS JOIN` combines every row of one table with every row of the other, with no condition: 4 × 5 = 20 rows."
      - q: "The `empleado` table has `id`, `nombre` and `jefe_id`, the `id` of the employee's boss. How do you list each employee with the name of their boss?"
        options:
          - "A self join: `empleado e JOIN empleado j ON e.jefe_id = j.id`"
          - A CROSS JOIN of empleado with itself
          - Sorting the table by jefe_id with ORDER BY
          - It can't be done without another table
        answer: 0
        why: "It's a self join: the same table twice, with two aliases, `e` for the employee and `j` for the boss. With `LEFT JOIN`, whoever has no boss comes out too."
---

## definition

A **JOIN** combines the rows of two tables according to a condition, which is almost always that the foreign key of one equals the primary key of the other: `pedido.cliente_id = cliente.id`. That way, in a single query, each order comes out with the name of its customer.

The type of JOIN decides what happens to the rows that find no match: **`INNER JOIN`** leaves them out, **`LEFT JOIN`** keeps those of the table on the left, **`FULL OUTER JOIN`** those of both, and **`CROSS JOIN`** uses no condition: it combines everything with everything.

## analogy

A guest list (the `cliente` table) and the list of who showed up (the `pedido` table). `INNER JOIN` is keeping the guests who showed up. `LEFT JOIN` is the full guest list, with the arrival box empty (`NULL`) for whoever didn't come. `FULL OUTER JOIN` is everyone: guests who didn't come and people who arrived without an invitation.

## problem

Choosing the wrong JOIN makes rows disappear without any error. The typical interview question is "customers with no orders": with `INNER JOIN` it's impossible, because Pedro has no match and gets left out. And another frequent mistake: a filter on the right-hand table put in the `WHERE` turns a `LEFT JOIN` into an `INNER JOIN` without anyone noticing.

## code:example

### Step 1. The two tables and the column that joins them

Each order stores in `cliente_id` the `id` of its customer: it's the [[clave-foranea]] that joins `pedido` with `cliente`. The customers are Ana (1), Luis (2), Marta (3) and Pedro (4).

```sql
SELECT id, cliente_id, estado
FROM pedido;
```

```text
  id  | cliente_id |  estado
------+------------+-----------
 1201 |          1 | pagado
 1202 |          1 | pagado
 1203 |          2 | pagado
 1204 |          2 | pendiente
 1205 |          3 | enviado
 1206 |          3 | pendiente
 1207 |          3 | cancelado
(7 rows)
```

Ana has two orders, Luis two, Marta three and Pedro none. No order points to customer 4.

### Step 2. `INNER JOIN`: only the rows that have a match

`JOIN … ON` says which table to join with and under what condition. `c` and `p` are aliases, short names for each table inside the query, and `p.id` is the `id` column of `pedido`, because both tables have an `id`. `ORDER BY` sorts the result ([[select-y-orden-de-ejecucion]]).

```sql
SELECT c.nombre, p.id AS pedido, p.estado
FROM cliente c
INNER JOIN pedido p ON p.cliente_id = c.id   -- each order with its customer
ORDER BY p.id;
```

```text
 nombre | pedido |  estado
--------+--------+-----------
 Ana    |   1201 | pagado
 Ana    |   1202 | pagado
 Luis   |   1203 | pagado
 Luis   |   1204 | pendiente
 Marta  |   1205 | enviado
 Marta  |   1206 | pendiente
 Marta  |   1207 | cancelado
(7 rows)
```

One row for each customer and order pair: Ana comes out twice. Pedro doesn't come out, because he has no order to form a pair with. A bare `JOIN` is the same as `INNER JOIN`.

### Step 3. `LEFT JOIN`: all the rows on the left

`LEFT JOIN` keeps all the rows of the table on the left, the one in the `FROM`. If one has no match, the columns of the other table come out empty: `NULL` ([[tablas-tipos-y-null]]).

```sql
SELECT c.nombre, p.id AS pedido, p.estado
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id   -- all the customers
ORDER BY c.id, p.id;
```

```text
 nombre | pedido |  estado
--------+--------+-----------
 Ana    |   1201 | pagado
 Ana    |   1202 | pagado
 Luis   |   1203 | pagado
 Luis   |   1204 | pendiente
 Marta  |   1205 | enviado
 Marta  |   1206 | pendiente
 Marta  |   1207 | cancelado
 Pedro  |        |
(8 rows)
```

Pedro shows up, with the order empty. That gives you the "customers with no orders" query: keep the rows where the other table ended up as `NULL`.

```sql
SELECT c.id, c.nombre
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id
WHERE p.id IS NULL;   -- no match: the order came out empty
```

```text
 id | nombre
----+--------
  4 | Pedro
(1 row)
```

### Step 4. Three tables: the order, its lines and its products

Each `JOIN` adds a table with its own condition. `lineapedido` joins an order with its products: it stores `pedido_id`, `producto_id`, the quantity and the price that was charged. These are the products in Ana's orders.

```sql
SELECT p.id AS pedido, pr.nombre AS producto, l.cantidad
FROM pedido p
JOIN lineapedido l ON l.pedido_id = p.id      -- the order with its lines
JOIN producto pr ON pr.id = l.producto_id     -- each line with its product
WHERE p.cliente_id = 1
ORDER BY p.id, pr.nombre;
```

```text
 pedido | producto  | cantidad
--------+-----------+----------
   1201 | café      |        1
   1201 | taza      |        1
   1202 | café      |        1
   1202 | molinillo |        1
(4 rows)
```

### Step 5. `RIGHT`, `FULL` and `CROSS`

- **`RIGHT JOIN`** is the mirror of `LEFT JOIN`: it keeps all the rows of the table on the right. `pedido p RIGHT JOIN cliente c` gives the same eight rows as step 3, so it's almost always written as a `LEFT JOIN`, with the tables swapped. The MySQL documentation recommends this so the code works on other engines.
- **`FULL OUTER JOIN`** (or `FULL JOIN`) keeps the rows with no match from both tables. It's useful for reconciling two lists that can fail on both sides.
- **`CROSS JOIN`** takes no condition: it combines every row of one table with every row of the other. With n rows and m rows it gives n × m.

In the store, `FULL JOIN` only finds orphans on one side: the foreign key prevents an order with no customer. These are the rows left with no match, from either table.

```sql
SELECT c.nombre, p.id AS pedido
FROM cliente c
FULL JOIN pedido p ON p.cliente_id = c.id
WHERE c.id IS NULL OR p.id IS NULL;   -- no match, on one side or the other
```

```text
 nombre | pedido
--------+--------
 Pedro  |
(1 row)
```

And a `CROSS JOIN` of the 4 customers with the 4 products gives 16 combinations. `count(*)` counts the rows ([[group-by-y-having]]).

```sql
SELECT count(*)
FROM cliente CROSS JOIN producto;   -- 4 × 4
```

```text
 count
-------
    16
(1 row)
```

The JOINs in this topic come together, in a real store query, in [[proyecto-informe-de-ventas]].

### Advanced. In another database: a table joined with itself {fuera}

No table in the store points to itself. A typical case is employees: in an `empleado` table, with each one's `nombre`, `jefe_id` stores the `id` of another employee in the same table. A **self join** joins the table with itself, with two aliases: `e` for the employee and `j` for their boss. `BEGIN` and `ROLLBACK` create the table just for this query and undo it at the end.

```sql
BEGIN;
CREATE TABLE empleado (
  id INTEGER PRIMARY KEY, nombre VARCHAR, jefe_id INTEGER
);
INSERT INTO empleado VALUES
  (1, 'Sofía', NULL), (2, 'Tomás', 1), (3, 'Valeria', 1);
SELECT e.nombre AS empleado, j.nombre AS jefe
FROM empleado e
LEFT JOIN empleado j ON j.id = e.jefe_id   -- LEFT: also whoever has no boss
ORDER BY e.id;
ROLLBACK;
```

```text
BEGIN
CREATE TABLE
INSERT 0 3
 empleado | jefe
----------+-------
 Sofía    |
 Tomás    | Sofía
 Valeria  | Sofía
(3 rows)

ROLLBACK
```

With `INNER JOIN`, Sofía would disappear: she has no boss to form a pair with.

## bad

```sql
SELECT c.nombre, p.id AS pedido
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id
WHERE p.estado = 'pagado'   -- drops the rows with the order empty
ORDER BY c.id, p.id;
```

```text
 nombre | pedido
--------+--------
 Ana    |   1201
 Ana    |   1202
 Luis   |   1203
(3 rows)
```

You wanted all the customers, with their paid orders if they have any. But the `WHERE` is applied after joining: in the rows for Marta (with no paid orders) and for Pedro, `p.estado` isn't `'pagado'`, so they disappear. It's an `INNER JOIN` in disguise.

## good

```sql
SELECT c.nombre, p.id AS pedido
FROM cliente c
LEFT JOIN pedido p
  ON p.cliente_id = c.id
 AND p.estado = 'pagado'    -- the right-table filter goes in the ON
ORDER BY c.id, p.id;
```

```text
 nombre | pedido
--------+--------
 Ana    |   1201
 Ana    |   1202
 Luis   |   1203
 Marta  |
 Pedro  |
(5 rows)
```

In the `ON`, the condition decides which orders make a match, and `LEFT JOIN` keeps all the customers: Marta and Pedro come out, with no order.

## bridge:typescript

An `INNER JOIN` is like crossing two arrays: `pedidos.flatMap(p => { const c = clientes.find(c => c.id === p.cliente_id); return c ? [{ ...c, ...p }] : [] })`. A `LEFT JOIN` is the same crossing, going through the customers and returning `null` for the order when there's no match. The difference that confuses the most: in TypeScript you choose how to loop, one `find` per row; in SQL you only state the condition, and PostgreSQL chooses how to cross the tables.

## interview

A JOIN combines two tables by a condition, almost always foreign key equals primary key. `INNER JOIN` returns only the rows with a match; `LEFT JOIN` keeps all those on the left and puts `NULL` where there's no match; `RIGHT JOIN` is the mirror and I rewrite it as `LEFT`; `FULL OUTER JOIN` keeps those on both sides; `CROSS JOIN` gives all the combinations, n times m; and a self join joins a table with itself using two aliases. To find rows with no relation, like customers with no orders, I use `LEFT JOIN` with `WHERE … IS NULL`. And I don't filter the right-hand table in the `WHERE`, because it turns the `LEFT JOIN` into an `INNER JOIN`: that filter goes in the `ON`.

## myths

- **"A `LEFT JOIN` returns one row for each row on the left."** It returns one for each match, and one more for each row that has none. Ana has two orders and comes out twice: with 4 customers, the `LEFT JOIN` with `pedido` gives 8 rows.
- **"It makes no difference whether the filter goes in the `WHERE` or in the `ON`."** In an `INNER JOIN` it makes none. In a `LEFT JOIN` it does: the `WHERE` is applied after joining and removes the rows that the `LEFT JOIN` had kept with `NULL`, like Marta and Pedro in the risky example.
- **"If a JOIN loses rows, PostgreSQL warns you."** There's no warning: an `INNER JOIN` between `cliente` and `pedido` returns seven rows and Pedro isn't there. You only notice if you know how many rows you expected.

## engines

- **`FULL OUTER JOIN` in MySQL.** MySQL doesn't have it: its syntax only allows `LEFT` and `RIGHT`. It's emulated by joining, with `UNION`, the result of a `LEFT JOIN` and that of a `RIGHT JOIN`; `UNION` joins the results of two queries and removes the repeated rows, and it's explained, with its example, in a later topic of the track ([[union-vs-union-all]]).
- **`USING` and `NATURAL JOIN`.** If the column has the same name in both tables, `JOIN … USING (column)` saves you writing the `ON`. `NATURAL JOIN` joins by all the columns that have the same name, and the PostgreSQL documentation warns that it's quite a bit riskier: if someone adds to one table a column with a name the other already has, the JOIN uses it too. In the store they're no use: `pedido.cliente_id` and `cliente.id` have different names.
- **`LATERAL`.** PostgreSQL lets a query written inside the `FROM` use columns of the tables that come before it, with the word `LATERAL`.

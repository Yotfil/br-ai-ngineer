---
title: "Project: sales report"
summary: "One query, part by part: how much each customer has paid, in how many orders and what rank they get, including those who have not bought."
---

## context

We are going to build the store's sales report: a single query that says how much each customer has paid, in how many orders and what rank they get. An approved payment counts as a sale, and the report includes customers who have not bought anything yet, like Pedro. No API route calls it: whoever runs the store executes it by hand, against their database. You will see a single file, `scripts/informe_ventas.sql`, which grows part by part; in the first three, the query ends with a provisional `SELECT` to see how it is shaping up.

## walkthrough

### Part 1. The sales: every approved payment, with its customer

```sql
-- scripts/informe_ventas.sql
WITH ventas AS (                       -- approved payments and customer
  SELECT p.cliente_id, pa.pedido_id, pa.monto
  FROM pago pa
  JOIN pedido p ON p.id = pa.pedido_id
  WHERE pa.estado = 'aprobado'
)
SELECT cliente_id, pedido_id, monto    -- provisional, to see ventas
FROM ventas
ORDER BY cliente_id, pedido_id;
```

```text
 cliente_id | pedido_id | monto
------------+-----------+--------
          1 |      1201 |  63000
          1 |      1202 | 142200
          2 |      1203 |  76000
          3 |      1205 |  50000
(4 rows)
```

A payment does not know which customer it belongs to: its order does, and the `JOIN` puts them together ([[joins]]). `ventas` is a CTE, a named query that the following parts use as if it were a table ([[ctes-y-union]]). Payment 505, which was rejected, is not a sale.

### Part 2. What was sold to each customer

```sql
-- scripts/informe_ventas.sql
WITH ventas AS (
  SELECT p.cliente_id, pa.pedido_id, pa.monto
  FROM pago pa
  JOIN pedido p ON p.id = pa.pedido_id
  WHERE pa.estado = 'aprobado'
),
por_cliente AS (                       -- one row per customer
  SELECT cliente_id, COUNT(pedido_id) AS pedidos, SUM(monto) AS pagado
  FROM ventas
  GROUP BY cliente_id
)
SELECT cliente_id, pedidos, pagado     -- provisional
FROM por_cliente
ORDER BY cliente_id;
```

```text
 cliente_id | pedidos | pagado
------------+---------+--------
          1 |       2 | 205200
          2 |       1 |  76000
          3 |       1 |  50000
(3 rows)
```

`por_cliente` groups the sales by customer: `COUNT` counts their paid orders and `SUM` adds up what they paid ([[group-by-y-having]]). Pedro does not appear: he has no sales to form a group with.

### Part 3. All the customers, including those who have not bought

```sql
-- scripts/informe_ventas.sql
WITH ventas AS (
  SELECT p.cliente_id, pa.pedido_id, pa.monto
  FROM pago pa
  JOIN pedido p ON p.id = pa.pedido_id
  WHERE pa.estado = 'aprobado'
),
por_cliente AS (
  SELECT cliente_id, COUNT(pedido_id) AS pedidos, SUM(monto) AS pagado
  FROM ventas
  GROUP BY cliente_id
)
SELECT c.nombre,
       COALESCE(pc.pedidos, 0) AS pedidos,   -- Pedro: 0, not empty
       COALESCE(pc.pagado, 0) AS pagado
FROM cliente c
LEFT JOIN por_cliente pc ON pc.cliente_id = c.id   -- all the customers
ORDER BY c.id;
```

```text
 nombre | pedidos | pagado
--------+---------+--------
 Ana    |       2 | 205200
 Luis   |       1 |  76000
 Marta  |       1 |  50000
 Pedro  |       0 |      0
(4 rows)
```

The `LEFT JOIN` starts from `cliente`, so Pedro shows up even though he has no match in `por_cliente` ([[joins]]). His columns would come out as `NULL`, and `COALESCE` replaces them with 0 ([[tablas-tipos-y-null]]): in a report, "bought nothing" reads better as 0 than as an empty cell.

### Part 4. Each customer's rank

```sql
-- scripts/informe_ventas.sql
WITH ventas AS (
  SELECT p.cliente_id, pa.pedido_id, pa.monto
  FROM pago pa
  JOIN pedido p ON p.id = pa.pedido_id
  WHERE pa.estado = 'aprobado'
),
por_cliente AS (
  SELECT cliente_id, COUNT(pedido_id) AS pedidos, SUM(monto) AS pagado
  FROM ventas
  GROUP BY cliente_id
)
SELECT c.nombre,
       COALESCE(pc.pedidos, 0) AS pedidos,
       COALESCE(pc.pagado, 0) AS pagado,
       RANK() OVER (ORDER BY COALESCE(pc.pagado, 0) DESC) AS puesto
FROM cliente c
LEFT JOIN por_cliente pc ON pc.cliente_id = c.id
ORDER BY puesto, c.id;
```

This is the finished file: the provisional `SELECT` gave way to the final one. `RANK() OVER (ORDER BY … DESC)` gives each customer their rank according to what they paid, without collapsing the rows; if two customers paid the same, they would share a rank ([[window-functions]]).

### Part 5. Running the report

```bash
# in the terminal, in the tienda-api/ folder,
# with the compose.yaml database running
docker compose exec -T db psql -U tienda -d tienda \
  < scripts/informe_ventas.sql
```

```text
 nombre | pedidos | pagado | puesto
--------+---------+--------+--------
 Ana    |       2 | 205200 |      1
 Luis   |       1 |  76000 |      2
 Marta  |       1 |  50000 |      3
 Pedro  |       0 |      0 |      4
(4 rows)
```

`docker compose exec` runs a command inside the `db` container, the database one: here `psql`, the PostgreSQL client, with the `tienda` user and database from the `compose.yaml` in [[despliegue-uvicorn-docker]]. `<` feeds it the file as input, and `-T` tells Compose not to allocate a terminal, because the input comes from the file and not from the keyboard. Ana is the one who has paid the most, 205200 in two orders, and Pedro comes last, with 0.

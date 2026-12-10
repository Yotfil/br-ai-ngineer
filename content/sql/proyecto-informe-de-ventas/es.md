---
title: "Proyecto: informe de ventas"
summary: "Una sola consulta, parte por parte: cuánto ha pagado cada cliente, en cuántos pedidos y en qué puesto queda, también quien no ha comprado."
---

## context

Vamos a construir el informe de ventas de la tienda: una sola consulta que dice cuánto ha pagado cada cliente, en cuántos pedidos y en qué puesto queda. Cuenta como venta un pago aprobado, e incluye a los clientes que todavía no han comprado nada, como Pedro. No lo llama ninguna ruta de la API: lo ejecuta a mano quien lleva la tienda, contra su base de datos. Verás un solo archivo, `scripts/informe_ventas.sql`, que crece parte por parte; en las tres primeras, la consulta termina con un `SELECT` provisional para ver cómo va quedando.

## walkthrough

### Parte 1. Las ventas: cada pago aprobado, con su cliente

```sql
-- scripts/informe_ventas.sql
WITH ventas AS (                       -- los pagos aprobados y su cliente
  SELECT p.cliente_id, pa.pedido_id, pa.monto
  FROM pago pa
  JOIN pedido p ON p.id = pa.pedido_id
  WHERE pa.estado = 'aprobado'
)
SELECT cliente_id, pedido_id, monto    -- provisional, para ver ventas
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

El pago no sabe de qué cliente es: lo sabe su pedido, y el `JOIN` los junta ([[joins]]). `ventas` es una CTE, una consulta con nombre que las partes siguientes usan como una tabla ([[ctes-y-union]]). El pago 505, rechazado, no es una venta.

### Parte 2. Lo vendido a cada cliente

```sql
-- scripts/informe_ventas.sql
WITH ventas AS (
  SELECT p.cliente_id, pa.pedido_id, pa.monto
  FROM pago pa
  JOIN pedido p ON p.id = pa.pedido_id
  WHERE pa.estado = 'aprobado'
),
por_cliente AS (                       -- una fila por cliente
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

`por_cliente` agrupa las ventas por cliente: `COUNT` cuenta sus pedidos pagados y `SUM` suma lo que pagó ([[group-by-y-having]]). Pedro no aparece: no tiene ninguna venta con la que formar grupo.

### Parte 3. Todos los clientes, también los que no han comprado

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
       COALESCE(pc.pedidos, 0) AS pedidos,   -- Pedro: 0, no vacío
       COALESCE(pc.pagado, 0) AS pagado
FROM cliente c
LEFT JOIN por_cliente pc ON pc.cliente_id = c.id   -- todos los clientes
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

El `LEFT JOIN` parte de `cliente`, así que Pedro sale aunque no tenga pareja en `por_cliente` ([[joins]]). Sus columnas vendrían en `NULL`, y `COALESCE` las cambia por 0 ([[tablas-tipos-y-null]]): en un informe, «no compró nada» se lee mejor como 0 que como una celda vacía.

### Parte 4. El puesto de cada cliente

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

Es el archivo terminado: el `SELECT` provisional dejó paso al definitivo. `RANK() OVER (ORDER BY … DESC)` da a cada cliente su puesto según lo pagado, sin juntar las filas; si dos clientes pagaran lo mismo, compartirían puesto ([[window-functions]]).

### Parte 5. Ejecutar el informe

```bash
# en la terminal, en la carpeta tienda-api/,
# con la base de datos de compose.yaml en marcha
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

`docker compose exec` ejecuta un comando dentro del contenedor `db`, el de la base de datos: aquí `psql`, el cliente de PostgreSQL, con el usuario y la base `tienda` del `compose.yaml` de [[despliegue-uvicorn-docker]]. `<` le pasa el archivo como entrada, y `-T` le dice a Compose que no reserve una terminal, porque la entrada llega del archivo y no del teclado. Ana es la que más ha pagado, 205200 en dos pedidos, y Pedro queda último, con 0.

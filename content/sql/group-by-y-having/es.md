---
title: "Agregaciones: GROUP BY, HAVING y WHERE frente a HAVING"
short: GROUP BY y HAVING
summary: "Las funciones de agregación resumen muchas filas en un valor; GROUP BY las calcula por grupo, y HAVING filtra los grupos ya calculados."
concepts:
  funciones-de-agregacion:
    name: funciones de agregación
    aliases:
      - aggregate functions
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
    name: WHERE frente a HAVING
    aliases:
      - WHERE vs. HAVING
      - HAVING
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Quieres los clientes que tienen más de dos pedidos, y cuántos tiene cada uno. ¿Qué consulta los devuelve?
        options:
          - "`SELECT cliente_id, COUNT(*) AS pedidos FROM pedido GROUP BY cliente_id;`"
          - "`SELECT cliente_id, COUNT(*) AS pedidos FROM pedido GROUP BY cliente_id HAVING COUNT(*) > 2;`"
          - "`SELECT cliente_id, COUNT(*) AS pedidos FROM pedido WHERE COUNT(*) > 2 GROUP BY cliente_id;`"
          - "`SELECT cliente_id, COUNT(*) AS pedidos FROM pedido HAVING COUNT(*) > 2;`"
        answer: 1
        why: "El filtro sobre el conteo va en `HAVING`, después de agrupar: sale solo Marta, con tres. Sin `HAVING` salen los tres clientes. `COUNT(*)` en el `WHERE` da un error, porque el `WHERE` corre antes de agrupar. Y sin `GROUP BY`, `cliente_id` no está agrupado ni dentro de una agregación: otro error."
  - type: choice
    prompt: ¿Qué devuelve?
    items:
      - q: ¿Qué devuelve esta consulta sobre los cinco pagos de la tienda?
        code: |
          SELECT COUNT(*), COUNT(clave_idempotencia)
          FROM pago;
        lang: sql
        options:
          - 5 y 5
          - 5 y 3
          - 3 y 3
          - 5 y 2
        answer: 1
        why: "`COUNT(*)` cuenta las cinco filas. `COUNT(clave_idempotencia)` solo cuenta las que tienen valor: los pagos 501 y 503 no tienen clave, así que da 3."
---

## definition

Una **función de agregación** resume muchas filas en un solo valor: `COUNT` las cuenta, `SUM` suma una columna, `AVG` saca el promedio, y `MIN` y `MAX` dan el menor y el mayor. **`GROUP BY`** junta en grupos las filas que comparten un valor y calcula la agregación una vez por grupo: por ejemplo, cuántos pagos hay de cada estado.

**`HAVING`** filtra esos grupos ya calculados, igual que `WHERE` filtra filas. La diferencia está en el momento: `WHERE` va antes de agrupar y `HAVING`, después.

## analogy

Contar los votos de una elección. Separas las papeletas por mesa (`GROUP BY`), cuentas cada montón (`COUNT`) y después descartas las mesas con menos de 50 votos (`HAVING`). Apartar las papeletas rotas antes de contar es el `WHERE`: actúa sobre cada papeleta, no sobre el montón.

## problem

Sin agregaciones tendrías que traer todas las filas a tu aplicación y sumarlas en código: más datos por la red, más memoria y más lento. Y los dos errores típicos los rechaza PostgreSQL: poner en el `SELECT` una columna que no está agrupada ni dentro de una agregación, y usar `SUM` o `COUNT` en el `WHERE`.

## code:example

### Paso 1. Una función de agregación resume muchas filas en un valor

Los cinco pagos de la tienda, en una sola fila: cuántos son y cuánto suman.

```sql
SELECT COUNT(*) AS pagos,      -- COUNT(*) cuenta las filas
       SUM(monto) AS cobrado   -- SUM suma la columna
FROM pago;
```

```text
 pagos | cobrado
-------+---------
     5 |  439200
(1 row)
```

`MIN`, `MAX` y `AVG` funcionan igual. El promedio sale con decimales aunque los montos sean enteros.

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

### Paso 2. `GROUP BY` calcula la agregación por grupo

`GROUP BY estado` junta los pagos que tienen el mismo estado y calcula el conteo y la suma de cada grupo: una fila por estado.

```sql
SELECT estado, COUNT(*) AS pagos, SUM(monto) AS cobrado
FROM pago
GROUP BY estado      -- un grupo por cada estado distinto
ORDER BY estado;
```

```text
  estado   | pagos | cobrado
-----------+-------+---------
 aprobado  |     4 |  331200
 rechazado |     1 |  108000
(2 rows)
```

Cada columna del `SELECT` tiene que estar en el `GROUP BY` o dentro de una agregación. Si pides el `id` del pago, PostgreSQL no sabe cuál de los cuatro `id` aprobados poner en la fila del grupo.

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

### Paso 3. `WHERE` filtra filas antes de agrupar; `HAVING`, grupos después

En una misma consulta pueden ir los dos. Aquí, los clientes con al menos dos pedidos pagados: `WHERE` deja solo las filas de los pedidos pagados, `GROUP BY cliente_id` las junta por cliente y `HAVING` descarta los grupos con menos de dos. Es el orden en que PostgreSQL ejecuta las cláusulas ([[orden-de-ejecucion-sql]]).

```sql
SELECT cliente_id, COUNT(*) AS pagados
FROM pedido
WHERE estado = 'pagado'     -- 1. filas: solo los pedidos pagados
GROUP BY cliente_id         -- 2. un grupo por cliente
HAVING COUNT(*) >= 2;       -- 3. grupos: los que tienen dos o más
```

```text
 cliente_id | pagados
------------+---------
          1 |       2
(1 row)
```

Luis tiene un solo pedido pagado y su grupo cae en el `HAVING`. Marta no tiene ninguno: sus filas caen en el `WHERE` y ni siquiera forma grupo.

El alias de una columna, el nombre que le das con `AS` en el `SELECT`, sigue el mismo orden. Con `subtotal`, el de [[select-y-orden-de-ejecucion]], PostgreSQL acepta el alias en `GROUP BY`, como excepción, y agrupa las líneas por lo que valen.

```sql
SELECT cantidad * precio_unitario AS subtotal, COUNT(*) AS lineas
FROM lineapedido
GROUP BY subtotal      -- aquí el alias sí funciona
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

En `HAVING`, en cambio, no: se ejecuta antes que el `SELECT`, y el alias todavía no existe. Ahí se repite la expresión.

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

### Paso 4. `COUNT(*)`, `COUNT(columna)` y `COUNT(DISTINCT columna)`

`COUNT(*)` cuenta filas. `COUNT(columna)` cuenta solo las filas en que esa columna tiene valor: se salta los `NULL` ([[tablas-tipos-y-null]]). `COUNT(DISTINCT columna)` cuenta los valores distintos.

```sql
SELECT COUNT(*) AS filas,
       COUNT(clave_idempotencia) AS con_clave,   -- sin los NULL de 501 y 503
       COUNT(DISTINCT estado) AS estados         -- aprobado y rechazado
FROM pago;
```

```text
 filas | con_clave | estados
-------+-----------+---------
     5 |         3 |       2
(1 row)
```

Lo mismo hacen `SUM` y `AVG`: según la documentación de PostgreSQL, la mayoría de las funciones de agregación ignoran los `NULL`.

### Paso 5. Agrupar el resultado de un JOIN

`GROUP BY` también agrupa filas que vienen de varias tablas ([[joins]]). El pago no sabe de qué cliente es: hay que pasar por su pedido. Esto es lo que ha pagado cada cliente, contando solo los pagos aprobados. Se agrupa por `c.id`, y no solo por el nombre, porque dos clientes podrían llamarse igual.

```sql
SELECT c.nombre, COUNT(*) AS pagos, SUM(pa.monto) AS gastado
FROM pago pa
JOIN pedido p ON p.id = pa.pedido_id     -- el pago, con su pedido
JOIN cliente c ON c.id = p.cliente_id    -- y el pedido, con su cliente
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

Pedro no sale: no tiene pagos con los que formar grupo. En [[proyecto-informe-de-ventas]], un `LEFT JOIN` desde `cliente` lo incluye, con 0.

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

Querías los pedidos de 100000 pesos o más, los que llevan el descuento de la tienda. Pero `WHERE` se ejecuta antes de agrupar: cuando revisa cada línea, la suma de su pedido todavía no existe.

## good

```sql
SELECT pedido_id, SUM(cantidad * precio_unitario) AS total
FROM lineapedido
GROUP BY pedido_id
HAVING SUM(cantidad * precio_unitario) >= 100000   -- después de sumar cada pedido
ORDER BY pedido_id;
```

```text
 pedido_id | total
-----------+--------
      1202 | 158000
      1206 | 120000
(2 rows)
```

`HAVING` se ejecuta después de `GROUP BY`, cuando cada pedido ya tiene su suma: salen el 1202 y el 1206.

## bridge:typescript

`GROUP BY` con `SUM` es un `reduce` que acumula en un objeto por clave: `pagos.reduce((acc, p) => { acc[p.estado] = (acc[p.estado] ?? 0) + p.monto; return acc }, {})`. El `WHERE` es un `filter` antes del `reduce`, y el `HAVING`, un `filter` sobre las entradas del objeto ya acumulado. La diferencia: en TypeScript ese recorrido lo haces tú en tu programa, con todas las filas ya traídas; en SQL lo hace PostgreSQL y solo te llega el resumen.

## interview

`GROUP BY` junta las filas que comparten un valor, y las funciones de agregación, `COUNT`, `SUM`, `AVG`, `MIN` y `MAX`, calculan un resultado por grupo. Toda columna del `SELECT` tiene que estar agrupada o dentro de una agregación. La diferencia entre `WHERE` y `HAVING` es el momento: `WHERE` filtra filas antes de agrupar y no admite agregaciones; `HAVING` filtra los grupos después. Si un filtro puede ir en el `WHERE`, lo pongo ahí, porque deja menos filas que agrupar. Y recuerdo que `COUNT(columna)` no cuenta los `NULL`, a diferencia de `COUNT(*)`.

## myths

- **"`COUNT(columna)` cuenta todas las filas."** Cuenta solo las que tienen valor en esa columna. Hay cinco pagos, pero `COUNT(clave_idempotencia)` da 3, porque el 501 y el 503 no tienen clave. Para contar filas, `COUNT(*)`.
- **"Da igual filtrar en `WHERE` o en `HAVING`."** Una agregación solo puede ir en `HAVING`. Y un filtro sobre las filas, como `estado = 'pagado'`, puede ir en los dos, pero en el `WHERE` es mejor: según la documentación de PostgreSQL, así no agrupa ni calcula las filas que el filtro iba a descartar.
- **"`DISTINCT` y `GROUP BY` son lo mismo."** Para quitar repetidos, sí: `SELECT DISTINCT estado FROM pedido` y `SELECT estado FROM pedido GROUP BY estado` dan los mismos cuatro estados. Pero solo `GROUP BY` deja calcular algo por grupo, como cuántos pedidos hay en cada estado.
- **"Si no hay filas, `SUM` da 0."** Da `NULL`: la suma de ningún pago `'reembolsado'` sale vacía. Si quieres un 0, `COALESCE(SUM(monto), 0)`.

## engines

- **Columnas que no están agrupadas.** PostgreSQL rechaza una columna del `SELECT` que no está agrupada ni agregada. MySQL lo rechaza también con el modo `ONLY_FULL_GROUP_BY`, que hoy viene activado; sin él, deja pasar la consulta y elige un valor cualquiera del grupo. PostgreSQL tiene una excepción: si agrupas por la clave primaria de una tabla, acepta sus demás columnas sin agruparlas, porque en cada grupo tienen un solo valor. En el paso 5 bastaría `GROUP BY c.id`.
- **Unir los textos de un grupo.** Cada motor la llama distinto: `string_agg` en PostgreSQL, `GROUP_CONCAT` en MySQL, `STRING_AGG` en SQL Server (desde la versión 2017) y `LISTAGG` en Oracle.
- **`FILTER`.** PostgreSQL deja que una agregación cuente solo algunas filas: `COUNT(*) FILTER (WHERE estado = 'aprobado')` da 4 y, en la misma consulta, `COUNT(*) FILTER (WHERE estado = 'rechazado')` da 1.

---
title: "Window functions: ROW_NUMBER, RANK, LAG y LEAD"
short: Window functions
summary: "Una window function calcula un valor por fila mirando un grupo de filas relacionadas, sin juntarlas en una sola como hace GROUP BY."
concepts:
  window-function:
    name: window function
    aliases:
      - función de ventana
      - OVER
  partition-by:
    name: PARTITION BY
  row-number-rank-dense-rank:
    name: ROW_NUMBER, RANK y DENSE_RANK
    aliases:
      - ROW_NUMBER, RANK and DENSE_RANK
  lag-y-lead:
    name: LAG y LEAD
    aliases:
      - LAG and LEAD
exercises:
  - type: choice
    prompt: ¿Qué devuelve?
    items:
      - q: Ordenadas de mayor a menor subtotal, las líneas de los pedidos valen 120000, 120000, 76000, 76000, 50000 y otras menores. ¿Qué devuelve `DENSE_RANK()` para la de 50000?
        options:
          - "3"
          - "5"
          - "4"
          - "2"
        answer: 0
        why: "`DENSE_RANK` no deja huecos: 120000 es el 1, 76000 el 2 y 50000 el 3. `RANK` sí los deja y le daría un 5, porque antes hay cuatro líneas."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué expresión calcula cuánto cambió el total respecto al pedido anterior del mismo cliente?
        options:
          - "`ROW_NUMBER() OVER (PARTITION BY cliente_id)`"
          - "`total - LAG(total) OVER (PARTITION BY cliente_id ORDER BY creado_en)`"
          - "`SUM(total)` con `GROUP BY cliente_id`"
          - "`LEAD(total)` sin `OVER`"
        answer: 1
        why: "`LAG` trae el valor de la fila anterior dentro de la partición, en el orden que dice `ORDER BY`: el pedido anterior del mismo cliente. `ROW_NUMBER` solo numera, `GROUP BY` deja una fila por cliente y `LEAD` mira la fila siguiente, y sin `OVER` no es una window function."
---

## definition

Una **window function** (función de ventana) calcula un valor para cada fila mirando un grupo de filas relacionadas con ella, la **ventana**. A diferencia de `GROUP BY`, no junta esas filas en una sola: cada fila sigue ahí y gana una columna calculada.

Se escriben con **`OVER (…)`**. Dentro, **`PARTITION BY`** dice qué filas forman cada grupo y `ORDER BY`, en qué orden se recorren. Las más preguntadas numeran filas (`ROW_NUMBER`, `RANK`, `DENSE_RANK`) o miran la fila anterior o la siguiente (`LAG` y `LEAD`).

## analogy

Es la tabla de posiciones de una liga. Cada equipo conserva su fila (no se juntan como en un `GROUP BY`), pero ves su puesto dentro de su grupo (`PARTITION BY` por grupo, `ORDER BY` por puntos) y cuántos puntos le saca al equipo de arriba (`LAG`).

## problem

Sin window functions, preguntas como "el último pedido de cada cliente", "el puesto de cada uno" o "cuánto cambió respecto al anterior" obligan a juntar la tabla consigo misma o a escribir subconsultas correlacionadas, largas y lentas. Y como se calculan después del `WHERE`, filtrar por ellas en la misma consulta da un error.

## code:example

### Paso 1. Todas las filas siguen ahí, con una columna más

Con `GROUP BY`, la suma de los pagos aprobados es una sola fila ([[group-by-y-having]]). Con `OVER ()`, la misma suma aparece en cada uno de los cuatro pagos: los paréntesis vacíos dicen que la ventana es todo el resultado.

```sql
SELECT id, monto,
       SUM(monto) OVER () AS total   -- la suma, sin juntar las filas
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

Así puedes poner cada pago al lado del total, sin otra consulta.

### Paso 2. `ORDER BY` dentro de `OVER`: numerar y acumular

`ORDER BY` dentro de `OVER` recorre las filas en un orden. `ROW_NUMBER()` las numera desde 1, y `SUM` con un orden suma hasta la fila actual: es un acumulado.

```sql
SELECT id, monto,
       ROW_NUMBER() OVER (ORDER BY id) AS n,         -- 1, 2, 3…
       SUM(monto) OVER (ORDER BY id) AS acumulado    -- hasta esta fila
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

### Paso 3. `PARTITION BY` reinicia la cuenta en cada grupo

`PARTITION BY cliente_id` parte las filas en un grupo por cliente, y la numeración vuelve a empezar en cada uno. Aquí, los pedidos de cada cliente, del más reciente al más antiguo según `creado_en`, su fecha de creación. `creado_en::date` muestra solo el día, sin la hora: `::` convierte un valor a otro tipo ([[tablas-tipos-y-null]]).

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

El 1 de cada cliente es su pedido más reciente.

### Paso 4. El último pedido de cada cliente: calcular en una CTE y filtrar fuera

Para quedarte con el 1 de cada cliente no puedes escribir `WHERE n = 1` en la misma consulta: las window functions se calculan después del `WHERE` ([[orden-de-ejecucion-sql]]), y PostgreSQL responde con un error (lo ves en el ejemplo riesgoso). La salida es calcularlas en una [[cte]] y filtrar en la consulta de fuera, donde `n` ya es una columna.

```sql
WITH ordenados AS (
  SELECT cliente_id, id, creado_en,
         ROW_NUMBER() OVER (PARTITION BY cliente_id
                            ORDER BY creado_en DESC) AS n
  FROM pedido
)
SELECT cliente_id, id AS ultimo, creado_en::date AS dia
FROM ordenados
WHERE n = 1                -- aquí n ya existe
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

Es el clásico "el último de cada grupo". Con `WHERE n <= 2` tendrías los dos últimos de cada cliente: el "top N por grupo".

### Paso 5. `RANK` y `DENSE_RANK` con un empate, y `LAG` para mirar la fila anterior

Los pedidos 1203 y 1207 suman lo mismo, 76000. `ROW_NUMBER` les da números distintos, y por eso lleva `pedido_id` para desempatar: si no, cuál va primero lo decidiría PostgreSQL. `RANK` les da el mismo puesto y salta el siguiente; `DENSE_RANK`, el mismo puesto sin saltar. La CTE `totales` suma las líneas de cada pedido.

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

`LAG(columna)` trae el valor de la fila anterior de la ventana, y `LEAD(columna)`, el de la siguiente. Restar el anterior dice cuánto cambió el total respecto al pedido anterior del mismo cliente.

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
JOIN pedido p ON p.id = t.pedido_id      -- para saber el cliente y la fecha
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

El primer pedido de cada cliente no tiene anterior: `LAG` da `NULL` y el cambio sale vacío. El puesto de cada cliente, con `RANK`, es la última pieza de [[proyecto-informe-de-ventas]].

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

Querías los tres pagos más altos. Pero el `WHERE` se ejecuta antes que las window functions: cuando filtra, el puesto de cada pago todavía no existe. Con un alias, `WHERE puesto <= 3`, el error es otro, `column "puesto" does not exist`, por la misma razón.

## good

```sql
WITH ranking AS (
  SELECT id, monto, ROW_NUMBER() OVER (ORDER BY monto DESC) AS puesto
  FROM pago
)
SELECT id, monto, puesto
FROM ranking
WHERE puesto <= 3         -- fuera de la CTE, el puesto ya existe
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

La CTE calcula el puesto y la consulta de fuera filtra por él. Una subconsulta en el `FROM` haría lo mismo.

## bridge:typescript

Una window function se parece a un `map` que recibe el arreglo entero: `pedidos.map((p, i, arr) => ({ ...p, anterior: arr[i - 1]?.total ?? null }))` es `LAG(total)`. `PARTITION BY` es hacer ese `map` dentro de cada grupo por separado, y `GROUP BY`, en cambio, un `reduce` que deja un solo valor por grupo. La diferencia: el `map` depende del orden en que ya está el arreglo; en SQL el orden lo pone `ORDER BY` dentro de `OVER`.

## interview

Una window function calcula un valor por fila sobre un conjunto de filas relacionadas, sin juntarlas como `GROUP BY`. `PARTITION BY` define los grupos y `ORDER BY`, el orden dentro de cada uno. `ROW_NUMBER` numera sin empates; `RANK` da el mismo puesto a los empates y salta números, y `DENSE_RANK` no salta. `LAG` y `LEAD` miran la fila anterior o la siguiente, útil para ver cuánto cambió algo, y `SUM` con `ORDER BY` da un acumulado. Para un top N por grupo, o el último de cada grupo, calculo `ROW_NUMBER` en una CTE y filtro fuera, porque no se pueden usar en el `WHERE`: se calculan después.

## myths

- **"Una window function agrupa las filas, como `GROUP BY`."** Las deja todas. `SUM(monto) OVER ()` devuelve los cuatro pagos aprobados, cada uno con la suma de 331200; `GROUP BY` devolvería una sola fila.
- **"`ROW_NUMBER` y `RANK` dan lo mismo."** Solo si no hay empates. Los pedidos 1203 y 1207 suman lo mismo: `RANK` les da el 3 a los dos y salta al 5, y `ROW_NUMBER` les da el 3 y el 4. Sin una columna que desempate, cuál de los dos recibe el 3 lo decide PostgreSQL.
- **"`LAG` en la primera fila da 0."** Da `NULL`, porque no hay fila anterior. Y cualquier cuenta con `NULL` da `NULL`: el cambio del primer pedido de cada cliente sale vacío. Si quieres otro valor, `LAG` acepta uno por defecto como tercer argumento.
- **"Con `ORDER BY`, `SUM … OVER` suma fila por fila."** Suma hasta la fila actual y también las que empatan con ella en el orden. Si ordenas las líneas por su subtotal, las dos de 25000 dan las dos un acumulado de 50000. Para sumar estrictamente fila a fila, el orden tiene que desempatar.

## engines

- **MySQL.** Tiene window functions desde la versión 8.0.
- **El marco.** En PostgreSQL, `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` dentro de `OVER` limita la ventana a la fila actual y las dos anteriores: es la forma de un promedio móvil.
- **`WINDOW`.** Si varias columnas usan la misma ventana, PostgreSQL deja darle un nombre una vez, `WINDOW w AS (ORDER BY monto DESC)`, y escribir `OVER w` en cada una.

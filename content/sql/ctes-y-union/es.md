---
title: "CTEs (WITH), UNION y UNION ALL"
short: CTEs y UNION
summary: "Una CTE es una consulta con nombre que se escribe antes con WITH. UNION junta dos resultados y quita repetidos; UNION ALL los deja."
concepts:
  cte:
    name: CTE
    aliases:
      - WITH
      - common table expression
      - expresión de tabla común
  cte-recursiva:
    name: CTE recursiva
    aliases:
      - recursive CTE
      - WITH RECURSIVE
  union-vs-union-all:
    name: UNION frente a UNION ALL
    aliases:
      - UNION vs. UNION ALL
      - UNION
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Necesitas listar una categoría y todas sus subcategorías, a cualquier profundidad. ¿Qué usas?
        options:
          - Un GROUP BY
          - Una subconsulta correlacionada
          - Una CTE recursiva (WITH RECURSIVE)
          - Un UNION ALL de la tabla consigo misma
        answer: 2
        why: "Una jerarquía de profundidad variable se recorre con `WITH RECURSIVE`: una parte base y una parte que se une con lo ya encontrado, hasta que no aparecen filas nuevas."
  - type: choice
    prompt: ¿Qué devuelve?
    items:
      - q: Con UNION ALL, esta consulta devuelve dos filas. ¿Cuántas devolvería con UNION?
        code: |
          SELECT producto_id FROM lineapedido WHERE pedido_id = 1203
          UNION ALL
          SELECT producto_id FROM lineapedido WHERE pedido_id = 1207;
        lang: sql
        options:
          - "Una: los dos pedidos son del mismo producto, el 42"
          - Dos, igual que con UNION ALL
          - Cuatro
          - Ninguna
        answer: 0
        why: "Cada pedido tiene una sola línea, y las dos son del café, el producto 42. `UNION ALL` deja las dos filas; `UNION` quita las repetidas y deja una."
---

## definition

Una **CTE** (*common table expression*) es una consulta con nombre que se escribe antes de la principal, con `WITH nombre AS (…)`. La consulta principal la usa como si fuera una tabla, una tabla que solo existe para esa consulta. Sirve para partir una consulta larga en pasos con nombre, que se leen de arriba abajo.

**`UNION`** junta en un solo resultado las filas de dos consultas y quita las repetidas. **`UNION ALL`** las junta sin quitar nada.

## analogy

Es como escribir una cuenta en el margen de la hoja con un título, "gasto por cliente", antes de resolver el ejercicio: después te refieres a ella por su título, las veces que haga falta (la CTE). `UNION` es juntar dos listas de invitados tachando los nombres repetidos; `UNION ALL` es grapar una lista detrás de la otra, sin revisar nada.

## problem

Sin CTE, una consulta de varios pasos se escribe con subconsultas metidas unas dentro de otras: se lee de dentro hacia fuera y, si un resultado hace falta dos veces, hay que escribirlo dos veces. Y usar `UNION` donde no puede haber repetidos le obliga a PostgreSQL a buscarlos de todos modos: es trabajo que no sirve para nada.

## code:example

### Paso 1. Una CTE es una consulta con nombre, escrita antes con `WITH`

En [[select-y-orden-de-ejecucion]], el alias `subtotal` no se podía usar en el `WHERE`, porque el `WHERE` se ejecuta antes que el `SELECT` ([[orden-de-ejecucion-sql]]). Con una CTE, la consulta `lineas` calcula `subtotal` primero, y para la consulta principal ya es una columna más.

```sql
WITH lineas AS (                      -- 1. la consulta con nombre
  SELECT pedido_id, producto_id, cantidad * precio_unitario AS subtotal
  FROM lineapedido
)
SELECT pedido_id, producto_id, subtotal
FROM lineas                           -- 2. se usa como una tabla
WHERE subtotal > 50000                -- aquí subtotal ya existe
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

Son las mismas cuatro líneas que daba repetir la expresión en el `WHERE`.

### Paso 2. La CTE se usa como una tabla, incluso dos veces

Esta es una pregunta en dos pasos: qué clientes gastan más que el promedio. La CTE `gasto` suma los pagos aprobados de cada cliente, con un `JOIN` y un `GROUP BY` ([[group-by-y-having]]), y la consulta principal la usa dos veces: para leer cada total y, en una subconsulta, para sacar su promedio ([[subconsultas]]).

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
WHERE total > (SELECT AVG(total) FROM gasto);   -- gasto, por segunda vez
```

```text
 cliente_id | total
------------+--------
          1 | 205200
(1 row)
```

Ana gastó 205200, Luis 76000 y Marta 50000: el promedio es 110400 y solo Ana lo supera. Sin la CTE, la suma por cliente habría que escribirla dos veces. La subconsulta del `WHERE` no usa nada de la consulta de fuera: no es una subconsulta correlacionada, de las que se repiten por cada fila, así que el promedio se calcula una vez.

### Paso 3. Varias CTE encadenadas se leen de arriba abajo

Una CTE puede usar las que van antes que ella, separadas por comas. Aquí, la primera suma las líneas de cada pedido; la segunda se queda con los de 100000 pesos o más y les resta el 10 % del descuento de la tienda, con división entera, como los precios.

```sql
WITH totales AS (                -- 1. la suma de cada pedido
  SELECT pedido_id, SUM(cantidad * precio_unitario) AS total
  FROM lineapedido
  GROUP BY pedido_id
),
con_descuento AS (               -- 2. usa totales: los que llevan descuento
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

`a_pagar` es justo el monto de los pagos 502 y 505: lo mismo que calcula la tienda. Las CTE encadenadas son también la base de [[proyecto-informe-de-ventas]].

### Paso 4. `UNION` junta dos resultados y quita repetidos; `UNION ALL`, no

Los productos del pedido 1201 (café y taza) y los del 1202 (molinillo y café). `UNION` los junta y quita el café repetido. El `ORDER BY` del final ordena el resultado entero.

```sql
SELECT producto_id FROM lineapedido WHERE pedido_id = 1201
UNION                                 -- quita los repetidos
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

`UNION ALL` deja las cuatro filas, el café dos veces:

```sql
SELECT producto_id FROM lineapedido WHERE pedido_id = 1201
UNION ALL                             -- deja todo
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

Para quitar los repetidos, `UNION` tiene que comparar todas las filas entre sí, y eso cuesta; `UNION ALL` no compara nada. Las dos consultas que se juntan tienen que devolver el mismo número de columnas, con tipos compatibles.

### Avanzado. En otra base de datos: una CTE recursiva {fuera}

La tienda no tiene jerarquías. Un caso típico son las categorías: cada una apunta a su categoría madre, y no se sabe cuántos niveles hay. `WITH RECURSIVE` tiene dos partes unidas por `UNION ALL`: la parte base, que da el punto de partida, y la parte recursiva, que busca los hijos de lo ya encontrado. Se repite hasta que no aparecen filas nuevas.

```sql
BEGIN;
CREATE TABLE categoria (
  id INTEGER PRIMARY KEY, nombre VARCHAR, padre_id INTEGER
);
INSERT INTO categoria VALUES
  (1, 'Cocina', NULL), (2, 'Café', 1), (3, 'Molinillos', 2), (4, 'Tazas', 1);
WITH RECURSIVE arbol AS (
  SELECT id, nombre, 1 AS nivel FROM categoria WHERE id = 1   -- 1. la base
  UNION ALL
  SELECT c.id, c.nombre, a.nivel + 1                          -- 2. los hijos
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
UNION                          -- busca repetidos que no puede haber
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

Un pedido no puede estar pagado y pendiente a la vez, así que no hay repetidos que quitar. Aun así, `UNION` compara todas las filas para buscarlos: con muchas filas, es trabajo perdido.

## good

```sql
SELECT id FROM pedido
WHERE estado IN ('pagado', 'pendiente')   -- una sola consulta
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

Las mismas filas, sin juntar dos consultas. Si tuvieran que ser dos consultas, `UNION ALL` daría lo mismo sin buscar repetidos.

## bridge:typescript

Una CTE es como sacar una variable con nombre en lugar de anidar llamadas: `const gasto = sumarPorCliente(pagos); const promedio = media(gasto); gasto.filter(g => g.total > promedio)`. `UNION ALL` es `[...a, ...b]`, y `UNION`, `[...new Set([...a, ...b])]`. La diferencia: en TypeScript la variable existe en todo el bloque; una CTE solo existe dentro de la consulta que la declara.

## interview

Una CTE es una consulta con nombre, declarada con `WITH` antes de la principal, que se usa como una tabla que solo existe dentro de esa consulta. La prefiero a las subconsultas anidadas cuando hay varios pasos o cuando necesito el mismo resultado dos veces, porque se lee de arriba abajo. Para jerarquías de profundidad variable uso `WITH RECURSIVE`: una parte base y una parte recursiva unidas por `UNION ALL`. `UNION` junta dos resultados y quita los repetidos, lo que tiene un costo; `UNION ALL` los deja y es más barato, así que uso `UNION ALL` salvo que necesite quitar repetidos. Las dos partes tienen que tener el mismo número de columnas y tipos compatibles.

## myths

- **"`UNION` y `UNION ALL` dan lo mismo."** Solo si no hay filas repetidas. `UNION` las quita y `UNION ALL` las deja: los productos de los pedidos 1201 y 1202 son tres con `UNION` y cuatro con `UNION ALL`. Y aunque no haya repetidos, `UNION` los busca igual.
- **"Una CTE siempre se calcula aparte, como una tabla temporal."** Desde PostgreSQL 12, una CTE que no es recursiva, no cambia datos y se usa una sola vez se integra en la consulta principal, y PostgreSQL la optimiza como un todo. La `lineas` del paso 1 se integra; la `gasto` del paso 2, que se usa dos veces, se calcula aparte. `MATERIALIZED` obliga a calcularla aparte, y `NOT MATERIALIZED`, a integrarla.
- **"Con `UNION` puedo juntar dos consultas cualesquiera."** Tienen que devolver el mismo número de columnas, con tipos compatibles. Juntar `SELECT id, nombre FROM cliente` con `SELECT id FROM producto` da `each UNION query must have the same number of columns`, y juntar `nombre` con `precio`, `UNION types character varying and integer cannot be matched`.

## engines

- **CTE en MySQL.** MySQL las admite, también las recursivas, desde la versión 8.0.
- **CTE recursiva en SQL Server.** Se escribe sin la palabra `RECURSIVE`: `WITH arbol AS (…)`, con la parte base y la recursiva unidas por `UNION ALL`, como en PostgreSQL.

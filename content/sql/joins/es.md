---
title: "JOINs: INNER, LEFT, RIGHT, FULL, CROSS y self join"
short: JOINs
summary: "Un JOIN junta las filas de dos tablas por una condición. El tipo de JOIN decide qué pasa con las filas que no encuentran pareja."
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
    prompt: ¿Qué devuelve?
    items:
      - q: ¿Cuántas filas devuelve esta consulta?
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
        why: "Los siete pedidos tienen cliente, así que salen siete filas con pareja: Ana dos veces, Luis dos y Marta tres. `LEFT JOIN` añade a Pedro, que no tiene pedidos, con `NULL` en `p.id`. En total, ocho."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Necesitas todas las combinaciones de 4 tallas y 5 colores. ¿Qué JOIN usas?
        options:
          - FULL OUTER JOIN
          - CROSS JOIN
          - LEFT JOIN
          - Self join
        answer: 1
        why: "`CROSS JOIN` combina cada fila de una tabla con cada fila de la otra, sin condición: 4 × 5 = 20 filas."
      - q: "La tabla `empleado` tiene `id`, `nombre` y `jefe_id`, el `id` de su jefe. ¿Cómo listas cada empleado con el nombre de su jefe?"
        options:
          - "Un self join: `empleado e JOIN empleado j ON e.jefe_id = j.id`"
          - Un CROSS JOIN de empleado consigo misma
          - Ordenando la tabla por jefe_id con ORDER BY
          - No se puede sin otra tabla
        answer: 0
        why: "Es un self join: la misma tabla dos veces, con dos alias, `e` para el empleado y `j` para el jefe. Con `LEFT JOIN` sale también quien no tiene jefe."
---

## definition

Un **JOIN** junta las filas de dos tablas según una condición, que casi siempre es que la clave foránea de una sea igual a la clave primaria de la otra: `pedido.cliente_id = cliente.id`. Así, en una sola consulta, cada pedido sale con el nombre de su cliente.

El tipo de JOIN decide qué pasa con las filas que no encuentran pareja: **`INNER JOIN`** las deja fuera, **`LEFT JOIN`** conserva las de la tabla de la izquierda, **`FULL OUTER JOIN`** las de las dos, y **`CROSS JOIN`** no usa condición: combina todo con todo.

## analogy

Una lista de invitados (la tabla `cliente`) y la lista de quienes llegaron (la tabla `pedido`). `INNER JOIN` es quedarte con los invitados que llegaron. `LEFT JOIN` es la lista completa de invitados, con la casilla de llegada vacía (`NULL`) para quien no vino. `FULL OUTER JOIN` es todos: invitados que no vinieron y gente que llegó sin invitación.

## problem

Elegir mal el JOIN hace desaparecer filas sin ningún error. La pregunta típica de entrevista es "clientes sin pedidos": con `INNER JOIN` es imposible, porque Pedro no tiene pareja y se queda fuera. Y otro error frecuente: un filtro sobre la tabla de la derecha puesto en el `WHERE` convierte un `LEFT JOIN` en un `INNER JOIN` sin que nadie lo note.

## code:example

### Paso 1. Las dos tablas y la columna que las une

Cada pedido guarda en `cliente_id` el `id` de su cliente: es la [[clave-foranea]] que une `pedido` con `cliente`. Los clientes son Ana (1), Luis (2), Marta (3) y Pedro (4).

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

Ana tiene dos pedidos, Luis dos, Marta tres y Pedro ninguno. Ningún pedido apunta al cliente 4.

### Paso 2. `INNER JOIN`: solo las filas que tienen pareja

`JOIN … ON` dice con qué tabla juntar y con qué condición. `c` y `p` son alias, nombres cortos para cada tabla dentro de la consulta, y `p.id` es la columna `id` de `pedido`, porque las dos tablas tienen un `id`. `ORDER BY` ordena el resultado ([[select-y-orden-de-ejecucion]]).

```sql
SELECT c.nombre, p.id AS pedido, p.estado
FROM cliente c
INNER JOIN pedido p ON p.cliente_id = c.id   -- cada pedido con su cliente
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

Una fila por cada pareja cliente y pedido: Ana sale dos veces. Pedro no sale, porque no tiene ningún pedido con el que formar pareja. `JOIN` a secas es lo mismo que `INNER JOIN`.

### Paso 3. `LEFT JOIN`: todas las filas de la izquierda

`LEFT JOIN` conserva todas las filas de la tabla de la izquierda, la que va en el `FROM`. Si una no tiene pareja, las columnas de la otra tabla salen vacías: `NULL` ([[tablas-tipos-y-null]]).

```sql
SELECT c.nombre, p.id AS pedido, p.estado
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id   -- todos los clientes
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

Pedro aparece, con el pedido vacío. Eso da la consulta de "clientes sin pedidos": quedarse con las filas en las que la otra tabla quedó en `NULL`.

```sql
SELECT c.id, c.nombre
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id
WHERE p.id IS NULL;   -- sin pareja: el pedido quedó vacío
```

```text
 id | nombre
----+--------
  4 | Pedro
(1 row)
```

### Paso 4. Tres tablas: el pedido, sus líneas y sus productos

Cada `JOIN` añade una tabla con su propia condición. `lineapedido` une un pedido con sus productos: guarda `pedido_id`, `producto_id`, la cantidad y el precio que se cobró. Estos son los productos de los pedidos de Ana.

```sql
SELECT p.id AS pedido, pr.nombre AS producto, l.cantidad
FROM pedido p
JOIN lineapedido l ON l.pedido_id = p.id      -- el pedido con sus líneas
JOIN producto pr ON pr.id = l.producto_id     -- cada línea con su producto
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

### Paso 5. `RIGHT`, `FULL` y `CROSS`

- **`RIGHT JOIN`** es el espejo de `LEFT JOIN`: conserva todas las filas de la tabla de la derecha. `pedido p RIGHT JOIN cliente c` da las mismas ocho filas del paso 3, así que casi siempre se escribe como `LEFT JOIN`, con las tablas al revés. La documentación de MySQL lo recomienda para que el código funcione en otros motores.
- **`FULL OUTER JOIN`** (o `FULL JOIN`) conserva las filas sin pareja de las dos tablas. Sirve para conciliar dos listas que pueden fallar por los dos lados.
- **`CROSS JOIN`** no lleva condición: combina cada fila de una tabla con cada fila de la otra. Con n filas y m filas da n × m.

En la tienda, `FULL JOIN` solo encuentra huérfanos de un lado: la clave foránea impide un pedido sin cliente. Estas son las filas que quedaron sin pareja, de cualquiera de las dos tablas.

```sql
SELECT c.nombre, p.id AS pedido
FROM cliente c
FULL JOIN pedido p ON p.cliente_id = c.id
WHERE c.id IS NULL OR p.id IS NULL;   -- sin pareja, de un lado o del otro
```

```text
 nombre | pedido
--------+--------
 Pedro  |
(1 row)
```

Y un `CROSS JOIN` de los 4 clientes con los 4 productos da 16 combinaciones. `count(*)` cuenta las filas ([[group-by-y-having]]).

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

Los JOIN de este tema se ven juntos, en una consulta real de la tienda, en [[proyecto-informe-de-ventas]].

### Avanzado. En otra base de datos: una tabla unida consigo misma {fuera}

Ninguna tabla de la tienda apunta a sí misma. Un caso típico es el de los empleados: en una tabla `empleado`, con el `nombre` de cada uno, `jefe_id` guarda el `id` de otro empleado de la misma tabla. Un **self join** junta la tabla consigo misma, con dos alias: `e` para el empleado y `j` para su jefe. `BEGIN` y `ROLLBACK` crean la tabla solo para esta consulta y la deshacen al final.

```sql
BEGIN;
CREATE TABLE empleado (
  id INTEGER PRIMARY KEY, nombre VARCHAR, jefe_id INTEGER
);
INSERT INTO empleado VALUES
  (1, 'Sofía', NULL), (2, 'Tomás', 1), (3, 'Valeria', 1);
SELECT e.nombre AS empleado, j.nombre AS jefe
FROM empleado e
LEFT JOIN empleado j ON j.id = e.jefe_id   -- también quien no tiene jefe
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

Con `INNER JOIN`, Sofía desaparecería: no tiene jefe con quien formar pareja.

## bad

```sql
SELECT c.nombre, p.id AS pedido
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id
WHERE p.estado = 'pagado'   -- descarta las filas con el pedido vacío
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

Querías todos los clientes, con sus pedidos pagados si los tienen. Pero el `WHERE` se aplica después de juntar: en las filas de Marta (sin pedidos pagados) y de Pedro, `p.estado` no vale `'pagado'`, así que desaparecen. Es un `INNER JOIN` disfrazado.

## good

```sql
SELECT c.nombre, p.id AS pedido
FROM cliente c
LEFT JOIN pedido p
  ON p.cliente_id = c.id
 AND p.estado = 'pagado'    -- el filtro de la tabla derecha va en el ON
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

En el `ON`, la condición decide qué pedidos hacen pareja, y `LEFT JOIN` conserva a todos los clientes: Marta y Pedro salen, sin pedido.

## bridge:typescript

Un `INNER JOIN` se parece a cruzar dos arreglos: `pedidos.flatMap(p => { const c = clientes.find(c => c.id === p.cliente_id); return c ? [{ ...c, ...p }] : [] })`. Un `LEFT JOIN` es el mismo cruce recorriendo los clientes y devolviendo `null` en el pedido cuando no hay pareja. La diferencia que más confunde: en TypeScript tú eliges el recorrido, un `find` por fila; en SQL solo dices la condición, y PostgreSQL elige cómo cruzar las tablas.

## interview

Un JOIN junta dos tablas por una condición, casi siempre clave foránea igual a clave primaria. `INNER JOIN` devuelve solo las filas con pareja; `LEFT JOIN` conserva todas las de la izquierda y pone `NULL` donde no hay pareja; `RIGHT JOIN` es el espejo y lo reescribo como `LEFT`; `FULL OUTER JOIN` conserva las de los dos lados; `CROSS JOIN` da todas las combinaciones, n por m; y un self join une una tabla consigo misma con dos alias. Para encontrar filas sin relación, como clientes sin pedidos, uso `LEFT JOIN` con `WHERE … IS NULL`. Y no filtro la tabla de la derecha en el `WHERE`, porque convierte el `LEFT JOIN` en un `INNER JOIN`: ese filtro va en el `ON`.

## myths

- **"Un `LEFT JOIN` devuelve una fila por cada fila de la izquierda."** Devuelve una por cada pareja, y una más por cada fila que no tiene ninguna. Ana tiene dos pedidos y sale dos veces: con 4 clientes, el `LEFT JOIN` con `pedido` da 8 filas.
- **"Da igual poner el filtro en el `WHERE` o en el `ON`."** En un `INNER JOIN` da igual. En un `LEFT JOIN`, no: el `WHERE` se aplica después de juntar y quita las filas que el `LEFT JOIN` había conservado con `NULL`, como a Marta y a Pedro en el ejemplo riesgoso.
- **"Si un JOIN pierde filas, PostgreSQL avisa."** No hay ningún aviso: un `INNER JOIN` entre `cliente` y `pedido` devuelve siete filas y Pedro no está. Solo lo notas si sabes cuántas filas esperabas.

## engines

- **`FULL OUTER JOIN` en MySQL.** MySQL no lo tiene: su sintaxis solo admite `LEFT` y `RIGHT`. Se emula juntando con `UNION` el resultado de un `LEFT JOIN` y el de un `RIGHT JOIN`; `UNION` junta los resultados de dos consultas y quita las filas repetidas, y se explica, con su ejemplo, en un tema posterior de la pista ([[union-vs-union-all]]).
- **`USING` y `NATURAL JOIN`.** Si la columna se llama igual en las dos tablas, `JOIN … USING (columna)` ahorra escribir el `ON`. `NATURAL JOIN` une por todas las columnas que se llamen igual, y la documentación de PostgreSQL avisa que es bastante más arriesgado: si alguien añade a una tabla una columna con un nombre que la otra ya tiene, el JOIN la usa también. En la tienda no sirven: `pedido.cliente_id` y `cliente.id` se llaman distinto.
- **`LATERAL`.** PostgreSQL permite que una consulta escrita dentro del `FROM` use columnas de las tablas que van antes que ella, con la palabra `LATERAL`.

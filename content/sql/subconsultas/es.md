---
title: "Subconsultas, EXISTS e IN"
short: Subconsultas
summary: "Una subconsulta es una consulta dentro de otra. IN compara con su lista; EXISTS solo pregunta si hay filas y evita la trampa del NULL."
concepts:
  subconsulta:
    name: subconsulta
    aliases:
      - subquery
      - consulta anidada
      - nested query
  subconsulta-correlacionada:
    name: subconsulta correlacionada
    aliases:
      - correlated subquery
  in-vs-exists:
    name: IN frente a EXISTS
    aliases:
      - IN vs. EXISTS
      - NOT IN
      - NOT EXISTS
exercises:
  - type: choice
    prompt: ¿Qué devuelve?
    items:
      - q: ¿Qué hace esta consulta?
        code: |
          SELECT p.id
          FROM pedido p
          WHERE NOT EXISTS (
            SELECT 1 FROM pago pa WHERE pa.pedido_id = p.id
          );
        lang: sql
        options:
          - Los pedidos que tienen al menos un pago
          - "Los pedidos sin ningún pago: el 1204 y el 1207"
          - Los pagos que no tienen pedido
          - Da un error por el SELECT 1
        answer: 1
        why: "`NOT EXISTS` es verdadero cuando la subconsulta no devuelve ninguna fila: los pedidos 1204 y 1207 no tienen pago. El `SELECT 1` es lo habitual: a `EXISTS` solo le importa si hay filas, no qué columnas trae."
      - q: "`pago.clave_idempotencia` tiene `NULL` en los pagos 501 y 503. ¿Qué devuelve esta consulta?"
        code: |
          SELECT 'otra-clave' NOT IN (
            SELECT clave_idempotencia FROM pago
          ) AS libre;
        lang: sql
        options:
          - "true: la clave no está en la tabla"
          - "NULL, desconocido: la lista tiene NULL"
          - "false"
          - Un error de sintaxis
        answer: 1
        why: "La clave es distinta de las tres claves de la lista, pero compararla con cada `NULL` da desconocido, y entonces `NOT IN` entero da desconocido. En un `WHERE`, la fila no pasaría. Con `NOT EXISTS` sale verdadero."
---

## definition

Una **subconsulta** es una consulta escrita entre paréntesis dentro de otra. Sirve para resolver una pregunta en dos pasos: primero calcular algo (un promedio, una lista de clientes) y después usarlo para filtrar.

Puede devolver un solo valor, que se compara como cualquier otro; una lista, que se recorre con **`IN`**; o solo importar si devuelve filas, que se pregunta con **`EXISTS`**. Si usa una columna de la consulta de fuera, es una **subconsulta correlacionada**.

## analogy

Es hacer una cuenta en el margen de la hoja antes de terminar el ejercicio. Para saber qué pagos están por encima del promedio, primero calculas el promedio aparte (la subconsulta) y después comparas cada pago con ese número (la consulta de fuera). Si la cuenta del margen hay que rehacerla para cada renglón, porque depende de él, es una subconsulta correlacionada.

## problem

Sin subconsultas, las preguntas en dos pasos ("los que están por encima del promedio") te obligan a hacer dos consultas desde tu aplicación y a pasar el resultado de una a la otra. Mal usadas, cuestan: una subconsulta correlacionada escrita en el `SELECT` se vuelve a evaluar por cada fila. Y `NOT IN` con un `NULL` en la lista no devuelve nada, sin ningún error que te avise.

## code:example

### Paso 1. Una subconsulta que devuelve un solo valor

El monto promedio de los cinco pagos es 87840 ([[group-by-y-having]]). La subconsulta lo calcula entre paréntesis y la consulta de fuera compara cada pago con él: no hace falta escribir el número.

```sql
SELECT id, monto
FROM pago
WHERE monto > (SELECT AVG(monto) FROM pago)   -- primero, el promedio
ORDER BY id;
```

```text
 id  | monto
-----+--------
 502 | 142200
 505 | 108000
(2 rows)
```

Una subconsulta usada como un valor tiene que devolver una fila y una columna. Si devolviera varias filas, PostgreSQL respondería con un error.

### Paso 2. Una subconsulta que devuelve una lista, con `IN`

`IN` comprueba si un valor está en una lista. Aquí la lista sale de la subconsulta: los `cliente_id` de los pedidos pagados. Son los clientes que han comprado algo.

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

Ana tiene dos pedidos pagados y sale una sola vez: `IN` solo pregunta si su `id` está en la lista.

### Paso 3. `EXISTS` solo pregunta si hay filas

`EXISTS (subconsulta)` es verdadero si la subconsulta devuelve al menos una fila, y `NOT EXISTS`, si no devuelve ninguna. Lo que la subconsulta selecciona no importa, así que se escribe `SELECT 1`: la documentación de PostgreSQL dice que es la convención habitual. Esta es la otra forma de buscar los clientes sin pedidos, la que en [[joins]] se hacía con `LEFT JOIN` e `IS NULL`.

```sql
SELECT id, nombre
FROM cliente c
WHERE NOT EXISTS (
  SELECT 1 FROM pedido p WHERE p.cliente_id = c.id   -- ¿tiene algún pedido?
);
```

```text
 id | nombre
----+--------
  4 | Pedro
(1 row)
```

### Paso 4. Una subconsulta correlacionada en el `SELECT` se evalúa por cada fila

La subconsulta del paso 3 usa `c.id`, una columna de la consulta de fuera: es una subconsulta correlacionada. Su resultado cambia con cada cliente, así que no se puede calcular una sola vez. Esta otra, escrita en el `SELECT`, cuenta los pedidos de cada cliente, y PostgreSQL la evalúa una vez por cada fila de fuera.

```sql
SELECT c.nombre,
       (SELECT COUNT(*) FROM pedido p
        WHERE p.cliente_id = c.id) AS pedidos   -- cambia con cada cliente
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

Con cuatro clientes, PostgreSQL la ejecutó cuatro veces. Con miles, serían miles: por eso una subconsulta correlacionada puede ser lenta, y muchas veces un JOIN da lo mismo en una sola pasada. La del paso 1, en cambio, no usa nada de fuera: el promedio se calcula una vez. Con `EXISTS` y `NOT EXISTS` no pasa: PostgreSQL resuelve la del paso 3 como un JOIN entre las dos tablas, en una sola pasada, así que no hay que evitarlas por ser correlacionadas.

### Paso 5. La trampa de `NOT IN` con un `NULL` en la lista

Antes de guardar un pago, quieres saber si una clave de idempotencia es nueva. Con `NOT IN`, la lista son las claves de los cinco pagos, la columna `pago.clave_idempotencia`, y dos de ellas son `NULL`.

```sql
SELECT 'clave-nueva' NOT IN (
  SELECT clave_idempotencia FROM pago   -- tres claves y dos NULL
) AS es_nueva;
```

```text
 es_nueva
----------

(1 row)
```

La celda sale vacía: desconocido. `'clave-nueva'` es distinta de las tres claves, pero compararla con un `NULL` da desconocido ([[tablas-tipos-y-null]]), y basta uno para que `NOT IN` entero dé desconocido. En un `WHERE`, esa fila no pasaría: cero filas, sin ningún error. `NOT EXISTS` no tiene ese problema, porque solo pregunta si hay alguna fila igual.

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

Para elegir entre las formas de este tema:

- Un valor para comparar, como el promedio: subconsulta.
- ¿Existe algo relacionado?: `EXISTS`, o `NOT EXISTS` para lo que falta.
- Varios pasos, o el mismo resultado usado dos veces: una CTE, una consulta con nombre que se escribe antes de la principal. Se explica, con su ejemplo, en el tema siguiente de la pista ([[ctes-y-union]]).
- Una jerarquía de profundidad variable, como categorías y subcategorías: una [[cte-recursiva]], en ese mismo tema.

## bad

```sql
SELECT c.nombre,
       (SELECT SUM(pa.monto)
        FROM pago pa JOIN pedido p ON p.id = pa.pedido_id
        WHERE p.cliente_id = c.id
          AND pa.estado = 'aprobado') AS pagado   -- otra suma por cada cliente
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

Funciona, pero la subconsulta es correlacionada: se evalúa una vez por cliente, con su propio JOIN y su propia suma. Con cuatro clientes no se nota; con miles, sí.

## good

```sql
SELECT c.nombre, SUM(pa.monto) AS pagado
FROM cliente c
LEFT JOIN pedido p ON p.cliente_id = c.id
LEFT JOIN pago pa ON pa.pedido_id = p.id AND pa.estado = 'aprobado'
GROUP BY c.id, c.nombre     -- una sola pasada para todos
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

El mismo resultado con un `LEFT JOIN` y un `GROUP BY`: PostgreSQL junta las tablas y suma una sola vez. Los `LEFT JOIN` mantienen a Pedro, sin pagos.

## bridge:typescript

`IN` es `ids.includes(id)`, y `EXISTS` es `pedidos.some(p => p.cliente_id === c.id)`: solo pregunta si hay alguno. La subconsulta del promedio es calcular el promedio antes del `filter`: `const promedio = …; pagos.filter(p => p.monto > promedio)`. Una subconsulta correlacionada es meter ese cálculo dentro del `filter`, que lo repite por cada elemento. Lo que más confunde: `includes` responde `false` si el valor no está, aunque el arreglo tenga `null`; `NOT IN` con un `NULL` en la lista no responde verdadero.

## interview

Una subconsulta es una consulta dentro de otra, entre paréntesis. Puede devolver un valor, una lista para `IN` o servir solo para saber si hay filas con `EXISTS`. Si usa columnas de la consulta de fuera es correlacionada: escrita en el `SELECT` se evalúa por cada fila y puede ser lenta, así que muchas veces la reescribo con un JOIN y `GROUP BY`; con `EXISTS`, PostgreSQL la resuelve como un JOIN. Para "lo que falta" uso `NOT EXISTS` y no `NOT IN`, porque `NOT IN` con un solo `NULL` en la lista no devuelve nada. Uso una subconsulta para algo puntual, como comparar con un promedio, y una CTE cuando hay varios pasos.

## myths

- **"`NOT IN` y `NOT EXISTS` dan siempre lo mismo."** Mientras la lista no tenga `NULL`, sí. Con un solo `NULL`, `NOT IN` da desconocido para todo lo que no está en la lista, y la consulta devuelve cero filas. `NOT EXISTS` no compara con la lista: solo pregunta si hay una fila igual, y responde bien.
- **"Lo que selecciona la subconsulta de `EXISTS` cambia el resultado."** No: `EXISTS` solo mira si hay filas. Por eso se escribe `SELECT 1`; cualquier otra columna daría lo mismo.
- **"Una subconsulta que compara con `>` puede devolver varias filas."** Usada como un valor, tiene que devolver una sola. `WHERE monto > (SELECT monto FROM pago WHERE estado = 'aprobado')` responde `more than one row returned by a subquery used as an expression`, porque hay cuatro pagos aprobados. Si quieres comparar con varias filas, la subconsulta va con `IN` o con `EXISTS`.

---
title: Índices y EXPLAIN
summary: "Un índice deja encontrar filas sin recorrer la tabla, y EXPLAIN muestra si PostgreSQL lo usa: cuándo ayuda y cuándo no."
concepts:
  indice:
    name: índice
    aliases:
      - index
      - CREATE INDEX
  b-tree:
    name: B-tree
    aliases:
      - árbol B
  explain:
    name: EXPLAIN
    aliases:
      - plan de ejecución
      - query plan
      - Seq Scan
      - Index Scan
  indice-compuesto:
    name: índice compuesto
    aliases:
      - composite index
      - prefijo izquierdo
      - leftmost prefix
exercises:
  - type: classify
    prompt: "Tablas de la tienda con millones de filas. ¿Un índice ayudaría?"
    categories:
      - Ayuda
      - No ayuda
    items:
      - text: "En `pedido`, `WHERE id = 948211`"
        category: Ayuda
        why: "Busca una sola fila entre millones, y la clave primaria `id` ya tiene su índice."
      - text: "En `pedido`, `WHERE estado = 'pagado'`, cuando 9 de cada 10 pedidos están pagados"
        category: No ayuda
        why: "La consulta se queda con casi toda la tabla: a PostgreSQL le sale más barato leerla entera, como en el paso 4."
      - text: "Un `JOIN` de `pedido` con `cliente` por `cliente_id`, para los pedidos de un solo cliente"
        category: Ayuda
        why: "Un índice sobre la clave foránea `cliente_id` lleva directo a los pedidos de ese cliente, y PostgreSQL no lo crea solo."
      - text: "En `cliente`, `WHERE LOWER(email) = 'ana@example.com'`, con el índice que ya tiene `email`"
        category: No ayuda
        why: "El índice guarda `email` tal cual, no `LOWER(email)`: haría falta un índice de expresión, como en el paso 4."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: "Tienes un índice en `(cliente_id, creado_en)` de `pedido`. ¿Qué filtro NO puede aprovecharlo bien?"
        options:
          - "`WHERE cliente_id = 3`"
          - "`WHERE cliente_id = 3 AND creado_en > '2026-10-01'`"
          - "`WHERE creado_en > '2026-10-01'`"
          - "`WHERE cliente_id = 3 ORDER BY creado_en`"
        answer: 2
        why: "El índice está ordenado primero por `cliente_id`. Sin esa columna en el filtro, habría que recorrerlo entero, y PostgreSQL suele preferir leer la tabla, como en el paso 5."
---

## definition

Un **índice** es una estructura aparte de la tabla que guarda los valores de una columna en orden, cada uno con el sitio de su fila, para que PostgreSQL encuentre las filas sin recorrer la tabla entera. Acelera las búsquedas (`WHERE`), las uniones (`JOIN`) y el orden (`ORDER BY`), a cambio de espacio y de escrituras más lentas. `EXPLAIN` muestra el plan que eligió PostgreSQL para una consulta: así ves si usa un índice o no.

## analogy

Es el índice al final de un libro. Para buscar «transacciones» no lees las 600 páginas (recorrer la tabla): vas al índice, que está en orden alfabético, y saltas a la página 412 (el índice te lleva a la fila). Pero cada vez que el autor añade un capítulo hay que rehacer el índice (cada escritura lo actualiza), y una palabra que sale en casi todas las páginas no gana nada con él (una columna con pocos valores distintos).

## problem

Sin el índice adecuado, una consulta que tardaba nada con pocas filas empieza a tardar cuando la tabla crece, porque cada búsqueda la lee entera. Y un índice mal elegido no ayuda: si la consulta envuelve la columna en una función, o se queda con casi todas las filas, PostgreSQL no lo usa, pero lo sigue actualizando en cada escritura.

## code:example

### Paso 1. Sin índice, PostgreSQL recorre la tabla entera

`EXPLAIN` delante de una consulta muestra su **plan de ejecución**: cómo va a buscar PostgreSQL las filas, sin ejecutarla. `(COSTS OFF)` quita las estimaciones de coste, unos números que aquí no hacen falta. Estos son los pedidos de Marta, el cliente 3:

```sql
EXPLAIN (COSTS OFF)
SELECT id, estado FROM pedido WHERE cliente_id = 3;
```

```text
         QUERY PLAN
----------------------------
 Seq Scan on pedido
   Filter: (cliente_id = 3)
(2 rows)
```

`Seq Scan` es un **recorrido secuencial**: lee todas las filas de `pedido` y se queda con las que cumplen el `Filter`. La tienda no tiene un índice sobre `cliente_id`. Sus únicos índices son los que PostgreSQL crea solo: uno por cada clave primaria, como `pedido_pkey` para `id`, y uno por cada `UNIQUE`, como `cliente_email_key` para el email. Con siete pedidos, leerlos todos no cuesta nada.

### Paso 2. Si la tienda tuviera 30 000 pedidos: el plan sin índice {fuera}

Para ver la diferencia hacen falta muchas filas. `pedido_grande` es una tabla de este tema, no de la tienda: 30 000 pedidos inventados, 100 por cliente. `generate_series(1, 30000)` da los números del 1 al 30 000, uno por fila, y cada columna se calcula a partir de ese número, `g`; `%` es el resto de una división. `ANALYZE` recoge estadísticas de la tabla (cuántas filas tiene y cómo se reparten sus valores), que PostgreSQL usa para elegir el plan; normalmente lo hace solo, cada cierto tiempo.

```sql
CREATE TABLE pedido_grande AS
SELECT g AS id,
       (g - 1) / 100 + 1 AS cliente_id,          -- 100 pedidos por cliente
       CASE WHEN g % 10 = 0 THEN 'pendiente'
            ELSE 'pagado' END AS estado,          -- 1 de cada 10, pendiente
       '2026-01-01 00:00+00'::timestamptz
         + g * interval '5 minutes' AS creado_en  -- uno cada 5 minutos
FROM generate_series(1, 30000) AS g;
ANALYZE pedido_grande;
```

```text
SELECT 30000
ANALYZE
```

Ahora el plan, con `ANALYZE` dentro de `EXPLAIN`, que significa otra cosa: ejecuta la consulta de verdad y añade lo que pasó. `TIMING OFF` y `SUMMARY OFF` quitan los tiempos, que cambian en cada ejecución.

```sql
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, estado FROM pedido_grande WHERE cliente_id = 3;
```

```text
                     QUERY PLAN
-----------------------------------------------------
 Seq Scan on pedido_grande (actual rows=100 loops=1)
   Filter: (cliente_id = 3)
   Rows Removed by Filter: 29900
(3 rows)
```

`actual rows=100` son las filas que devolvió, y `Rows Removed by Filter: 29900`, las que leyó para nada.

### Paso 3. Con 30 000 pedidos: `CREATE INDEX` cambia el plan {fuera}

`CREATE INDEX` crea un índice con el nombre que le das, sobre la columna que filtras:

```sql
CREATE INDEX idx_cliente ON pedido_grande (cliente_id);
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, estado FROM pedido_grande WHERE cliente_id = 3;
```

```text
CREATE INDEX
                               QUERY PLAN
-------------------------------------------------------------------------
 Index Scan using idx_cliente on pedido_grande (actual rows=100 loops=1)
   Index Cond: (cliente_id = 3)
(2 rows)
```

`Index Scan` es un **recorrido por índice**: PostgreSQL busca el 3 en el índice y va directo a esas 100 filas, sin leer las otras 29 900. Por defecto, un índice es un **B-tree**: un árbol que guarda los valores de la columna en orden, cada uno con el sitio de su fila. El precio es espacio: `pg_relation_size` da lo que ocupa en disco una tabla o un índice, y `pg_size_pretty` lo escribe en kB.

```sql
SELECT pg_size_pretty(pg_relation_size('pedido_grande')) AS tabla,
       pg_size_pretty(pg_relation_size('idx_cliente')) AS indice;
```

```text
  tabla  | indice
---------+--------
 2048 kB | 216 kB
(1 row)
```

Y escrituras más lentas: cada `INSERT`, `UPDATE` o `DELETE` también actualiza el índice.

### Paso 4. Con muchas filas: cuándo el índice no se usa {fuera}

Que un índice exista no quiere decir que PostgreSQL lo use. Primer caso, una columna con pocos valores distintos: un índice sobre `estado`, que solo tiene dos.

```sql
CREATE INDEX idx_estado ON pedido_grande (estado);
EXPLAIN (COSTS OFF)
SELECT id FROM pedido_grande WHERE estado = 'pagado';   -- 9 de cada 10
```

```text
CREATE INDEX
             QUERY PLAN
-------------------------------------
 Seq Scan on pedido_grande
   Filter: (estado = 'pagado'::text)
(2 rows)
```

La consulta se queda con el 90 % de las filas, y a PostgreSQL le sale más barato leer la tabla entera que saltar del índice a cada fila (`::text` es el tipo que PostgreSQL le dio al texto). Con `'pendiente'`, el 10 %, sí lo usa. Segundo caso, una función sobre la columna. `cliente_grande` es otra tabla del tema: 30 000 clientes inventados, con un índice sobre `email`, como el de `UNIQUE` en la tienda.

```sql
CREATE TABLE cliente_grande AS          -- 30 000 clientes inventados
SELECT g AS id, 'cliente' || g || '@example.com' AS email
FROM generate_series(1, 30000) AS g;
CREATE INDEX idx_email ON cliente_grande (email);
ANALYZE cliente_grande;
EXPLAIN (COSTS OFF)
SELECT id FROM cliente_grande
WHERE LOWER(email) = 'cliente7@example.com';   -- el índice es de email
```

```text
SELECT 30000
CREATE INDEX
ANALYZE
                       QUERY PLAN
---------------------------------------------------------
 Seq Scan on cliente_grande
   Filter: (lower(email) = 'cliente7@example.com'::text)
(2 rows)
```

El índice guarda `email` tal cual, y la consulta busca `LOWER(email)`, el email en minúsculas: para PostgreSQL es otro valor, que el índice no tiene. Lo arregla un **índice de expresión**, que guarda justo el resultado de `LOWER(email)`:

```sql
CREATE INDEX idx_email_lower ON cliente_grande (LOWER(email));
ANALYZE cliente_grande;                 -- estadísticas de la expresión
EXPLAIN (COSTS OFF)
SELECT id FROM cliente_grande
WHERE LOWER(email) = 'cliente7@example.com';   -- lo mismo que indexa
DROP TABLE cliente_grande;              -- la tabla del tema ya no hace falta
```

```text
CREATE INDEX
ANALYZE
                         QUERY PLAN
-------------------------------------------------------------
 Index Scan using idx_email_lower on cliente_grande
   Index Cond: (lower(email) = 'cliente7@example.com'::text)
(2 rows)

DROP TABLE
```

Un índice de expresión cuesta algo más en cada escritura, porque calcula la expresión para cada fila nueva. En resumen, un índice ayuda cuando la consulta se queda con pocas filas de muchas y filtra por lo mismo que guarda el índice; en tablas pequeñas o que se escriben mucho más de lo que se leen, suele no compensar.

### Paso 5. Con 30 000 pedidos: el índice compuesto sirve desde la izquierda {fuera}

Un **índice compuesto** ordena por varias columnas: primero por `cliente_id` y, dentro de cada cliente, por `creado_en`, como una guía telefónica ordenada por apellido y después por nombre. `DROP INDEX` borra los dos índices de antes, para que no se crucen:

```sql
DROP INDEX idx_cliente, idx_estado;
CREATE INDEX idx_cliente_fecha ON pedido_grande (cliente_id, creado_en);
EXPLAIN (COSTS OFF)                  -- los 3 últimos pedidos del cliente 3
SELECT id FROM pedido_grande
WHERE cliente_id = 3 ORDER BY creado_en DESC LIMIT 3;
```

```text
DROP INDEX
CREATE INDEX
                             QUERY PLAN
--------------------------------------------------------------------
 Limit
   ->  Index Scan Backward using idx_cliente_fecha on pedido_grande
         Index Cond: (cliente_id = 3)
(3 rows)
```

Va directo al cliente 3 y, como dentro del índice sus pedidos ya están ordenados por fecha, no hay paso de ordenar: los lee al revés (`Backward`), del más nuevo al más viejo, y se detiene en 3. Con un índice solo de `cliente_id`, el plan tendría un `Sort` más. Pero sin `cliente_id` en el filtro, el índice no sirve bien:

```sql
EXPLAIN (COSTS OFF)                  -- sin cliente_id
SELECT id FROM pedido_grande WHERE creado_en = '2026-01-02 00:00+00';
DROP TABLE pedido_grande;            -- la tabla del tema ya no hace falta
```

```text
                                 QUERY PLAN
----------------------------------------------------------------------------
 Seq Scan on pedido_grande
   Filter: (creado_en = '2026-01-02 00:00:00+00'::timestamp with time zone)
(2 rows)

DROP TABLE
```

Las fechas están ordenadas dentro de cada cliente, no en todo el índice: habría que recorrerlo entero, y PostgreSQL prefiere leer la tabla. Es la **regla del prefijo izquierdo**: un índice compuesto se aprovecha desde su primera columna. Este sirve para filtrar por `cliente_id`, o por `cliente_id` y `creado_en` juntos (con `AND`), pero no por `creado_en` solo. PostgreSQL 18 añadió una forma de usarlo en más casos sin ella (*skip scan*); esta pista usa PostgreSQL 17.

## bad

```python
# app/clientes/service.py, si buscara el email sin mirar mayúsculas
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    consulta = select(Cliente).where(
        func.lower(Cliente.email) == email.lower())   # lower(email) en SQL
    return session.exec(consulta).first()
```

`func.lower` hace que SQLModel envíe `WHERE lower(cliente.email) = …`, y el índice que `UNIQUE` creó sobre `email` no sirve, como en el paso 4. Con cuatro clientes no se nota; con muchos, cada búsqueda recorre la tabla entera.

## good

```python
# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

Es la búsqueda de la tienda: compara la columna tal cual, y PostgreSQL puede usar el índice `cliente_email_key`. Si hiciera falta buscar sin mirar mayúsculas, la salida sería un índice de expresión sobre `LOWER(email)`, como en el paso 4.

## bridge:typescript

Buscar sin índice es un `array.find`: recorre el arreglo hasta dar con lo que buscas. Un índice se parece a un `Map` de la columna a sus filas: va directo a la clave, pero hay que mantenerlo al día en cada `push`. La base de datos lo mantiene sola en cada escritura, y eso tiene un costo. La diferencia que más confunde: tu `Map` lo usas siempre que lo consultas; el índice, PostgreSQL solo lo usa cuando el plan le sale más barato.

## interview

Un índice es una estructura aparte, normalmente un B-tree, que permite llegar a las filas sin recorrer la tabla entera. Acelera `WHERE`, `JOIN` y `ORDER BY` en tablas grandes con valores muy variados, pero ocupa espacio y hace más lentas las escrituras, porque cada `INSERT`, `UPDATE` o `DELETE` también lo actualiza. No ayuda si la consulta se queda con casi toda la tabla, en tablas pequeñas, ni si envuelvo la columna en una función, salvo con un índice de expresión. En un índice compuesto el orden importa: se aprovecha desde la columna de la izquierda. No indexo por intuición: miro el plan con `EXPLAIN`, o con `EXPLAIN ANALYZE` para ver qué pasó de verdad, y en PostgreSQL creo los índices de las claves foráneas que uso en `JOIN`, porque no se crean solos.

## myths

- **"`EXPLAIN` ya dice cuánto tarda la consulta."** `EXPLAIN` solo planea: no ejecuta nada, y sus números son estimaciones. `EXPLAIN ANALYZE` sí ejecuta la consulta y mide; por eso, con un `INSERT`, `UPDATE` o `DELETE`, el cambio ocurre de verdad. La documentación de PostgreSQL recomienda hacerlo dentro de una [[transaccion]], entre `BEGIN` y `ROLLBACK`, si no quieres que se quede.
- **"PostgreSQL crea un índice para cada clave foránea."** Solo los crea para la clave primaria y para cada `UNIQUE`. `pedido.cliente_id` es una clave foránea y no tiene índice (paso 1): si filtras o haces `JOIN` por ella en una tabla grande, el índice lo creas tú.
- **"Cuantos más índices, más rápido."** Cada índice ocupa espacio y PostgreSQL lo actualiza en cada escritura de la tabla: más índices, escrituras más lentas. Y un índice que el plan nunca usa, como `idx_estado` para `'pagado'`, solo cuesta; la documentación de PostgreSQL aconseja quitar los que casi no se usan.

## engines

- **Otros tipos de índice en PostgreSQL.** Además del B-tree: Hash, solo para comparar por igualdad; GIN, para valores con varias partes, como los arreglos; GiST, una base sobre la que se construyen índices para otros tipos de búsqueda, como la del vecino más cercano; y BRIN, para columnas cuyos valores van de la mano del orden en que están guardadas las filas. GIN sirve también para buscar dentro de una columna `JSONB`: qué filas tienen una clave, o una clave con un valor.
- **Índices parciales y `CONCURRENTLY`.** PostgreSQL admite índices parciales, sobre solo las filas que cumplen una condición (por ejemplo, `WHERE estado = 'pendiente'`). Y `CREATE INDEX CONCURRENTLY` crea un índice sin bloquear las escrituras en la tabla, que un `CREATE INDEX` normal bloquea hasta terminar.
- **La tabla ordenada por la clave primaria.** En MySQL (InnoDB) y en SQL Server, la clave primaria suele ser un índice *clustered*: las filas se guardan ordenadas por ella. En PostgreSQL, la tabla se guarda aparte de sus índices y sin ese orden; `CLUSTER` la ordena una vez, pero los cambios posteriores ya no siguen el orden.

# Mapa de contenido de `pista-sql`

Vinculante. Dice qué temas tiene la pista, con qué identificadores, conceptos y relaciones, qué materia lleva cada uno y qué ejercicios. Se lee junto con `design.md` de este cambio, `openspec/proyecto-tienda.md` (sección "La base de datos de la tienda en la pista SQL") y `openspec/guia-de-contenido.md`.

**Cómo leer las fichas (sección 4).** Fable 5.2 no ejecutó nada: no había un PostgreSQL disponible. Cada ficha fija **qué** enseña el tema y **qué materia de entrevista del original tiene que seguir en la pista**. La consulta exacta, su resultado y los mensajes de error los obtiene Opus ejecutando. Toda afirmación sobre PostgreSQL o sobre otro motor que aparece en una ficha viene del original y está **sin confirmar**: Opus la confirma, ejecutando o en la documentación oficial, antes de escribirla. Si resulta falsa o distinta, escribe lo que es cierto y lo anota `[por ratificar]` (`design.md`, decisión 2). Si no se puede confirmar, no se quita en silencio: es el caso (b) de esa decisión.

"El original" es `legacy/SQL de Entrevista.html`; "tema N del original" es el elemento con `n: N` de su arreglo `TOPICS`.

## 1. Temas, orden y grupos

Grupos de la pista en `content/tracks.yaml`, en este orden:

| id | Español | Inglés |
|---|---|---|
| `consultas` | Consultas | Queries |
| `diseno` | Diseño de tablas | Table design |
| `motor` | Índices y transacciones | Indexes & transactions |
| `aplicacion` | SQL en la aplicación | SQL in the application |

Frecuencia: `f: 3` del original es `always`; `f: 2`, `often`.

| order | id | Grupo | freq | Sale del original |
|---|---|---|---|---|
| 1 | `tablas-tipos-y-null` | consultas | often | tema 1; CHAR frente a VARCHAR, del 12 |
| 2 | `select-y-orden-de-ejecucion` | consultas | always | tema 2 |
| 3 | `insert-update-delete` | consultas | always | nuevo; DELETE, TRUNCATE y DROP, del 12; `RETURNING`, del 10 |
| 4 | `joins` | consultas | always | tema 3 |
| 5 | `group-by-y-having` | consultas | always | tema 4; COUNT(*) frente a COUNT(col) y DISTINCT frente a GROUP BY, del 12 |
| 6 | `subconsultas` | consultas | often | tema 5 (subconsultas, EXISTS); IN frente a EXISTS, del 12 |
| 7 | `ctes-y-union` | consultas | often | tema 5 (CTE, CTE recursiva); UNION frente a UNION ALL, del 12 |
| 8 | `window-functions` | consultas | often | tema 11 |
| 9 | `proyecto-informe-de-ventas` | consultas | — | nueva (entrada de proyecto) |
| 10 | `claves-y-constraints` | diseno | often | tema 6 |
| 11 | `relaciones-entre-tablas` | diseno | always | tema 7 |
| 12 | `normalizacion` | diseno | often | tema 8; vista frente a vista materializada, del 12 |
| 13 | `proyecto-esquema-de-la-tienda` | diseno | — | nueva (entrada de proyecto) |
| 14 | `indices-y-explain` | motor | always | tema 9 |
| 15 | `transacciones-y-acid` | motor | always | tema 10 (transacción, ACID) |
| 16 | `aislamiento-y-concurrencia` | motor | always | tema 10 (niveles, anomalías, actualización perdida, MVCC) |
| 17 | `inyeccion-sql` | aplicacion | always | tema 13 |
| 18 | `n-mas-1-y-orm` | aplicacion | often | tema 14 |

### Títulos

| id | `title` (es) | `title` (en) | `short` (es) | `short` (en) |
|---|---|---|---|---|
| `tablas-tipos-y-null` | Tablas, filas, columnas, tipos y NULL | Tables, rows, columns, types and NULL | Tablas, tipos y NULL | Tables, types & NULL |
| `select-y-orden-de-ejecucion` | SELECT, WHERE, ORDER BY, LIMIT y el orden de ejecución | SELECT, WHERE, ORDER BY, LIMIT and execution order | SELECT y orden de ejecución | SELECT & execution order |
| `insert-update-delete` | Modificar datos: INSERT, UPDATE, DELETE, TRUNCATE y DROP | Changing data: INSERT, UPDATE, DELETE, TRUNCATE and DROP | INSERT, UPDATE y DELETE | INSERT, UPDATE & DELETE |
| `joins` | JOINs: INNER, LEFT, RIGHT, FULL, CROSS y self join | JOINs: INNER, LEFT, RIGHT, FULL, CROSS and self join | JOINs | JOINs |
| `group-by-y-having` | Agregaciones: GROUP BY, HAVING y WHERE frente a HAVING | Aggregations: GROUP BY, HAVING, and WHERE vs. HAVING | GROUP BY y HAVING | GROUP BY & HAVING |
| `subconsultas` | Subconsultas, EXISTS e IN | Subqueries, EXISTS and IN | Subconsultas | Subqueries |
| `ctes-y-union` | CTEs (WITH), UNION y UNION ALL | CTEs (WITH), UNION and UNION ALL | CTEs y UNION | CTEs & UNION |
| `window-functions` | Window functions: ROW_NUMBER, RANK, LAG y LEAD | Window functions: ROW_NUMBER, RANK, LAG and LEAD | Window functions | Window functions |
| `proyecto-informe-de-ventas` | Proyecto: informe de ventas | Project: sales report | — | — |
| `claves-y-constraints` | Claves primarias, foráneas y constraints | Primary keys, foreign keys and constraints | Claves y constraints | Keys & constraints |
| `relaciones-entre-tablas` | Relaciones 1:1, 1:N y N:M | 1:1, 1:N and N:M relationships | Relaciones entre tablas | Table relationships |
| `normalizacion` | Normalización (1FN, 2FN, 3FN) y cuándo desnormalizar | Normalization (1NF, 2NF, 3NF) and when to denormalize | Normalización | Normalization |
| `proyecto-esquema-de-la-tienda` | Proyecto: el esquema de la tienda | Project: the store's schema | — | — |
| `indices-y-explain` | Índices y EXPLAIN | Indexes and EXPLAIN | — | — |
| `transacciones-y-acid` | Transacciones y ACID | Transactions and ACID | — | — |
| `aislamiento-y-concurrencia` | Niveles de aislamiento y concurrencia | Isolation levels and concurrency | Aislamiento y concurrencia | Isolation & concurrency |
| `inyeccion-sql` | Inyección SQL y consultas parametrizadas | SQL injection and parameterized queries | Inyección SQL | SQL injection |
| `n-mas-1-y-orm` | El problema N+1 y SQL frente a un ORM | The N+1 problem and SQL vs. an ORM | N+1 y SQL frente a ORM | N+1 & SQL vs. ORM |

El `summary` de cada pieza (una oración, sin HTML, 140 caracteres como máximo) lo escribe Opus con el tema terminado.

## 2. Conceptos y relaciones

Cada concepto tiene su hogar en el tema de su fila. `aliases` incluye siempre el nombre en el otro idioma. Si el texto final de un tema no llega a explicar uno de sus conceptos, Opus no lo declara y lo anota `[por ratificar]`.

| Tema | Concepto (id) | Nombre (es) | Nombre (en) | Otros alias |
|---|---|---|---|---|
| `tablas-tipos-y-null` | `tipos-de-datos-sql` | tipos de datos en SQL | SQL data types | INTEGER, NUMERIC, TEXT, VARCHAR, TIMESTAMPTZ |
| | `null-sql` | NULL | NULL | IS NULL, valor nulo, null value, COALESCE |
| `select-y-orden-de-ejecucion` | `select` | SELECT | SELECT | WHERE, consulta, query |
| | `orden-de-ejecucion-sql` | orden de ejecución de una consulta | query execution order | orden lógico, logical order |
| | `order-by-y-limit` | ORDER BY y LIMIT | ORDER BY and LIMIT | OFFSET |
| `insert-update-delete` | `dml` | INSERT, UPDATE y DELETE | INSERT, UPDATE and DELETE | DML |
| | `returning` | RETURNING | RETURNING | |
| | `delete-vs-truncate-vs-drop` | DELETE, TRUNCATE y DROP | DELETE, TRUNCATE and DROP | DELETE vs TRUNCATE |
| `joins` | `inner-join` | INNER JOIN | INNER JOIN | JOIN |
| | `left-join` | LEFT JOIN | LEFT JOIN | RIGHT JOIN, outer join |
| | `full-outer-join` | FULL OUTER JOIN | FULL OUTER JOIN | FULL JOIN |
| | `cross-join` | CROSS JOIN | CROSS JOIN | producto cartesiano, cartesian product |
| | `self-join` | self join | self join | autounión |
| `group-by-y-having` | `funciones-de-agregacion` | funciones de agregación | aggregate functions | COUNT, SUM, AVG, MIN, MAX |
| | `group-by` | GROUP BY | GROUP BY | agrupar, grouping |
| | `where-vs-having` | WHERE frente a HAVING | WHERE vs. HAVING | HAVING |
| `subconsultas` | `subconsulta` | subconsulta | subquery | subquery, consulta anidada, nested query |
| | `subconsulta-correlacionada` | subconsulta correlacionada | correlated subquery | |
| | `in-vs-exists` | IN frente a EXISTS | IN vs. EXISTS | NOT IN, NOT EXISTS |
| `ctes-y-union` | `cte` | CTE | CTE | WITH, common table expression, expresión de tabla común |
| | `cte-recursiva` | CTE recursiva | recursive CTE | WITH RECURSIVE |
| | `union-vs-union-all` | UNION frente a UNION ALL | UNION vs. UNION ALL | UNION |
| `window-functions` | `window-function` | window function | window function | función de ventana, OVER |
| | `partition-by` | PARTITION BY | PARTITION BY | |
| | `row-number-rank-dense-rank` | ROW_NUMBER, RANK y DENSE_RANK | ROW_NUMBER, RANK and DENSE_RANK | |
| | `lag-y-lead` | LAG y LEAD | LAG and LEAD | |
| `claves-y-constraints` | `clave-primaria` | clave primaria | primary key | PRIMARY KEY, PK, llave primaria |
| | `clave-foranea` | clave foránea | foreign key | FOREIGN KEY, FK, llave foránea, REFERENCES |
| | `constraint` | constraint | constraint | restricción, UNIQUE, NOT NULL, CHECK |
| | `on-delete` | ON DELETE | ON DELETE | CASCADE, RESTRICT, SET NULL |
| `relaciones-entre-tablas` | `uno-a-muchos` | relación uno a muchos | one-to-many relationship | 1:N |
| | `muchos-a-muchos` | relación muchos a muchos | many-to-many relationship | N:M |
| | `uno-a-uno` | relación uno a uno | one-to-one relationship | 1:1 |
| | `tabla-intermedia` | tabla intermedia | junction table | tabla de enlace, link table, clave compuesta, composite key |
| `normalizacion` | `formas-normales` | formas normales | normal forms | 1FN, 2FN, 3FN, 1NF, 2NF, 3NF |
| | `desnormalizacion` | desnormalización | denormalization | |
| | `vista-materializada` | vista materializada | materialized view | vista, view |
| `indices-y-explain` | `indice` | índice | index | CREATE INDEX |
| | `b-tree` | B-tree | B-tree | árbol B |
| | `explain` | EXPLAIN | EXPLAIN | plan de ejecución, query plan, Seq Scan, Index Scan |
| | `indice-compuesto` | índice compuesto | composite index | prefijo izquierdo, leftmost prefix |
| `transacciones-y-acid` | `transaccion` | transacción | transaction | BEGIN |
| | `acid` | ACID | ACID | atomicidad, durabilidad, atomicity, durability |
| | `commit-y-rollback` | COMMIT y ROLLBACK | COMMIT and ROLLBACK | |
| `aislamiento-y-concurrencia` | `niveles-de-aislamiento` | niveles de aislamiento | isolation levels | Read Committed, Repeatable Read, Serializable |
| | `actualizacion-perdida` | actualización perdida | lost update | |
| | `select-for-update` | SELECT FOR UPDATE | SELECT FOR UPDATE | bloqueo de fila, row lock |
| | `mvcc` | MVCC | MVCC | |
| `inyeccion-sql` | `consulta-parametrizada` | consulta parametrizada | parameterized query | query parametrizada, prepared statement, parámetro, placeholder |
| `n-mas-1-y-orm` | `n-mas-1` | problema N+1 | N+1 problem | N+1, n+1 queries |
| | `carga-anticipada` | carga anticipada | eager loading | selectinload, joinedload |
| | `carga-perezosa` | carga perezosa | lazy loading | lazy |

### Relaciones (`related`)

Además de los enlaces `[[id]]` del texto. Los ids en cursiva tienen su hogar en otra pista y solo se enlazan.

| Tema | `related` |
|---|---|
| `tablas-tipos-y-null` | `claves-y-constraints`, `select`, *`sqlmodel`* |
| `select-y-orden-de-ejecucion` | `null-sql`, `group-by`, *`paginacion`*, *`paginacion-por-cursor`* |
| `insert-update-delete` | `transaccion`, `clave-foranea`, *`session-orm`* |
| `joins` | `clave-foranea`, `uno-a-muchos`, `null-sql`, `n-mas-1` |
| `group-by-y-having` | `orden-de-ejecucion-sql`, `null-sql`, `window-function` |
| `subconsultas` | `left-join`, `null-sql`, `cte` |
| `ctes-y-union` | `subconsulta`, `window-function` |
| `window-functions` | `group-by`, `cte`, `orden-de-ejecucion-sql` |
| `claves-y-constraints` | `uno-a-muchos`, `indice`, *`alembic`*, *`sqlmodel`* |
| `relaciones-entre-tablas` | `clave-foranea`, `inner-join`, `formas-normales` |
| `normalizacion` | `tabla-intermedia`, `clave-primaria` |
| `indices-y-explain` | `clave-foranea`, `order-by-y-limit` |
| `transacciones-y-acid` | `niveles-de-aislamiento`, `constraint`, *`session-orm`* |
| `aislamiento-y-concurrencia` | `transaccion`, `returning`, *`idempotencia`* |
| `inyeccion-sql` | `select`, *`orm`*, *`seguridad-api`* |
| `n-mas-1-y-orm` | `left-join`, `in-vs-exists`, *`orm`*, *`sqlalchemy`*, *`orm-y-sesiones`* |

Opus quita de `related` lo que el tema ya enlaza en su texto si la compilación o las pruebas lo piden, y añade los que el texto final justifique; lo anota.

## 3. Reparto del tema 12 del original, "Comparaciones clásicas de entrevista"

| Par | Va a | Cómo |
|---|---|---|
| DELETE frente a TRUNCATE frente a DROP, con su tabla de seis filas (qué borra, estructura, WHERE, velocidad, triggers, ROLLBACK) | `insert-update-delete` | Un paso y la analogía del archivador |
| UNION frente a UNION ALL, con su par "así no / así sí" | `ctes-y-union` | Un paso, y `bad` y `good` |
| IN frente a EXISTS, y la trampa de `NOT IN` con un NULL | `subconsultas` | Un paso y un malentendido |
| CHAR(n) frente a VARCHAR(n) | `tablas-tipos-y-null` | Una frase en el paso de los tipos |
| COUNT(*) frente a COUNT(col) | `group-by-y-having` | Ya estaba en el tema 4; un paso |
| DISTINCT frente a GROUP BY | `group-by-y-having` | Una frase y un malentendido |
| Vista frente a vista materializada | `normalizacion` | En el paso de desnormalizar |
| WHERE frente a HAVING | `group-by-y-having` | Ya estaba en el tema 4 |
| Motores: TRUNCATE en MySQL, `RESTART IDENTITY`, TRUNCATE con claves foráneas | `insert-update-delete`, sección "En otros motores" y un paso | |

## 4. Fichas de los temas

Formato de cada ficha: **Pasos** (el recorrido de `code:example`; Opus puede fundir o partir pasos dentro del máximo de la guía), **Riesgoso y correcto** (`bad` y `good`), **Materia de entrevista que sigue** (todo lo de esta lista tiene que quedar explicado en el tema, en la sección que mejor le vaya), **En otros motores**, **Proyecto** (el paso "En el proyecto:") y **Puente** (`bridge:typescript`). La analogía de cada tema parte de la del original, reescrita para que diga qué parte es qué (guía, tabla de secciones).

**Dos reglas que valen para todas las fichas** (`design.md`, decisiones 16 y 17, del 2026-12-07, tras el piloto):

- **Menciones a temas posteriores.** Cuando una ficha pide un "enlace a `[[…]]`" o nombra una cláusula que se enseña en otro tema, el tema la nombra con una frase en palabras llanas que diga qué hace y con su enlace, y nada más: ni un detalle, ni una excepción, ni un caso límite suyo. Si la ficha pide de verdad un ejemplo, lo dice con la palabra "ejemplo". Una mención que Opus quiera añadir y la ficha no pide sigue la misma regla.
- **Ejemplo aparte.** Todo paso que la ficha llama "ejemplo aparte", "Si la tienda lo hiciera" o "En otra base de datos" lleva la marca ` {fuera}` al final de su título, en los dos idiomas.

### `tablas-tipos-y-null`

- **Pasos.** (1) Una tabla es una lista de filas con las mismas columnas: `SELECT` de `producto`, cuatro filas. (2) Cada columna tiene un tipo y la base lo hace cumplir: intentar guardar un texto donde va un número da un error. (3) Los tipos que más se usan, con los de la tienda según `esquema.sql` y, como ejemplo aparte, los que la tienda no usa. (4) NULL significa "no se sabe": `pago.clave_idempotencia`; `IS NULL` frente a `= NULL`. (5) NULL en un filtro con `<>`: las filas con NULL quedan fuera sin avisar; `COALESCE` para dar un valor de reemplazo.
- **Riesgoso y correcto.** `WHERE clave_idempotencia = NULL` (cero filas, siempre) frente a `IS NULL`.
- **Materia de entrevista que sigue.** Tabla, fila, columna y tipo. Un tipo exacto con decimales para dinero y nunca uno de coma flotante, por el redondeo; la tienda guarda enteros en pesos. Fechas con zona horaria para eventos. Entero grande si la tabla puede pasar de unos dos mil millones de filas. Texto con límite frente a texto sin límite en PostgreSQL. CHAR(n) rellena con espacios y VARCHAR(n) no. Booleano con tres valores posibles. UUID como identificador público que no revela cuántas filas hay. JSONB para datos flexibles, que no reemplaza a las columnas. NULL no es cero ni texto vacío; cualquier comparación con NULL da desconocido; `IS NULL` e `IS NOT NULL`; cuidado con `<>`.
- **En otros motores.** MySQL no tiene un booleano propio. Cada motor genera los identificadores de una forma (identidad, serial, autoincremento). Oracle trata el texto vacío como NULL.
- **Proyecto.** `app/pagos/models.py`: `clave_idempotencia: str | None` es la columna que admite NULL; el resto de campos, sin `None`, son `NOT NULL`. Enlaza `[[sqlmodel]]`.
- **Puente.** Una tabla se parece a una `interface`, pero la base la hace cumplir al ejecutar. `null === null` es verdadero en TypeScript y `NULL = NULL` no lo es en SQL.

### `select-y-orden-de-ejecucion` (piloto)

- **Pasos.** (1) `SELECT` elige columnas de una tabla. (2) `WHERE` deja pasar solo las filas que cumplen una condición. (3) `ORDER BY` ordena y `LIMIT` recorta. (4) Se escribe en un orden y se ejecuta en otro: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT; por eso un alias del `SELECT` no existe en `WHERE` y sí en `ORDER BY`, con el error real. (5) Paginar: `LIMIT` y `OFFSET` con `ORDER BY`.
- **Paso 4, corregido tras el piloto (2026-12-07; `design.md`, decisión 16).** (a) En el orden de ejecución, `GROUP BY` y `HAVING` llevan cada una media frase en palabras llanas que dice qué hace (juntar en grupos las filas que comparten un valor; descartar grupos) y el enlace `[[group-by-y-having]]`; no basta "dos cláusulas del tema de agregaciones". (b) El párrafo que sigue al error dice solo tres cosas: en `WHERE` se repite la expresión; en `ORDER BY` el alias funciona, porque se ejecuta después del `SELECT`; y, para una expresión larga, existe otra salida, la CTE, en una frase que dice qué es y enlaza `[[cte]]`, sin ejemplo. (c) Sale del tema la frase "PostgreSQL lo acepta también en `GROUP BY`, como excepción, pero no en `HAVING`": es materia de `group-by-y-having`. (d) Nada más cambia: ni las consultas, ni sus resultados, ni la sección `interview`, ni los malentendidos, ni los ejercicios. **Añadido tras la segunda lectura (2026-12-07; `design.md`, decisión 19).** (e) Después de la frase del orden de ejecución que dice qué hacen `GROUP BY` y `HAVING`, una frase corta dice que las dos se explican, con su ejemplo, en un tema posterior de la pista; el enlace `[[group-by-y-having]]` irá en esa frase. (f) La frase de la CTE dice además que se explica, con su ejemplo, en un tema posterior; el enlace `[[cte]]` irá ahí. (g) No se añade ningún bloque ni ejemplo, y no cambia nada más.
- **Riesgoso y correcto.** `SELECT *` con `LIMIT … OFFSET …` sin `ORDER BY` (la página no está garantizada y trae columnas de más, entre ellas `password_hash`) frente a columnas nombradas con `ORDER BY id`.
- **Materia de entrevista que sigue.** El orden lógico de ejecución completo. El alias en `WHERE` falla y en `ORDER BY` funciona; la salida es repetir la expresión o usar una CTE (enlace a `[[cte]]`). Sin `ORDER BY` no hay orden garantizado, y las páginas pueden repetir o saltar filas. Paginar con `ORDER BY` sobre una columna única. Paginación por cursor (`WHERE id > último`) frente a `OFFSET` grandes, con enlace a `[[paginacion-por-cursor]]`. SQL es declarativo: se dice qué se quiere y el motor decide cómo.
- **En otros motores.** Recortar filas: `LIMIT`, `TOP`, `OFFSET … FETCH`, `FETCH FIRST`. Dónde quedan los NULL al ordenar, y `NULLS FIRST` y `NULLS LAST`. `ILIKE` solo existe en PostgreSQL.
- **Proyecto.** `app/clientes/service.py`, `buscar_por_email`: `select(Cliente).where(Cliente.email == email)` y el SQL que envía, con el email como parámetro. Enlaza `[[orm-y-sesiones]]` e `[[inyeccion-sql]]`.
- **Puente.** `filter`, `map`, `sort` y `slice`, encadenados sobre un arreglo.

### `insert-update-delete`

- **Pasos.** (1) `INSERT` añade una fila; las columnas que no se nombran toman su valor por defecto. (2) `UPDATE … SET … WHERE` cambia las filas que cumplen la condición; `RETURNING` devuelve la fila cambiada sin otra consulta. (3) `DELETE … WHERE` borra filas; lo que impide una clave foránea, con el error real (borrar un cliente que tiene pedidos). (4) DELETE, TRUNCATE y DROP: qué borra cada uno, con la tabla del original confirmada. (5) Dentro de una transacción se pueden deshacer, con enlace a `[[transaccion]]`.
- **Riesgoso y correcto.** `UPDATE` o `DELETE` sin `WHERE` (afecta a todas las filas) frente a la misma sentencia con `WHERE` y `RETURNING` para ver qué cambió.
- **Materia de entrevista que sigue.** La tabla de DELETE, TRUNCATE y DROP completa: qué borra, si conserva la estructura, si admite `WHERE`, velocidad, si dispara los triggers de borrado y si se puede deshacer en PostgreSQL. `DELETE` sin `WHERE` para vaciar una tabla grande es lento. `DROP` en producción sin copia de seguridad no tiene vuelta atrás. `TRUNCATE` falla si otra tabla la referencia, salvo con `CASCADE`. `TRUNCATE` no reinicia el contador de ids salvo con `RESTART IDENTITY`. `RETURNING`.
- **En otros motores.** En MySQL, `TRUNCATE` confirma solo y no se puede deshacer, y reinicia el autoincremento.
- **Proyecto.** `app/clientes/service.py`, `guardar_cliente`: `session.add` y `session.commit` envían un `INSERT`; y el `UPDATE` que envía cancelar un pedido (`pedido.estado = "cancelado"`), que no borra la fila (regla 5). Enlaza `[[session-orm]]`.
- **Puente.** `push`, asignar un campo de un objeto encontrado con `find`, y `filter` para quitar; la diferencia es que en SQL el cambio queda guardado y lo ven los demás.

### `joins`

- **Pasos.** (1) Las dos tablas y la columna que las une: `pedido.cliente_id` apunta a `cliente.id`. (2) `INNER JOIN`: solo las filas con pareja; Pedro no aparece. (3) `LEFT JOIN`: todos los clientes, con NULL donde no hay pedido; `WHERE … IS NULL` para "clientes sin pedidos". (4) Tres tablas: `pedido`, `lineapedido` y `producto`. (5) `RIGHT`, `FULL` y `CROSS`, con la tabla de los seis tipos. Avanzado: self join, ejemplo aparte.
- **Riesgoso y correcto.** Filtrar la tabla derecha de un `LEFT JOIN` en el `WHERE` (lo convierte en un `INNER`) frente a poner la condición en el `ON`.
- **Materia de entrevista que sigue.** Un JOIN une por una condición, casi siempre clave foránea igual a clave primaria. La tabla de los seis tipos: qué devuelve cada uno y para qué se usa. `RIGHT JOIN` se reescribe como `LEFT`. "Registros sin relación" con `LEFT JOIN` e `IS NULL`. El filtro en `WHERE` frente a en `ON`. `CROSS JOIN` da todas las combinaciones (n por m). Self join con dos alias, y `LEFT` para incluir a quien no tiene jefe. Elegir mal el JOIN hace desaparecer filas sin error.
- **En otros motores.** MySQL no tiene `FULL OUTER JOIN` y se emula uniendo un `LEFT` y un `RIGHT`. `JOIN … USING` y `NATURAL JOIN`, y por qué se evita el segundo. `LATERAL`, solo nombrado.
- **Proyecto.** Sin paso de proyecto (ver `proyecto-tienda.md`). El tema enlaza `[[proyecto-informe-de-ventas]]`.
- **Puente.** Cruzar dos arreglos con `flatMap` y `find`; un `LEFT JOIN` es el mismo cruce devolviendo `null` cuando no hay pareja.

### `group-by-y-having`

- **Pasos.** (1) Una función de agregación resume muchas filas en un valor: `COUNT(*)` y `SUM(monto)` sobre `pago`. (2) `GROUP BY` calcula ese valor por grupo: pagos por estado, o pedidos por cliente. (3) `WHERE` filtra filas antes de agrupar y `HAVING` filtra grupos después, en la misma consulta. (4) `COUNT(*)`, `COUNT(columna)` y `COUNT(DISTINCT columna)`, con `clave_idempotencia`. (5) Agrupar el resultado de un JOIN: lo gastado por cliente.
- **Riesgoso y correcto.** Una agregación en `WHERE` (error real) frente a la misma condición en `HAVING`.
- **Materia de entrevista que sigue.** `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. `WHERE` frente a `HAVING`, por el momento en que corren, con enlace a `[[orden-de-ejecucion-sql]]`. Si se puede filtrar en `WHERE`, mejor ahí. Una columna del `SELECT` que no está agrupada ni agregada es un error. `COUNT(*)` cuenta filas y `COUNT(columna)` solo las que no son NULL; `AVG` y `SUM` ignoran los NULL. `DISTINCT` frente a `GROUP BY`. Sin agregaciones habría que traer todas las filas a la aplicación y sumar en código. **El alias del `SELECT` en `GROUP BY` y en `HAVING`** (viene de `select-y-orden-de-ejecucion`, decisión 16): PostgreSQL acepta el alias en `GROUP BY`, como excepción al orden de ejecución, y no en `HAVING`; va con ejemplo ejecutado sobre `lineapedido` y el alias `subtotal` (`cantidad * precio_unitario`), el mismo del tema del `SELECT`: la agrupación por `subtotal` y, con `HAVING subtotal > 50000`, el error real. Opus ya vio las dos salidas el 2026-12-07 (`decisiones.md`, 1.12); las vuelve a ejecutar al escribir el tema. Cabe en el paso 3 o en un malentendido; no añade un paso si con eso se pasa del máximo.
- **En otros motores.** PostgreSQL exige que toda columna del `SELECT` esté agrupada o agregada; MySQL antiguo lo permitía y devolvía valores arbitrarios. Concatenar los textos de un grupo se llama distinto en cada motor. `FILTER` en PostgreSQL.
- **Proyecto.** Sin paso de proyecto. Enlaza `[[proyecto-informe-de-ventas]]`.
- **Puente.** `reduce` que acumula en un objeto por clave; `HAVING` es filtrar las entradas de ese objeto después.

### `subconsultas`

- **Pasos.** (1) Una consulta dentro de otra, que devuelve un solo valor: pagos por encima del monto promedio. (2) Una subconsulta que devuelve una lista, con `IN`: clientes que tienen algún pedido pagado. (3) `EXISTS` solo pregunta si hay filas; `NOT EXISTS` para clientes sin pedidos, la otra forma de la consulta de `joins`. (4) Subconsulta correlacionada: usa una columna de la consulta de fuera y, conceptualmente, se evalúa una vez por fila. (5) La trampa de `NOT IN` con un NULL en la lista, con `pago.clave_idempotencia`: cero filas.
- **Riesgoso y correcto.** Una subconsulta correlacionada en el `SELECT` para sumar por cliente frente a un `LEFT JOIN` con `GROUP BY`.
- **Materia de entrevista que sigue.** Qué es una subconsulta y dónde puede ir. Correlacionada frente a no correlacionada, y que la primera puede ser lenta. `IN` compara contra una lista; `EXISTS` solo pregunta si hay filas. `SELECT 1` dentro de `EXISTS`. `NOT IN` con un NULL no devuelve nada y `NOT EXISTS` no tiene ese problema. `NOT EXISTS` como alternativa a `LEFT JOIN … IS NULL`. Cuándo usar subconsulta, `EXISTS` o CTE: la tabla "¿Cuál usar?" del original, con enlace a `[[cte]]`.
- **En otros motores.** Solo si Opus confirma alguna diferencia que se pregunte; si no, el tema no lleva la sección y se anota.
- **Proyecto.** Sin paso de proyecto.
- **Puente.** `some` para `EXISTS`, `includes` para `IN`, y calcular un promedio antes de filtrar.

### `ctes-y-union`

- **Pasos.** (1) Una CTE es una subconsulta con nombre, escrita arriba con `WITH`: el total de cada pedido a partir de sus líneas. Este primer paso, o el segundo, incluye **el ejemplo que continúa `select-y-orden-de-ejecucion`** (decisión 16): una CTE `lineas` que calcula `subtotal` y deja filtrar por él en el `WHERE` de la consulta principal; da las mismas cuatro filas del paso 4 de aquel tema, y el texto lo dice y enlaza `[[orden-de-ejecucion-sql]]`. (2) Usar la CTE como una tabla: clientes cuyo gasto supera el promedio, la consulta del original sobre la tienda. (3) Varias CTE encadenadas se leen de arriba abajo. (4) `UNION` junta dos resultados y quita duplicados; `UNION ALL` los conserva. Avanzado: CTE recursiva, ejemplo aparte con categorías.
- **Riesgoso y correcto.** `UNION` entre dos conjuntos que no pueden tener duplicados (trabajo inútil) frente a `UNION ALL`, o a una sola consulta con `IN`.
- **Materia de entrevista que sigue.** CTE frente a subconsulta: legibilidad, varios pasos y reutilizar un resultado. `WITH RECURSIVE` para jerarquías de profundidad variable: una parte base y una parte que se une consigo misma. `UNION` deduplica y eso cuesta; `UNION ALL` no. Las dos partes de un `UNION` necesitan el mismo número de columnas con tipos compatibles. Desde PostgreSQL 12 una CTE puede integrarse en la consulta principal en lugar de calcularse aparte, y `MATERIALIZED` y `NOT MATERIALIZED` lo controlan.
- **En otros motores.** MySQL admite CTE desde la versión 8.0. SQL Server escribe la CTE recursiva sin la palabra `RECURSIVE`.
- **Proyecto.** Sin paso de proyecto. Enlaza `[[proyecto-informe-de-ventas]]`.
- **Puente.** Sacar una variable con nombre en vez de anidar llamadas; `[...new Set([...a, ...b])]` frente a `[...a, ...b]`.

### `window-functions`

- **Pasos.** (1) `GROUP BY` deja una fila por grupo; una window function deja todas las filas y añade una columna calculada. (2) `ROW_NUMBER() OVER (ORDER BY …)` numera las filas. (3) `PARTITION BY` reinicia la cuenta en cada grupo: los pedidos de cada cliente, del más reciente al más antiguo. (4) El último pedido de cada cliente: se calcula en una CTE y se filtra fuera, porque no se puede usar en `WHERE`, con el error real. (5) `RANK` y `DENSE_RANK` con el empate de los pedidos 1203 y 1207, y `LAG` para comparar con la fila anterior.
- **Riesgoso y correcto.** Filtrar por la window function en el `WHERE` de la misma consulta (error) frente a calcularla en una CTE o subconsulta y filtrar fuera.
- **Materia de entrevista que sigue.** Calcula un valor por fila sin colapsar las filas. `PARTITION BY` define los grupos y `ORDER BY` el orden dentro de cada uno. `ROW_NUMBER` numera sin empates; `RANK` repite el puesto y salta números; `DENSE_RANK` no salta: la tabla del original con empates. `LAG` y `LEAD`. "Top N por grupo" y "el último de cada grupo". Acumulados con `SUM(…) OVER (ORDER BY …)`. No se pueden usar en `WHERE` porque se calculan después, con enlace a `[[orden-de-ejecucion-sql]]`.
- **En otros motores.** MySQL las tiene solo desde la versión 8.0. En PostgreSQL, el marco (`ROWS BETWEEN …`) para promedios móviles y la cláusula `WINDOW` para dar nombre a una ventana, solo nombrados.
- **Proyecto.** Sin paso de proyecto. Enlaza `[[proyecto-informe-de-ventas]]`.
- **Puente.** Un `map` que recibe el arreglo entero: `arr[i - 1]` es `LAG`.

### `claves-y-constraints` (piloto)

- **Pasos.** (1) Una clave primaria identifica cada fila: insertar un `id` repetido da un error. (2) Una clave foránea obliga a que lo apuntado exista: un pedido con un `cliente_id` que no existe da un error. (3) `UNIQUE` y `NOT NULL`: un segundo cliente con el mismo email da un error. (4) Si la tienda lo hiciera: `CHECK`, con `ALTER TABLE … ADD CONSTRAINT` sobre una copia o dentro de una transacción que se deshace. (5) Qué pasa al borrar una fila referenciada: las opciones de `ON DELETE`, ejemplo aparte. Los pasos 4 y 5 llevan la marca ` {fuera}` (decisión 17).
- **Riesgoso y correcto.** Comprobar en el código que el email no existe y después insertar (dos peticiones a la vez pasan las dos) frente a declarar la restricción en la base. Es código de Python: el modelo `Cliente` sin `unique=True` y con él. Que la API puede traducir el `IntegrityError` al mismo 409 se dice en una frase, con `[[codigos-de-estado]]`; no se muestra ese código (ratificado por el usuario el 2026-12-07, `design.md`, decisión 18).
- **Materia de entrevista que sigue.** `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL` y `CHECK`. La clave primaria es única y no nula, y hay una sola por tabla; puede haber varios `UNIQUE`. Validar en el frontend o en la API no basta: scripts, migraciones, otros servicios y condiciones de carrera; la restricción es la última defensa. Sin clave foránea aparecen filas huérfanas. `ON DELETE RESTRICT` o `NO ACTION`, `CASCADE` y `SET NULL`. Qué hace `UNIQUE` con varios NULL (los dos pagos sin clave).
- **En otros motores.** PostgreSQL no crea un índice para una clave foránea y MySQL sí. MySQL ignoraba los `CHECK` antes de la 8.0.16. Restricciones que se comprueban al confirmar (`DEFERRABLE`), solo nombradas.
- **Proyecto.** `app/clientes/models.py` y `app/pedidos/models.py`: `primary_key=True`, `foreign_key="cliente.id"` y `unique=True` son las restricciones de los pasos 1 a 3; y `guardar_cliente` con `EmailYaRegistrado` (regla 3): la tienda comprueba en el código y además tiene la columna única. Enlaza `[[sqlmodel]]` y `[[alembic]]`.
- **Puente.** Los tipos de TypeScript se comprueban al compilar y desaparecen al ejecutar; una restricción se comprueba en cada escritura, venga de donde venga.

### `relaciones-entre-tablas`

- **Pasos.** (1) Uno a muchos: un cliente tiene muchos pedidos, y la clave foránea va en el lado de muchos (`pedido.cliente_id`). (2) Muchos a muchos: un pedido tiene muchos productos y un producto está en muchos pedidos; hace falta una tabla intermedia, `lineapedido`. (3) La clave primaria de `lineapedido` son sus dos columnas juntas: el mismo producto no puede estar dos veces en un pedido, con el error real. (4) La relación guarda sus propios datos: `cantidad` y `precio_unitario`. (5) En otra base de datos: uno a uno, una clave foránea que además es única.
- **Riesgoso y correcto.** Guardar una lista en una columna (`productos = '42,43'`) frente a la tabla intermedia.
- **Materia de entrevista que sigue.** Dónde va la clave foránea en cada tipo de relación. Tabla intermedia con dos claves foráneas y clave primaria compuesta. Por qué no una lista en una columna: sin integridad, sin índice, sin JOIN y sin sitio para la cantidad. La relación puede tener datos propios, como el precio en el momento de la compra. Uno a uno con clave foránea y `UNIQUE`. En el frontend se ven objetos anidados; en la base las relaciones están planas y el anidamiento lo reconstruye la API o el ORM.
- **En otros motores.** El modelado es igual en todos los motores relacionales. Arreglos y JSONB de PostgreSQL para relaciones pierden las claves foráneas. Una base documental suele embeber el uno a muchos.
- **Proyecto.** `app/pedidos/models.py`: `LineaPedido` con sus dos `primary_key=True` y `Pedido.lineas` con `Relationship`. Enlaza `[[orm-y-sesiones]]`.
- **Puente.** `cliente.pedidos[]` y `pedido.productos[]` en un objeto de TypeScript frente a filas planas con claves.

### `normalizacion`

- **Pasos.** (1) En otra base de datos: una tabla plana de pedidos con el nombre y el email del cliente y los productos repetidos en cada fila, y qué sale mal al cambiar un dato. (2) 1FN: un valor por celda. (3) 2FN: cada columna depende de toda la clave. (4) 3FN: ninguna columna depende de otra que no es clave; el resultado son las tablas de la tienda. (5) Desnormalizar a propósito: `precio_unitario` no es un duplicado, es el precio de aquel momento; una tabla de resumen o una vista materializada, ejemplo aparte.
- **Riesgoso y correcto.** Copiar el email del cliente en cada pedido frente a guardar solo `cliente_id` y unir.
- **Materia de entrevista que sigue.** Cada dato en un solo lugar. Las tres formas normales, con la frase "de la clave, de toda la clave y de nada más que la clave". Las tres anomalías: de actualización, de inserción y de borrado. Dependencia transitiva. Cuándo desnormalizar: cuando la lectura domina y está medido, con un mecanismo para mantener la copia al día. Vista frente a vista materializada. El precio histórico no es duplicar.
- **En otros motores.** La teoría es la misma en todos. PostgreSQL tiene vistas materializadas que se refrescan con una sentencia y MySQL no las tiene. JSONB como forma controlada de desnormalizar.
- **Proyecto.** `app/pedidos/models.py`: `LineaPedido.precio_unitario`, que se copia del producto al crear el pedido (ficha, tabla de entidades). Enlaza `[[proyecto-crear-pedido]]` si esa entrada muestra la copia; si no, solo el modelo.
- **Puente.** Guardar las entidades por id en un solo objeto, en vez de tener el mismo cliente copiado en cinco sitios; un valor derivado y memorizado equivale a desnormalizar.

### `indices-y-explain`

- **Pasos.** (1) Sin índice, buscar es recorrer la tabla entera: `EXPLAIN` muestra el plan sin ejecutar la consulta. (2) Ejemplo aparte: una copia grande de `pedido` con filas generadas, y el plan antes de crear el índice. (3) `CREATE INDEX` y el plan después. (4) Cuándo el índice no se usa: una función sobre la columna, y el índice de expresión que lo arregla. (5) Índice compuesto y la regla del prefijo izquierdo.
- **Riesgoso y correcto.** Filtrar con `LOWER(email)` teniendo un índice sobre `email` frente a un índice sobre `LOWER(email)`.
- **Materia de entrevista que sigue.** Un índice es una estructura aparte, por defecto un B-tree. Acelera `WHERE`, `JOIN` y `ORDER BY`; ocupa espacio y hace más lentas las escrituras. Cuándo ayuda: tablas grandes, valores muy variados, claves foráneas. Cuándo no: tablas pequeñas, columnas con pocos valores distintos, muchas escrituras, columna envuelta en una función. La clave primaria y `UNIQUE` ya tienen índice; en PostgreSQL la clave foránea no. `EXPLAIN` frente a `EXPLAIN ANALYZE`. Recorrido secuencial frente a recorrido por índice. Índice compuesto: sirve desde la columna de la izquierda. No se indexa por intuición: se mira el plan.
- **En otros motores.** Tipos de índice de PostgreSQL (hash, GIN, GiST, BRIN), solo nombrados con su uso. Índices parciales y `CREATE INDEX CONCURRENTLY`. En MySQL y SQL Server la tabla se guarda ordenada por su clave primaria; en PostgreSQL no.
- **Proyecto.** Sin paso de proyecto. El tema dice en una frase qué índices tiene ya la tienda según `esquema.sql`.
- **Notas para quien redacta.** Los planes con tiempos cambian en cada ejecución: los bloques que se comparan usan una forma de `EXPLAIN` cuya salida no cambie, que Opus confirma en la documentación; si muestra un plan con tiempos, lo marca como no comparable y la frase dice que los números varían. La copia grande se crea y se borra dentro del tema.
- **Puente.** `array.find` recorre todo; un `Map` va directo a la clave, pero hay que mantenerlo al día en cada `push`.

### `transacciones-y-acid`

- **Pasos.** (1) Dos cambios que deben ocurrir juntos: registrar un pago aprobado y dejar el pedido en `pagado`. (2) `BEGIN` y `COMMIT`: los dos cambios se guardan a la vez. (3) `ROLLBACK`: ninguno se guarda; se comprueba con un `SELECT`. (4) Un error a mitad de la transacción la deja sin efecto, con el mensaje real. (5) ACID, letra por letra, cada una con lo que se vio en los pasos anteriores.
- **Riesgoso y correcto.** Los dos cambios sin transacción (si el segundo falla, queda un pago aprobado con el pedido pendiente) frente a los dos dentro de una.
- **Materia de entrevista que sigue.** Todo o nada. `BEGIN`, `COMMIT` y `ROLLBACK`. Las cuatro letras de ACID con su significado: atomicidad; consistencia, de un estado válido a otro, con las restricciones; aislamiento, con enlace a `[[niveles-de-aislamiento]]`; y durabilidad, lo confirmado sobrevive a una caída, con el registro de escritura anticipada (WAL) nombrado. Si el servidor cae antes del `COMMIT`, no queda nada a medias. El ejemplo clásico de la transferencia bancaria va en la analogía.
- **En otros motores.** En PostgreSQL crear o borrar una tabla también se puede deshacer dentro de una transacción; en MySQL esas sentencias confirman solas.
- **Proyecto.** `app/pagos/router.py`, `crear_pago` en su versión final: guarda el pago y cambia el estado del pedido antes de un solo `session.commit()`. Enlaza `[[session-orm]]` y `[[idempotencia-en-la-practica]]`. Si la versión final publicada no hace los dos cambios en un mismo `commit`, Opus muestra lo que hace y lo anota `[por ratificar]`.
- **Puente.** Varias promesas con `Promise.all`: si una falla, las otras ya hicieron su efecto; una transacción deshace todo.

### `aislamiento-y-concurrencia`

- **Pasos.** (1) Dos conexiones a la vez: lo que una hace dentro de una transacción no lo ve la otra hasta el `COMMIT`. (2) Si la tienda descontara el stock: la actualización perdida, con dos peticiones que leen el mismo stock, restan en la aplicación y guardan. (3) La solución atómica: `UPDATE … SET stock = stock - 1 WHERE … AND stock > 0 RETURNING stock`. (4) `SELECT … FOR UPDATE` bloquea la fila hasta el final de la transacción. (5) Los cuatro niveles de aislamiento y las tres anomalías, con la tabla del original confirmada.
- **Riesgoso y correcto.** Leer, calcular en la aplicación y escribir frente al `UPDATE` atómico.
- **Materia de entrevista que sigue.** Lectura sucia, lectura no repetible y lectura fantasma, cada una con una frase. Los cuatro niveles: Read Uncommitted, Read Committed, Repeatable Read y Serializable, y qué anomalías permite cada uno. El nivel por defecto de PostgreSQL. En PostgreSQL, Read Uncommitted se comporta como Read Committed, y Repeatable Read no deja ver filas fantasma aunque el estándar lo permita. Más aislamiento es más seguridad a cambio de bloqueos o reintentos. La actualización perdida y sus dos soluciones. MVCC: los lectores no bloquean a los escritores; cada transacción ve una foto de los datos. Subir a Serializable solo si el caso lo exige, y entonces reintentar.
- **En otros motores.** El nivel por defecto de MySQL (InnoDB) y el de SQL Server.
- **Proyecto.** Sin paso de proyecto: no está fijado que la tienda descuente el stock (regla 2), y el tema lo dice en la frase del paso 2.
- **Notas para quien redacta.** Los pasos con dos conexiones no los cubre el script: Opus los ejecuta a mano con dos sesiones de `psql`, pega lo que vio y lo anota. Cada bloque dice en un comentario qué conexión lo ejecuta.
- **Puente.** Dos pestañas del navegador que leen el mismo valor guardado, le suman uno y lo guardan: una suma se pierde.

### `inyeccion-sql`

- **Pasos.** (1) Una consulta armada pegando texto: con un email normal funciona. (2) Con `' OR '1'='1` la consulta cambia de significado y devuelve todos los clientes: se muestra el SQL que llega a la base. (3) La misma consulta con un parámetro: el valor viaja aparte y nunca se interpreta como SQL; el resultado es cero filas. (4) Lo que no se puede pasar como parámetro: el nombre de una columna en un `ORDER BY`; lista de valores permitidos. (5) En el proyecto.
- **Marca ` {fuera}` (fijado el 2026-12-08, `design.md`, decisión 20).** Los pasos 1 a 4 son un solo ejemplo aparte seguido y los cuatro llevan la marca, con títulos que lo digan ("Si la tienda armara la consulta pegando texto: …" o el que mejor describa cada paso). El paso 1 dice una vez, y vale para los cuatro, qué hace la tienda en su lugar: consulta con SQLModel, que envía los valores como parámetros. Solo el paso 5 es la tienda. Las consultas de los pasos 1 a 4 usan tablas de la tienda (`cliente`, `producto`).
- **Riesgoso y correcto (cambiado el 2026-12-08).** En Python, sobre el código de la tienda: `buscar_por_email` de `app/clientes/service.py` armada con un texto de SQL en el que se pega el email (la forma con SQLAlchemy o SQLModel que Opus ejecute y que de verdad sea vulnerable) frente a la publicada en `content/python/orm-y-sesiones`, `session.exec(select(Cliente).where(Cliente.email == email)).first()`. Es donde queda la materia "un ORM parametriza por defecto, y se vuelve a ser vulnerable con SQL en texto y concatenación". `good` puede repetir las líneas del paso de proyecto, como en `claves-y-constraints`. El `ORDER BY` armado con lo que envía el cliente y la lista de columnas permitidas se quedan solo en el paso 4: la versión anterior de esta ficha los pedía también aquí.
- **Materia de entrevista que sigue.** Qué es: un dato del usuario se concatena en el texto de la consulta y se ejecuta como código. La defensa principal es la consulta parametrizada: sentencia y valores viajan por separado. Escapar comillas a mano no basta: hay entradas numéricas sin comillas (`1 OR 1=1`). Formatear el texto con el operador de Python antes de llamar al driver sigue siendo concatenar, aunque se parezca a un parámetro. Los nombres de tabla y de columna no se pueden parametrizar: lista de permitidos. Defensa en capas: usuario de la base con permisos mínimos, validar la entrada y no mostrar al cliente los errores de SQL. Un ORM parametriza por defecto, y se vuelve a ser vulnerable con SQL en texto y concatenación.
- **En otros motores.** Cómo se escribe el marcador del parámetro según el motor y el driver.
- **Proyecto.** `app/clientes/service.py`, `buscar_por_email`, que usa el login: el SQL que envía SQLModel lleva el email como parámetro, el `:email_1` que ya muestra `[[orm-y-sesiones]]`. Por eso el intento del momento 1 de `[[seguridad-api]]` recibe un 401.
- **Notas para quien redacta.** El original usa `psycopg` directamente (`cur.execute` con `%s`, `sql.Identifier`). La tienda usa SQLModel sobre `psycopg`. Los pasos 1 a 4 se escriben con la forma que Opus ejecute y confirme en la documentación (la de `psycopg` 3, la de `text()` con parámetros de SQLAlchemy, o las dos si caben); cuál elige se anota `[por ratificar]`. El ejercicio que pregunta por las cuatro formas de `cur.execute` exige que el tema presente `psycopg` en una frase.
- **Puente.** Insertar texto del usuario en la página como HTML frente a como texto: el mismo error, con el mismo arreglo de separar código y datos. Sin nombrar frameworks.

### `n-mas-1-y-orm`

- **Pasos.** (1) Una consulta trae la lista de pedidos. (2) Recorrerlos y leer `pedido.lineas` envía una consulta más por cada pedido: con dos pedidos, tres consultas, y se ve el SQL de cada una. (3) `selectinload` trae todas las líneas en una segunda consulta con `IN`: dos consultas, con su SQL. (4) `joinedload` hace una sola consulta con JOIN, y por qué repite los datos del pedido en cada línea. (5) En el proyecto.
- **Riesgoso y correcto.** El bucle con carga perezosa frente a la consulta con `selectinload`. Son los de `orm-y-sesiones`, con el mismo ejemplo: el bucle que llama a `calcular_total(pedido.lineas)`.
- **Materia de entrevista que sigue.** Qué es un ORM, enlazado a `[[orm]]`, sin redefinirlo. N+1: una consulta para la lista y una más por elemento. Es fácil de introducir porque el código parece inocente. Se detecta mirando el registro de SQL. La tabla de estrategias: perezosa, JOIN y `IN`, con cuántas consultas hace cada una y cuándo conviene. `joinedload` duplica las filas del padre en una colección. Hacer que una relación falle si se carga sin pedirlo. Si solo hace falta un conteo, una consulta con `LEFT JOIN`, `COUNT` y `GROUP BY`. SQL frente a ORM: el ORM para el día a día, por rapidez, migraciones y parámetros; SQL a mano para informes, agregaciones, window functions y operaciones masivas; saber leer el SQL que genera el ORM.
- **En otros motores.** El N+1 no depende del motor, sino del código. Cómo se llama la carga anticipada en otros ORM (Django, TypeORM, Hibernate, Entity Framework), solo lo que Opus confirme.
- **Proyecto.** El mismo que `orm-y-sesiones`: la relación `Pedido.lineas` de `app/pedidos/models.py` y la consulta que lista pedidos y calcula su total. El tema enlaza `[[orm-y-sesiones]]` y dice que ahí está visto desde Python. Con los datos de la pista SQL hay siete pedidos; para coincidir con las cifras publicadas (3 y 2 consultas con dos pedidos), los pasos consultan los dos pedidos de Ana.
- **Notas para quien redacta.** El código es de Python y se ejecuta contra PostgreSQL con el registro de SQL activado; el SQL que se pega es el que salió. Antes de escribir, leer `content/python/orm-y-sesiones/es.md` entero: los nombres, las cifras y el ejemplo tienen que coincidir.
- **Puente.** Una lista de 50 tarjetas donde cada una pide sus datos por separado: 51 peticiones; la solución es pedir todo en una llamada o agrupar los ids. Sin nombrar frameworks.

## 5. Entradas de proyecto

### `proyecto-informe-de-ventas`

- **Qué construye.** Una sola consulta, guardada en `scripts/informe_ventas.sql`, que responde: cuánto ha pagado cada cliente, en cuántos pedidos y en qué puesto queda. Cuenta como venta un pago aprobado. Incluye a los clientes que no han comprado nada.
- **`covers`:** `joins`, `group-by-y-having`, `ctes-y-union`, `window-functions`, `tablas-tipos-y-null`.
- **Partes.** (1) Una CTE con las ventas: los pagos aprobados unidos a su pedido, para saber de qué cliente es cada uno. (2) Agrupar por cliente: número de pedidos y suma de lo pagado. (3) `LEFT JOIN` desde `cliente`, para que Pedro aparezca, con `COALESCE` para que su total sea 0 y no NULL. (4) El puesto de cada cliente, con una window function. (5) Cómo se ejecuta contra la base de datos del contenedor y el resultado completo; es la parte que se ejecuta a mano.
- Cada parte muestra la consulta tal como va quedando, sin pasar de 25 líneas; si la consulta entera no cabe en la última parte, se muestra solo lo que cambia y la parte 5 trae el resultado.
- Resultado esperado, a confirmar ejecutando: Ana con dos pedidos y 205200, Luis con uno y 76000, Marta con uno y 50000, y Pedro con cero.

### `proyecto-esquema-de-la-tienda`

- **Qué construye.** Las cinco tablas de la tienda en SQL, tal como PostgreSQL las creó a partir de los modelos, leídas una a una: qué columna es clave, cuál apunta a otra tabla, cuál es única y cuál admite NULL.
- **`covers`:** `claves-y-constraints`, `relaciones-entre-tablas`, `normalizacion`, `tablas-tipos-y-null`, `migraciones-con-alembic`, `orm-y-sesiones`.
- **Partes.** (1) `cliente`: clave primaria y email único. (2) `producto`. (3) `pedido`: la clave foránea hacia `cliente`. (4) `lineapedido`: dos claves foráneas y la clave primaria compuesta. (5) `pago`: la columna que admite NULL y es única. (6) Mirar una tabla desde `psql`, con la orden que la describe; es la parte que se ejecuta a mano.
- El SQL de cada parte sale de `scripts/check/sql/esquema.sql`, sin retocar más que el orden y los comentarios. Cada nota dice de qué línea del modelo sale cada restricción y enlaza el tema donde se estudia.

## 6. Ejercicios

Regla general: guía de contenido, sección "Los ejercicios". Los ejercicios se escriben después del tema, sobre las filas de la tienda, y la respuesta de los que preguntan qué devuelve una consulta sale de ejecutarla. Los que llevan una consulta usan `code` con `lang: sql`. El número de ejercicios de la tabla es fijo; lo que cambia respecto al original es la redacción y los datos.

| Tema | Ejercicios | De dónde salen |
|---|---|---|
| `tablas-tipos-y-null` | Clasificar 4 datos por su tipo; 1 de opción múltiple: qué devuelve un filtro con `<>` sobre una columna con NULL | Tema 1. La consulta pasa a `pago.clave_idempotencia` |
| `select-y-orden-de-ejecucion` | 1 de opción múltiple: cuál de cuatro consultas devuelve los tres pagos aprobados de mayor monto; 1 de opción múltiple: en qué paso existe ya el alias | Tema 2. El primero era "Arma la query" |
| `insert-update-delete` | Clasificar 4 casos en DELETE, TRUNCATE o DROP; 1 de opción múltiple nuevo: qué hace un `UPDATE` sin `WHERE` | Tema 12, y uno nuevo |
| `joins` | 3 de opción múltiple: cuántas filas devuelve un `LEFT JOIN`; qué JOIN da todas las combinaciones; cómo listar cada empleado con su jefe | Tema 3. El primero se recalcula con `cliente` y `pedido` |
| `group-by-y-having` | 1 de opción múltiple: cuál de cuatro consultas lista los clientes con más de un pedido; 1 de opción múltiple: qué devuelven `COUNT(*)` y `COUNT(clave_idempotencia)` | Tema 4. El primero era "Arma la query" |
| `subconsultas` | 2 de opción múltiple: qué hace una consulta con `NOT EXISTS`; qué devuelve un `NOT IN` con un NULL en la lista | Temas 5 y 12 |
| `ctes-y-union` | 2 de opción múltiple: qué usar para una jerarquía de profundidad variable; uno nuevo sobre cuántas filas devuelven `UNION` y `UNION ALL` | Tema 5, y uno nuevo |
| `window-functions` | 2 de opción múltiple: qué devuelve `DENSE_RANK` con un empate; qué función compara con el pedido anterior del mismo cliente | Tema 11 |
| `claves-y-constraints` | Clasificar 4 reglas por la restricción que las protege; 1 de opción múltiple: diferencia entre clave primaria y `UNIQUE` | Tema 6 |
| `relaciones-entre-tablas` | Clasificar 4 casos en 1:1, 1:N o N:M; 1 de opción múltiple: por qué la clave de la tabla intermedia son dos columnas | Tema 7. "Pedido y sus pagos" se conserva: en la tienda un pedido puede tener varios pagos |
| `normalizacion` | Clasificar 3 casos por la forma normal que violan; 1 de opción múltiple: cuál es un caso razonable para desnormalizar | Tema 8 |
| `indices-y-explain` | Clasificar 4 consultas en "ayuda" o "no ayuda"; 1 de opción múltiple: qué consulta no aprovecha un índice compuesto | Tema 9 |
| `transacciones-y-acid` | 1 de opción múltiple: qué queda si el servidor se reinicia antes del `COMMIT`; clasificar 4 situaciones por la letra de ACID | Tema 10 |
| `aislamiento-y-concurrencia` | 2 de opción múltiple nuevos: qué sale mal cuando dos peticiones leen, restan y guardan; qué anomalía permite el nivel por defecto de PostgreSQL | Nuevos |
| `inyeccion-sql` | 2 de opción múltiple: cuál de cuatro llamadas es segura; por qué no basta con escapar las comillas | Tema 13 |
| `n-mas-1-y-orm` | 2 de opción múltiple: qué hacer ante 201 consultas para 200 filas; desventaja de `joinedload` en una colección grande | Tema 14 |

Los cuatro ejercicios nuevos (uno en `insert-update-delete`, uno en `ctes-y-union` y dos en `aislamiento-y-concurrencia`) los propuso Fable 5.2 el 2026-12-07, al escribir este mapa, y se los comunicó al usuario ese día en el resumen de la definición: cubren los temas que el reparto dejó sin ejercicio o con uno solo. Opus no añade ni quita ninguno más.

## 7. Piloto y reparto por sesiones

| Sesión de Opus | Piezas |
|---|---|
| 1. Formato, entorno y piloto | `select-y-orden-de-ejecucion` y `claves-y-constraints`, completos en los dos idiomas |
| 2. Consultas | `tablas-tipos-y-null`, `insert-update-delete`, `joins`, `group-by-y-having`, `subconsultas`, `ctes-y-union`, `window-functions`, `proyecto-informe-de-ventas` |
| 3. Diseño, índices y transacciones | `relaciones-entre-tablas`, `normalizacion`, `proyecto-esquema-de-la-tienda`, `indices-y-explain`, `transacciones-y-acid`, `aislamiento-y-concurrencia` |
| 4. SQL en la aplicación y cierre | `inyeccion-sql`, `n-mas-1-y-orm`, los enlaces de `orm-y-sesiones` y `seguridad-api` |

**Orden provisional.** Cada pieza se crea desde el principio con su `order` y su grupo definitivos. La compilación exige que los temas de un grupo sean consecutivos, no que la numeración no tenga huecos; si exigiera lo segundo, Opus usa órdenes provisionales y los corrige en la sesión 4, y lo anota.

**Enlaces a piezas que aún no existen.** Durante las sesiones 1 a 3, un `[[id]]` o un `related` hacia una pieza o un concepto de una sesión posterior rompería la compilación. Opus lo deja fuera, lo apunta en una lista de enlaces pendientes dentro de `decisiones.md` y lo añade en la sesión en que el destino ya exista; la tarea 4.4 comprueba que la lista quedó vacía.

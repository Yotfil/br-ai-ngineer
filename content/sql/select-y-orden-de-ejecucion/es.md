---
title: "SELECT, WHERE, ORDER BY, LIMIT y el orden de ejecución"
short: SELECT y orden de ejecución
summary: "SELECT elige columnas, WHERE filtra filas, ORDER BY ordena y LIMIT recorta. PostgreSQL no las ejecuta en el orden en que se escriben."
concepts:
  select:
    name: SELECT
    aliases:
      - WHERE
      - consulta
      - query
  orden-de-ejecucion-sql:
    name: orden de ejecución de una consulta
    aliases:
      - query execution order
      - orden lógico
      - logical order
  order-by-y-limit:
    name: ORDER BY y LIMIT
    aliases:
      - ORDER BY and LIMIT
      - OFFSET
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Quieres los tres pagos aprobados de mayor monto, con su `id` y su `monto`. ¿Qué consulta los devuelve?
        options:
          - "`SELECT id, monto FROM pago ORDER BY monto DESC LIMIT 3;`"
          - "`SELECT id, monto FROM pago WHERE estado = 'aprobado' ORDER BY monto DESC LIMIT 3;`"
          - "`SELECT id, monto FROM pago WHERE estado = 'aprobado' ORDER BY monto ASC LIMIT 3;`"
          - "`SELECT id, monto FROM pago HAVING monto > 0 ORDER BY monto DESC LIMIT 3;`"
        answer: 1
        why: "`WHERE` deja solo los aprobados, `ORDER BY monto DESC` pone arriba el mayor y `LIMIT 3` se queda con tres: los pagos 502, 503 y 501. Sin el `WHERE` se cuela el 505, que fue rechazado. Con `ASC` salen los tres de menor monto. Y la cuarta da un error: `HAVING` filtra grupos, no filas, y `id` y `monto` no están agrupados ni dentro de una agregación."
      - q: Esta consulta falla. ¿En qué cláusula sí podrías usar el alias `subtotal`?
        code: |
          SELECT pedido_id, cantidad * precio_unitario AS subtotal
          FROM lineapedido
          WHERE subtotal > 50000;
        lang: sql
        options:
          - En WHERE
          - En HAVING
          - En ORDER BY
          - En FROM
        answer: 2
        why: "El alias nace en el `SELECT`, que se ejecuta después de `FROM`, `WHERE`, `GROUP BY` y `HAVING`. `ORDER BY` se ejecuta después del `SELECT`, así que ahí el alias ya existe. En `WHERE` hay que repetir la expresión."
---

## definition

Una **consulta** es una pregunta que le haces a la base de datos, escrita en SQL. **`SELECT`** dice qué columnas quieres ver y `FROM`, de qué tabla salen; **`WHERE`** dice qué filas pasan, **`ORDER BY`** en qué orden van y **`LIMIT`** cuántas quieres como máximo.

Se escriben en ese orden, pero PostgreSQL las ejecuta en otro: primero toma la tabla, después filtra, después calcula las columnas y al final ordena y recorta. Conocer ese **orden de ejecución** explica dos errores muy frecuentes.

## analogy

Es como servir un plato con una receta. Sacas los ingredientes de la nevera (`FROM`, la tabla), descartas los que están dañados (`WHERE`, el filtro), cortas solo lo que vas a usar (`SELECT`, las columnas), lo acomodas en el plato (`ORDER BY`) y sirves dos porciones (`LIMIT`). La carta del restaurante, en cambio, nombra primero el plato, igual que la consulta empieza por `SELECT`.

## problem

Si no conoces el orden de ejecución, tropiezas con dos errores. Usas en `WHERE` un nombre que inventaste en el `SELECT`, y PostgreSQL responde que esa columna no existe. O pides una página de resultados sin decir en qué orden, y dos páginas seguidas repiten o se saltan filas sin ningún error que te avise.

## code:example

### Paso 1. `SELECT` elige las columnas de una tabla

La tabla `pago` guarda los pagos de la tienda: cada fila es un pago, con su `id`, el pedido que paga (`pedido_id`), el `monto` en pesos y su `estado`, `aprobado` o `rechazado`. Esta consulta pide esas cuatro columnas de todas las filas. La quinta columna de la tabla, `clave_idempotencia`, no sale porque no la nombras.

```sql
SELECT id, pedido_id, monto, estado   -- las columnas, en este orden
FROM pago;                            -- la tabla de donde salen las filas
```

```text
 id  | pedido_id | monto  |  estado
-----+-----------+--------+-----------
 501 |      1201 |  63000 | aprobado
 502 |      1202 | 142200 | aprobado
 503 |      1203 |  76000 | aprobado
 504 |      1205 |  50000 | aprobado
 505 |      1206 | 108000 | rechazado
(5 rows)
```

Debajo de cada consulta va lo que respondió PostgreSQL, tal cual y en inglés: las filas y, al final, cuántas son (`5 rows`, cinco filas).

### Paso 2. `WHERE` deja pasar solo las filas que cumplen una condición

`WHERE` se comprueba fila por fila: la que cumple la condición sigue y la que no, desaparece del resultado. Un texto se escribe entre comillas simples, como `'aprobado'`. El pago 505, rechazado, ya no sale.

```sql
SELECT id, pedido_id, monto, estado
FROM pago
WHERE estado = 'aprobado';   -- solo los pagos que se cobraron
```

```text
 id  | pedido_id | monto  |  estado
-----+-----------+--------+----------
 501 |      1201 |  63000 | aprobado
 502 |      1202 | 142200 | aprobado
 503 |      1203 |  76000 | aprobado
 504 |      1205 |  50000 | aprobado
(4 rows)
```

### Paso 3. `ORDER BY` ordena y `LIMIT` recorta

`ORDER BY monto` ordena de menor a mayor: es el orden ascendente, `ASC`, el que se usa si no dices nada. Con `DESC`, descendente, va de mayor a menor. `LIMIT 2` se queda con las dos primeras filas de ese orden: los dos pagos más altos, aprobados o no.

```sql
SELECT id, monto, estado
FROM pago
ORDER BY monto DESC   -- el más alto primero
LIMIT 2;              -- y solo dos filas
```

```text
 id  | monto  |  estado
-----+--------+-----------
 502 | 142200 | aprobado
 505 | 108000 | rechazado
(2 rows)
```

### Paso 4. Se escribe en un orden y se ejecuta en otro

PostgreSQL toma primero las filas de `FROM` y las filtra con `WHERE`. Después junta en grupos las filas que comparten un valor, con `GROUP BY`, y descarta los grupos que no cumplen una condición, con `HAVING`. Las dos se explican, con su ejemplo, en un tema posterior de la pista ([[group-by-y-having]]). Solo entonces calcula las columnas del `SELECT`, ordena con `ORDER BY` y recorta con `LIMIT`. Por eso un alias, el nombre que le das a una columna con `AS`, todavía no existe cuando se ejecuta el `WHERE`. Aquí, en `lineapedido`, cada fila es una línea de un pedido: qué producto (`producto_id`), cuántas unidades (`cantidad`) y a qué precio (`precio_unitario`).

```sql
SELECT pedido_id, producto_id, cantidad * precio_unitario AS subtotal
FROM lineapedido
WHERE subtotal > 50000;
```

```text
ERROR:  column "subtotal" does not exist
LINE 3: WHERE subtotal > 50000;
              ^
```

PostgreSQL responde que la columna `subtotal` no existe, y la flecha `^` señala dónde la usaste. En `WHERE` se repite la expresión. En `ORDER BY`, en cambio, el alias funciona, porque se ejecuta después del `SELECT`. Si la expresión es larga, hay otra salida: una CTE, una consulta con nombre que se escribe antes de la principal y que esta usa como una tabla que solo existe para esa consulta. Las [[cte]] también se explican, con su ejemplo, en un tema posterior de la pista.

```sql
SELECT pedido_id, producto_id, cantidad * precio_unitario AS subtotal
FROM lineapedido
WHERE cantidad * precio_unitario > 50000   -- en WHERE, la expresión entera
ORDER BY subtotal DESC, pedido_id;         -- en ORDER BY, el alias ya existe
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

Dos líneas valen 120000 y otras dos, 76000: `pedido_id`, después de la coma, decide el orden entre las que empatan.

### Paso 5. Paginar: `LIMIT` y `OFFSET`, siempre con `ORDER BY`

Una lista larga se entrega por páginas. `OFFSET` dice cuántas filas saltarse antes de empezar: con páginas de dos clientes, la segunda es `LIMIT 2 OFFSET 2`. La documentación de PostgreSQL avisa que, sin un `ORDER BY` que deje un orden único, `LIMIT` devuelve un subconjunto impredecible de filas. Ordenar por `id`, que no se repite, hace que cada página sea siempre la misma.

```sql
SELECT id, nombre
FROM cliente
ORDER BY id         -- un orden único: el id no se repite
LIMIT 2 OFFSET 2;   -- página 2: se salta dos clientes y trae dos
```

```text
 id | nombre
----+--------
  3 | Marta
  4 | Pedro
(2 rows)
```

`OFFSET` tiene un costo: PostgreSQL calcula igualmente las filas que se salta, así que una página muy lejana es lenta. La alternativa es la [[paginacion-por-cursor]]: recordar el último `id` que viste y pedir los siguientes con `WHERE id > 2 ORDER BY id LIMIT 2`, que trae los mismos dos clientes sin saltarse ninguna fila.

### Paso 6. En el proyecto: buscar un cliente por su email

Es `buscar_por_email`, de `app/clientes/service.py`. La llaman `guardar_cliente`, antes de registrar a alguien, para no repetir un email, y el login, para encontrar al cliente que entra. No escribe SQL: SQLModel lo arma a partir de `select(Cliente).where(Cliente.email == email)` ([[orm-y-sesiones]]).

```python
# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    # .where(...) es el WHERE; .first() toma la primera fila, o None
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

Este es el SQL que envía cuando buscas a Ana. Lo escribe SQLAlchemy en su registro si creas el engine con `echo=True`; el registro añade a cada línea la fecha y la hora, que aquí no se muestran.

```text
SELECT cliente.id, cliente.nombre, cliente.email, cliente.password_hash
FROM cliente
WHERE cliente.email = %(email_1)s::VARCHAR
[generated in 0.00005s] {'email_1': 'ana@example.com'}
```

Es el mismo `SELECT … FROM … WHERE` de los pasos anteriores, con cada columna precedida por el nombre de su tabla. El email no va dentro del texto de la consulta: `%(email_1)s` es un hueco, y el valor viaja aparte, en la última línea, como un parámetro (`::VARCHAR` le dice a PostgreSQL que es texto). Así, un email con comillas no puede cambiar la consulta: es la defensa contra la inyección SQL ([[inyeccion-sql]]).

## bad

```sql
SELECT *              -- todas las columnas, también password_hash
FROM cliente
LIMIT 2 OFFSET 2;     -- la página 2, pero ¿en qué orden?
```

```text
 id | nombre |       email       | password_hash
----+--------+-------------------+---------------
  3 | Marta  | marta@example.com | relleno
  4 | Pedro  | pedro@example.com | relleno
(2 rows)
```

`*` trae todas las columnas, también `password_hash`, el hash de la contraseña, que ninguna pantalla debería recibir. Y sin `ORDER BY`, cuáles son «los dos siguientes» lo decide PostgreSQL: hoy salen Marta y Pedro, pero basta con que cambie una fila para que la página repita o se salte un cliente.

## good

```sql
SELECT id, nombre, email   -- solo lo que la pantalla muestra
FROM cliente
ORDER BY id                -- un orden único y estable
LIMIT 2 OFFSET 2;
```

```text
 id | nombre |       email
----+--------+-------------------
  3 | Marta  | marta@example.com
  4 | Pedro  | pedro@example.com
(2 rows)
```

Nombras las columnas que necesitas y ordenas por una que no se repite: cada página es siempre la misma.

## bridge:typescript

Una consulta se parece a encadenar métodos de un arreglo: `WHERE` es `filter`, `SELECT` es `map`, `ORDER BY` es `sort` y `LIMIT` con `OFFSET` es `slice`. `pagos.filter(p => p.estado === 'aprobado').sort((a, b) => b.monto - a.monto).slice(0, 3)` da los tres pagos aprobados más altos. Lo que más confunde: en TypeScript las llamadas se ejecutan en el orden en que las escribes, y en SQL el `SELECT` va primero pero se ejecuta casi al final. Además, SQL es declarativo: dices qué filas quieres, no cómo buscarlas, y PostgreSQL elige el camino.

## interview

Aunque escribo `SELECT` primero, PostgreSQL toma las filas de `FROM`, filtra con `WHERE`, agrupa con `GROUP BY` y `HAVING`, calcula el `SELECT`, ordena con `ORDER BY` y recorta con `LIMIT` al final. Por eso un alias del `SELECT` no existe en `WHERE`, donde repito la expresión, y sí en `ORDER BY`. Para paginar siempre ordeno por una columna única, porque sin `ORDER BY` el orden no está garantizado y las páginas pueden repetir o saltarse filas. Si la tabla es grande, prefiero un cursor, `WHERE id > último`, a un `OFFSET` grande, porque las filas que se salta se calculan igual. Y nombro las columnas que necesito en lugar de usar `SELECT *`.

## myths

- **"Puedo usar en `WHERE` el alias que puse en el `SELECT`."** `WHERE` se ejecuta antes que el `SELECT`, así que el alias todavía no existe: PostgreSQL responde `column "subtotal" does not exist`. En `WHERE` se repite la expresión; el alias sirve en `ORDER BY`, que va después.
- **"Sin `ORDER BY`, las filas salen en el orden en que las guardé."** Salen en el orden que a PostgreSQL le resulte más rápido, y su documentación dice que no hay que contar con él. Por ejemplo, si cambias el stock del café y repites `SELECT id, nombre FROM producto`, el café pasa del primer puesto al último. Si el orden importa, se pide con `ORDER BY`.
- **"`OFFSET` es gratis: la página 1000 cuesta lo mismo que la primera."** PostgreSQL calcula todas las filas que se salta antes de devolver las que pediste, y su documentación advierte que un `OFFSET` grande puede ser ineficiente. Con un cursor, `WHERE id > último`, la consulta no tiene filas que saltarse.

## engines

- **Recortar filas.** PostgreSQL y MySQL usan `LIMIT`. SQL Server usa `TOP` u `OFFSET … ROWS FETCH NEXT … ROWS ONLY`, y Oracle, `OFFSET` y `FETCH FIRST … ROWS ONLY`. PostgreSQL acepta también `FETCH FIRST`.
- **Dónde va un valor vacío al ordenar.** Una columna sin valor, [[null-sql]], va al final en un orden ascendente en PostgreSQL y en Oracle, y al principio en MySQL y en SQL Server. PostgreSQL deja elegir con `NULLS FIRST` y `NULLS LAST`.
- **`ILIKE`.** Compara un texto con un patrón sin distinguir mayúsculas de minúsculas. Es propio de PostgreSQL: su documentación aclara que no es del estándar SQL.

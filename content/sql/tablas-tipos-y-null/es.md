---
title: "Tablas, filas, columnas, tipos y NULL"
short: Tablas, tipos y NULL
summary: "Cada columna tiene un tipo que PostgreSQL hace cumplir. NULL significa «no se sabe»: no se compara con =, sino con IS NULL."
concepts:
  tipos-de-datos-sql:
    name: tipos de datos en SQL
    aliases:
      - SQL data types
      - INTEGER
      - NUMERIC
      - TEXT
      - VARCHAR
      - TIMESTAMPTZ
  null-sql:
    name: "NULL"
    aliases:
      - IS NULL
      - valor nulo
      - null value
      - COALESCE
exercises:
  - type: classify
    prompt: ¿Qué tipo de dato usarías en PostgreSQL?
    categories:
      - NUMERIC
      - TIMESTAMPTZ
      - BOOLEAN
      - TEXT
    items:
      - text: El precio de un producto en dólares, con centavos
        category: NUMERIC
        why: "Es dinero con decimales: `NUMERIC` los guarda exactos, y un tipo de coma flotante los guarda aproximados."
      - text: El momento en que se creó un pedido
        category: TIMESTAMPTZ
        why: "Es un evento: con la zona horaria, el instante es el mismo lo lea quien lo lea. Es el tipo de `pedido.creado_en`."
      - text: Si el cliente aceptó recibir correos
        category: BOOLEAN
        why: "Es sí o no. Y `NULL` serviría para «todavía no respondió»."
      - text: Un comentario libre del cliente
        category: TEXT
        why: "Es texto sin un límite claro. En PostgreSQL, `TEXT` rinde igual que `VARCHAR`."
  - type: choice
    prompt: ¿Qué devuelve?
    items:
      - q: Esta consulta busca los pagos cuya clave de idempotencia es distinta de la del pago 505. ¿Qué pagos devuelve?
        code: |
          SELECT id
          FROM pago
          WHERE clave_idempotencia <> '3570a895-eda9-4343-aa62-59700b5f550e';
        lang: sql
        options:
          - 501, 502, 503 y 504
          - 502 y 504
          - 501 y 503
          - Ninguno
        answer: 1
        why: "Los pagos 501 y 503 tienen la clave en `NULL`. Compararla con la del 505 da desconocido, y `WHERE` solo deja pasar lo verdadero: quedan el 502 y el 504. Para incluirlos haría falta `OR clave_idempotencia IS NULL`."
---

## definition

Una **tabla** guarda una clase de cosas, por ejemplo los productos de la tienda. Cada **fila** es una de esas cosas, un producto, y cada **columna** es un dato que todas las filas tienen, como el nombre o el precio. Cada columna tiene un **tipo de dato** (número entero, texto, fecha…) y PostgreSQL rechaza el valor que no es de ese tipo.

**`NULL`** es la marca de una celda sin valor. Significa «no se sabe» o «no hay»: no es cero ni un texto vacío.

## analogy

Es como una hoja de cálculo con reglas estrictas. La hoja es la tabla, cada renglón es una fila y cada columna tiene un encabezado y un tipo: en la columna del precio solo se puede escribir un número (el tipo de la columna). Una celda vacía (`NULL`) no quiere decir cero: quiere decir que nadie anotó ese dato.

## problem

Un tipo mal elegido se paga después: en un tipo de coma flotante, 0.1 más 0.2 no da 0.3 exacto, y con dinero son centavos que no cuadran. Y `NULL` engaña en los filtros: `WHERE clave_idempotencia = NULL` devuelve cero filas, siempre, y un filtro con `<>` deja fuera las filas sin valor, sin ningún error que te avise.

## code:example

### Paso 1. Una tabla es una lista de filas con las mismas columnas

`producto` es la tabla de los productos de la tienda. Esta consulta pide sus cuatro columnas: `SELECT` dice qué columnas quieres y `FROM`, de qué tabla. Las dos se explican a fondo en [[select-y-orden-de-ejecucion]].

```sql
SELECT id, nombre, precio, stock   -- las cuatro columnas de la tabla
FROM producto;
```

```text
 id |  nombre   | precio | stock
----+-----------+--------+-------
 42 | café      |  38000 |    30
 43 | taza      |  25000 |    12
 44 | molinillo | 120000 |     4
 45 | filtro    |  12000 |    80
(4 rows)
```

Cada fila es un producto, y todas tienen las mismas cuatro columnas. Debajo de cada consulta va lo que respondió PostgreSQL, tal cual y en inglés: las filas y, al final, cuántas son (`4 rows`, cuatro filas).

### Paso 2. Cada columna tiene un tipo, y PostgreSQL lo hace cumplir

Así se creó la tabla `producto` de la tienda, con `CREATE TABLE`. Al lado de cada columna va su tipo: `SERIAL` es un entero que PostgreSQL numera solo, `VARCHAR` es texto e `INTEGER`, un número entero. `NOT NULL` obliga a que la columna tenga valor (lo verás en el paso 4), y `PRIMARY KEY (id)` dice que `id` identifica cada fila: es la [[clave-primaria]].

```sql sin-ejecutar
CREATE TABLE producto (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    precio INTEGER NOT NULL,
    stock INTEGER NOT NULL,
    PRIMARY KEY (id)
);
```

`INSERT INTO … VALUES` añade una fila ([[insert-update-delete]]). Si en el precio pones un texto, PostgreSQL la rechaza sin guardar nada.

```sql
INSERT INTO producto (nombre, precio, stock)
VALUES ('jarra', 'barato', 10);
```

```text
ERROR:  invalid input syntax for type integer: "barato"
LINE 2: VALUES ('jarra', 'barato', 10);
                         ^
```

El mensaje dice que `"barato"` no es un entero, y la flecha `^` señala el valor. En la tienda, los precios, el stock, las cantidades y los montos son `INTEGER`: pesos enteros, sin decimales. Los textos son `VARCHAR` sin número, que acepta cualquier longitud, igual que `TEXT`. Y `pedido.creado_en` es `TIMESTAMP WITH TIME ZONE` (en corto, `TIMESTAMPTZ`): una fecha y hora con su zona horaria. En la consulta de abajo, `WHERE` deja pasar solo las filas que cumplen una condición: aquí, la del pedido 1201.

```sql
SELECT id, creado_en
FROM pedido
WHERE id = 1201;   -- solo el pedido 1201
```

```text
  id  |       creado_en
------+------------------------
 1201 | 2026-10-01 10:00:00+00
(1 row)
```

`+00` es la zona: la hora está en UTC. PostgreSQL guarda el instante en UTC y, al mostrarlo, lo pasa a la zona horaria de la conexión. Por eso es el tipo de los eventos, como la creación de un pedido: el instante es el mismo, lo lea quien lo lea.

### Paso 3. Tipos que la tienda no usa {fuera}

La tienda guarda los precios como pesos enteros y no necesita más tipos que los del paso 2. Estos otros se preguntan en entrevista. Para dinero con decimales, como dólares con centavos, se usa `NUMERIC`, que guarda los decimales exactos, y no un tipo de coma flotante como `DOUBLE PRECISION`, que los guarda aproximados. `::` convierte un valor a un tipo.

```sql
SELECT
  0.1::DOUBLE PRECISION + 0.2::DOUBLE PRECISION AS con_float,
  0.1::NUMERIC + 0.2::NUMERIC AS con_numeric;
```

```text
      con_float      | con_numeric
---------------------+-------------
 0.30000000000000004 |         0.3
(1 row)
```

`INTEGER` llega hasta 2147483647. Si los `id` de una tabla pueden pasar de unos dos mil millones, la columna necesita `BIGINT`, un entero mucho más grande.

```sql
SELECT 2147483647 + 1;                        -- el mayor INTEGER, más uno
SELECT 2147483647::BIGINT + 1 AS siguiente;   -- en BIGINT sí cabe
```

```text
ERROR:  integer out of range
 siguiente
------------
 2147483648
(1 row)
```

Y cuatro más:

- `VARCHAR(n)` admite como máximo n caracteres: guardar uno más largo da un error. `CHAR(n)`, además, rellena con espacios hasta n: `'ab'` en un `CHAR(5)` se guarda como `'ab   '`.
- `BOOLEAN` es sí o no, con tres valores posibles: `true`, `false` y `NULL`, que aquí significa «no se sabe».
- `UUID` es un identificador que se genera al azar, de 36 caracteres, como las claves de idempotencia de la tienda (que ella guarda como `VARCHAR`). Sirve de identificador público porque no deja adivinar cuántas filas hay; un `id` que crece de uno en uno, como el del pedido 1207, sí.
- `JSONB` guarda un documento JSON con la forma que quieras. Sirve para datos que cambian de forma, pero no reemplaza a las columnas: un dato que tienen todas las filas va en su columna, con su tipo, para que PostgreSQL lo haga cumplir.

### Paso 4. `NULL` significa «no se sabe»

En la tienda, la clave de idempotencia de un pago es opcional: si el cliente no la envía, la columna `clave_idempotencia` queda en `NULL`. En el resultado, `NULL` se ve como una celda vacía.

```sql
SELECT id, clave_idempotencia
FROM pago;
```

```text
 id  |          clave_idempotencia
-----+--------------------------------------
 501 |
 502 | 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f
 503 |
 504 | fe3d534c-dd97-43fb-bf23-8641c7a9e057
 505 | 3570a895-eda9-4343-aa62-59700b5f550e
(5 rows)
```

Los pagos 501 y 503 no tienen clave. Como `NULL` es la ausencia de un valor, cualquier comparación con él da un tercer resultado, ni verdadero ni falso: desconocido, que PostgreSQL también muestra vacío.

```sql
SELECT NULL = NULL AS igual,      -- ¿dos desconocidos son iguales? no se sabe
       NULL IS NULL AS es_null;   -- ¿no tiene valor? sí
```

```text
 igual | es_null
-------+---------
       | t
(1 row)
```

`t` es verdadero (*true*). Para preguntar si una columna no tiene valor se usa `IS NULL`, y para lo contrario, `IS NOT NULL`.

```sql
SELECT id, monto
FROM pago
WHERE clave_idempotencia IS NOT NULL;   -- los pagos que sí traen clave
```

```text
 id  | monto
-----+--------
 502 | 142200
 504 |  50000
 505 | 108000
(3 rows)
```

### Paso 5. `<>` deja fuera los `NULL` sin avisar; `COALESCE` les da un valor

`<>` significa «distinto de». Esta consulta pide los pagos cuya clave es distinta de la del 502. Parece que deberían salir los otros cuatro, pero salen dos: comparar el `NULL` de los pagos 501 y 503 con la clave da desconocido, y `WHERE` solo deja pasar lo verdadero.

```sql
SELECT id, monto
FROM pago
WHERE clave_idempotencia <> '8f14e45f-ceea-467a-9575-0b0d1b2c3a4f';
```

```text
 id  | monto
-----+--------
 504 |  50000
 505 | 108000
(2 rows)
```

Para que salgan también los pagos sin clave hay que pedirlos: `OR clave_idempotencia IS NULL`. Y si lo que quieres es mostrar un valor de reemplazo, `COALESCE` devuelve el primero de sus valores que no es `NULL`.

```sql
SELECT id, COALESCE(clave_idempotencia, 'sin clave') AS clave
FROM pago;
```

```text
 id  |                clave
-----+--------------------------------------
 501 | sin clave
 502 | 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f
 503 | sin clave
 504 | fe3d534c-dd97-43fb-bf23-8641c7a9e057
 505 | 3570a895-eda9-4343-aa62-59700b5f550e
(5 rows)
```

### Paso 6. En el proyecto: la columna que admite `NULL`

Es el modelo `Pago`, de `app/pagos/models.py`. Con [[sqlmodel]], el tipo de cada campo de Python decide el de la columna: `int` es `INTEGER` y `str` es `VARCHAR`. Y un campo que admite `None`, el valor vacío de Python, es una columna que admite `NULL`.

```python
# app/pagos/models.py
class Pago(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id")
    monto: int      # INTEGER NOT NULL: pesos enteros
    estado: str     # VARCHAR NOT NULL
    # str | None: la única columna de la tienda que admite NULL
    clave_idempotencia: str | None = Field(default=None, unique=True)
```

`id` también lleva `None`, pero solo mientras el pago no está guardado: es la clave primaria, PostgreSQL la numera y la columna no admite `NULL`. `clave_idempotencia` la llena `crear_pago` con la cabecera `Idempotency-Key`, que es opcional: si el cliente no la envía, guarda `None` y la fila queda con `NULL`, como los pagos 501 y 503 ([[idempotencia-en-la-practica]]).

## bad

```sql
SELECT id, monto
FROM pago
WHERE clave_idempotencia = NULL;   -- parece correcto, pero nunca es verdadero
```

```text
 id | monto
----+-------
(0 rows)
```

`= NULL` compara cada clave con un desconocido y da desconocido en todas las filas: cero filas, siempre, y ningún error. Un informe de «pagos sin clave» saldría vacío.

## good

```sql
SELECT id, monto
FROM pago
WHERE clave_idempotencia IS NULL;   -- la pregunta correcta: ¿no tiene valor?
```

```text
 id  | monto
-----+-------
 501 | 63000
 503 | 76000
(2 rows)
```

`IS NULL` sí responde verdadero o falso: salen los dos pagos sin clave.

## bridge:typescript

Una tabla se parece a una `interface` de TypeScript: dice qué campos tiene cada fila y de qué tipo. La diferencia es que la `interface` desaparece al ejecutar y la tabla no: PostgreSQL rechaza en cada escritura el valor que no es de su tipo. `NULL` se parece a `null`, con la diferencia que más confunde: en TypeScript `null === null` es `true`, y en SQL `NULL = NULL` no es verdadero, es desconocido.

## interview

Una tabla guarda una clase de cosas: cada fila es una de ellas y cada columna, un dato con un tipo fijo que PostgreSQL hace cumplir en cada escritura. Elijo tipos precisos: `NUMERIC` para dinero con decimales, nunca coma flotante, por el redondeo; `TIMESTAMPTZ` para los eventos; y `BIGINT` si una tabla puede pasar de unos dos mil millones de filas. `NULL` significa que el valor no se sabe, así que cualquier comparación con él da desconocido: lo pregunto con `IS NULL` o `IS NOT NULL`, nunca con `=`. Y lo cuido en los filtros con `<>`, porque las filas con `NULL` quedan fuera sin avisar; si necesito un valor de reemplazo, uso `COALESCE`.

## myths

- **"`NULL` es lo mismo que cero o que un texto vacío."** `NULL` es la ausencia de un valor, y un cero o un texto vacío son valores: `0 IS NULL` y `'' IS NULL` dan falso. Si tratas `NULL` como cero, un filtro o una suma te devuelven algo distinto de lo que esperabas.
- **"`WHERE columna <> valor` trae todas las demás filas."** Deja fuera las que tienen `NULL`, porque compararlas da desconocido y `WHERE` solo deja pasar lo verdadero. Pedir los pagos con una clave distinta de la del 502 trae el 504 y el 505, no el 501 ni el 503. Si los quieres, añade `OR clave_idempotencia IS NULL`.
- **"Para dinero da igual `NUMERIC` que un tipo de coma flotante."** `DOUBLE PRECISION` guarda los decimales aproximados: 0.1 más 0.2 da 0.30000000000000004. La documentación de PostgreSQL recomienda `NUMERIC` para el dinero y para toda cantidad que deba ser exacta. La tienda lo resuelve de otra forma: guarda pesos enteros.
- **"Un `VARCHAR(n)` con límite es más rápido que `TEXT`."** En PostgreSQL rinden igual: su documentación dice que entre los tres tipos de texto no hay diferencia de rendimiento, salvo el espacio de más que ocupa `CHAR(n)` por el relleno. El número de `VARCHAR(n)` solo añade un límite.

## engines

- **Booleanos.** MySQL no tiene un booleano propio: `BOOL` y `BOOLEAN` son sinónimos de `TINYINT(1)`, un entero pequeño. SQL Server usa `BIT`, que vale 1, 0 o `NULL`.
- **Identificadores que se numeran solos.** PostgreSQL usa `SERIAL`, que crea una secuencia de números para la columna. También admite `GENERATED ALWAYS AS IDENTITY`, la forma del estándar de SQL. MySQL usa el atributo `AUTO_INCREMENT`, y SQL Server, `IDENTITY(1,1)`: empieza en 1 y suma 1 en cada fila.
- **El texto vacío en Oracle.** Oracle trata un texto de longitud cero como `NULL`; en PostgreSQL son cosas distintas. La propia Oracle avisa que eso podría cambiar y recomienda no tratar igual los dos.

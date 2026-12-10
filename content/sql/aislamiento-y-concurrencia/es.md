---
title: Niveles de aislamiento y concurrencia
short: Aislamiento y concurrencia
summary: "Qué ve una transacción de las demás, cómo se pierde una actualización y cómo evitarlo con un UPDATE atómico o SELECT FOR UPDATE."
concepts:
  niveles-de-aislamiento:
    name: niveles de aislamiento
    aliases:
      - isolation levels
      - Read Committed
      - Repeatable Read
      - Serializable
  actualizacion-perdida:
    name: actualización perdida
    aliases:
      - lost update
  select-for-update:
    name: SELECT FOR UPDATE
    aliases:
      - bloqueo de fila
      - row lock
  mvcc:
    name: MVCC
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: "Con el nivel por defecto de PostgreSQL, dos peticiones leen a la vez el stock del café, 30, restan 1 en la aplicación y guardan 29 con un `UPDATE`. ¿Qué pasa?"
        options:
          - "El stock queda en 28: PostgreSQL junta las dos restas"
          - "El stock queda en 29: una de las dos ventas se pierde"
          - La segunda petición falla con un error
          - "La segunda petición espera a la primera y guarda 28"
        answer: 1
        why: "Cada petición guarda el número que calculó con lo que leyó, y las dos calcularon 29: es la actualización perdida del paso 2. La evitan un `UPDATE` que resta en la base (`stock = stock - 1`) o `SELECT … FOR UPDATE`."
      - q: Con el nivel por defecto de PostgreSQL, ¿cuál de estas anomalías puede pasar?
        options:
          - Lectura sucia
          - Lectura no repetible
          - "Ninguna: Read Committed evita las tres"
          - Un error al leer una fila que otra transacción está cambiando
        answer: 1
        why: "Read Committed no deja ver lo que otra transacción no ha confirmado, pero cada consulta ve lo confirmado hasta ese momento: en el paso 1, la conexión B leyó «pendiente» y, en la misma transacción, «pagado». Tampoco da un error al leer: gracias a MVCC, quien lee no espera a quien escribe."
---

## definition

Cuando dos transacciones trabajan a la vez sobre las mismas filas, el **nivel de aislamiento** decide qué ve cada una de lo que hace la otra. Hay cuatro, de menos a más aislados: Read Uncommitted, Read Committed, Repeatable Read y Serializable. Una **actualización perdida** es el error clásico de la concurrencia: dos peticiones leen el mismo valor, calculan el nuevo por su cuenta y lo guardan, y el cambio de una borra el de la otra. Se evita restando en la base de datos o bloqueando la fila con `SELECT … FOR UPDATE`.

Una transacción es un grupo de cambios que se guarda entero o no se guarda ([[transaccion]]).

## analogy

Dos cajeros de una tienda comparten una libreta con el stock. Los dos miran a la vez: quedan 30 cafés. Cada uno vende uno, resta de cabeza y escribe 29 (la actualización perdida: se vendieron dos y la libreta dice uno). Hay dos arreglos: que cada uno escriba «uno menos» sobre lo que diga la libreta en ese momento (la resta en la base de datos), o que el primero se quede con la libreta hasta terminar y el segundo espere (`SELECT … FOR UPDATE`).

## problem

Las peticiones a una API llegan a la vez. Si dos descuentan el stock del mismo producto leyendo, restando en Python y guardando, una de las ventas se pierde: el stock queda más alto de lo que es, y la tienda vende lo que no tiene. En las pruebas con una sola petición nunca falla; se nota en producción, con tráfico.

## code:example

### Paso 1. Lo que una transacción cambia, la otra no lo ve hasta el `COMMIT`

Este paso necesita dos conexiones a la vez, dos sesiones de `psql` abiertas en dos terminales: el comentario de cada bloque dice cuál lo ejecuta. Marta vuelve a pagar el pedido 1206, cuyo primer pago se rechazó. La conexión A guarda el pago y cambia el pedido, pero aún no confirma:

```sql sin-ejecutar
-- conexión A
BEGIN;
INSERT INTO pago (pedido_id, monto, estado)
VALUES (1206, 108000, 'aprobado');
UPDATE pedido SET estado = 'pagado' WHERE id = 1206;
```

```text
BEGIN
INSERT 0 1
UPDATE 1
```

Mientras tanto, la conexión B, un informe, abre su propia transacción y lee el pedido:

```sql sin-ejecutar
-- conexión B
BEGIN;
SELECT estado FROM pedido WHERE id = 1206;
```

```text
BEGIN
  estado
-----------
 pendiente
(1 row)
```

B no ve el cambio de A, porque A no lo ha confirmado: ver un cambio sin confirmar se llama **lectura sucia**, y PostgreSQL no la permite. Además, B no esperó a A. PostgreSQL guarda varias versiones de cada fila, **MVCC** (*Multiversion Concurrency Control*, control de concurrencia multiversión), y cada consulta lee una foto de los datos confirmados: quien lee no bloquea a quien escribe, ni al revés. Ahora A confirma:

```sql sin-ejecutar
-- conexión A
COMMIT;
```

```text
COMMIT
```

Y B repite la misma consulta, sin salir de su transacción:

```sql sin-ejecutar
-- conexión B
SELECT estado FROM pedido WHERE id = 1206;
COMMIT;
```

```text
 estado
--------
 pagado
(1 row)

COMMIT
```

La misma fila, leída dos veces en la misma transacción, dio dos valores: es una **lectura no repetible**. PostgreSQL la permite en su nivel por defecto, el del paso 5.

### Paso 2. Si la tienda descontara el stock: la actualización perdida {fuera}

No está fijado que la tienda descuente el stock al crear un pedido, y esta pista no lo fija: este paso y los dos siguientes muestran qué pasaría si lo hiciera. Dos peticiones venden un café cada una. Primero, las dos leen el stock:

```sql
SELECT stock FROM producto WHERE id = 42;   -- petición A: hay 30
SELECT stock FROM producto WHERE id = 42;   -- petición B: también 30
```

```text
 stock
-------
    30
(1 row)

 stock
-------
    30
(1 row)
```

Cada una resta 1 en Python y guarda lo que calculó:

```sql
UPDATE producto SET stock = 29 WHERE id = 42;   -- A: 30 - 1, en Python
UPDATE producto SET stock = 29 WHERE id = 42;   -- B: 30 - 1, en Python
SELECT stock FROM producto WHERE id = 42;
```

```text
UPDATE 1
UPDATE 1
 stock
-------
    29
(1 row)
```

Se vendieron dos cafés y el stock bajó uno: la resta de A se perdió, porque B la pisó con un número calculado antes. Es la **actualización perdida**. Da lo mismo que las peticiones vayan en dos conexiones o en transacciones: cada una escribe el número que calculó con lo que leyó.

### Paso 3. Si la tienda descontara el stock: restar en la base de datos {fuera}

La primera solución es no restar en Python: `stock = stock - 1` resta sobre el valor que tiene la fila en ese momento. `RETURNING` devuelve el stock que quedó ([[returning]]).

```sql
UPDATE producto SET stock = stock - 1      -- petición A
WHERE id = 42 AND stock > 0
RETURNING stock;
UPDATE producto SET stock = stock - 1      -- petición B
WHERE id = 42 AND stock > 0
RETURNING stock;
```

```text
 stock
-------
    28
(1 row)

UPDATE 1
 stock
-------
    27
(1 row)

UPDATE 1
```

Las dos ventas cuentan: de 29 a 28 y de 28 a 27. Si llegan a la vez, PostgreSQL hace esperar a la segunda hasta que la primera termine, y entonces vuelve a comprobar su `WHERE` con el valor nuevo. `AND stock > 0` evita vender lo que no hay. Con el stock de molinillos en 0 (dentro de una [[transaccion]] que se deshace al final), no cambia ninguna fila:

```sql
BEGIN;
UPDATE producto SET stock = 0 WHERE id = 44;   -- sin molinillos
UPDATE producto SET stock = stock - 1
WHERE id = 44 AND stock > 0
RETURNING stock;
ROLLBACK;
```

```text
BEGIN
UPDATE 1
 stock
-------
(0 rows)

UPDATE 0
ROLLBACK
```

`UPDATE 0` y ninguna fila en `RETURNING`: la aplicación sabe que no quedaba.

### Paso 4. Si la tienda descontara el stock: `SELECT … FOR UPDATE` {fuera}

La segunda solución sirve cuando el cálculo tiene que hacerse en la aplicación: leer bloqueando la fila. `SELECT … FOR UPDATE` bloquea las filas que lee hasta que su transacción termina, y otra transacción que quiera bloquearlas, cambiarlas o borrarlas espera. Otra vez con dos conexiones; quedan 27 cafés.

```sql sin-ejecutar
-- conexión A
BEGIN;
SELECT stock FROM producto WHERE id = 42 FOR UPDATE;
```

```text
BEGIN
 stock
-------
    27
(1 row)
```

B intenta lo mismo:

```sql sin-ejecutar
-- conexión B
BEGIN;
SELECT stock FROM producto WHERE id = 42 FOR UPDATE;
```

```text
BEGIN
```

El `SELECT` de B se queda esperando: no devuelve nada mientras A tenga la fila. A guarda lo que calculó y confirma:

```sql sin-ejecutar
-- conexión A: 27 - 1, en Python
UPDATE producto SET stock = 26 WHERE id = 42;
COMMIT;
```

```text
UPDATE 1
COMMIT
```

En ese momento, B recibe la fila, ya con el valor nuevo:

```text
 stock
-------
    26
(1 row)
```

```sql sin-ejecutar
-- conexión B: 26 - 1, en Python
UPDATE producto SET stock = 25 WHERE id = 42;
COMMIT;
```

```text
UPDATE 1
COMMIT
```

B calculó sobre 26, no sobre 27: ninguna venta se perdió. El precio es la espera de B.

### Paso 5. Los cuatro niveles de aislamiento

`SHOW` muestra un ajuste de la conexión; este es el nivel de aislamiento:

```sql
SHOW transaction_isolation;
```

```text
 transaction_isolation
-----------------------
 read committed
(1 row)
```

El nivel por defecto de PostgreSQL es Read Committed. Lo que cambia de un nivel a otro son las **anomalías** que permite, lo que puede salir raro al leer mientras otro escribe:

- **Lectura sucia:** ver un cambio que otra transacción todavía no ha confirmado.
- **Lectura no repetible:** leer la misma fila dos veces en una transacción y encontrar otro valor, porque otra confirmó un cambio entre medias (paso 1).
- **Lectura fantasma:** repetir una consulta de varias filas y encontrar otras filas, porque otra transacción confirmó filas nuevas que cumplen la condición.

Los cuatro niveles, de menos a más aislados:

- **Read Uncommitted:** el estándar SQL permite las tres. En PostgreSQL se comporta como Read Committed: nunca hay lecturas sucias.
- **Read Committed:** sin lecturas sucias; permite las otras dos. Cada consulta ve lo confirmado antes de que empezara.
- **Repeatable Read:** sin lecturas sucias ni no repetibles. El estándar permite la fantasma; PostgreSQL, no. Toda la transacción ve lo confirmado antes de su primera consulta.
- **Serializable:** ninguna de las tres, y tampoco la **anomalía de serialización**, que Repeatable Read sí permite: dos transacciones confirman sin error, pero lo que dejan no coincide con ningún orden en que se habrían ejecutado de una en una. En Serializable, el resultado es el mismo que si se hubieran ejecutado de una en una.

`BEGIN ISOLATION LEVEL REPEATABLE READ` abre una transacción con otro nivel. Más aislamiento no sale gratis: si las dos peticiones del paso 2 van en transacciones Repeatable Read, la segunda escritura falla con `could not serialize access due to concurrent update`, y la aplicación tiene que repetir la transacción entera. Por eso se sube a Serializable solo si el caso lo exige, y entonces se reintenta lo que falle.

## bad

```python
# si la tienda descontara el stock al crear un pedido
producto = session.get(Producto, 42)       # las dos peticiones leen 30
producto.stock = producto.stock - 1        # las dos calculan 29
session.commit()                           # las dos guardan 29
```

Ejecutado con dos sesiones a la vez, el stock queda en 29 después de dos ventas. Se nota tarde: con un pedido cada vez, nunca falla.

## good

```python
# lo mismo, con la resta dentro de la base de datos
consulta = (update(Producto)
            .where(Producto.id == 42, Producto.stock > 0)
            .values(stock=Producto.stock - 1)
            .returning(Producto.stock))
stock = session.exec(consulta).scalar_one_or_none()   # None: no quedaba
session.commit()
```

`update` de SQLModel envía el `UPDATE` del paso 3: la resta la hace PostgreSQL sobre el valor del momento, y dos ventas dejan 28 y 27. Si no quedaba, `scalar_one_or_none()` devuelve `None`.

## bridge:typescript

Abre la misma página en dos pestañas que leen un contador de `localStorage`, le suman uno y lo guardan: las dos escriben el mismo número y una suma se pierde. Es la actualización perdida, y en el navegador nadie ordena las escrituras. PostgreSQL sí las ordena, pero solo si se lo pides: con `stock = stock - 1` o con `FOR UPDATE`, la segunda escritura espera a la primera. Si lees en tu código y escribes después, como hace la pestaña, nada te protege.

## interview

Las anomalías son la lectura sucia, ver datos sin confirmar; la no repetible, leer la misma fila dos veces y obtener valores distintos; y la fantasma, que aparezcan filas nuevas al repetir una consulta. Los niveles son Read Uncommitted, Read Committed, Repeatable Read y Serializable, de menos a más aislados. PostgreSQL usa Read Committed por defecto; su Read Uncommitted se comporta como Read Committed, y su Repeatable Read tampoco deja ver fantasmas, aunque solo Serializable evita las anomalías de serialización. Con MVCC, quien lee no bloquea a quien escribe: cada consulta lee una foto de los datos confirmados. Para no perder actualizaciones, como dos peticiones que descuentan el mismo stock, resto en SQL con `stock = stock - 1` o bloqueo la fila con `SELECT … FOR UPDATE`; subo a Serializable solo si el caso lo exige, y reintento las transacciones que fallan.

## myths

- **"Con una transacción, la actualización perdida no pasa."** En Read Committed, sí pasa. Con un `BEGIN` en cada una de las dos peticiones del paso 2, las dos leen 30, el `UPDATE` de B espera a que A confirme y después escribe su 29 igual. La transacción no protege lo que leíste antes de escribir; lo protegen la resta en la base o `FOR UPDATE`.
- **"Leer una fila la bloquea para los demás."** En PostgreSQL, un `SELECT` normal no bloquea nada: en el paso 1, B leyó el pedido mientras A lo estaba cambiando, sin esperar. Solo bloquea si lo pides, con `FOR UPDATE` (paso 4).
- **"Serializable es el más seguro, así que conviene usarlo siempre."** Es el que evita más anomalías, pero a cambio una transacción puede fallar por un conflicto con otra, y la aplicación tiene que reintentarla. Con muchas peticiones a la vez, eso son más errores y más trabajo repetido: se usa cuando el caso lo exige.

## engines

- **Nivel por defecto.** MySQL, con InnoDB, usa Repeatable Read. SQL Server usa Read Committed, como PostgreSQL.
- **Leer con bloqueos en SQL Server.** Con su configuración por defecto (`READ_COMMITTED_SNAPSHOT` en `OFF`), SQL Server usa en Read Committed bloqueos compartidos al leer, que impiden que otras transacciones cambien las filas mientras se leen. PostgreSQL no bloquea al leer. En Azure SQL Database esa opción viene encendida.

---
title: "Modificar datos: INSERT, UPDATE, DELETE, TRUNCATE y DROP"
short: INSERT, UPDATE y DELETE
summary: "INSERT añade filas, UPDATE las cambia y DELETE las borra; TRUNCATE vacía una tabla y DROP la elimina. RETURNING devuelve lo que cambió."
concepts:
  dml:
    name: INSERT, UPDATE y DELETE
    aliases:
      - INSERT, UPDATE and DELETE
      - DML
  returning:
    name: RETURNING
  delete-vs-truncate-vs-drop:
    name: DELETE, TRUNCATE y DROP
    aliases:
      - DELETE, TRUNCATE and DROP
      - DELETE vs TRUNCATE
exercises:
  - type: classify
    prompt: ¿Qué sentencia usas?
    categories:
      - DELETE
      - TRUNCATE
      - DROP
    items:
      - text: Borrar las filas de un registro de accesos que tienen más de un año
        category: DELETE
        why: "Hay que elegir qué filas se van, y de las tres solo `DELETE` admite `WHERE`."
      - text: Vaciar una tabla de registros de 50 millones de filas, conservando la tabla
        category: TRUNCATE
        why: "Vacía la tabla entera de golpe, sin recorrer las filas una por una, y la tabla sigue ahí."
      - text: Eliminar una tabla que ya no se usa
        category: DROP
        why: "Se va la tabla entera: sus filas y también su estructura."
      - text: Borrar un cliente y que se dispare el trigger de auditoría
        category: DELETE
        why: "`TRUNCATE` no dispara los triggers de borrado; `DELETE` sí."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué hace esta sentencia?
        code: |
          UPDATE producto
          SET stock = 0;
        lang: sql
        options:
          - Deja el stock en 0 en todos los productos de la tabla
          - Da un error, porque le falta el WHERE
          - No cambia nada hasta que le añadas un WHERE
          - Deja en 0 solo el stock del primer producto
        answer: 0
        why: "Sin `WHERE`, `UPDATE` cambia todas las filas de la tabla, y PostgreSQL no pide confirmación: responde `UPDATE 4`, uno por producto."
---

## definition

Tres sentencias cambian los datos de una tabla: **`INSERT`** añade filas, **`UPDATE`** cambia las que ya existen y **`DELETE`** las borra. `UPDATE` y `DELETE` eligen sus filas con `WHERE`, igual que una consulta, y **`RETURNING`** les hace devolver las filas que tocaron.

Para vaciar una tabla entera de golpe existe **`TRUNCATE`**, y para eliminar la tabla misma, **`DROP TABLE`**.

## analogy

Piensa en un archivador. `INSERT` mete una hoja nueva y `UPDATE` corrige una que ya está. `DELETE` saca las hojas que elijas (el `WHERE` es tu criterio), `TRUNCATE` vacía el cajón de golpe y `DROP` tira el archivador entero, cajón incluido.

## problem

Un `UPDATE` o un `DELETE` sin `WHERE` cambia o borra todas las filas de la tabla, y PostgreSQL no pregunta si estás seguro. Vaciar una tabla grande con `DELETE` es lento, y un `DROP TABLE` en producción sin copia de seguridad no tiene vuelta atrás.

## code:example

### Paso 1. `INSERT` añade una fila

`INSERT INTO` nombra la tabla y las columnas, y `VALUES`, los valores en el mismo orden. Las columnas que no nombras toman su valor por defecto: aquí falta `id`, y PostgreSQL lo numera solo ([[tablas-tipos-y-null]]).

```sql
INSERT INTO producto (nombre, precio, stock)   -- sin id: lo pone PostgreSQL
VALUES ('jarra', 18000, 6);
```

```text
INSERT 0 1
```

Una sentencia que cambia datos no devuelve filas: devuelve una etiqueta, y su último número es cuántas filas tocó. Para ver la jarra hay que consultarla.

```sql
SELECT id, nombre, precio, stock
FROM producto
WHERE nombre = 'jarra';
```

```text
 id | nombre | precio | stock
----+--------+--------+-------
 46 | jarra  |  18000 |     6
(1 row)
```

Le tocó el 46, el número que seguía al último producto.

### Paso 2. `UPDATE` cambia filas, y `RETURNING` te las devuelve

`UPDATE` nombra la tabla, `SET` dice qué columna cambia y a qué valor, y `WHERE` elige las filas. `RETURNING` devuelve las filas cambiadas, con sus valores nuevos, sin hacer otra consulta.

```sql
UPDATE producto
SET precio = 20000               -- el precio nuevo
WHERE id = 46                    -- solo la jarra
RETURNING id, nombre, precio;    -- y muéstrame cómo quedó
```

```text
 id | nombre | precio
----+--------+--------
 46 | jarra  |  20000
(1 row)

UPDATE 1
```

### Paso 3. `DELETE` borra filas, salvo que otra tabla apunte a ellas

`DELETE FROM` nombra la tabla y `WHERE`, qué filas se van. La jarra no está en ningún pedido, así que se borra sin problema.

```sql
DELETE FROM producto
WHERE id = 46
RETURNING id, nombre;   -- lo que se borró
```

```text
 id | nombre
----+--------
 46 | jarra
(1 row)

DELETE 1
```

Ana, en cambio, tiene los pedidos 1201 y 1202, y cada uno guarda su `cliente_id`. Esa columna es una [[clave-foranea]]: apunta a un cliente que tiene que existir, así que PostgreSQL no deja borrar a Ana.

```sql
DELETE FROM cliente WHERE id = 1;
```

```text
ERROR:  update or delete on table "cliente" violates foreign key constraint "pedido_cliente_id_fkey" on table "pedido"
DETAIL:  Key (id)=(1) is still referenced from table "pedido".
```

### Paso 4. `DELETE`, `TRUNCATE` y `DROP`: qué se lleva cada uno

Los tres borran, pero no lo mismo. Un *trigger*, que aparece abajo, es código que la base de datos ejecuta sola cuando se borra o se cambia una fila; por ejemplo, para guardar quién borró qué.

- **`DELETE FROM pago WHERE …`** borra las filas que elijas; sin `WHERE`, todas, una por una. La tabla sigue. Dispara los triggers de borrado. En una tabla grande es lento.
- **`TRUNCATE pago`** vacía la tabla entera de golpe: no admite `WHERE`. La documentación de PostgreSQL dice que es más rápido porque no recorre las filas, y que libera el espacio al momento. La tabla sigue. No dispara los triggers `ON DELETE`.
- **`DROP TABLE pago`** elimina la tabla: sus filas y su estructura, con sus índices, triggers y restricciones.

`TRUNCATE` tampoco vacía una tabla a la que otra apunta. `lineapedido` y `pago` apuntan a `pedido`:

```sql
TRUNCATE pedido;
```

```text
ERROR:  cannot truncate a table referenced in a foreign key constraint
DETAIL:  Table "lineapedido" references "pedido".
HINT:  Truncate table "lineapedido" at the same time, or use TRUNCATE ... CASCADE.
```

La pista (`HINT`) da las dos salidas: vaciar `lineapedido` en la misma sentencia, o `TRUNCATE pedido CASCADE`, que vacía también todas las tablas que apuntan a `pedido`.

### Paso 5. Dentro de una transacción, los tres se pueden deshacer

`BEGIN` abre una [[transaccion]]: un grupo de cambios que se guarda entero, con `COMMIT`, o se deshace entero, con `ROLLBACK`. En PostgreSQL, `DELETE`, `TRUNCATE` y hasta `DROP TABLE` se deshacen así. `count(*)` cuenta las filas de una tabla ([[group-by-y-having]]).

```sql
BEGIN;                    -- desde aquí, nada es definitivo
DELETE FROM lineapedido;  -- sin WHERE: las nueve líneas
TRUNCATE pago;            -- los cinco pagos
DROP TABLE pago;          -- y la tabla entera
ROLLBACK;                 -- deshace los tres
SELECT count(*) FROM pago;
```

```text
BEGIN
DELETE 9
TRUNCATE TABLE
DROP TABLE
ROLLBACK
 count
-------
     5
(1 row)
```

Los cinco pagos siguen ahí. Con `COMMIT` en lugar de `ROLLBACK`, los tres cambios habrían quedado guardados, y desde ese momento ya no se deshacen.

### Paso 6. En el proyecto: SQLModel escribe el `INSERT` y el `UPDATE`

La tienda no escribe estas sentencias a mano: las arma SQLModel cuando la sesión guarda los cambios con `commit` ([[session-orm]]). Al registrar un cliente, `guardar_cliente` crea el objeto y lo guarda.

```python
# app/clientes/service.py
def guardar_cliente(session: Session, datos: ClienteCrear) -> Cliente:
    if buscar_por_email(session, datos.email) is not None:
        raise EmailYaRegistrado()
    cliente = Cliente(nombre=datos.nombre, email=datos.email,
                      password_hash=crear_hash(datos.password))
    session.add(cliente)       # 1. lo apunta en la sesión
    session.commit()           # 2. aquí se envía el INSERT
    session.refresh(cliente)   # 3. lo vuelve a leer, ya con su id
    return cliente
```

Este es el `INSERT` que envía, tal como lo escribe SQLAlchemy en su registro con `echo=True` (sin la fecha, la hora ni la línea de los valores, que lleva el hash de la contraseña):

```text
INSERT INTO cliente (nombre, email, password_hash) VALUES (%(nombre)s::VARCHAR, %(email)s::VARCHAR, %(password_hash)s::VARCHAR) RETURNING cliente.id
```

Es el `INSERT` del paso 1: sin `id`, y con `RETURNING cliente.id` para recibir el número que PostgreSQL le dio, sin otra consulta. Cada `%(…)s` es un hueco: los valores viajan aparte. Y cancelar un pedido no lo borra: `cancelar_pedido` cambia su estado con `pedido.estado = "cancelado"` y `session.commit()` ([[metodos-seguros-idempotentes]]). Con el pedido 1204, de Luis, envía este `UPDATE`:

```text
UPDATE pedido SET estado=%(estado)s::VARCHAR WHERE pedido.id = %(pedido_id)s::INTEGER
[generated in 0.00005s] {'estado': 'cancelado', 'pedido_id': 1204}
```

El `WHERE` va siempre por la clave del pedido: SQLModel cambia solo esa fila.

## bad

```sql
UPDATE pedido
SET estado = 'cancelado';   -- ¿cuál? todos
```

```text
UPDATE 7
```

Querías cancelar un pedido y olvidaste el `WHERE`: los siete pedidos quedan cancelados, también los ya pagados y el enviado. PostgreSQL no avisa; la única pista es el 7 de la etiqueta.

## good

```sql
UPDATE pedido
SET estado = 'cancelado'
WHERE id = 1204              -- solo el pedido pendiente de Luis
RETURNING id, estado;        -- y comprueba qué cambió
```

```text
  id  |  estado
------+-----------
 1204 | cancelado
(1 row)

UPDATE 1
```

El `WHERE` elige una sola fila, y `RETURNING` te enseña cuál cambió y cómo quedó.

## bridge:typescript

Con un arreglo de objetos, `INSERT` es `productos.push(…)`, `UPDATE` es buscar con `find` y asignar un campo, y `DELETE` es quedarte con los demás con `filter`. `RETURNING` se parece a que esas operaciones te devolvieran los objetos que tocaron. La diferencia: en SQL el cambio queda guardado en la base de datos y lo ven todos los que la consultan, no solo tu programa. Y un `UPDATE` sin `WHERE` es como un `forEach` que cambia todos los elementos.

## interview

`INSERT` añade filas, `UPDATE` las cambia y `DELETE` las borra; los dos últimos eligen sus filas con `WHERE`, y sin él afectan a toda la tabla. Con `RETURNING` recibo las filas que cambiaron sin otra consulta. Para vaciar una tabla uso `TRUNCATE`: no recorre las filas, así que es mucho más rápido que un `DELETE` sin `WHERE`, pero no admite `WHERE`, no dispara los triggers de borrado y no se puede usar si otra tabla la referencia, salvo con `CASCADE`. `DROP TABLE` elimina la tabla con su estructura. En PostgreSQL los tres se pueden deshacer dentro de una transacción; una vez confirmados, no.

## myths

- **"Un `DELETE` sin `WHERE` y un `TRUNCATE` son lo mismo."** Dejan la tabla igual de vacía, pero `DELETE` borra fila por fila y dispara los triggers de borrado, y `TRUNCATE` vacía la tabla sin recorrerla y no los dispara. En una tabla grande, el `DELETE` es lento; y si un trigger guarda quién borró qué, `TRUNCATE` no deja rastro.
- **"`TRUNCATE` deja los ids como nuevos."** En PostgreSQL, no: la secuencia sigue donde iba. Tras `TRUNCATE pago`, el siguiente pago es el 506. Con `TRUNCATE pago RESTART IDENTITY`, el contador vuelve a empezar y el siguiente es el 1.
- **"Si el `WHERE` no encuentra la fila, `UPDATE` da un error."** Responde `UPDATE 0` y nada más: cambiar el producto 999, que no existe, no avisa de nada. Si tu código necesita saber si cambió algo, mira ese número o usa `RETURNING`, que no devuelve ninguna fila.
- **"Un `TRUNCATE` o un `DROP` no se pueden deshacer."** En PostgreSQL sí, mientras la transacción no se haya confirmado: un `ROLLBACK` los deshace, como en el paso 5. Lo que no se deshace es lo confirmado con `COMMIT`.

## engines

- **`TRUNCATE` en MySQL.** Confirma la transacción él solo, así que no se puede deshacer con `ROLLBACK`. En PostgreSQL forma parte de la transacción.
- **El contador de ids.** En MySQL, `TRUNCATE` reinicia el `AUTO_INCREMENT` a su valor inicial. En PostgreSQL hay que pedirlo con `RESTART IDENTITY`; si no, los ids siguen donde iban.

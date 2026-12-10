---
title: Transacciones y ACID
summary: "Una transacción aplica varios cambios enteros o ninguno: BEGIN, COMMIT, ROLLBACK y las cuatro garantías de ACID."
concepts:
  transaccion:
    name: transacción
    aliases:
      - transaction
      - BEGIN
  acid:
    name: ACID
    aliases:
      - atomicidad
      - durabilidad
      - atomicity
      - durability
  commit-y-rollback:
    name: COMMIT y ROLLBACK
    aliases:
      - COMMIT and ROLLBACK
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: "Hiciste `BEGIN`, guardaste el pago aprobado del pedido 1206 y el servidor se reinicia antes del `COMMIT`. ¿Qué queda después?"
        options:
          - El pago aprobado, con el pedido pendiente
          - "Nada de esa transacción: nunca se confirmó"
          - Depende del frontend
          - El pago, con el estado en NULL
        answer: 1
        why: "Atomicidad: sin `COMMIT`, la transacción no cuenta, y al volver PostgreSQL no tiene nada de ella. No queda ningún cambio a medias."
  - type: classify
    prompt: ¿Qué letra de ACID protege cada situación?
    categories:
      - A
      - C
      - I
      - D
    items:
      - text: El servidor se apaga justo después del `COMMIT` y el pago sigue ahí
        category: D
        why: "Durabilidad: el cambio quedó escrito en el WAL antes de confirmarse, y PostgreSQL lo recupera desde ahí."
      - text: Un informe que lee mientras tanto no ve un pago a medio registrar
        category: I
        why: "Aislamiento: los cambios de una transacción no los ven las demás hasta su `COMMIT`."
      - text: No se puede dejar un pedido sin estado, porque la columna es `NOT NULL`
        category: C
        why: "Consistencia: la transacción lleva la base de un estado válido a otro, sin romper sus restricciones."
      - text: Si falla el `UPDATE` del pedido, el `INSERT` del pago se deshace
        category: A
        why: "Atomicidad: todo o nada."
---

## definition

Una **transacción** es un grupo de cambios que la base de datos aplica enteros o no aplica: todos o ninguno. Empieza con `BEGIN` y termina con `COMMIT`, que los confirma y los guarda, o con `ROLLBACK`, que los deshace. **ACID** son las cuatro garantías de una transacción: atomicidad, consistencia, aislamiento y durabilidad.

## analogy

Es una transferencia bancaria: descontar el dinero de la cuenta de Ana y sumarlo a la de Luis (los dos cambios de la transacción). Si el banco hace lo primero y se cae antes de lo segundo, el dinero desaparece; por eso se hacen las dos cosas o ninguna (todo o nada). Y nadie debe ver la transferencia a medio hacer, con el dinero fuera de una cuenta y todavía no en la otra (el aislamiento).

## problem

Pagar un pedido son dos cambios: guardar el pago y dejar el pedido en `pagado`. Sin una transacción, si el segundo falla o el servidor se cae entre los dos, queda un pago aprobado con el pedido pendiente, y nada lo deshace.

## code:example

### Paso 1. Dos cambios que tienen que ir juntos

El pedido 1204, de Luis, está pendiente y no tiene pago. `LEFT JOIN` trae el pedido aunque no tenga pago ([[left-join]]); la celda vacía es un `NULL`.

```sql
SELECT p.id, p.estado, pa.id AS pago
FROM pedido p
LEFT JOIN pago pa ON pa.pedido_id = p.id
WHERE p.id = 1204;
```

```text
  id  |  estado   | pago
------+-----------+------
 1204 | pendiente |
(1 row)
```

Pagarlo son dos cambios: un `INSERT` en `pago` y un `UPDATE` en `pedido`. Si solo ocurre uno, la tienda queda mal: un pago aprobado con el pedido pendiente, o un pedido pagado sin su pago.

### Paso 2. `BEGIN` y `COMMIT`: los dos cambios se guardan a la vez

`BEGIN` abre la transacción; lo que viene después no se guarda hasta el `COMMIT`.

```sql
BEGIN;
INSERT INTO pago (pedido_id, monto, estado)
VALUES (1204, 25000, 'aprobado');
UPDATE pedido SET estado = 'pagado' WHERE id = 1204;
COMMIT;
```

```text
BEGIN
INSERT 0 1
UPDATE 1
COMMIT
```

Los dos cambios quedaron guardados juntos: el pedido está pagado y su pago es el 506.

```sql
SELECT p.id, p.estado, pa.id AS pago
FROM pedido p
LEFT JOIN pago pa ON pa.pedido_id = p.id
WHERE p.id = 1204;
```

```text
  id  | estado | pago
------+--------+------
 1204 | pagado |  506
(1 row)
```

### Paso 3. `ROLLBACK`: ninguno de los dos se guarda

Ahora el pedido 1206, de Marta, que también está pendiente. Dentro de la transacción, el pedido ya se ve pagado:

```sql
BEGIN;
INSERT INTO pago (pedido_id, monto, estado)
VALUES (1206, 108000, 'aprobado');
UPDATE pedido SET estado = 'pagado' WHERE id = 1206;
SELECT id, estado FROM pedido WHERE id = 1206;
```

```text
BEGIN
INSERT 0 1
UPDATE 1
  id  | estado
------+--------
 1206 | pagado
(1 row)
```

`ROLLBACK` deshace la transacción entera, y el pedido vuelve a como estaba: pendiente y con su único pago, el 505, rechazado.

```sql
ROLLBACK;
SELECT p.id, p.estado, pa.id AS pago, pa.estado AS estado_pago
FROM pedido p
LEFT JOIN pago pa ON pa.pedido_id = p.id
WHERE p.id = 1206;
```

```text
ROLLBACK
  id  |  estado   | pago | estado_pago
------+-----------+------+-------------
 1206 | pendiente |  505 | rechazado
(1 row)
```

### Paso 4. Un error a mitad de la transacción la deja sin efecto

Otra vez el pago del 1206, pero ahora el segundo cambio falla: el estado llega vacío, y la columna es `NOT NULL`.

```sql
BEGIN;
INSERT INTO pago (pedido_id, monto, estado)
VALUES (1206, 108000, 'aprobado');
UPDATE pedido SET estado = NULL WHERE id = 1206;   -- falla
SELECT count(*) FROM pago;                         -- ya no se ejecuta
COMMIT;
```

```text
BEGIN
INSERT 0 1
ERROR:  null value in column "estado" of relation "pedido" violates not-null constraint
DETAIL:  Failing row contains (1206, 3, null, 2026-10-11 08:20:00+00).
ERROR:  current transaction is aborted, commands ignored until end of transaction block
ROLLBACK
```

Después del error, PostgreSQL da la transacción por fallida: ignora todo lo que llega (`current transaction is aborted`) hasta el final. Y al `COMMIT` responde `ROLLBACK`: el `INSERT` del pago, que había salido bien, tampoco se guarda.

### Paso 5. ACID, letra por letra

Así quedaron los pagos después de los pasos 2 a 4:

```sql
SELECT id, pedido_id, estado
FROM pago
WHERE id >= 505
ORDER BY id;
```

```text
 id  | pedido_id |  estado
-----+-----------+-----------
 505 |      1206 | rechazado
 506 |      1204 | aprobado
(2 rows)
```

Lo que viste son las cuatro garantías de **ACID**:

- **Atomicidad:** todo o nada. El pago del 1204 y su pedido se guardaron juntos (paso 2); de los intentos con el 1206 no quedó nada (pasos 3 y 4).
- **Consistencia:** la base pasa de un estado válido a otro, sin romper sus restricciones. El `NOT NULL` de `pedido.estado` rechazó el cambio del paso 4, y la transacción no dejó nada a medias.
- **Aislamiento:** en PostgreSQL, los cambios de una transacción no los ven las demás hasta su `COMMIT`. Mientras el paso 3 estaba abierto, otra conexión habría visto el 1206 pendiente. Cuánto se aíslan unas de otras lo deciden los [[niveles-de-aislamiento]], que se explican, con su ejemplo, en el tema siguiente.
- **Durabilidad:** lo confirmado sobrevive a una caída. PostgreSQL escribe cada cambio primero en un registro aparte, el **WAL** (*write-ahead log*, registro de escritura anticipada), y solo después en las tablas; si el servidor se cae, recupera desde ahí lo confirmado. Y si se cae antes del `COMMIT`, de esa transacción no queda nada.

### Paso 6. En el proyecto: `crear_pago` guarda los dos cambios en un solo `commit`

En la tienda, el final de `crear_pago` hace estos mismos dos cambios ([[idempotencia-en-la-practica]] muestra la función entera). `session.add` y el cambio de `pedido.estado` todavía no envían nada: SQLAlchemy los envía en `session.commit()`, dentro de una sola transacción ([[session-orm]]).

```python
# app/pagos/router.py, el final de crear_pago
    monto = calcular_total(pedido.lineas)
    aprobado = cobrar(pedido.id, monto)
    pago = Pago(pedido_id=pedido.id, monto=monto,
                estado="aprobado" if aprobado else "rechazado",
                clave_idempotencia=idempotency_key)
    session.add(pago)                    # 1. el pago, aún sin enviar
    if aprobado:
        pedido.estado = "pagado"         # 2. el pedido, aún sin enviar
    session.commit()                     # 3. los dos, en una transacción
```

Ejecutado contra PostgreSQL con el registro de SQLAlchemy encendido, estas son las líneas de la transacción, sin la fecha y la hora y sin las lecturas del pedido y sus líneas, que van entre el `BEGIN` y el `INSERT`:

```text
BEGIN (implicit)
INSERT INTO pago (pedido_id, monto, estado, clave_idempotencia) VALUES (%(pedido_id)s::INTEGER, %(monto)s::INTEGER, %(estado)s::VARCHAR, %(clave_idempotencia)s::VARCHAR) RETURNING pago.id
UPDATE pedido SET estado=%(estado)s::VARCHAR WHERE pedido.id = %(pedido_id)s::INTEGER
COMMIT
```

`BEGIN (implicit)` quiere decir que SQLAlchemy abrió la transacción solo, con la primera consulta. El `INSERT` y el `UPDATE` salen juntos al hacer `commit`, y el `COMMIT` los confirma a la vez.

## bad

```python
# app/pagos/router.py, si crear_pago guardara en dos veces
    session.add(pago)
    session.commit()                     # el pago ya queda guardado
    if aprobado:
        pedido.estado = "pagado"
        session.commit()                 # si este falla, el pedido no cambia
```

Cada `commit` cierra su propia transacción. Si el segundo falla, porque se cae la conexión o la base rechaza el cambio, el pago aprobado ya está guardado y el pedido sigue pendiente.

## good

```python
# app/pagos/router.py
    session.add(pago)
    if aprobado:
        pedido.estado = "pagado"
    session.commit()                     # los dos cambios, o ninguno
```

Con un solo `commit`, el `INSERT` y el `UPDATE` van en la misma transacción: si algo falla antes del `COMMIT`, no se guarda ninguno de los dos.

## bridge:typescript

Lanzar varias promesas con `Promise.all` no deshace nada: si una falla, las otras ya hicieron su efecto, y el correo enviado o el registro guardado se quedan. Una transacción te da lo que `Promise.all` no: si un paso falla, la base de datos deshace los anteriores. La diferencia que más confunde: en tu código, deshacer lo tienes que escribir tú; en la base de datos, `ROLLBACK` lo hace sola.

## interview

Una transacción agrupa cambios que deben aplicarse juntos: o todos, con `COMMIT`, o ninguno, con `ROLLBACK`. ACID son sus cuatro garantías: atomicidad, todo o nada; consistencia, pasar de un estado válido a otro sin romper las restricciones; aislamiento, que las demás transacciones no vean los cambios a medias; y durabilidad, que lo confirmado sobrevive a una caída, gracias al WAL, el registro de escritura anticipada. Si el servidor se cae antes del `COMMIT`, no queda nada a medias. En la tienda, `crear_pago` guarda el pago y cambia el estado del pedido con un solo `commit`.

## myths

- **"Si una sentencia de la transacción falla, el `COMMIT` guarda las que salieron bien."** En PostgreSQL, después de un error la transacción queda fallida: ignora todo lo que llega (`current transaction is aborted`) y al `COMMIT` responde `ROLLBACK`. En el paso 4, el `INSERT` que salió bien tampoco se guardó.
- **"Sin `BEGIN` no hay transacción."** Sin `BEGIN`, PostgreSQL ejecuta cada sentencia en su propia transacción y la confirma sola al terminar, si salió bien. Por eso dos sentencias sueltas no van juntas: si la segunda falla, la primera ya está guardada.
- **"`session.add` ya guarda el pago."** Solo lo apunta en la sesión. SQLAlchemy envía el `INSERT` más tarde, en `crear_pago` al hacer `commit` (paso 6), y hasta el `COMMIT` ninguna otra conexión ve el pago. Si algo falla antes, no se guarda.

## engines

- **Crear y borrar tablas dentro de una transacción.** En PostgreSQL, un `CREATE TABLE` o un `DROP TABLE` también se deshacen con `ROLLBACK`: así se crean las tablas de ejemplo de esta pista, como la de [[relaciones-entre-tablas]]. En MySQL, esas sentencias terminan solas la transacción abierta, como si hubieras hecho un `COMMIT` antes.
- **Oracle no usa `BEGIN`.** La transacción empieza sola con la primera sentencia SQL que se ejecuta y termina con `COMMIT` o `ROLLBACK`. Y antes y después de cada sentencia que crea o cambia una tabla, Oracle hace un `COMMIT` sin que lo pidas.

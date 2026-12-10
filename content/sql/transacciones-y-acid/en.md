---
title: Transactions and ACID
summary: "A transaction applies several changes whole or not at all: BEGIN, COMMIT, ROLLBACK and the four ACID guarantees."
concepts:
  transaccion:
    name: transaction
    aliases:
      - transacción
      - BEGIN
  acid:
    name: ACID
    aliases:
      - atomicidad
      - durabilidad
      - atomicity
      - durability
  commit-y-rollback:
    name: COMMIT and ROLLBACK
    aliases:
      - COMMIT y ROLLBACK
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: "You ran `BEGIN`, saved the approved payment for order 1206 and the server restarts before the `COMMIT`. What's left afterwards?"
        options:
          - The approved payment, with the order still pending
          - "Nothing from that transaction: it was never committed"
          - It depends on the frontend
          - The payment, with its status as NULL
        answer: 1
        why: "Atomicity: without `COMMIT`, the transaction doesn't count, and when it comes back PostgreSQL has nothing from it. No change is left half done."
  - type: classify
    prompt: Which ACID letter protects each situation?
    categories:
      - A
      - C
      - I
      - D
    items:
      - text: The server shuts down right after the `COMMIT` and the payment is still there
        category: D
        why: "Durability: the change was written to the WAL before it was confirmed, and PostgreSQL recovers it from there."
      - text: A report that reads in the meantime doesn't see a half-recorded payment
        category: I
        why: "Isolation: the changes of one transaction aren't seen by the others until its `COMMIT`."
      - text: You can't leave an order without a status, because the column is `NOT NULL`
        category: C
        why: "Consistency: the transaction takes the database from one valid state to another, without breaking its constraints."
      - text: If the order's `UPDATE` fails, the payment's `INSERT` is undone
        category: A
        why: "Atomicity: all or nothing."
---

## definition

A **transaction** is a group of changes that the database applies whole or not at all: all of them or none. It starts with `BEGIN` and ends with `COMMIT`, which confirms and saves them, or with `ROLLBACK`, which undoes them. **ACID** are the four guarantees of a transaction: atomicity, consistency, isolation and durability.

## analogy

It's a bank transfer: taking the money out of Ana's account and adding it to Luis's (the two changes of the transaction). If the bank does the first and crashes before the second, the money disappears; that's why you do both things or neither (all or nothing). And nobody should see the transfer half done, with the money out of one account and not yet in the other (isolation).

## problem

Paying an order is two changes: saving the payment and setting the order to `pagado`. Without a transaction, if the second one fails or the server goes down between the two, you're left with an approved payment and the order still pending, and nothing undoes it.

## code:example

### Step 1. Two changes that have to go together

Order 1204, Luis's, is pending and has no payment. `LEFT JOIN` brings the order even if it has no payment ([[left-join]]); the empty cell is a `NULL`.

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

Paying it is two changes: an `INSERT` into `pago` and an `UPDATE` on `pedido`. If only one happens, the store ends up wrong: an approved payment with the order still pending, or a paid order with no payment.

### Step 2. `BEGIN` and `COMMIT`: both changes are saved at once

`BEGIN` opens the transaction; what comes after isn't saved until the `COMMIT`.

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

Both changes were saved together: the order is paid and its payment is 506.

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

### Step 3. `ROLLBACK`: neither of the two is saved

Now order 1206, Marta's, which is also pending. Inside the transaction, the order already looks paid:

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

`ROLLBACK` undoes the whole transaction, and the order goes back to how it was: pending and with its only payment, 505, rejected.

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

### Step 4. An error halfway through leaves the transaction with no effect

Order 1206's payment again, but now the second change fails: the status arrives empty, and the column is `NOT NULL`.

```sql
BEGIN;
INSERT INTO pago (pedido_id, monto, estado)
VALUES (1206, 108000, 'aprobado');
UPDATE pedido SET estado = NULL WHERE id = 1206;   -- fails
SELECT count(*) FROM pago;                         -- no longer runs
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

After the error, PostgreSQL treats the transaction as failed: it ignores everything that comes in (`current transaction is aborted`) until the end. And at the `COMMIT` it answers `ROLLBACK`: the payment's `INSERT`, which had gone fine, isn't saved either.

### Step 5. ACID, letter by letter

This is how the payments ended up after steps 2 to 4:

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

What you saw are the four guarantees of **ACID**:

- **Atomicity:** all or nothing. The payment for 1204 and its order were saved together (step 2); nothing was left of the attempts with 1206 (steps 3 and 4).
- **Consistency:** the database goes from one valid state to another, without breaking its constraints. The `NOT NULL` on `pedido.estado` rejected the change in step 4, and the transaction left nothing half done.
- **Isolation:** in PostgreSQL, the changes of one transaction aren't seen by the others until its `COMMIT`. While step 3 was open, another connection would have seen 1206 as pending. How isolated they are from one another is decided by the [[niveles-de-aislamiento]], which are explained, with their example, in the next topic.
- **Durability:** what's confirmed survives a crash. PostgreSQL writes each change first to a separate log, the **WAL** (*write-ahead log*), and only afterwards to the tables; if the server goes down, it recovers what was confirmed from there. And if it goes down before the `COMMIT`, nothing is left of that transaction.

### Step 6. In the project: `crear_pago` saves the two changes in a single `commit`

In the store, the end of `crear_pago` makes these same two changes ([[idempotencia-en-la-practica]] shows the whole function). `session.add` and the change to `pedido.estado` don't send anything yet: SQLAlchemy sends them at `session.commit()`, inside a single transaction ([[session-orm]]).

```python
# app/pagos/router.py, the end of crear_pago
    monto = calcular_total(pedido.lineas)
    aprobado = cobrar(pedido.id, monto)
    pago = Pago(pedido_id=pedido.id, monto=monto,
                estado="aprobado" if aprobado else "rechazado",
                clave_idempotencia=idempotency_key)
    session.add(pago)                    # 1. the payment, not sent yet
    if aprobado:
        pedido.estado = "pagado"         # 2. the order, not sent yet
    session.commit()                     # 3. both, in one transaction
```

Run against PostgreSQL with SQLAlchemy's log turned on, these are the lines of the transaction, without the date and time and without the reads of the order and its lines, which go between the `BEGIN` and the `INSERT`:

```text
BEGIN (implicit)
INSERT INTO pago (pedido_id, monto, estado, clave_idempotencia) VALUES (%(pedido_id)s::INTEGER, %(monto)s::INTEGER, %(estado)s::VARCHAR, %(clave_idempotencia)s::VARCHAR) RETURNING pago.id
UPDATE pedido SET estado=%(estado)s::VARCHAR WHERE pedido.id = %(pedido_id)s::INTEGER
COMMIT
```

`BEGIN (implicit)` means that SQLAlchemy opened the transaction on its own, with the first query. The `INSERT` and the `UPDATE` go out together at `commit`, and the `COMMIT` confirms them at once.

## bad

```python
# app/pagos/router.py, if crear_pago saved in two goes
    session.add(pago)
    session.commit()                     # the payment is already saved
    if aprobado:
        pedido.estado = "pagado"
        session.commit()                 # if it fails, the order stays
```

Each `commit` closes its own transaction. If the second one fails, because the connection drops or the database rejects the change, the approved payment is already saved and the order is still pending.

## good

```python
# app/pagos/router.py
    session.add(pago)
    if aprobado:
        pedido.estado = "pagado"
    session.commit()                     # both changes, or neither
```

With a single `commit`, the `INSERT` and the `UPDATE` go in the same transaction: if anything fails before the `COMMIT`, neither of the two is saved.

## bridge:typescript

Launching several promises with `Promise.all` doesn't undo anything: if one fails, the others have already taken effect, and the email sent or the record saved stay. A transaction gives you what `Promise.all` doesn't: if one step fails, the database undoes the previous ones. The difference that confuses people most: in your code, you have to write the undoing yourself; in the database, `ROLLBACK` does it on its own.

## interview

A transaction groups changes that must be applied together: either all of them, with `COMMIT`, or none, with `ROLLBACK`. ACID are its four guarantees: atomicity, all or nothing; consistency, going from one valid state to another without breaking the constraints; isolation, that other transactions don't see the changes half done; and durability, that what's confirmed survives a crash, thanks to the WAL, the write-ahead log. If the server goes down before the `COMMIT`, nothing is left half done. In the store, `crear_pago` saves the payment and changes the order's status with a single `commit`.

## myths

- **"If one statement in the transaction fails, the `COMMIT` saves the ones that went fine."** In PostgreSQL, after an error the transaction is failed: it ignores everything that comes in (`current transaction is aborted`) and at the `COMMIT` it answers `ROLLBACK`. In step 4, the `INSERT` that went fine wasn't saved either.
- **"Without `BEGIN` there's no transaction."** Without `BEGIN`, PostgreSQL runs each statement in its own transaction and confirms it on its own when it finishes, if it went fine. That's why two loose statements don't go together: if the second one fails, the first is already saved.
- **"`session.add` already saves the payment."** It only notes it in the session. SQLAlchemy sends the `INSERT` later, in `crear_pago` at `commit` (step 6), and until the `COMMIT` no other connection sees the payment. If something fails before then, it isn't saved.

## engines

- **Creating and dropping tables inside a transaction.** In PostgreSQL, a `CREATE TABLE` or a `DROP TABLE` is also undone by `ROLLBACK`: that's how the example tables of this track are created, like the one in [[relaciones-entre-tablas]]. In MySQL, those statements end the open transaction on their own, as if you had done a `COMMIT` first.
- **Oracle doesn't use `BEGIN`.** The transaction starts on its own with the first SQL statement that runs and ends with `COMMIT` or `ROLLBACK`. And before and after each statement that creates or changes a table, Oracle does a `COMMIT` without you asking.

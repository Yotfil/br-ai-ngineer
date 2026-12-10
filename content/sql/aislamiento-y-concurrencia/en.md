---
title: Isolation levels and concurrency
short: Isolation & concurrency
summary: "What a transaction sees of the others, how an update gets lost and how to avoid it with an atomic UPDATE or SELECT FOR UPDATE."
concepts:
  niveles-de-aislamiento:
    name: isolation levels
    aliases:
      - niveles de aislamiento
      - Read Committed
      - Repeatable Read
      - Serializable
  actualizacion-perdida:
    name: lost update
    aliases:
      - actualización perdida
  select-for-update:
    name: SELECT FOR UPDATE
    aliases:
      - bloqueo de fila
      - row lock
  mvcc:
    name: MVCC
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: "With PostgreSQL's default level, two requests read the coffee's stock at the same time, 30, subtract 1 in the application and save 29 with an `UPDATE`. What happens?"
        options:
          - "The stock ends up at 28: PostgreSQL combines the two subtractions"
          - "The stock ends up at 29: one of the two sales is lost"
          - The second request fails with an error
          - "The second request waits for the first one and saves 28"
        answer: 1
        why: "Each request saves the number it calculated from what it read, and both calculated 29: it's the lost update from step 2. An `UPDATE` that subtracts in the database (`stock = stock - 1`) or `SELECT … FOR UPDATE` avoid it."
      - q: With PostgreSQL's default level, which of these anomalies can happen?
        options:
          - Dirty read
          - Non-repeatable read
          - "None: Read Committed prevents all three"
          - An error when reading a row that another transaction is changing
        answer: 1
        why: "Read Committed doesn't let you see what another transaction hasn't committed, but each query sees what was committed up to that moment: in step 1, connection B read `pendiente` and, in the same transaction, `pagado`. It doesn't give an error when reading either: thanks to MVCC, a reader doesn't wait for a writer."
---

## definition

When two transactions work on the same rows at the same time, the **isolation level** decides what each one sees of what the other does. There are four, from least to most isolated: Read Uncommitted, Read Committed, Repeatable Read and Serializable. A **lost update** is the classic concurrency error: two requests read the same value, calculate the new one on their own and save it, and one's change wipes out the other's. You avoid it by subtracting in the database or by locking the row with `SELECT … FOR UPDATE`.

A transaction is a group of changes that is saved whole or not saved at all ([[transaccion]]).

## analogy

Two cashiers in a store share a notebook with the stock. They both look at the same time: there are 30 coffees left. Each one sells one, subtracts in their head and writes 29 (the lost update: two were sold and the notebook says one). There are two fixes: each one writes "one less" on top of whatever the notebook says at that moment (subtracting in the database), or the first one keeps the notebook until they finish and the second one waits (`SELECT … FOR UPDATE`).

## problem

API requests arrive at the same time. If two of them deduct the stock of the same product by reading, subtracting in Python and saving, one of the sales is lost: the stock ends up higher than it really is, and the store sells what it doesn't have. In tests with a single request it never fails; it shows up in production, with traffic.

## code:example

### Step 1. What one transaction changes, the other doesn't see until the `COMMIT`

This step needs two connections at once, two `psql` sessions open in two terminals: the comment in each block says which one runs it. Marta pays order 1206 again, whose first payment was rejected. Connection A saves the payment and changes the order, but doesn't commit yet:

```sql sin-ejecutar
-- connection A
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

Meanwhile, connection B, a report, opens its own transaction and reads the order:

```sql sin-ejecutar
-- connection B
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

B doesn't see A's change, because A hasn't committed it: seeing an uncommitted change is called a **dirty read**, and PostgreSQL doesn't allow it. Also, B didn't wait for A. PostgreSQL keeps several versions of each row, **MVCC** (*Multiversion Concurrency Control*), and each query reads a snapshot of the committed data: a reader doesn't block a writer, or the other way around. Now A commits:

```sql sin-ejecutar
-- connection A
COMMIT;
```

```text
COMMIT
```

And B repeats the same query, without leaving its transaction:

```sql sin-ejecutar
-- connection B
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

The same row, read twice in the same transaction, gave two values: it's a **non-repeatable read**. PostgreSQL allows it at its default level, the one in step 5.

### Step 2. If the store deducted stock: the lost update {fuera}

It isn't settled that the store deducts stock when it creates an order, and this track doesn't settle it: this step and the next two show what would happen if it did. Two requests sell one coffee each. First, both read the stock:

```sql
SELECT stock FROM producto WHERE id = 42;   -- request A: there are 30
SELECT stock FROM producto WHERE id = 42;   -- request B: also 30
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

Each one subtracts 1 in Python and saves what it calculated:

```sql
UPDATE producto SET stock = 29 WHERE id = 42;   -- A: 30 - 1, in Python
UPDATE producto SET stock = 29 WHERE id = 42;   -- B: 30 - 1, in Python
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

Two coffees were sold and the stock went down by one: A's subtraction was lost, because B overwrote it with a number calculated earlier. It's the **lost update**. It makes no difference whether the requests go on two connections or in transactions: each one writes the number it calculated from what it read.

### Step 3. If the store deducted stock: subtract in the database {fuera}

The first solution is not to subtract in Python: `stock = stock - 1` subtracts from the value the row has at that moment. `RETURNING` gives back the stock that was left ([[returning]]).

```sql
UPDATE producto SET stock = stock - 1      -- request A
WHERE id = 42 AND stock > 0
RETURNING stock;
UPDATE producto SET stock = stock - 1      -- request B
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

Both sales count: from 29 to 28 and from 28 to 27. If they arrive at the same time, PostgreSQL makes the second one wait until the first one finishes, and then it checks its `WHERE` again with the new value. `AND stock > 0` avoids selling what isn't there. With the grinders' stock at 0 (inside a [[transaccion]] that is undone at the end), no row changes:

```sql
BEGIN;
UPDATE producto SET stock = 0 WHERE id = 44;   -- no grinders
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

`UPDATE 0` and no row in `RETURNING`: the application knows there was none left.

### Step 4. If the store deducted stock: `SELECT … FOR UPDATE` {fuera}

The second solution works when the calculation has to be done in the application: read while locking the row. `SELECT … FOR UPDATE` locks the rows it reads until its transaction ends, and another transaction that wants to lock, change or delete them waits. Two connections again; there are 27 coffees left.

```sql sin-ejecutar
-- connection A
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

B tries the same thing:

```sql sin-ejecutar
-- connection B
BEGIN;
SELECT stock FROM producto WHERE id = 42 FOR UPDATE;
```

```text
BEGIN
```

B's `SELECT` is left waiting: it returns nothing while A holds the row. A saves what it calculated and commits:

```sql sin-ejecutar
-- connection A: 27 - 1, in Python
UPDATE producto SET stock = 26 WHERE id = 42;
COMMIT;
```

```text
UPDATE 1
COMMIT
```

At that moment, B receives the row, already with the new value:

```text
 stock
-------
    26
(1 row)
```

```sql sin-ejecutar
-- connection B: 26 - 1, in Python
UPDATE producto SET stock = 25 WHERE id = 42;
COMMIT;
```

```text
UPDATE 1
COMMIT
```

B calculated from 26, not from 27: no sale was lost. The price is B's wait.

### Step 5. The four isolation levels

`SHOW` displays a connection setting; this one is the isolation level:

```sql
SHOW transaction_isolation;
```

```text
 transaction_isolation
-----------------------
 read committed
(1 row)
```

PostgreSQL's default level is Read Committed. What changes from one level to another are the **anomalies** it allows, what can come out odd when you read while someone else writes:

- **Dirty read:** seeing a change that another transaction hasn't committed yet.
- **Non-repeatable read:** reading the same row twice in a transaction and finding another value, because another one committed a change in between (step 1).
- **Phantom read:** repeating a query that returns several rows and finding other rows, because another transaction committed new rows that meet the condition.

The four levels, from least to most isolated:

- **Read Uncommitted:** the SQL standard allows all three. In PostgreSQL it behaves like Read Committed: there are never dirty reads.
- **Read Committed:** no dirty reads; it allows the other two. Each query sees what was committed before it started.
- **Repeatable Read:** no dirty or non-repeatable reads. The standard allows the phantom one; PostgreSQL doesn't. The whole transaction sees what was committed before its first query.
- **Serializable:** none of the three, and not the **serialization anomaly** either, which Repeatable Read does allow: two transactions commit without error, but what they leave doesn't match any order in which they could have run one at a time. In Serializable, the result is the same as if they had run one at a time.

`BEGIN ISOLATION LEVEL REPEATABLE READ` opens a transaction with another level. More isolation doesn't come free: if the two requests from step 2 go in Repeatable Read transactions, the second write fails with `could not serialize access due to concurrent update`, and the application has to repeat the whole transaction. That's why you move up to Serializable only if the case requires it, and then you retry whatever fails.

## bad

```python
# if the store deducted stock when creating an order
producto = session.get(Producto, 42)       # both requests read 30
producto.stock = producto.stock - 1        # both calculate 29
session.commit()                           # both save 29
```

Run with two sessions at the same time, the stock ends up at 29 after two sales. It shows up late: with one order at a time, it never fails.

## good

```python
# the same, with the subtraction inside the database
consulta = (update(Producto)
            .where(Producto.id == 42, Producto.stock > 0)
            .values(stock=Producto.stock - 1)
            .returning(Producto.stock))
stock = session.exec(consulta).scalar_one_or_none()   # None: none left
session.commit()
```

SQLModel's `update` sends the `UPDATE` from step 3: PostgreSQL does the subtraction on the value of the moment, and two sales leave 28 and 27. If none was left, `scalar_one_or_none()` returns `None`.

## bridge:typescript

Open the same page in two tabs that read a counter from `localStorage`, add one to it and save it: both write the same number and one addition is lost. It's the lost update, and in the browser nobody orders the writes. PostgreSQL does order them, but only if you ask it to: with `stock = stock - 1` or with `FOR UPDATE`, the second write waits for the first. If you read in your code and write afterwards, as the tab does, nothing protects you.

## interview

The anomalies are the dirty read, seeing uncommitted data; the non-repeatable one, reading the same row twice and getting different values; and the phantom one, new rows appearing when you repeat a query. The levels are Read Uncommitted, Read Committed, Repeatable Read and Serializable, from least to most isolated. PostgreSQL uses Read Committed by default; its Read Uncommitted behaves like Read Committed, and its Repeatable Read doesn't let you see phantoms either, although only Serializable prevents serialization anomalies. With MVCC, a reader doesn't block a writer: each query reads a snapshot of the committed data. To avoid losing updates, like two requests that deduct the same stock, I subtract in SQL with `stock = stock - 1` or I lock the row with `SELECT … FOR UPDATE`; I move up to Serializable only if the case requires it, and I retry the transactions that fail.

## myths

- **"With a transaction, the lost update doesn't happen."** In Read Committed, it does happen. With a `BEGIN` in each of the two requests of step 2, both read 30, B's `UPDATE` waits for A to commit and then writes its 29 just the same. The transaction doesn't protect what you read before writing; subtracting in the database or `FOR UPDATE` do.
- **"Reading a row locks it for everyone else."** In PostgreSQL, a normal `SELECT` locks nothing: in step 1, B read the order while A was changing it, without waiting. It only locks if you ask it to, with `FOR UPDATE` (step 4).
- **"Serializable is the safest, so you should always use it."** It's the one that prevents the most anomalies, but in exchange a transaction can fail because of a conflict with another, and the application has to retry it. With many requests at once, that means more errors and more repeated work: you use it when the case requires it.

## engines

- **Default level.** MySQL, with InnoDB, uses Repeatable Read. SQL Server uses Read Committed, like PostgreSQL.
- **Reading with locks in SQL Server.** With its default setting (`READ_COMMITTED_SNAPSHOT` set to `OFF`), SQL Server uses shared locks when reading in Read Committed, which stop other transactions from changing the rows while they're being read. PostgreSQL doesn't lock when reading. In Azure SQL Database that option comes turned on.

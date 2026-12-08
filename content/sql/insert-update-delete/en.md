---
title: "Changing data: INSERT, UPDATE, DELETE, TRUNCATE and DROP"
short: INSERT, UPDATE & DELETE
summary: "INSERT adds rows, UPDATE changes them, DELETE removes them; TRUNCATE empties a table, DROP removes it. RETURNING gives back what changed."
concepts:
  dml:
    name: INSERT, UPDATE and DELETE
    aliases:
      - INSERT, UPDATE y DELETE
      - DML
  returning:
    name: RETURNING
  delete-vs-truncate-vs-drop:
    name: DELETE, TRUNCATE and DROP
    aliases:
      - DELETE, TRUNCATE y DROP
      - DELETE vs TRUNCATE
exercises:
  - type: classify
    prompt: Which statement do you use?
    categories:
      - DELETE
      - TRUNCATE
      - DROP
    items:
      - text: Delete the rows of an access log that are more than a year old
        category: DELETE
        why: "You have to choose which rows go, and of the three only `DELETE` accepts `WHERE`."
      - text: Empty a log table of 50 million rows, keeping the table
        category: TRUNCATE
        why: "It empties the whole table at once, without going through the rows one by one, and the table stays."
      - text: Remove a table that is no longer used
        category: DROP
        why: "The whole table goes: its rows and also its structure."
      - text: Delete a customer and have the audit trigger fire
        category: DELETE
        why: "`TRUNCATE` doesn't fire delete triggers; `DELETE` does."
  - type: choice
    prompt: Quick question
    items:
      - q: What does this statement do?
        code: |
          UPDATE producto
          SET stock = 0;
        lang: sql
        options:
          - Sets the stock to 0 on every product in the table
          - Gives an error, because it's missing the WHERE
          - Changes nothing until you add a WHERE
          - Sets to 0 only the stock of the first product
        answer: 0
        why: "Without `WHERE`, `UPDATE` changes every row in the table, and PostgreSQL doesn't ask for confirmation: it answers `UPDATE 4`, one per product."
---

## definition

Three statements change the data in a table: **`INSERT`** adds rows, **`UPDATE`** changes the ones that already exist and **`DELETE`** removes them. `UPDATE` and `DELETE` choose their rows with `WHERE`, just like a query, and **`RETURNING`** makes them return the rows they touched.

To empty a whole table at once there is **`TRUNCATE`**, and to remove the table itself, **`DROP TABLE`**.

## analogy

Think of a filing cabinet. `INSERT` puts in a new sheet and `UPDATE` corrects one that's already there. `DELETE` takes out the sheets you choose (the `WHERE` is your criterion), `TRUNCATE` empties the drawer at once and `DROP` throws away the whole cabinet, drawer included.

## problem

An `UPDATE` or a `DELETE` with no `WHERE` changes or deletes every row in the table, and PostgreSQL doesn't ask if you're sure. Emptying a big table with `DELETE` is slow, and a `DROP TABLE` in production without a backup can't be undone.

## code:example

### Step 1. `INSERT` adds a row

`INSERT INTO` names the table and the columns, and `VALUES`, the values in the same order. The columns you don't name take their default value: here `id` is missing, and PostgreSQL numbers it by itself ([[tablas-tipos-y-null]]).

```sql
INSERT INTO producto (nombre, precio, stock)   -- no id: PostgreSQL sets it
VALUES ('jarra', 18000, 6);
```

```text
INSERT 0 1
```

A statement that changes data doesn't return rows: it returns a tag, and its last number is how many rows it touched. To see the jug you have to query it.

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

It got 46, the number that came after the last product.

### Step 2. `UPDATE` changes rows, and `RETURNING` gives them back

`UPDATE` names the table, `SET` says which column changes and to what value, and `WHERE` chooses the rows. `RETURNING` returns the changed rows, with their new values, without running another query.

```sql
UPDATE producto
SET precio = 20000               -- the new price
WHERE id = 46                    -- only the jug
RETURNING id, nombre, precio;    -- and show me how it ended up
```

```text
 id | nombre | precio
----+--------+--------
 46 | jarra  |  20000
(1 row)

UPDATE 1
```

### Step 3. `DELETE` removes rows, unless another table points to them

`DELETE FROM` names the table and `WHERE`, which rows go. The jug isn't in any order, so it's deleted with no problem.

```sql
DELETE FROM producto
WHERE id = 46
RETURNING id, nombre;   -- what was deleted
```

```text
 id | nombre
----+--------
 46 | jarra
(1 row)

DELETE 1
```

Ana, on the other hand, has orders 1201 and 1202, and each one stores its `cliente_id`. That column is a [[clave-foranea]]: it points to a customer that has to exist, so PostgreSQL doesn't let you delete Ana.

```sql
DELETE FROM cliente WHERE id = 1;
```

```text
ERROR:  update or delete on table "cliente" violates foreign key constraint "pedido_cliente_id_fkey" on table "pedido"
DETAIL:  Key (id)=(1) is still referenced from table "pedido".
```

### Step 4. `DELETE`, `TRUNCATE` and `DROP`: what each one takes away

All three delete, but not the same thing. A *trigger*, which appears below, is code that the database runs by itself when a row is deleted or changed; for example, to record who deleted what.

- **`DELETE FROM pago WHERE …`** deletes the rows you choose; without `WHERE`, all of them, one by one. The table stays. It fires delete triggers. On a big table it's slow.
- **`TRUNCATE pago`** empties the whole table at once: it doesn't accept `WHERE`. The PostgreSQL documentation says it's faster because it doesn't go through the rows, and that it frees the space right away. The table stays. It doesn't fire `ON DELETE` triggers.
- **`DROP TABLE pago`** removes the table: its rows and its structure, with its indexes, triggers and constraints.

`TRUNCATE` also won't empty a table that another one points to. `lineapedido` and `pago` point to `pedido`:

```sql
TRUNCATE pedido;
```

```text
ERROR:  cannot truncate a table referenced in a foreign key constraint
DETAIL:  Table "lineapedido" references "pedido".
HINT:  Truncate table "lineapedido" at the same time, or use TRUNCATE ... CASCADE.
```

The hint (`HINT`) gives the two ways out: empty `lineapedido` in the same statement, or `TRUNCATE pedido CASCADE`, which also empties every table that points to `pedido`.

### Step 5. Inside a transaction, all three can be undone

`BEGIN` opens a [[transaccion]]: a group of changes that is saved as a whole, with `COMMIT`, or undone as a whole, with `ROLLBACK`. In PostgreSQL, `DELETE`, `TRUNCATE` and even `DROP TABLE` are undone this way. `count(*)` counts the rows of a table ([[group-by-y-having]]).

```sql
BEGIN;                    -- from here on, nothing is final
DELETE FROM lineapedido;  -- no WHERE: all nine lines
TRUNCATE pago;            -- the five payments
DROP TABLE pago;          -- and the whole table
ROLLBACK;                 -- undoes all three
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

The five payments are still there. With `COMMIT` instead of `ROLLBACK`, the three changes would have been saved, and from that moment they can't be undone.

### Step 6. In the project: SQLModel writes the `INSERT` and the `UPDATE`

The store doesn't write these statements by hand: SQLModel builds them when the session saves the changes with `commit` ([[session-orm]]). When registering a customer, `guardar_cliente` creates the object and saves it.

```python
# app/clientes/service.py
def guardar_cliente(session: Session, datos: ClienteCrear) -> Cliente:
    if buscar_por_email(session, datos.email) is not None:
        raise EmailYaRegistrado()
    cliente = Cliente(nombre=datos.nombre, email=datos.email,
                      password_hash=crear_hash(datos.password))
    session.add(cliente)       # 1. adds it to the session
    session.commit()           # 2. the INSERT is sent here
    session.refresh(cliente)   # 3. reads it again, now with its id
    return cliente
```

This is the `INSERT` it sends, as SQLAlchemy writes it in its log with `echo=True` (without the date, the time or the line with the values, which carries the password hash):

```text
INSERT INTO cliente (nombre, email, password_hash) VALUES (%(nombre)s::VARCHAR, %(email)s::VARCHAR, %(password_hash)s::VARCHAR) RETURNING cliente.id
```

It's the `INSERT` from step 1: without `id`, and with `RETURNING cliente.id` to receive the number PostgreSQL gave it, without another query. Each `%(…)s` is a placeholder: the values travel separately. And cancelling an order doesn't delete it: `cancelar_pedido` changes its status with `pedido.estado = "cancelado"` and `session.commit()` ([[metodos-seguros-idempotentes]]). With order 1204, Luis's, it sends this `UPDATE`:

```text
UPDATE pedido SET estado=%(estado)s::VARCHAR WHERE pedido.id = %(pedido_id)s::INTEGER
[generated in 0.00005s] {'estado': 'cancelado', 'pedido_id': 1204}
```

The `WHERE` always goes by the order's key: SQLModel changes only that row.

## bad

```sql
UPDATE pedido
SET estado = 'cancelado';   -- which one? all of them
```

```text
UPDATE 7
```

You wanted to cancel one order and forgot the `WHERE`: all seven orders end up cancelled, including the ones already paid and the shipped one. PostgreSQL doesn't warn you; the only clue is the 7 in the tag.

## good

```sql
UPDATE pedido
SET estado = 'cancelado'
WHERE id = 1204              -- only Luis's pending order
RETURNING id, estado;        -- and check what changed
```

```text
  id  |  estado
------+-----------
 1204 | cancelado
(1 row)

UPDATE 1
```

The `WHERE` chooses a single row, and `RETURNING` shows you which one changed and how it ended up.

## bridge:typescript

With an array of objects, `INSERT` is `productos.push(…)`, `UPDATE` is looking up with `find` and assigning a field, and `DELETE` is keeping the rest with `filter`. `RETURNING` is like those operations giving you back the objects they touched. The difference: in SQL the change is saved in the database and everyone who queries it sees it, not just your program. And an `UPDATE` with no `WHERE` is like a `forEach` that changes every element.

## interview

`INSERT` adds rows, `UPDATE` changes them and `DELETE` removes them; the last two choose their rows with `WHERE`, and without it they affect the whole table. With `RETURNING` I get the rows that changed without another query. To empty a table I use `TRUNCATE`: it doesn't go through the rows, so it's much faster than a `DELETE` with no `WHERE`, but it doesn't accept `WHERE`, doesn't fire delete triggers and can't be used if another table references it, unless with `CASCADE`. `DROP TABLE` removes the table with its structure. In PostgreSQL all three can be undone inside a transaction; once committed, they can't.

## myths

- **"A `DELETE` with no `WHERE` and a `TRUNCATE` are the same."** They leave the table equally empty, but `DELETE` deletes row by row and fires delete triggers, and `TRUNCATE` empties the table without going through it and doesn't fire them. On a big table, `DELETE` is slow; and if a trigger records who deleted what, `TRUNCATE` leaves no trace.
- **"`TRUNCATE` resets the ids."** In PostgreSQL, no: the sequence stays where it was. After `TRUNCATE pago`, the next payment is 506. With `TRUNCATE pago RESTART IDENTITY`, the counter starts over and the next one is 1.
- **"If the `WHERE` doesn't find the row, `UPDATE` gives an error."** It answers `UPDATE 0` and nothing else: changing product 999, which doesn't exist, doesn't warn about anything. If your code needs to know whether something changed, look at that number or use `RETURNING`, which returns no rows.
- **"A `TRUNCATE` or a `DROP` can't be undone."** In PostgreSQL they can, as long as the transaction hasn't been committed: a `ROLLBACK` undoes them, as in step 5. What can't be undone is what was committed with `COMMIT`.

## engines

- **`TRUNCATE` in MySQL.** It commits the transaction by itself, so it can't be undone with `ROLLBACK`. In PostgreSQL it's part of the transaction.
- **The id counter.** In MySQL, `TRUNCATE` resets `AUTO_INCREMENT` to its starting value. In PostgreSQL you have to ask for it with `RESTART IDENTITY`; otherwise, the ids stay where they were.

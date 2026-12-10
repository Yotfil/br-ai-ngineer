---
title: Primary keys, foreign keys and constraints
short: Keys & constraints
summary: "Rules the database enforces on every write: primary key, foreign key, UNIQUE, NOT NULL and CHECK."
concepts:
  clave-primaria:
    name: primary key
    aliases:
      - clave primaria
      - PRIMARY KEY
      - PK
      - llave primaria
  clave-foranea:
    name: foreign key
    aliases:
      - clave foránea
      - FOREIGN KEY
      - FK
      - llave foránea
      - REFERENCES
  constraint:
    name: constraint
    aliases:
      - restricción
      - UNIQUE
      - NOT NULL
      - CHECK
  on-delete:
    name: ON DELETE
    aliases:
      - CASCADE
      - RESTRICT
      - SET NULL
exercises:
  - type: classify
    prompt: Which constraint protects each rule?
    categories:
      - PRIMARY KEY
      - FOREIGN KEY
      - UNIQUE
      - CHECK
    items:
      - text: Two customers can't have the same email
        category: UNIQUE
        why: "The email isn't the column that identifies the customer, but it can't repeat: it's the `UNIQUE` on `cliente.email`."
      - text: A payment has to belong to an order that exists
        category: FOREIGN KEY
        why: "`pago.pedido_id` points to `pedido.id`: the foreign key rejects a payment for an order that isn't in the table."
      - text: The stock is never negative
        category: CHECK
        why: "It's a condition on the column's value, `stock >= 0`. The store doesn't declare it, but it would be a `CHECK`."
      - text: "The column that identifies each order: it doesn't repeat and is never empty"
        category: PRIMARY KEY
        why: "It's the column that identifies each row: unique, never empty and only one per table."
  - type: choice
    prompt: Quick question
    items:
      - q: What's the difference between a primary key and a `UNIQUE` constraint?
        options:
          - None
          - The primary key doesn't allow NULL and there's only one per table; there can be several UNIQUE, and they allow NULL
          - UNIQUE is faster
          - The primary key only works for numbers
        answer: 1
        why: "Both prevent repeated values. The primary key, on top of that, doesn't allow an empty column and there's only one per table. There can be several `UNIQUE`, and in PostgreSQL they accept several rows with NULL: payments 501 and 503 have no idempotency key and the column is unique."
---

## definition

A **constraint** is a rule the database enforces on every write: if a row breaks it, PostgreSQL rejects the change with an error. The five most used are the **primary key** (`PRIMARY KEY`), the column that identifies each row; the **foreign key** (`FOREIGN KEY`), a column that points to a row in another table, which has to exist; `UNIQUE`, which doesn't allow repeated values; `NOT NULL`, which doesn't leave the column empty; and `CHECK`, a condition you write yourself.

An empty column, with no value, is a [[null-sql]] in SQL.

## analogy

It's like a civil registry. Each entry has its own number that never repeats (the primary key), a child is only registered if their parents are already in the registry (the foreign key), two people can't give the same ID document (`UNIQUE`) and the date of birth can't be in the future (`CHECK`). The clerk rejects an entry that breaks a rule, whoever brings it (the database rejects the write, wherever it comes from).

## problem

Validating in the frontend or in the API isn't enough. A load script, a migration (the script that changes the tables), another service or two requests arriving at the same time can write without going through your validation, and the database stores whatever reaches it. Without a foreign key, for example, orphan rows appear: orders pointing to a customer that doesn't exist.

## code:example

### Step 1. The primary key identifies each row

In the `cliente` table, the primary key is `id`: it can't repeat or be left empty. These are the store's four customers.

```sql
SELECT id, nombre, email
FROM cliente;
```

```text
 id | nombre |       email
----+--------+-------------------
  1 | Ana    | ana@example.com
  2 | Luis   | luis@correo.co
  3 | Marta  | marta@example.com
  4 | Pedro  | pedro@example.com
(4 rows)
```

`INSERT INTO … VALUES` adds a row. If you give Eva Ana's `id`, PostgreSQL rejects it.

```sql
INSERT INTO cliente (id, nombre, email, password_hash)
VALUES (1, 'Eva', 'eva@example.com', 'relleno');   -- 1 already belongs to Ana
```

```text
ERROR:  duplicate key value violates unique constraint "cliente_pkey"
DETAIL:  Key (id)=(1) already exists.
```

`cliente_pkey` is the name PostgreSQL gave the primary key of `cliente`, and `DETAIL` says which value clashed. Each table has only one primary key: if you ask for another, PostgreSQL answers `multiple primary keys for table "cliente" are not allowed`. It can span several columns: in `lineapedido`, the table of each order's lines, the key is `pedido_id` and `producto_id` together, so an order can't have two lines for the same product.

### Step 2. The foreign key requires what it points to to exist

`pedido.cliente_id` is a foreign key to `cliente.id`: each order has to belong to a customer that exists. An order from customer 99 would be an orphan row.

```sql
INSERT INTO pedido (cliente_id, estado, creado_en)
VALUES (99, 'pendiente', '2026-10-13 10:00:00+00');   -- there's no customer 99
```

```text
ERROR:  insert or update on table "pedido" violates foreign key constraint "pedido_cliente_id_fkey"
DETAIL:  Key (cliente_id)=(99) is not present in table "cliente".
```

The rule also protects in the other direction: you can't delete Ana while she has orders pointing to her.

```sql
DELETE FROM cliente WHERE id = 1;   -- Ana has orders 1201 and 1202
```

```text
ERROR:  update or delete on table "cliente" violates foreign key constraint "pedido_cliente_id_fkey" on table "pedido"
DETAIL:  Key (id)=(1) is still referenced from table "pedido".
```

### Step 3. `NOT NULL` and `UNIQUE`

`NOT NULL` prevents leaving a column without a value. Here `password_hash`, the password hash, is missing.

```sql
INSERT INTO cliente (nombre, email)
VALUES ('Eva', 'eva@example.com');   -- no password_hash
```

```text
ERROR:  null value in column "password_hash" of relation "cliente" violates not-null constraint
DETAIL:  Failing row contains (5, Eva, eva@example.com, null).
```

`DETAIL` shows the row that wasn't saved: 5 is the `id` PostgreSQL assigned it, the next free one, and `null` is the missing password. `UNIQUE` prevents repeating a value that isn't the primary key: a second customer with Ana's email.

```sql
INSERT INTO cliente (nombre, email, password_hash)
VALUES ('Ana', 'ana@example.com', 'relleno');   -- that email is taken
```

```text
ERROR:  duplicate key value violates unique constraint "cliente_email_key"
DETAIL:  Key (email)=(ana@example.com) already exists.
```

### Step 4. If the store did it: `CHECK` {fuera}

The store doesn't declare any `CHECK`: a line's quantity is checked by its input model, `LineaCrear`, with `Field(gt=0)`, before it reaches the database ([[proyecto-crear-pedido]]). This is how it would look in the table. `BEGIN` opens a [[transaccion]], a group of changes that is saved or undone as a whole, and `ROLLBACK` undoes it: at the end, the tables are as they were. `UPDATE` changes a row that already exists.

```sql
BEGIN;
ALTER TABLE producto ADD CONSTRAINT stock_no_negativo CHECK (stock >= 0);
ALTER TABLE lineapedido ADD CONSTRAINT cantidad_positiva CHECK (cantidad > 0);
UPDATE producto SET stock = -1 WHERE id = 44;   -- one grinder fewer than there are
ROLLBACK;
```

```text
BEGIN
ALTER TABLE
ALTER TABLE
ERROR:  new row for relation "producto" violates check constraint "stock_no_negativo"
DETAIL:  Failing row contains (44, molinillo, 120000, -1).
ROLLBACK
```

`ALTER TABLE … ADD CONSTRAINT` adds a constraint with the name you choose. Both are accepted because no row breaks them; the `UPDATE` that would leave the stock at -1 is not.

### Step 5. If the store did it: deleting in cascade {fuera}

What happens when you delete a row that others point to is decided by `ON DELETE`, on the foreign key. If you don't say anything, it's `NO ACTION`: the error from step 2. `RESTRICT` also prevents it; the difference, according to the PostgreSQL documentation, is that `NO ACTION` allows the check to be deferred until the end of the transaction. `CASCADE` also deletes the rows pointing to it, and `SET NULL` leaves them with the column empty. The store declares none of them; this table, `pedido_en_cascada`, exists only to see `CASCADE`.

```sql
BEGIN;
CREATE TABLE pedido_en_cascada (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES cliente (id) ON DELETE CASCADE
);
INSERT INTO pedido_en_cascada (cliente_id) VALUES (4), (4);   -- two of Pedro's
DELETE FROM cliente WHERE id = 4;          -- Pedro goes, and his two rows with him
SELECT count(*) FROM pedido_en_cascada;
ROLLBACK;
```

```text
BEGIN
CREATE TABLE
INSERT 0 2
DELETE 1
 count
-------
     0
(1 row)

ROLLBACK
```

Deleting Pedro works because he has no orders in the store: only this table's two rows pointed to him, and `CASCADE` takes them with him.

### Step 6. In the project: the constraints come from the models

In the store nobody writes these constraints by hand: they come from the [[sqlmodel]] models. `primary_key=True` is the primary key from step 1, `unique=True` is the `UNIQUE` from step 3, and a field without `None` in its type is `NOT NULL`.

```python
# app/clientes/models.py
class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)   # PRIMARY KEY (id)
    nombre: str                          # no None in the type: NOT NULL
    email: str = Field(unique=True)      # UNIQUE (email)
    password_hash: str
```

The [[alembic]] migration turns that model into this SQL, the one that creates the table. `SERIAL` is an integer the database numbers by itself, and `VARCHAR`, a text:

```sql sin-ejecutar
CREATE TABLE cliente (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    email VARCHAR NOT NULL,
    password_hash VARCHAR NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (email)
);
```

In `app/pedidos/models.py`, `cliente_id: int = Field(foreign_key="cliente.id")` is the foreign key from step 2: the migration writes it as `FOREIGN KEY(cliente_id) REFERENCES cliente (id)`. And when registering someone, `guardar_cliente` first checks with `buscar_por_email` that the email doesn't exist; if it does, it raises `EmailYaRegistrado` and the API responds 409. The store validates in the code and also has the unique column.

## bad

```python
# app/clientes/models.py, if the email weren't unique
class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    email: str                           # no unique=True: the table accepts repeats
    password_hash: str
```

`guardar_cliente` checks with `buscar_por_email` before saving, but if two sign-ups for Eva arrive at the same time, each request asks before the other one saves: both see that the email doesn't exist and both save with `commit`. Two customers end up with the same email, and nothing warns you.

## good

```python
# app/clientes/models.py
class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    email: str = Field(unique=True)      # the database rejects the second equal email
    password_hash: str
```

With the constraint on the table, the database checks the email at the moment of saving: the second request's `commit` fails with `IntegrityError`, SQLAlchemy's error for a broken constraint, and only one Eva remains. The API can translate that error into the same 409 as a repeated email ([[codigos-de-estado]]).

## bridge:typescript

TypeScript types are checked at compile time and disappear at run time: if an API returns a customer without `email`, nothing detects it at run time. A constraint is checked on every write, wherever it comes from: your API, a script or someone at the console. It's worth having both layers: the code's validation gives a clear message, and the constraint is the guarantee.

## interview

Constraints are integrity rules the database enforces, whoever writes. The primary key identifies each row: it's unique, doesn't allow NULL and there's one per table. The foreign key guarantees a relationship points to something that exists and prevents orphan rows, and `UNIQUE`, `NOT NULL` and `CHECK` protect business rules. I also validate in the API, for the clear message, but the constraint is the real guarantee, because it withstands two simultaneous requests and writes that don't go through my code. When deleting a referenced row, PostgreSQL prevents it by default; with `ON DELETE CASCADE` it also deletes the rows pointing to it, and with `SET NULL` it leaves them empty.

## myths

- **"If the API already validates, the constraint on the table is redundant."** The API checks and then saves, and another request fits in between. With two simultaneous sign-ups for the same email, both checks say it doesn't exist and both save. Also, a script or a migration writes without going through the API. Only the constraint is checked at the very moment of writing.
- **"`UNIQUE` doesn't let two rows have the column empty."** In PostgreSQL, two `NULL` values don't count as equal: the `pago.clave_idempotencia` column is unique and payments 501 and 503 have it empty, with no error. If you want only one row to be able to leave it empty, PostgreSQL offers `UNIQUE NULLS NOT DISTINCT`.
- **"A table can have several primary keys."** It has only one; if you ask for another, PostgreSQL answers `multiple primary keys for table "cliente" are not allowed`. What it can have is a primary key of several columns, like `lineapedido`, and as many `UNIQUE` as you want.

## engines

- **Indexes on foreign keys.** An [[indice]] is the structure that speeds up searches by a column. PostgreSQL doesn't create one for a foreign key: `pedido` only has the one for its primary key, not one for `cliente_id`. MySQL does create it if it doesn't exist.
- **`CHECK` in MySQL.** Before version 8.0.16, MySQL accepted the `CHECK` syntax and ignored it: the constraint wasn't checked.
- **Checking at the end of the transaction.** In PostgreSQL and Oracle, a constraint can be declared `DEFERRABLE`, so it's checked at the end of the transaction and not on every statement. In MySQL, with InnoDB, `NO ACTION` is equivalent to `RESTRICT`: the delete is rejected right away.

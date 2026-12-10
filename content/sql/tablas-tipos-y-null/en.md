---
title: "Tables, rows, columns, types and NULL"
short: Tables, types & NULL
summary: "Each column has a type that PostgreSQL enforces. NULL means “unknown”: you compare it with IS NULL, not with =."
concepts:
  tipos-de-datos-sql:
    name: SQL data types
    aliases:
      - tipos de datos en SQL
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
    prompt: Which data type would you use in PostgreSQL?
    categories:
      - NUMERIC
      - TIMESTAMPTZ
      - BOOLEAN
      - TEXT
    items:
      - text: A product's price in dollars, with cents
        category: NUMERIC
        why: "It's money with decimals: `NUMERIC` stores them exactly, and a floating-point type stores them approximately."
      - text: The moment an order was created
        category: TIMESTAMPTZ
        why: "It's an event: with the time zone, the instant is the same whoever reads it. It's the type of `pedido.creado_en`."
      - text: Whether the customer agreed to receive emails
        category: BOOLEAN
        why: "It's yes or no. And `NULL` would work for “hasn't answered yet”."
      - text: A free-form comment from the customer
        category: TEXT
        why: "It's text with no clear limit. In PostgreSQL, `TEXT` performs the same as `VARCHAR`."
  - type: choice
    prompt: What does it return?
    items:
      - q: This query looks for the payments whose idempotency key is different from payment 505's. Which payments does it return?
        code: |
          SELECT id
          FROM pago
          WHERE clave_idempotencia <> '3570a895-eda9-4343-aa62-59700b5f550e';
        lang: sql
        options:
          - 501, 502, 503 and 504
          - 502 and 504
          - 501 and 503
          - None
        answer: 1
        why: "Payments 501 and 503 have the key as `NULL`. Comparing it with 505's gives unknown, and `WHERE` only lets true through: 502 and 504 remain. To include them you would need `OR clave_idempotencia IS NULL`."
---

## definition

A **table** stores one kind of thing, for example the store's products. Each **row** is one of those things, a product, and each **column** is a piece of data that all the rows have, like the name or the price. Each column has a **data type** (integer, text, date…) and PostgreSQL rejects any value that isn't of that type.

**`NULL`** is the mark of a cell with no value. It means “unknown” or “there is none”: it isn't zero or an empty text.

## analogy

It's like a spreadsheet with strict rules. The sheet is the table, each line is a row and each column has a header and a type: in the price column you can only write a number (the column's type). An empty cell (`NULL`) doesn't mean zero: it means nobody wrote that data down.

## problem

A badly chosen type is paid for later: in a floating-point type, 0.1 plus 0.2 isn't exactly 0.3, and with money that's cents that don't add up. And `NULL` fools you in filters: `WHERE clave_idempotencia = NULL` returns zero rows, always, and a filter with `<>` leaves out the rows with no value, with no error to warn you.

## code:example

### Step 1. A table is a list of rows with the same columns

`producto` is the table of the store's products. This query asks for its four columns: `SELECT` says which columns you want and `FROM`, which table. Both are explained in depth in [[select-y-orden-de-ejecucion]].

```sql
SELECT id, nombre, precio, stock   -- the four columns of the table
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

Each row is a product, and all of them have the same four columns. Below each query is what PostgreSQL answered, as it is: the rows and, at the end, how many there are (`4 rows`).

### Step 2. Each column has a type, and PostgreSQL enforces it

This is how the store's `producto` table was created, with `CREATE TABLE`. Next to each column goes its type: `SERIAL` is an integer that PostgreSQL numbers by itself, `VARCHAR` is text and `INTEGER`, a whole number. `NOT NULL` forces the column to have a value (you'll see it in step 4), and `PRIMARY KEY (id)` says that `id` identifies each row: it's the [[clave-primaria]].

```sql sin-ejecutar
CREATE TABLE producto (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    precio INTEGER NOT NULL,
    stock INTEGER NOT NULL,
    PRIMARY KEY (id)
);
```

`INSERT INTO … VALUES` adds a row ([[insert-update-delete]]). If you put a text in the price, PostgreSQL rejects it without saving anything.

```sql
INSERT INTO producto (nombre, precio, stock)
VALUES ('jarra', 'barato', 10);
```

```text
ERROR:  invalid input syntax for type integer: "barato"
LINE 2: VALUES ('jarra', 'barato', 10);
                         ^
```

The message says that `"barato"` isn't an integer, and the arrow `^` points to the value. In the store, prices, stock, quantities and amounts are `INTEGER`: whole pesos, no decimals. Texts are `VARCHAR` with no number, which accepts any length, just like `TEXT`. And `pedido.creado_en` is `TIMESTAMP WITH TIME ZONE` (`TIMESTAMPTZ` for short): a date and time with its time zone. In the query below, `WHERE` lets through only the rows that meet a condition: here, that of order 1201.

```sql
SELECT id, creado_en
FROM pedido
WHERE id = 1201;   -- only order 1201
```

```text
  id  |       creado_en
------+------------------------
 1201 | 2026-10-01 10:00:00+00
(1 row)
```

`+00` is the zone: the time is in UTC. PostgreSQL stores the instant in UTC and, when showing it, converts it to the connection's time zone. That's why it's the type for events, like the creation of an order: the instant is the same, whoever reads it.

### Step 3. Types the store doesn't use {fuera}

The store keeps prices as whole pesos and doesn't need more types than those in step 2. These other ones are asked about in interviews. For money with decimals, like dollars with cents, you use `NUMERIC`, which stores the decimals exactly, and not a floating-point type like `DOUBLE PRECISION`, which stores them approximately. `::` converts a value to a type.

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

`INTEGER` goes up to 2147483647. If a table's `id` values can go past about two billion, the column needs `BIGINT`, a much larger integer.

```sql
SELECT 2147483647 + 1;                        -- the largest INTEGER, plus one
SELECT 2147483647::BIGINT + 1 AS siguiente;   -- in BIGINT it does fit
```

```text
ERROR:  integer out of range
 siguiente
------------
 2147483648
(1 row)
```

And four more:

- `VARCHAR(n)` accepts at most n characters: saving a longer one gives an error. `CHAR(n)`, in addition, pads with spaces up to n: `'ab'` in a `CHAR(5)` is stored as `'ab   '`.
- `BOOLEAN` is yes or no, with three possible values: `true`, `false` and `NULL`, which here means “unknown”.
- `UUID` is an identifier that is generated at random, 36 characters long, like the store's idempotency keys (which it stores as `VARCHAR`). It works as a public identifier because it doesn't let you guess how many rows there are; an `id` that grows one by one, like order 1207's, does.
- `JSONB` stores a JSON document with whatever shape you want. It's useful for data that changes shape, but it doesn't replace columns: a piece of data that all the rows have goes in its own column, with its type, so that PostgreSQL enforces it.

### Step 4. `NULL` means “unknown”

In the store, a payment's idempotency key is optional: if the customer doesn't send it, the `clave_idempotencia` column stays `NULL`. In the result, `NULL` shows up as an empty cell.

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

Payments 501 and 503 have no key. Since `NULL` is the absence of a value, any comparison with it gives a third result, neither true nor false: unknown, which PostgreSQL also shows as empty.

```sql
SELECT NULL = NULL AS igual,      -- are two unknowns equal? unknown
       NULL IS NULL AS es_null;   -- does it have no value? yes
```

```text
 igual | es_null
-------+---------
       | t
(1 row)
```

`t` is true. To ask whether a column has no value you use `IS NULL`, and for the opposite, `IS NOT NULL`.

```sql
SELECT id, monto
FROM pago
WHERE clave_idempotencia IS NOT NULL;   -- the payments that do have a key
```

```text
 id  | monto
-----+--------
 502 | 142200
 504 |  50000
 505 | 108000
(3 rows)
```

### Step 5. `<>` leaves out the `NULL` rows without warning; `COALESCE` gives them a value

`<>` means “different from”. This query asks for the payments whose key is different from 502's. It looks like the other four should come out, but only two do: comparing the `NULL` of payments 501 and 503 with the key gives unknown, and `WHERE` only lets true through.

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

For the payments with no key to come out too, you have to ask for them: `OR clave_idempotencia IS NULL`. And if what you want is to show a replacement value, `COALESCE` returns the first of its values that isn't `NULL`.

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

### Step 6. In the project: the column that allows `NULL`

It's the `Pago` model, from `app/pagos/models.py`. With [[sqlmodel]], the type of each Python field decides the column's: `int` is `INTEGER` and `str` is `VARCHAR`. And a field that allows `None`, Python's empty value, is a column that allows `NULL`.

```python
# app/pagos/models.py
class Pago(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id")
    monto: int      # INTEGER NOT NULL: whole pesos
    estado: str     # VARCHAR NOT NULL
    # str | None: the only column in the store that allows NULL
    clave_idempotencia: str | None = Field(default=None, unique=True)
```

`id` also carries `None`, but only while the payment isn't saved: it's the primary key, PostgreSQL numbers it and the column doesn't allow `NULL`. `clave_idempotencia` is filled in by `crear_pago` from the `Idempotency-Key` header, which is optional: if the customer doesn't send it, it saves `None` and the row is left with `NULL`, like payments 501 and 503 ([[idempotencia-en-la-practica]]).

## bad

```sql
SELECT id, monto
FROM pago
WHERE clave_idempotencia = NULL;   -- looks correct, but is never true
```

```text
 id | monto
----+-------
(0 rows)
```

`= NULL` compares each key with an unknown and gives unknown on every row: zero rows, always, and no error. A report of “payments with no key” would come out empty.

## good

```sql
SELECT id, monto
FROM pago
WHERE clave_idempotencia IS NULL;   -- the right question: does it have no value?
```

```text
 id  | monto
-----+-------
 501 | 63000
 503 | 76000
(2 rows)
```

`IS NULL` does answer true or false: the two payments with no key come out.

## bridge:typescript

A table is like a TypeScript `interface`: it says which fields each row has and of what type. The difference is that the `interface` disappears at run time and the table doesn't: PostgreSQL rejects, on every write, any value that isn't of its type. `NULL` is like `null`, with the difference that confuses the most: in TypeScript `null === null` is `true`, and in SQL `NULL = NULL` isn't true, it's unknown.

## interview

A table stores one kind of thing: each row is one of them and each column, a piece of data with a fixed type that PostgreSQL enforces on every write. I choose precise types: `NUMERIC` for money with decimals, never floating point, because of rounding; `TIMESTAMPTZ` for events; and `BIGINT` if a table can go past about two billion rows. `NULL` means the value is unknown, so any comparison with it gives unknown: I ask with `IS NULL` or `IS NOT NULL`, never with `=`. And I watch for it in filters with `<>`, because the rows with `NULL` are left out without warning; if I need a replacement value, I use `COALESCE`.

## myths

- **"`NULL` is the same as zero or an empty text."** `NULL` is the absence of a value, and a zero or an empty text are values: `0 IS NULL` and `'' IS NULL` give false. If you treat `NULL` as zero, a filter or a sum gives you something different from what you expected.
- **"`WHERE column <> value` brings all the other rows."** It leaves out the ones with `NULL`, because comparing them gives unknown and `WHERE` only lets true through. Asking for the payments with a key different from 502's brings 504 and 505, not 501 or 503. If you want them, add `OR clave_idempotencia IS NULL`.
- **"For money, `NUMERIC` and a floating-point type are the same."** `DOUBLE PRECISION` stores decimals approximately: 0.1 plus 0.2 gives 0.30000000000000004. The PostgreSQL documentation recommends `NUMERIC` for money and for any quantity that must be exact. The store solves it another way: it stores whole pesos.
- **"A `VARCHAR(n)` with a limit is faster than `TEXT`."** In PostgreSQL they perform the same: its documentation says there is no performance difference among the three text types, except for the extra space `CHAR(n)` takes because of the padding. The number in `VARCHAR(n)` only adds a limit.

## engines

- **Booleans.** MySQL has no boolean of its own: `BOOL` and `BOOLEAN` are synonyms of `TINYINT(1)`, a small integer. SQL Server uses `BIT`, which is 1, 0 or `NULL`.
- **Identifiers that number themselves.** PostgreSQL uses `SERIAL`, which creates a sequence of numbers for the column. It also supports `GENERATED ALWAYS AS IDENTITY`, the SQL-standard form. MySQL uses the `AUTO_INCREMENT` attribute, and SQL Server, `IDENTITY(1,1)`: it starts at 1 and adds 1 on each row.
- **Empty text in Oracle.** Oracle treats a zero-length text as `NULL`; in PostgreSQL they are different things. Oracle itself warns that this could change and recommends not treating the two the same.

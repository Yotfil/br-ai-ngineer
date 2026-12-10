---
title: Indexes and EXPLAIN
summary: "An index finds rows without scanning the table, and EXPLAIN shows whether PostgreSQL uses it: when it helps and when it doesn't."
concepts:
  indice:
    name: index
    aliases:
      - índice
      - CREATE INDEX
  b-tree:
    name: B-tree
    aliases:
      - árbol B
  explain:
    name: EXPLAIN
    aliases:
      - plan de ejecución
      - query plan
      - Seq Scan
      - Index Scan
  indice-compuesto:
    name: composite index
    aliases:
      - índice compuesto
      - prefijo izquierdo
      - leftmost prefix
exercises:
  - type: classify
    prompt: "Store tables with millions of rows. Would an index help?"
    categories:
      - Helps
      - Doesn't help
    items:
      - text: "On `pedido`, `WHERE id = 948211`"
        category: Helps
        why: "It looks for a single row among millions, and the primary key `id` already has its index."
      - text: "On `pedido`, `WHERE estado = 'pagado'`, when 9 out of 10 orders are paid"
        category: Doesn't help
        why: "The query keeps almost the whole table: it's cheaper for PostgreSQL to read all of it, as in step 4."
      - text: "A `JOIN` of `pedido` with `cliente` on `cliente_id`, for the orders of a single customer"
        category: Helps
        why: "An index on the foreign key `cliente_id` leads straight to that customer's orders, and PostgreSQL doesn't create it on its own."
      - text: "On `cliente`, `WHERE LOWER(email) = 'ana@example.com'`, with the index `email` already has"
        category: Doesn't help
        why: "The index stores `email` as it is, not `LOWER(email)`: an expression index would be needed, as in step 4."
  - type: choice
    prompt: Quick question
    items:
      - q: "You have an index on `(cliente_id, creado_en)` of `pedido`. Which filter can NOT make good use of it?"
        options:
          - "`WHERE cliente_id = 3`"
          - "`WHERE cliente_id = 3 AND creado_en > '2026-10-01'`"
          - "`WHERE creado_en > '2026-10-01'`"
          - "`WHERE cliente_id = 3 ORDER BY creado_en`"
        answer: 2
        why: "The index is ordered by `cliente_id` first. Without that column in the filter, it would have to be scanned whole, and PostgreSQL usually prefers to read the table, as in step 5."
---

## definition

An **index** is a structure separate from the table that stores a column's values in order, each with the location of its row, so PostgreSQL finds rows without scanning the whole table. It speeds up searches (`WHERE`), joins (`JOIN`) and sorting (`ORDER BY`), in exchange for space and slower writes. `EXPLAIN` shows the plan PostgreSQL chose for a query: that's how you see whether it uses an index or not.

## analogy

It's the index at the back of a book. To look up "transactions" you don't read all 600 pages (scanning the table): you go to the index, which is in alphabetical order, and jump to page 412 (the index takes you to the row). But every time the author adds a chapter the index has to be rebuilt (every write updates it), and a word that appears on almost every page gains nothing from it (a column with few distinct values).

## problem

Without the right index, a query that took no time with few rows starts to take a while when the table grows, because every search reads all of it. And a badly chosen index doesn't help: if the query wraps the column in a function, or keeps almost all the rows, PostgreSQL doesn't use it, but still updates it on every write.

## code:example

### Step 1. Without an index, PostgreSQL scans the whole table

`EXPLAIN` in front of a query shows its **execution plan**: how PostgreSQL is going to look for the rows, without running it. `(COSTS OFF)` removes the cost estimates, numbers we don't need here. These are the orders of Marta, customer 3:

```sql
EXPLAIN (COSTS OFF)
SELECT id, estado FROM pedido WHERE cliente_id = 3;
```

```text
         QUERY PLAN
----------------------------
 Seq Scan on pedido
   Filter: (cliente_id = 3)
(2 rows)
```

`Seq Scan` is a **sequential scan**: it reads all the rows of `pedido` and keeps the ones that meet the `Filter`. The store has no index on `cliente_id`. Its only indexes are the ones PostgreSQL creates on its own: one for each primary key, like `pedido_pkey` for `id`, and one for each `UNIQUE`, like `cliente_email_key` for the email. With seven orders, reading them all costs nothing.

### Step 2. If the store had 30,000 orders: the plan without an index {fuera}

To see the difference you need many rows. `pedido_grande` is a table for this topic, not the store's: 30,000 made-up orders, 100 per customer. `generate_series(1, 30000)` gives the numbers 1 to 30,000, one per row, and each column is computed from that number, `g`; `%` is the remainder of a division. `ANALYZE` collects statistics about the table (how many rows it has and how its values are spread), which PostgreSQL uses to choose the plan; it normally does this on its own, every so often.

```sql
CREATE TABLE pedido_grande AS
SELECT g AS id,
       (g - 1) / 100 + 1 AS cliente_id,          -- 100 orders per customer
       CASE WHEN g % 10 = 0 THEN 'pendiente'
            ELSE 'pagado' END AS estado,          -- 1 in 10 is pending
       '2026-01-01 00:00+00'::timestamptz
         + g * interval '5 minutes' AS creado_en  -- one every 5 minutes
FROM generate_series(1, 30000) AS g;
ANALYZE pedido_grande;
```

```text
SELECT 30000
ANALYZE
```

Now the plan, with `ANALYZE` inside `EXPLAIN`, which means something else: it actually runs the query and adds what happened. `TIMING OFF` and `SUMMARY OFF` remove the times, which change on every run.

```sql
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, estado FROM pedido_grande WHERE cliente_id = 3;
```

```text
                     QUERY PLAN
-----------------------------------------------------
 Seq Scan on pedido_grande (actual rows=100 loops=1)
   Filter: (cliente_id = 3)
   Rows Removed by Filter: 29900
(3 rows)
```

`actual rows=100` is the rows it returned, and `Rows Removed by Filter: 29900`, the ones it read for nothing.

### Step 3. With 30,000 orders: `CREATE INDEX` changes the plan {fuera}

`CREATE INDEX` creates an index with the name you give it, on the column you filter by:

```sql
CREATE INDEX idx_cliente ON pedido_grande (cliente_id);
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, estado FROM pedido_grande WHERE cliente_id = 3;
```

```text
CREATE INDEX
                               QUERY PLAN
-------------------------------------------------------------------------
 Index Scan using idx_cliente on pedido_grande (actual rows=100 loops=1)
   Index Cond: (cliente_id = 3)
(2 rows)
```

`Index Scan` is an **index scan**: PostgreSQL looks up the 3 in the index and goes straight to those 100 rows, without reading the other 29,900. By default, an index is a **B-tree**: a tree that stores the column's values in order, each with the location of its row. The price is space: `pg_relation_size` gives how much disk a table or an index takes, and `pg_size_pretty` writes it in kB.

```sql
SELECT pg_size_pretty(pg_relation_size('pedido_grande')) AS tabla,
       pg_size_pretty(pg_relation_size('idx_cliente')) AS indice;
```

```text
  tabla  | indice
---------+--------
 2048 kB | 216 kB
(1 row)
```

And slower writes: every `INSERT`, `UPDATE` or `DELETE` also updates the index.

### Step 4. With many rows: when the index isn't used {fuera}

An index existing doesn't mean PostgreSQL uses it. First case, a column with few distinct values: an index on `estado`, which only has two.

```sql
CREATE INDEX idx_estado ON pedido_grande (estado);
EXPLAIN (COSTS OFF)
SELECT id FROM pedido_grande WHERE estado = 'pagado';   -- 9 out of 10
```

```text
CREATE INDEX
             QUERY PLAN
-------------------------------------
 Seq Scan on pedido_grande
   Filter: (estado = 'pagado'::text)
(2 rows)
```

The query keeps 90% of the rows, and it's cheaper for PostgreSQL to read the whole table than to jump from the index to every row (`::text` is the type PostgreSQL gave to the text). With `'pendiente'`, the 10%, it does use it. Second case, a function on the column. `cliente_grande` is another table for this topic: 30,000 made-up customers, with an index on `email`, like the one `UNIQUE` creates in the store.

```sql
CREATE TABLE cliente_grande AS          -- 30,000 made-up customers
SELECT g AS id, 'cliente' || g || '@example.com' AS email
FROM generate_series(1, 30000) AS g;
CREATE INDEX idx_email ON cliente_grande (email);
ANALYZE cliente_grande;
EXPLAIN (COSTS OFF)
SELECT id FROM cliente_grande
WHERE LOWER(email) = 'cliente7@example.com';   -- the index is on email
```

```text
SELECT 30000
CREATE INDEX
ANALYZE
                       QUERY PLAN
---------------------------------------------------------
 Seq Scan on cliente_grande
   Filter: (lower(email) = 'cliente7@example.com'::text)
(2 rows)
```

The index stores `email` as it is, and the query looks for `LOWER(email)`, the email in lowercase: to PostgreSQL that's a different value, which the index doesn't have. An **expression index** fixes it, by storing exactly the result of `LOWER(email)`:

```sql
CREATE INDEX idx_email_lower ON cliente_grande (LOWER(email));
ANALYZE cliente_grande;                 -- statistics for the expression
EXPLAIN (COSTS OFF)
SELECT id FROM cliente_grande
WHERE LOWER(email) = 'cliente7@example.com';   -- the same thing it indexes
DROP TABLE cliente_grande;              -- the topic's table isn't needed
```

```text
CREATE INDEX
ANALYZE
                         QUERY PLAN
-------------------------------------------------------------
 Index Scan using idx_email_lower on cliente_grande
   Index Cond: (lower(email) = 'cliente7@example.com'::text)
(2 rows)

DROP TABLE
```

An expression index costs a bit more on every write, because it computes the expression for each new row. In short, an index helps when the query keeps few rows out of many and filters on the same thing the index stores; on small tables, or tables written to much more than they're read, it usually isn't worth it.

### Step 5. With 30,000 orders: the composite index works from the left {fuera}

A **composite index** sorts by several columns: first by `cliente_id` and, within each customer, by `creado_en`, like a phone book sorted by last name and then by first name. `DROP INDEX` deletes the two earlier indexes, so they don't get in the way:

```sql
DROP INDEX idx_cliente, idx_estado;
CREATE INDEX idx_cliente_fecha ON pedido_grande (cliente_id, creado_en);
EXPLAIN (COSTS OFF)                  -- the last 3 orders of customer 3
SELECT id FROM pedido_grande
WHERE cliente_id = 3 ORDER BY creado_en DESC LIMIT 3;
```

```text
DROP INDEX
CREATE INDEX
                             QUERY PLAN
--------------------------------------------------------------------
 Limit
   ->  Index Scan Backward using idx_cliente_fecha on pedido_grande
         Index Cond: (cliente_id = 3)
(3 rows)
```

It goes straight to customer 3 and, since inside the index their orders are already sorted by date, there's no sorting step: it reads them backwards (`Backward`), from newest to oldest, and stops at 3. With an index on `cliente_id` alone, the plan would have an extra `Sort`. But without `cliente_id` in the filter, the index doesn't work well:

```sql
EXPLAIN (COSTS OFF)                  -- without cliente_id
SELECT id FROM pedido_grande WHERE creado_en = '2026-01-02 00:00+00';
DROP TABLE pedido_grande;            -- the topic's table isn't needed anymore
```

```text
                                 QUERY PLAN
----------------------------------------------------------------------------
 Seq Scan on pedido_grande
   Filter: (creado_en = '2026-01-02 00:00:00+00'::timestamp with time zone)
(2 rows)

DROP TABLE
```

The dates are sorted within each customer, not across the whole index: it would have to be scanned whole, and PostgreSQL prefers to read the table. This is the **leftmost prefix rule**: a composite index is used starting from its first column. This one works for filtering by `cliente_id`, or by `cliente_id` and `creado_en` together (with `AND`), but not by `creado_en` alone. PostgreSQL 18 added a way to use it in more cases without that first column (*skip scan*); this track uses PostgreSQL 17.

## bad

```python
# app/clientes/service.py, if it searched the email ignoring case
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    consulta = select(Cliente).where(
        func.lower(Cliente.email) == email.lower())   # lower(email) in SQL
    return session.exec(consulta).first()
```

`func.lower` makes SQLModel send `WHERE lower(cliente.email) = …`, and the index `UNIQUE` created on `email` doesn't help, as in step 4. With four customers you don't notice; with many, every search scans the whole table.

## good

```python
# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

It's the store's search: it compares the column as it is, and PostgreSQL can use the `cliente_email_key` index. If you needed to search ignoring case, the way out would be an expression index on `LOWER(email)`, as in step 4.

## bridge:typescript

Searching without an index is an `array.find`: it walks the array until it finds what you're looking for. An index is like a `Map` from the column to its rows: it goes straight to the key, but it has to be kept up to date on every `push`. The database keeps it up to date on its own on every write, and that has a cost. The difference that confuses people most: you use your `Map` every time you query it; the index, PostgreSQL only uses when the plan comes out cheaper.

## interview

An index is a separate structure, normally a B-tree, that lets you reach rows without scanning the whole table. It speeds up `WHERE`, `JOIN` and `ORDER BY` on large tables with very varied values, but it takes space and makes writes slower, because every `INSERT`, `UPDATE` or `DELETE` also updates it. It doesn't help if the query keeps almost the whole table, on small tables, or if I wrap the column in a function, except with an expression index. In a composite index the order matters: it's used starting from the leftmost column. I don't index by intuition: I look at the plan with `EXPLAIN`, or with `EXPLAIN ANALYZE` to see what really happened, and in PostgreSQL I create indexes on the foreign keys I use in `JOIN`, because they aren't created on their own.

## myths

- **"`EXPLAIN` already tells you how long the query takes."** `EXPLAIN` only plans: it runs nothing, and its numbers are estimates. `EXPLAIN ANALYZE` does run the query and measures it; so, with an `INSERT`, `UPDATE` or `DELETE`, the change really happens. The PostgreSQL documentation recommends doing it inside a [[transaccion]], between `BEGIN` and `ROLLBACK`, if you don't want it to stay.
- **"PostgreSQL creates an index for every foreign key."** It only creates them for the primary key and for each `UNIQUE`. `pedido.cliente_id` is a foreign key and has no index (step 1): if you filter or `JOIN` on it in a large table, you create the index yourself.
- **"The more indexes, the faster."** Every index takes space and PostgreSQL updates it on every write to the table: more indexes, slower writes. And an index the plan never uses, like `idx_estado` for `'pagado'`, only costs; the PostgreSQL documentation advises dropping the ones that are barely used.

## engines

- **Other index types in PostgreSQL.** Besides B-tree: Hash, only for comparing by equality; GIN, for values with several parts, like arrays; GiST, a base on which indexes for other kinds of search are built, like nearest-neighbor search; and BRIN, for columns whose values go hand in hand with the order in which the rows are stored. GIN is also used to search inside a `JSONB` column: which rows have a key, or a key with a value.
- **Partial indexes and `CONCURRENTLY`.** PostgreSQL supports partial indexes, on only the rows that meet a condition (for example, `WHERE estado = 'pendiente'`). And `CREATE INDEX CONCURRENTLY` creates an index without blocking writes to the table, which a normal `CREATE INDEX` blocks until it finishes.
- **The table sorted by the primary key.** In MySQL (InnoDB) and in SQL Server, the primary key is usually a *clustered* index: the rows are stored sorted by it. In PostgreSQL, the table is stored apart from its indexes and without that order; `CLUSTER` sorts it once, but later changes no longer follow the order.

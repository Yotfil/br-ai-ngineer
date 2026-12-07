---
title: Migrations with Alembic
short: Migrations with Alembic
summary: "A migration is a file that changes the tables and can undo itself. Alembic generates them from your models and applies the missing ones."
concepts:
  alembic:
    name: Alembic
    aliases:
      - migraciones
      - migrations
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: What does `alembic revision --autogenerate` do?
        options:
          - Applies the migrations
          - Compares your models with the current schema and generates a script to review
          - Drops and recreates the tables
          - Generates the models from the DB
        answer: 1
        why: "It compares the tables your models declare (`target_metadata`) with the ones the database has and writes a file with the differences in `versions/`. It does not change any table: `upgrade` does that. And the file is reviewed first, because it does not detect everything."
---

## definition

A **migration** is a Python file that describes a change to the database tables, such as creating a table or adding a column, and how to undo it. **Alembic** is the migration tool of the SQLAlchemy project: it stores the migrations in order, knows which one has already been applied in each database, and applies the missing ones.

The set of tables and columns of a database is called its **schema**. With migrations, the schema changes the same way on your machine, on your teammates' and in production.

## analogy

The renovation log of a shop. Each renovation has its numbered sheet (a migration), which says what was done and how to undo it. At the door there is a plaque with the number of the last renovation done (the `alembic_version` table): whoever arrives reads it and knows which sheets are left to carry out (`alembic upgrade head`).

## problem

Without migrations, changing a table means going into each database and writing the change by hand, and sooner or later the production one ends up different from yours. `create_all` does not help: it only creates the tables that are missing and does not change the ones that already exist ([[orm-y-sesiones]]).

## code:example

### Step 1. Alembic creates its folder in the project

From the `tienda-api/` folder:

```bash
uv add alembic                   # adds Alembic to the project
uv run alembic init migrations   # creates alembic.ini and the migrations/ folder
```

`alembic init` leaves these files:

```text
tienda-api/
├── alembic.ini          # Alembic's configuration
└── migrations/
    ├── env.py           # the program that connects Alembic with the store
    ├── script.py.mako   # the template for each new migration
    └── versions/        # each migration goes here, one file per change
```

### Step 2. `env.py` tells Alembic which tables the store has and where the database is

`target_metadata` is the tables Alembic compares the database with; with SQLModel it is `SQLModel.metadata`, the same registry that `create_all` uses. That registry only knows the tables whose classes have already been defined, so `env.py` imports each models file. `alembic.ini` has a `sqlalchemy.url` line for the database address, but the store does not write it there: that file goes into the repository, and the address carries the password.

```python
# migrations/env.py (the lines that are added; the rest was written by alembic init)
from sqlmodel import SQLModel

import app.clientes.models          # importing each models file registers its tables
import app.pagos.models
import app.pedidos.models
import app.productos.models
from app.core.config import settings   # taken for granted: the store's configuration

config = context.config             # was already there: the configuration from alembic.ini
config.set_main_option("sqlalchemy.url", settings.database_url)   # the address, from .env
target_metadata = SQLModel.metadata   # it used to say None: the tables Alembic compares
```

`set_main_option` replaces the value of `sqlalchemy.url` from `alembic.ini` with `settings.database_url`, which comes from the `.env` file.

### Step 3. The migration template needs `import sqlmodel`

Alembic writes SQLModel's text columns with a type of SQLModel's own, `sqlmodel.sql.sqltypes.AutoString()`, but it does not add `import sqlmodel` to the file. Without that line, applying the migration fails with `NameError: name 'sqlmodel' is not defined`. `script.py.mako` is the template Alembic uses to create each new migration: if the import goes there, all of them carry it.

```python
# migrations/script.py.mako (the imports)
from alembic import op
import sqlalchemy as sa
import sqlmodel               # added: the generated migrations use SQLModel types
```

### Step 4. `--autogenerate` writes the migration; you review it

`alembic revision` creates a new migration, and `-m` gives it a message. With `--autogenerate`, Alembic compares `target_metadata` with the database schema and writes the differences into the file. Here the database is empty, so the difference is the five tables.

```bash
uv run alembic revision --autogenerate -m "crear las tablas"
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'cliente'
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'producto'
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'pedido'
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'lineapedido'
# INFO  [alembic.autogenerate.compare.tables] Detected added table 'pago'
```

Alembic also writes a few lines about the database it connects to, and the name of the new file: `migrations/versions/85a13cffb220_crear_las_tablas.py`. The number is the migration's identifier; Alembic generates it at random, so in your project it will be a different one.

```python
# migrations/versions/85a13cffb220_crear_las_tablas.py (a fragment)
revision: str = '85a13cffb220'                          # this migration's identifier
down_revision: Union[str, Sequence[str], None] = None   # the previous one: this is the first

def upgrade() -> None:                      # what it does when applied
    op.create_table('cliente',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('nombre', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.Column('email', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.Column('password_hash', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('email')            # Cliente's unique email
    )
```

`upgrade` creates the tables; the other four follow `cliente` in the same file. `down_revision` is the migration that comes before: that is how Alembic knows in which order to apply them. `downgrade` does the opposite of `upgrade`:

```python
def downgrade() -> None:                    # what it does when undone
    op.drop_table('pago')                   # the reverse of upgrade: the ones that point to others, first
    op.drop_table('lineapedido')
    op.drop_table('pedido')
    op.drop_table('producto')
    op.drop_table('cliente')
```

Alembic's documentation says to review and correct every generated migration by hand, because it does not detect everything. That is why the file carries a comment asking for it to be adjusted (*please adjust!*).

### Step 5. In the project: applying the migration and undoing it

`upgrade head` applies the missing migrations, up to `head`, the most recent one. Alembic records in a table of its own, `alembic_version`, which migration the database is at: that is how it knows which ones are missing. `current` shows it, `downgrade -1` undoes the last one, and `alembic history` lists them all.

```bash
uv run alembic upgrade head      # applies the missing ones, up to the most recent
# INFO  [alembic.runtime.migration] Running upgrade  -> 85a13cffb220, crear las tablas
uv run alembic current           # which migration the database is at
# 85a13cffb220 (head)
uv run alembic downgrade -1      # undoes the last one: runs its downgrade()
# INFO  [alembic.runtime.migration] Running downgrade 85a13cffb220 -> , crear las tablas
```

It is run from `tienda-api/`, against the database at `settings.database_url`. Each of the store's databases, yours or the production one, is brought up to date with the same `upgrade head`, because each one keeps in `alembic_version` where it left off.

## bad

```python
# migrations/env.py
from sqlmodel import SQLModel

from app.core.config import settings

config = context.config
config.set_main_option("sqlalchemy.url", settings.database_url)
target_metadata = SQLModel.metadata   # without importing the models, it knows no table
```

`env.py` does not import the models files, so `SQLModel.metadata` is empty. With an empty database, `--autogenerate` writes a migration that does nothing; with the tables already created, it writes one that drops them all (`op.drop_table`).

## good

```python
# migrations/env.py
from sqlmodel import SQLModel

import app.clientes.models          # each import registers the tables of that file
import app.pagos.models
import app.pedidos.models
import app.productos.models
from app.core.config import settings

config = context.config
config.set_main_option("sqlalchemy.url", settings.database_url)
target_metadata = SQLModel.metadata   # now it knows the five tables
```

With the four imports, `SQLModel.metadata` has the store's five tables, and `--autogenerate` only writes what really changed.

## bridge:typescript

Alembic plays the role of TypeORM's or Prisma's migrations: files, in order, that change the database tables. The difference that confuses most: TypeORM defines a migration as a file with SQL queries, and in Alembic the migration is Python, with calls like `op.create_table`.

## interview

I create and change the tables with Alembic migrations, not with `create_all`. In `env.py` I import the models, use `SQLModel.metadata` as `target_metadata` and take the address from the configuration, so as not to leave the password in `alembic.ini`. I generate each migration with `--autogenerate` and review it before applying it, because it does not detect everything: a rename comes out as a drop and a create. I apply it with `upgrade head` in each database, and Alembic knows from the `alembic_version` table which ones each one is missing; `downgrade` undoes it.

## myths

- **"`--autogenerate` detects any change."** It does not detect renames. If you rename a column, Alembic writes it as dropping one column and creating another, and when it is applied the data in that column is lost. Alembic's documentation says to review every generated migration and turn those cases by hand into a rename.
- **"`alembic revision --autogenerate` already changes the database."** It only writes the file in `versions/`. The tables do not change until `alembic upgrade`, and that is why there is time to review the file first.
- **"`downgrade` undoes the change without losing anything."** It undoes the schema, not the data. The store migration's `downgrade` drops the five tables (`op.drop_table`), along with all the customers and orders they held.

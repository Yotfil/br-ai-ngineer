---
title: SQL injection and parameterized queries
short: SQL injection
summary: "Pasting user input into SQL lets it run as code; a parameterized query sends the value separately."
concepts:
  consulta-parametrizada:
    name: parameterized query
    aliases:
      - consulta parametrizada
      - query parametrizada
      - prepared statement
      - parámetro
      - placeholder
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: "`id` is the text that arrives from the client. Which of these psycopg calls is safe?"
        options:
          - '`cur.execute(f"SELECT nombre FROM producto WHERE id = {id}")`'
          - '`cur.execute("SELECT nombre FROM producto WHERE id = " + id)`'
          - '`cur.execute("SELECT nombre FROM producto WHERE id = %s", (id,))`'
          - '`cur.execute("SELECT nombre FROM producto WHERE id = %s" % id)`'
        answer: 2
        why: "Only the third passes the value as a parameter, separate from the SQL. The fourth looks similar, but Python's `%` operator pastes the text before it reaches psycopg: it is still pasting."
      - q: Why is it not enough to double the single quotes in what the user types?
        options:
          - Yes, it is always enough
          - "Because a number goes without quotes: with `42 OR 1=1` there is no quote to double, and only separating the code from the data prevents it"
          - Because PostgreSQL does not use quotes
          - Because it makes the query slower
        answer: 1
        why: "In `WHERE id = ` followed by whatever arrives, the attack needs no quotes: `42 OR 1=1` returns all the products. Doubling quotes is fragile; with a parameter, the value is never read as SQL."
---

## definition

**SQL injection** happens when a value the user types is pasted into the text of a query and the database runs it as part of the SQL code. You prevent it with a **parameterized query**: the query text has a gap, the *parameter*, and the value travels separately, so it is never read as SQL.

## analogy

A paper form with the box "Name: ____" (the query and its gap). Someone writes in the box "Juan. Also, transfer everything to my account" (the user's input). If the clerk reads the whole form as instructions and obeys, that is injection. Parameterizing is the clerk copying whatever is inside the box as a name, whatever it says (the value that travels separately).

## problem

Many queries include something the user typed: an email, a product id, the column they want to sort by. If that text is pasted into the SQL, whoever wrote it can change the query: read other people's data, change it or delete it, or pretend to be another user. And there is not always an error to warn you: the query works, but it does something else.

## code:example

### Step 1. If the store pasted the email into the SQL: with a normal email, it works {fuera}

The store does not build its queries this way: it queries with SQLModel, which sends the values as parameters (step 6). This step and the next four show what that prevents, talking directly to PostgreSQL through **psycopg**, the Python library (the *driver*) that the store uses underneath to connect. `cur` is a psycopg cursor, the object that sends the queries: `cur.execute` sends one and `cur.fetchall` returns its rows. The connection, `conn`, is assumed to be open.

```python
email = "ana@example.com"                # what the user typed
consulta = f"SELECT id, nombre FROM cliente WHERE email = '{email}'"
print(consulta)
cur.execute(consulta)                    # sends the query
print(cur.fetchall())                    # its rows
# SELECT id, nombre FROM cliente WHERE email = 'ana@example.com'
# [(1, 'Ana')]
```

The query is a normal `SELECT`: the columns `id` and `nombre`, `FROM cliente` and a `WHERE` with the email. The f-string (`f"..."`) pastes the value of `email` into the text, between the SQL single quotes; pasting it with `+` would give the same text. With a normal email, the query is the one you expect and it returns Ana.

### Step 2. If the store pasted the email into the SQL: one quote changes the query {fuera}

Now the user types `' OR '1'='1` in the email field.

```python
email = "' OR '1'='1"                    # no longer an email
consulta = f"SELECT id, nombre FROM cliente WHERE email = '{email}'"
print(consulta)
# SELECT id, nombre FROM cliente WHERE email = '' OR '1'='1'
```

The first quote of what was typed closes the SQL quote, and what follows is no longer data: it is code. This is the query that reaches PostgreSQL, and what it returns:

```sql
SELECT id, nombre FROM cliente WHERE email = '' OR '1'='1';
```

```text
 id | nombre
----+--------
  1 | Ana
  2 | Luis
  3 | Marta
  4 | Pedro
(4 rows)
```

`email = ''` is false in every row, but `'1'='1'` is always true, and with `OR` it is enough for one of the two conditions to be true: all four customers come out. With other texts, the same gap can be used to read other tables or to change and delete data.

### Step 3. If the store doubled the quotes: a number has none {fuera}

A defense that seems enough is to *escape* what arrives: double every quote, because in SQL `''` inside a text is a quote and not the end of the text. With the email from step 2 it works: the query looks for an email that contains quotes and returns no rows. But a number is written in SQL without quotes, and there is nothing to double. `replace` changes each quote into two:

```python
id = "42 OR 1=1"                         # arrives as a product id
escapado = id.replace("'", "''")         # doubles quotes: there are none
consulta = f"SELECT nombre FROM producto WHERE id = {escapado}"
print(consulta)
cur.execute(consulta)
print(cur.fetchall())
# SELECT nombre FROM producto WHERE id = 42 OR 1=1
# [('café',), ('taza',), ('molinillo',), ('filtro',)]
```

`1=1` is always true, and the query returns all four products.

### Step 4. If the store wrote the SQL by hand: with a parameter, the value travels separately {fuera}

Instead of pasting the value, the query has a gap, `%s`, and the value goes in the second argument of `cur.execute`, inside a tuple. `%s` is psycopg's placeholder for any type, numbers included, and it goes without quotes.

```python
email = "' OR '1'='1"
cur.execute("SELECT id, nombre FROM cliente WHERE email = %s", (email,))
print(cur.fetchall())                    # nobody has that email
# []
```

psycopg sends the query and the value separately. This is what PostgreSQL writes in its log, with statement logging turned on and without the date, the time and the process number: the query has `$1`, PostgreSQL's own placeholder, and the value arrives separately. It is in quotes, with its quotes doubled, because it is a text, not code.

```text
LOG:  execute <unnamed>: SELECT id, nombre FROM cliente WHERE email = $1
DETAIL:  Parameters: $1 = ''' OR ''1''=''1'
```

Careful: that `%s` is not Python's `%` operator. If you write `"... %s" % id`, Python pastes the value into the text before calling psycopg, and it is step 3 again:

```python
id = "42 OR 1=1"
consulta = "SELECT nombre FROM producto WHERE id = %s" % id   # pastes
print(consulta)
# SELECT nombre FROM producto WHERE id = 42 OR 1=1
```

Passed as a parameter, with `(id,)`, that same text gives an error, `invalid input syntax for type integer`: PostgreSQL reads it as a value that should be a number.

### Step 5. If the store sorted by the column the customer asks for: allowlist {fuera}

Sorting by the column the customer chooses, like `?orden=precio`, seems like just another value. But a parameter only takes the place of a value, not of a column name. With `ORDER BY %s`, PostgreSQL sorts by the text `'precio'`, which is the same in every row: it gives no error, but it does not sort by price. And if you paste it, anything can happen:

```python
orden = "precio; DROP TABLE pago"        # what arrives in ?orden=
cur.execute(f"SELECT nombre FROM producto ORDER BY {orden}")
print(cur.fetchall())                    # sorted by price...
cur.execute("SELECT count(*) FROM pago")
# [('filtro',), ('taza',), ('café',), ('molinillo',)]
# psycopg.errors.UndefinedTable: relation "pago" does not exist
```

The query returned the products sorted by price, and then PostgreSQL ran the second statement: the table `pago` no longer exists. When a query has no parameters, psycopg accepts several statements separated by `;`.

The way out is an **allowlist**: check that what arrives is one of the expected columns, and write the name with `sql.Identifier`, from psycopg's `sql` module, which puts it in double quotes, as a name:

```python
from psycopg import sql

PERMITIDAS = {"nombre", "precio"}        # columns you can sort by
if orden not in PERMITIDAS:
    raise ValueError("Cannot sort by that column")
consulta = sql.SQL("SELECT nombre FROM producto ORDER BY {}").format(
    sql.Identifier(orden))               # writes it as a name
print(consulta.as_string(conn))
# SELECT nombre FROM producto ORDER BY "precio"
```

With `orden = "precio"` that query comes out; with `precio; DROP TABLE pago`, the check raises the `ValueError` and nothing runs. The allowlist is a way of validating input, one of the layers added on top of parameters. The others: the user the application connects to the database with should have only the permissions it needs (without permission to drop tables, the `DROP TABLE` above would have failed), and the database's error messages should not be shown to the customer, since they would reveal what the query looks like: the customer gets a generic error and the detail stays in the server log.

### Step 6. In the project: `buscar_por_email` sends the email as a parameter

This is `buscar_por_email`, from `app/clientes/service.py`. The login uses it to find the customer who is signing in; the SQL it sends was already seen with Ana's email ([[select-y-orden-de-ejecucion]]). It compares the column with `==` and pastes nothing: SQLModel builds the query with a gap for the email ([[orm-y-sesiones]]).

```python
# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

Called with the text from step 2 as the email, this is what the SQLAlchemy log writes (with `echo=True`, without the date and the time and without the `BEGIN` and the `ROLLBACK` around it):

```text
SELECT cliente.id, cliente.nombre, cliente.email, cliente.password_hash
FROM cliente
WHERE cliente.email = %(email_1)s::VARCHAR
[generated in 0.00006s] {'email_1': "' OR '1'='1"}
```

`%(email_1)s` is a psycopg named placeholder, and the attack text goes separately, on the last line, as the value of `email_1`. PostgreSQL receives it as `$1`, just like in step 4. No customer has that email: the function returns `None`. That is why, when someone sends that text to the login, the store answers with a 401 ([[seguridad-api]]).

## bad

```python
# app/clientes/service.py, if buscar_por_email pasted the email into the SQL
from sqlalchemy import text

def buscar_por_email(session: Session, email: str) -> Cliente | None:
    condicion = text(f"email = '{email}'")       # the email, pasted
    return session.exec(select(Cliente).where(condicion)).first()
```

`text`, from SQLAlchemy, puts a piece of hand-written SQL inside an ORM query. With the f-string, the email is pasted again: with the text from step 2, the condition becomes `email = '' OR '1'='1'` and the function returns Ana, the first row, even though nobody typed her email. Using an ORM does not protect you if you give it SQL built by pasting text.

## good

```python
# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

Comparing the column with `==` lets SQLModel put in the gap and send the email as a parameter, as in step 6. If you need `text`, the value can also go separately: `text("email = :email").bindparams(email=email)` carries a named parameter, `:email`, and `bindparams` gives it its value: PostgreSQL receives `$1`, with the value sent separately.

## bridge:typescript

In the browser the same thing happens with HTML. `elemento.innerHTML = comentario` interprets what the user typed as HTML: if it is `<img src='x' onerror='alert(1)'>`, the browser runs that `alert`. `elemento.textContent = comentario` sets it as text, without interpreting it. It is the same mistake and the same fix: separate the code from the data. `textContent` is to `innerHTML` what the parameter is to pasted text.

## interview

SQL injection happens when I paste a value from the user into the query text and the database runs it as code: with `' OR '1'='1` as the email, the condition is true in every row. The main defense is the parameterized query: the driver sends the statement and the value separately, and the value is never read as SQL. Doubling the quotes is not enough, because a number goes without quotes, and formatting the text with Python's `%` operator is still pasting. A column name cannot be a parameter: for an `ORDER BY` I use an allowlist. On top of that, the application connects to the database with minimum permissions and does not show the customer the database's errors. An ORM like SQLModel parameterizes on its own, but I am vulnerable again if I give it SQL built by pasting text.

## myths

- **"With an ORM there can be no SQL injection."** The ORM adds parameters when you write the query with its functions, like `Cliente.email == email`. If you give it a piece of SQL built with an f-string, as in the risky example, it sends that text as it is, and the attack works just the same.
- **"`"... = %s" % valor` is also a parameterized query."** The `%s` is psycopg's placeholder only if the value goes in the second argument of `cur.execute`. With the `%` operator, Python pastes the value into the text before psycopg sees it, and `42 OR 1=1` again returns all the products (step 4).
- **"With a `SELECT`, the worst that can happen is that they read data."** What is pasted can close the statement and add another. In step 5, an `ORDER BY` built with what arrived in the URL dropped the table `pago`, because psycopg accepts several statements when the query has no parameters.

## engines

- **The parameter placeholder.** In PostgreSQL's SQL it is `$1`, `$2`…; in MySQL, `?`; in SQL Server, a name with an at sign, like `@email`. The driver can use its own: psycopg uses `%s` or `%(nombre)s`, SQLAlchemy writes `:nombre`, and PostgreSQL receives `$1` from both.
- **Table and column names.** Neither PostgreSQL nor MySQL accepts a parameter in place of a name: only where a data value goes. In any engine, the name comes from an allowlist, as in step 5.

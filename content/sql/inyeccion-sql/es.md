---
title: Inyección SQL y consultas parametrizadas
short: Inyección SQL
summary: "Pegar un dato del usuario en el SQL deja que se ejecute como código; una consulta parametrizada envía el valor aparte."
concepts:
  consulta-parametrizada:
    name: consulta parametrizada
    aliases:
      - parameterized query
      - query parametrizada
      - prepared statement
      - parámetro
      - placeholder
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: "`id` es el texto que llega del cliente. ¿Cuál de estas llamadas de psycopg es segura?"
        options:
          - '`cur.execute(f"SELECT nombre FROM producto WHERE id = {id}")`'
          - '`cur.execute("SELECT nombre FROM producto WHERE id = " + id)`'
          - '`cur.execute("SELECT nombre FROM producto WHERE id = %s", (id,))`'
          - '`cur.execute("SELECT nombre FROM producto WHERE id = %s" % id)`'
        answer: 2
        why: "Solo la tercera pasa el valor como parámetro, aparte del SQL. La cuarta se parece, pero el operador `%` de Python pega el texto antes de llegar a psycopg: sigue siendo pegar."
      - q: ¿Por qué no basta con duplicar las comillas simples de lo que escribe el usuario?
        options:
          - Sí basta, siempre
          - "Porque un número va sin comillas: con `42 OR 1=1` no hay ninguna que duplicar, y solo separar el código de los datos lo evita"
          - Porque PostgreSQL no usa comillas
          - Porque hace más lenta la consulta
        answer: 1
        why: "En `WHERE id = ` seguido de lo que llega, el ataque no necesita comillas: `42 OR 1=1` devuelve todos los productos. Duplicar comillas es frágil; con un parámetro, el valor nunca se lee como SQL."
---

## definition

La **inyección SQL** ocurre cuando un dato que escribe el usuario se pega dentro del texto de una consulta y la base de datos lo ejecuta como parte del código SQL. Se evita con una **consulta parametrizada**: el texto de la consulta lleva un hueco, el *parámetro*, y el valor viaja aparte, así que nunca se lee como SQL.

## analogy

Un formulario en papel con la casilla "Nombre: ____" (la consulta y su hueco). Alguien escribe en la casilla "Juan. Además, transfiera todo a mi cuenta" (el dato del usuario). Si el empleado lee el formulario entero como instrucciones y obedece, eso es la inyección. Parametrizar es que el empleado copie lo que hay dentro de la casilla como un nombre, diga lo que diga (el valor que viaja aparte).

## problem

Muchas consultas llevan algo que escribió el usuario: un email, el id de un producto, la columna por la que quiere ordenar. Si ese texto se pega dentro del SQL, quien lo escribe puede cambiar la consulta: leer datos de otros, cambiarlos o borrarlos, o hacerse pasar por otro usuario. Y no siempre hay un error que avise: la consulta funciona, pero hace otra cosa.

## code:example

### Paso 1. Si la tienda pegara el email en el SQL: con un email normal, funciona {fuera}

La tienda no arma así sus consultas: consulta con SQLModel, que envía los valores como parámetros (paso 6). Este paso y los cuatro siguientes muestran lo que evita, hablando directamente con PostgreSQL mediante **psycopg**, la librería de Python (el *driver*) que la tienda usa por debajo para conectarse. `cur` es un cursor de psycopg, el objeto que envía las consultas: `cur.execute` envía una y `cur.fetchall` devuelve sus filas. La conexión, `conn`, se da por abierta.

```python
email = "ana@example.com"                # lo que escribió el usuario
consulta = f"SELECT id, nombre FROM cliente WHERE email = '{email}'"
print(consulta)
cur.execute(consulta)                    # envía la consulta
print(cur.fetchall())                    # sus filas
# SELECT id, nombre FROM cliente WHERE email = 'ana@example.com'
# [(1, 'Ana')]
```

La consulta es un `SELECT` normal: las columnas `id` y `nombre`, `FROM cliente` y un `WHERE` con el email. El f-string (`f"..."`) pega el valor de `email` dentro del texto, entre las comillas simples del SQL; pegarlo con `+` daría el mismo texto. Con un email normal, la consulta es la que esperas y devuelve a Ana.

### Paso 2. Si la tienda pegara el email en el SQL: una comilla cambia la consulta {fuera}

Ahora el usuario escribe `' OR '1'='1` en el campo del email.

```python
email = "' OR '1'='1"                    # ya no es un email
consulta = f"SELECT id, nombre FROM cliente WHERE email = '{email}'"
print(consulta)
# SELECT id, nombre FROM cliente WHERE email = '' OR '1'='1'
```

La primera comilla de lo que escribió cierra la comilla del SQL, y lo que sigue ya no es un dato: es código. Esta es la consulta que llega a PostgreSQL, y lo que devuelve:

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

`email = ''` es falso en todas las filas, pero `'1'='1'` es siempre cierto, y con `OR` basta con que una de las dos condiciones lo sea: salen los cuatro clientes. Con otros textos, el mismo hueco sirve para leer otras tablas o para cambiar y borrar datos.

### Paso 3. Si la tienda duplicara las comillas: un número no lleva ninguna {fuera}

Una defensa que parece suficiente es *escapar* lo que llega: duplicar cada comilla, porque en SQL `''` dentro de un texto es una comilla y no el final del texto. Con el email del paso 2 funciona: la consulta busca un email que contiene comillas y no devuelve ninguna fila. Pero un número se escribe en SQL sin comillas, y ahí no hay nada que duplicar. `replace` cambia cada comilla por dos:

```python
id = "42 OR 1=1"                         # llega como id de un producto
escapado = id.replace("'", "''")         # duplica las comillas: no hay
consulta = f"SELECT nombre FROM producto WHERE id = {escapado}"
print(consulta)
cur.execute(consulta)
print(cur.fetchall())
# SELECT nombre FROM producto WHERE id = 42 OR 1=1
# [('café',), ('taza',), ('molinillo',), ('filtro',)]
```

`1=1` es siempre cierto, y la consulta devuelve los cuatro productos.

### Paso 4. Si la tienda escribiera el SQL a mano: con un parámetro, el valor viaja aparte {fuera}

En lugar de pegar el valor, la consulta lleva un hueco, `%s`, y el valor va en el segundo argumento de `cur.execute`, dentro de una tupla. `%s` es el marcador de psycopg para cualquier tipo, también para un número, y va sin comillas.

```python
email = "' OR '1'='1"
cur.execute("SELECT id, nombre FROM cliente WHERE email = %s", (email,))
print(cur.fetchall())                    # nadie tiene ese email
# []
```

psycopg envía la consulta y el valor por separado. Esto es lo que anota PostgreSQL en su registro, con el registro de sentencias activado y sin la fecha, la hora ni el número de proceso: la consulta lleva `$1`, el marcador propio de PostgreSQL, y el valor llega aparte. Va entre comillas y con sus comillas duplicadas porque es un texto, no código.

```text
LOG:  execute <unnamed>: SELECT id, nombre FROM cliente WHERE email = $1
DETAIL:  Parameters: $1 = ''' OR ''1''=''1'
```

Ojo: ese `%s` no es el operador `%` de Python. Si escribes `"... %s" % id`, Python pega el valor en el texto antes de llamar a psycopg, y es otra vez el paso 3:

```python
id = "42 OR 1=1"
consulta = "SELECT nombre FROM producto WHERE id = %s" % id   # pega
print(consulta)
# SELECT nombre FROM producto WHERE id = 42 OR 1=1
```

Pasado como parámetro, con `(id,)`, ese mismo texto da un error, `invalid input syntax for type integer`: PostgreSQL lo lee como un dato que debería ser un número.

### Paso 5. Si la tienda ordenara por la columna que pide el cliente: lista de permitidos {fuera}

Ordenar por la columna que elige el cliente, como `?orden=precio`, parece otro valor más. Pero un parámetro solo ocupa el sitio de un dato, no el de un nombre de columna. Con `ORDER BY %s`, PostgreSQL ordena por el texto `'precio'`, que es igual en todas las filas: no da error, pero no ordena por precio. Y si se pega, pasa cualquier cosa:

```python
orden = "precio; DROP TABLE pago"        # lo que llega en ?orden=
cur.execute(f"SELECT nombre FROM producto ORDER BY {orden}")
print(cur.fetchall())                    # ordenados por precio...
cur.execute("SELECT count(*) FROM pago")
# [('filtro',), ('taza',), ('café',), ('molinillo',)]
# psycopg.errors.UndefinedTable: relation "pago" does not exist
```

La consulta devolvió los productos ordenados por precio, y después PostgreSQL ejecutó la segunda sentencia: la tabla `pago` ya no existe. Cuando una consulta no lleva parámetros, psycopg admite varias sentencias separadas por `;`.

La salida es una **lista de permitidos**: comprobar que lo que llega es una de las columnas previstas, y escribir el nombre con `sql.Identifier`, del módulo `sql` de psycopg, que lo pone entre comillas dobles, como un nombre:

```python
from psycopg import sql

PERMITIDAS = {"nombre", "precio"}        # por las que se puede ordenar
if orden not in PERMITIDAS:
    raise ValueError("No se puede ordenar por esa columna")
consulta = sql.SQL("SELECT nombre FROM producto ORDER BY {}").format(
    sql.Identifier(orden))               # lo escribe como un nombre
print(consulta.as_string(conn))
# SELECT nombre FROM producto ORDER BY "precio"
```

Con `orden = "precio"` sale esa consulta; con `precio; DROP TABLE pago`, la comprobación lanza el `ValueError` y no se ejecuta nada. La lista de permitidos es una forma de validar la entrada, una de las capas que se suman a los parámetros. Las otras: que el usuario con el que la aplicación entra en la base tenga solo los permisos que necesita (sin permiso para borrar tablas, el `DROP TABLE` de arriba habría fallado), y no mostrar al cliente los mensajes de error de la base, que le dirían cómo es la consulta: el cliente recibe un error genérico y el detalle se queda en el registro del servidor.

### Paso 6. En el proyecto: `buscar_por_email` envía el email como parámetro

Es `buscar_por_email`, de `app/clientes/service.py`. La usa el login para encontrar al cliente que entra; el SQL que envía ya se vio con el email de Ana ([[select-y-orden-de-ejecucion]]). Compara la columna con `==` y no pega nada: SQLModel arma la consulta con un hueco para el email ([[orm-y-sesiones]]).

```python
# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

Llamada con el texto del paso 2 como email, esto es lo que escribe el registro de SQLAlchemy (con `echo=True`, sin la fecha y la hora y sin el `BEGIN` y el `ROLLBACK` que la rodean):

```text
SELECT cliente.id, cliente.nombre, cliente.email, cliente.password_hash
FROM cliente
WHERE cliente.email = %(email_1)s::VARCHAR
[generated in 0.00006s] {'email_1': "' OR '1'='1"}
```

`%(email_1)s` es un marcador con nombre de psycopg, y el texto del ataque va aparte, en la última línea, como el valor de `email_1`. PostgreSQL lo recibe como `$1`, igual que en el paso 4. Ningún cliente tiene ese email: la función devuelve `None`. Por eso, cuando alguien envía ese texto al login, la tienda responde con un 401 ([[seguridad-api]]).

## bad

```python
# app/clientes/service.py, si buscar_por_email pegara el email en el SQL
from sqlalchemy import text

def buscar_por_email(session: Session, email: str) -> Cliente | None:
    condicion = text(f"email = '{email}'")       # el email, pegado
    return session.exec(select(Cliente).where(condicion)).first()
```

`text`, de SQLAlchemy, mete un trozo de SQL escrito a mano dentro de una consulta del ORM. Con el f-string, el email vuelve a ir pegado: con el texto del paso 2, la condición queda `email = '' OR '1'='1'` y la función devuelve a Ana, la primera fila, aunque nadie escribió su email. Usar un ORM no protege si se le pasa SQL armado pegando texto.

## good

```python
# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

Comparar la columna con `==` deja que SQLModel ponga el hueco y envíe el email como parámetro, como en el paso 6. Si hace falta `text`, el valor también puede ir aparte: `text("email = :email").bindparams(email=email)` lleva un parámetro con nombre, `:email`, y `bindparams` le da su valor: PostgreSQL recibe `$1`, con el valor por separado.

## bridge:typescript

En el navegador pasa lo mismo con el HTML. `elemento.innerHTML = comentario` interpreta como HTML lo que escribió el usuario: si es `<img src='x' onerror='alert(1)'>`, el navegador ejecuta ese `alert`. `elemento.textContent = comentario` lo pone como texto, sin interpretarlo. Es el mismo error y el mismo arreglo: separar el código de los datos. `textContent` es a `innerHTML` lo que el parámetro al texto pegado.

## interview

La inyección SQL ocurre cuando pego un dato del usuario dentro del texto de la consulta y la base lo ejecuta como código: con `' OR '1'='1` como email, la condición se cumple en todas las filas. La defensa principal es la consulta parametrizada: el driver envía la sentencia y el valor por separado, y el valor nunca se lee como SQL. Duplicar las comillas no basta, porque un número va sin comillas, y formatear el texto con el operador `%` de Python sigue siendo pegar. Un nombre de columna no puede ser un parámetro: para un `ORDER BY` uso una lista de permitidos. Además, la aplicación entra en la base con los permisos mínimos y no muestra al cliente los errores de la base. Un ORM como SQLModel parametriza solo, pero vuelvo a ser vulnerable si le paso SQL armado pegando texto.

## myths

- **"Con un ORM no puede haber inyección SQL."** El ORM pone parámetros cuando escribes la consulta con sus funciones, como `Cliente.email == email`. Si le pasas un trozo de SQL armado con un f-string, como en el ejemplo riesgoso, envía ese texto tal cual, y el ataque funciona igual.
- **"`"... = %s" % valor` también es una consulta parametrizada."** El `%s` es el marcador de psycopg solo si el valor va en el segundo argumento de `cur.execute`. Con el operador `%`, Python pega el valor en el texto antes de que psycopg lo vea, y `42 OR 1=1` vuelve a devolver todos los productos (paso 4).
- **"Con un `SELECT`, lo peor que puede pasar es que lean datos."** Lo pegado puede cerrar la sentencia y añadir otra. En el paso 5, un `ORDER BY` armado con lo que llegó en la URL borró la tabla `pago`, porque psycopg admite varias sentencias cuando la consulta no lleva parámetros.

## engines

- **El marcador del parámetro.** En el SQL de PostgreSQL es `$1`, `$2`…; en MySQL, `?`; en SQL Server, un nombre con arroba, como `@email`. El driver puede usar el suyo: psycopg usa `%s` o `%(nombre)s`, SQLAlchemy escribe `:nombre`, y PostgreSQL recibe `$1` de los dos.
- **Nombres de tabla y de columna.** Ni PostgreSQL ni MySQL admiten un parámetro en lugar de un nombre: solo donde va un valor de datos. En cualquier motor, el nombre sale de una lista de permitidos, como en el paso 5.

---
title: Claves primarias, foráneas y constraints
short: Claves y constraints
summary: "Reglas que la base de datos hace cumplir en cada escritura: clave primaria, clave foránea, UNIQUE, NOT NULL y CHECK."
concepts:
  clave-primaria:
    name: clave primaria
    aliases:
      - primary key
      - PRIMARY KEY
      - PK
      - llave primaria
  clave-foranea:
    name: clave foránea
    aliases:
      - foreign key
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
    prompt: ¿Qué restricción protege cada regla?
    categories:
      - PRIMARY KEY
      - FOREIGN KEY
      - UNIQUE
      - CHECK
    items:
      - text: Dos clientes no pueden tener el mismo email
        category: UNIQUE
        why: "El email no es la columna que identifica al cliente, pero no se puede repetir: es el `UNIQUE` de `cliente.email`."
      - text: Un pago tiene que ser de un pedido que existe
        category: FOREIGN KEY
        why: "`pago.pedido_id` apunta a `pedido.id`: la clave foránea rechaza un pago de un pedido que no está en la tabla."
      - text: El stock nunca es negativo
        category: CHECK
        why: "Es una condición sobre el valor de la columna, `stock >= 0`. La tienda no la declara, pero sería un `CHECK`."
      - text: "La columna que identifica cada pedido: no se repite y nunca queda vacía"
        category: PRIMARY KEY
        why: "Es la columna que identifica cada fila: única, nunca vacía y una sola por tabla."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Cuál es la diferencia entre una clave primaria y una restricción `UNIQUE`?
        options:
          - Ninguna
          - La clave primaria no admite NULL y hay una sola por tabla; puede haber varios UNIQUE, y admiten NULL
          - UNIQUE es más rápido
          - La clave primaria solo sirve para números
        answer: 1
        why: "Las dos impiden valores repetidos. La clave primaria, además, no admite una columna vacía y es una sola por tabla. `UNIQUE` puede haber varias, y en PostgreSQL aceptan varias filas con NULL: los pagos 501 y 503 no tienen clave de idempotencia y la columna es única."
---

## definition

Una **restricción** (en inglés, *constraint*) es una regla que la base de datos hace cumplir en cada escritura: si una fila la incumple, PostgreSQL rechaza el cambio con un error. Las cinco más usadas son la **clave primaria** (`PRIMARY KEY`), la columna que identifica cada fila; la **clave foránea** (`FOREIGN KEY`), una columna que apunta a una fila de otra tabla, que tiene que existir; `UNIQUE`, que no admite valores repetidos; `NOT NULL`, que no deja la columna vacía; y `CHECK`, una condición que escribes tú.

Una columna vacía, sin valor, es en SQL un [[null-sql]].

## analogy

Es como un registro civil. Cada inscripción tiene un número propio que no se repite (la clave primaria), un hijo solo se inscribe si sus padres ya están registrados (la clave foránea), dos personas no pueden dar el mismo documento (`UNIQUE`) y la fecha de nacimiento no puede estar en el futuro (`CHECK`). El funcionario rechaza la inscripción que incumple una regla, la traiga quien la traiga (la base de datos rechaza la escritura, venga de donde venga).

## problem

Validar en el frontend o en la API no basta. Un script de carga, una migración (el script que cambia las tablas), otro servicio o dos peticiones que llegan a la vez pueden escribir sin pasar por tu validación, y la base de datos guarda lo que le llegue. Sin una clave foránea, por ejemplo, aparecen filas huérfanas: pedidos que apuntan a un cliente que no existe.

## code:example

### Paso 1. La clave primaria identifica cada fila

En la tabla `cliente`, la clave primaria es `id`: no puede repetirse ni quedar vacía. Estos son los cuatro clientes de la tienda.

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

`INSERT INTO … VALUES` añade una fila. Si le das a Eva el `id` de Ana, PostgreSQL la rechaza.

```sql
INSERT INTO cliente (id, nombre, email, password_hash)
VALUES (1, 'Eva', 'eva@example.com', 'relleno');   -- el 1 ya es de Ana
```

```text
ERROR:  duplicate key value violates unique constraint "cliente_pkey"
DETAIL:  Key (id)=(1) already exists.
```

`cliente_pkey` es el nombre que PostgreSQL le puso a la clave primaria de `cliente`, y `DETAIL` dice qué valor chocó. Cada tabla tiene una sola clave primaria: si pides otra, PostgreSQL responde `multiple primary keys for table "cliente" are not allowed`. Puede abarcar varias columnas: en `lineapedido`, la tabla de las líneas de cada pedido, la clave son `pedido_id` y `producto_id` juntos, así que un pedido no puede tener dos líneas del mismo producto.

### Paso 2. La clave foránea obliga a que lo apuntado exista

`pedido.cliente_id` es una clave foránea hacia `cliente.id`: cada pedido tiene que ser de un cliente que existe. Un pedido del cliente 99 sería una fila huérfana.

```sql
INSERT INTO pedido (cliente_id, estado, creado_en)
VALUES (99, 'pendiente', '2026-10-13 10:00:00+00');   -- no hay cliente 99
```

```text
ERROR:  insert or update on table "pedido" violates foreign key constraint "pedido_cliente_id_fkey"
DETAIL:  Key (cliente_id)=(99) is not present in table "cliente".
```

La regla también protege en el otro sentido: no puedes borrar a Ana mientras tenga pedidos que apuntan a ella.

```sql
DELETE FROM cliente WHERE id = 1;   -- Ana tiene los pedidos 1201 y 1202
```

```text
ERROR:  update or delete on table "cliente" violates foreign key constraint "pedido_cliente_id_fkey" on table "pedido"
DETAIL:  Key (id)=(1) is still referenced from table "pedido".
```

### Paso 3. `NOT NULL` y `UNIQUE`

`NOT NULL` impide dejar una columna sin valor. Aquí falta `password_hash`, el hash de la contraseña.

```sql
INSERT INTO cliente (nombre, email)
VALUES ('Eva', 'eva@example.com');   -- sin password_hash
```

```text
ERROR:  null value in column "password_hash" of relation "cliente" violates not-null constraint
DETAIL:  Failing row contains (5, Eva, eva@example.com, null).
```

`DETAIL` muestra la fila que no se guardó: el 5 es el `id` que PostgreSQL le asignó, el siguiente libre, y `null` es la contraseña que faltaba. `UNIQUE` impide repetir un valor que no es la clave primaria: un segundo cliente con el email de Ana.

```sql
INSERT INTO cliente (nombre, email, password_hash)
VALUES ('Ana', 'ana@example.com', 'relleno');   -- ese email ya está
```

```text
ERROR:  duplicate key value violates unique constraint "cliente_email_key"
DETAIL:  Key (email)=(ana@example.com) already exists.
```

### Paso 4. Si la tienda lo hiciera: `CHECK` {fuera}

La tienda no declara ningún `CHECK`: la cantidad de una línea la comprueba su modelo de entrada, `LineaCrear`, con `Field(gt=0)`, antes de llegar a la base de datos ([[proyecto-crear-pedido]]). Así sería en la tabla. `BEGIN` abre una [[transaccion]], un grupo de cambios que se guarda o se deshace entero, y `ROLLBACK` la deshace: al final, las tablas quedan como estaban. `UPDATE` cambia una fila que ya existe.

```sql
BEGIN;
ALTER TABLE producto ADD CONSTRAINT stock_no_negativo CHECK (stock >= 0);
ALTER TABLE lineapedido ADD CONSTRAINT cantidad_positiva CHECK (cantidad > 0);
UPDATE producto SET stock = -1 WHERE id = 44;   -- un molinillo menos de los que hay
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

`ALTER TABLE … ADD CONSTRAINT` añade una restricción con el nombre que eliges. Las dos se aceptan porque ninguna fila las incumple; el `UPDATE` que dejaría el stock en -1, no.

### Paso 5. Si la tienda lo hiciera: borrar en cascada {fuera}

Qué pasa al borrar una fila a la que otras apuntan lo decide `ON DELETE`, en la clave foránea. Si no dices nada, es `NO ACTION`: el error del paso 2. `RESTRICT` también lo impide; la diferencia, según la documentación de PostgreSQL, es que `NO ACTION` permite aplazar la comprobación hasta el final de la transacción. `CASCADE` borra también las filas que apuntan a ella, y `SET NULL` las deja con la columna vacía. La tienda no declara ninguno; esta tabla, `pedido_en_cascada`, existe solo para ver `CASCADE`.

```sql
BEGIN;
CREATE TABLE pedido_en_cascada (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES cliente (id) ON DELETE CASCADE
);
INSERT INTO pedido_en_cascada (cliente_id) VALUES (4), (4);   -- dos de Pedro
DELETE FROM cliente WHERE id = 4;          -- Pedro se va, y sus dos filas con él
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

Borrar a Pedro funciona porque en la tienda no tiene pedidos: solo lo apuntaban las dos filas de esta tabla, y `CASCADE` se las lleva.

### Paso 6. En el proyecto: las restricciones salen de los modelos

En la tienda nadie escribe estas restricciones a mano: salen de los modelos de [[sqlmodel]]. `primary_key=True` es la clave primaria del paso 1, `unique=True` es el `UNIQUE` del paso 3, y un campo sin `None` en su tipo es `NOT NULL`.

```python
# app/clientes/models.py
class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)   # PRIMARY KEY (id)
    nombre: str                          # sin None en el tipo: NOT NULL
    email: str = Field(unique=True)      # UNIQUE (email)
    password_hash: str
```

La migración de [[alembic]] convierte ese modelo en este SQL, el que crea la tabla. `SERIAL` es un entero que la base de datos numera sola, y `VARCHAR`, un texto:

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

En `app/pedidos/models.py`, `cliente_id: int = Field(foreign_key="cliente.id")` es la clave foránea del paso 2: la migración la escribe `FOREIGN KEY(cliente_id) REFERENCES cliente (id)`. Y al registrar a alguien, `guardar_cliente` comprueba antes con `buscar_por_email` que el email no exista; si existe, lanza `EmailYaRegistrado` y la API responde 409. La tienda valida en el código y además tiene la columna única.

## bad

```python
# app/clientes/models.py, si el email no fuera único
class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    email: str                           # sin unique=True: la tabla acepta repetidos
    password_hash: str
```

`guardar_cliente` comprueba con `buscar_por_email` antes de guardar, pero si dos registros de Eva llegan a la vez, cada petición pregunta antes de que la otra guarde: las dos ven que el email no existe y las dos guardan con `commit`. Quedan dos clientes con el mismo email, y nada avisa.

## good

```python
# app/clientes/models.py
class Cliente(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    email: str = Field(unique=True)      # la base de datos rechaza el segundo email igual
    password_hash: str
```

Con la restricción en la tabla, la base de datos comprueba el email en el momento de guardar: el `commit` de la segunda petición falla con `IntegrityError`, el error de SQLAlchemy para una restricción incumplida, y queda una sola Eva. La API puede traducir ese error al mismo 409 de un email repetido ([[codigos-de-estado]]).

## bridge:typescript

Los tipos de TypeScript se comprueban al compilar y desaparecen al ejecutar: si una API te devuelve un cliente sin `email`, nada lo detecta en tiempo de ejecución. Una restricción se comprueba en cada escritura, venga de donde venga: de tu API, de un script o de alguien en la consola. Conviene tener las dos capas: la validación del código da un mensaje claro, y la restricción es la garantía.

## interview

Las restricciones son reglas de integridad que la base de datos hace cumplir, escriba quien escriba. La clave primaria identifica cada fila: es única, no admite NULL y hay una por tabla. La clave foránea garantiza que una relación apunte a algo que existe y evita filas huérfanas, y `UNIQUE`, `NOT NULL` y `CHECK` protegen reglas de negocio. Valido también en la API, por el mensaje claro, pero la restricción es la garantía real, porque resiste dos peticiones simultáneas y las escrituras que no pasan por mi código. Al borrar una fila referenciada, PostgreSQL lo impide por defecto; con `ON DELETE CASCADE` borra también las que apuntan a ella, y con `SET NULL` las deja vacías.

## myths

- **"Si la API ya valida, la restricción en la tabla sobra."** La API comprueba y después guarda, y entre las dos cosas cabe otra petición. Con dos registros simultáneos del mismo email, las dos comprobaciones dicen que no existe y las dos guardan. Además, un script o una migración escriben sin pasar por la API. Solo la restricción se comprueba en el mismo momento de escribir.
- **"`UNIQUE` no deja que dos filas tengan la columna vacía."** En PostgreSQL, dos `NULL` no cuentan como iguales: la columna `pago.clave_idempotencia` es única y los pagos 501 y 503 la tienen vacía, sin error. Si quieres que solo una fila pueda tenerla vacía, PostgreSQL ofrece `UNIQUE NULLS NOT DISTINCT`.
- **"Una tabla puede tener varias claves primarias."** Tiene una sola; si pides otra, PostgreSQL responde `multiple primary keys for table "cliente" are not allowed`. Lo que sí puede tener es una clave primaria de varias columnas, como `lineapedido`, y tantos `UNIQUE` como quieras.

## engines

- **Índices de las claves foráneas.** Un [[indice]] es la estructura que acelera las búsquedas por una columna. PostgreSQL no crea uno para una clave foránea: `pedido` solo tiene el de su clave primaria, no uno para `cliente_id`. MySQL sí lo crea si no existe.
- **`CHECK` en MySQL.** Antes de la versión 8.0.16, MySQL aceptaba la sintaxis de `CHECK` y la ignoraba: la restricción no se comprobaba.
- **Comprobar al final de la transacción.** En PostgreSQL y en Oracle, una restricción puede declararse `DEFERRABLE`, para comprobarla al final de la transacción y no en cada sentencia. En MySQL, con InnoDB, `NO ACTION` equivale a `RESTRICT`: el borrado se rechaza al momento.

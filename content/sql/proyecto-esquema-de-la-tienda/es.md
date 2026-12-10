---
title: "Proyecto: el esquema de la tienda"
summary: "Las cinco tablas de la tienda tal como PostgreSQL las creó desde los modelos: claves, relaciones, columnas únicas y la que admite NULL."
---

## context

Vamos a leer las cinco tablas de la tienda tal como PostgreSQL las creó: `cliente`, `producto`, `pedido`, `lineapedido` y `pago`. Nadie las escribió a mano: la migración de Alembic las generó a partir de los modelos de SQLModel ([[migraciones-con-alembic]]), y lo que verás es el SQL que envió. En cada tabla mirarás qué columna es la clave, cuál apunta a otra tabla, cuál es única y cuál admite NULL, y de qué línea del modelo sale cada cosa. Cada parte empieza con el archivo de modelos que declara esa tabla; la última no es un archivo, sino la orden que describe una tabla desde `psql`, el cliente de PostgreSQL.

## walkthrough

### Parte 1. `cliente`: la clave primaria y el email único

```sql sin-ejecutar
-- app/clientes/models.py: la tabla cliente
CREATE TABLE cliente (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    email VARCHAR NOT NULL,
    password_hash VARCHAR NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (email)               -- de Field(unique=True)
);
```

`id: int | None = Field(default=None, primary_key=True)` da `SERIAL`, un entero que la base de datos numera sola, y `PRIMARY KEY (id)`; el `None` solo dice que el id no existe hasta guardar. `email: str = Field(unique=True)` da `UNIQUE (email)`, la restricción de [[claves-y-constraints]]. Cada campo sin `None` en su tipo sale `NOT NULL`, y cada `str`, `VARCHAR` ([[tablas-tipos-y-null]]).

### Parte 2. `producto`: la tabla sin relaciones propias

```sql sin-ejecutar
-- app/productos/models.py: la tabla producto
CREATE TABLE producto (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    precio INTEGER NOT NULL,     -- pesos enteros, sin decimales
    stock INTEGER NOT NULL,
    PRIMARY KEY (id)
);
```

`precio: int` y `stock: int` dan `INTEGER`. `producto` no apunta a ninguna tabla ni guarda nada de los pedidos: son las líneas de cada pedido las que apuntan al producto.

### Parte 3. `pedido`: la clave foránea hacia `cliente`

```sql sin-ejecutar
-- app/pedidos/models.py: la tabla pedido
CREATE TABLE pedido (
    id SERIAL NOT NULL,
    cliente_id INTEGER NOT NULL,
    estado VARCHAR NOT NULL,
    creado_en TIMESTAMP WITH TIME ZONE NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY(cliente_id) REFERENCES cliente (id)   -- de foreign_key
);
```

`cliente_id: int = Field(foreign_key="cliente.id")` da la clave foránea, en el lado de muchos de la relación uno a muchos entre cliente y pedidos ([[relaciones-entre-tablas]]). El email del cliente no está aquí: el pedido guarda solo `cliente_id` ([[normalizacion]]). Y `Pedido.lineas` tampoco aparece, porque es una `Relationship`, no una columna ([[orm-y-sesiones]]).

### Parte 4. `lineapedido`: dos claves foráneas y la clave primaria compuesta

```sql sin-ejecutar
-- app/pedidos/models.py: la tabla lineapedido
CREATE TABLE lineapedido (
    pedido_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario INTEGER NOT NULL,
    PRIMARY KEY (pedido_id, producto_id),   -- los dos primary_key=True
    FOREIGN KEY(pedido_id) REFERENCES pedido (id),
    FOREIGN KEY(producto_id) REFERENCES producto (id)
);
```

Es la tabla intermedia entre pedidos y productos: una clave foránea por cada `foreign_key` del modelo, y una clave primaria de las dos columnas juntas, que sale de sus dos `primary_key=True` ([[relaciones-entre-tablas]]). No lleva `SERIAL`, porque su clave no es un número propio. `precio_unitario` es el precio de esa venta, no una copia del de `producto` ([[normalizacion]]).

### Parte 5. `pago`: la columna que admite NULL y es única

```sql sin-ejecutar
-- app/pagos/models.py: la tabla pago
CREATE TABLE pago (
    id SERIAL NOT NULL,
    pedido_id INTEGER NOT NULL,
    monto INTEGER NOT NULL,
    estado VARCHAR NOT NULL,
    clave_idempotencia VARCHAR,      -- sin NOT NULL: admite NULL
    PRIMARY KEY (id),
    FOREIGN KEY(pedido_id) REFERENCES pedido (id),
    UNIQUE (clave_idempotencia)
);
```

`clave_idempotencia: str | None = Field(default=None, unique=True)` es la única columna de la tienda sin `NOT NULL`, por el `None` de su tipo, y además es `UNIQUE`. Los pagos 501 y 503 no tienen clave y no chocan: en PostgreSQL, dos NULL no cuentan como iguales ([[claves-y-constraints]]).

### Parte 6. Mirar una tabla desde `psql`

```bash
# en la terminal, en la carpeta tienda-api/,
# con la base de datos de compose.yaml en marcha
docker compose exec db psql -U tienda -d tienda -c '\d pedido'
```

```text
                                       Table "public.pedido"
   Column   |           Type           | Collation | Nullable |              Default
------------+--------------------------+-----------+----------+------------------------------------
 id         | integer                  |           | not null | nextval('pedido_id_seq'::regclass)
 cliente_id | integer                  |           | not null |
 estado     | character varying        |           | not null |
 creado_en  | timestamp with time zone |           | not null |
Indexes:
    "pedido_pkey" PRIMARY KEY, btree (id)
Foreign-key constraints:
    "pedido_cliente_id_fkey" FOREIGN KEY (cliente_id) REFERENCES cliente(id)
Referenced by:
    TABLE "lineapedido" CONSTRAINT "lineapedido_pedido_id_fkey" FOREIGN KEY (pedido_id) REFERENCES pedido(id)
    TABLE "pago" CONSTRAINT "pago_pedido_id_fkey" FOREIGN KEY (pedido_id) REFERENCES pedido(id)
```

`\d pedido` es una orden de `psql`, no SQL: describe la tabla con sus columnas, sus [[indice]]s (la estructura que acelera buscar por una columna; se explica, con su ejemplo, en un tema posterior de la pista) y sus claves foráneas, también las que llegan desde otras tablas (`Referenced by`). `SERIAL` aparece como `integer` con un `nextval(…)`, que pide el siguiente número, y las restricciones llevan los nombres que les puso PostgreSQL, los mismos que salen en los mensajes de error. Si cambias un modelo, esta descripción no cambia hasta que una migración nueva lo aplique ([[migraciones-con-alembic]]).

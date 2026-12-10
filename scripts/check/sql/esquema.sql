-- Esquema de la tienda en PostgreSQL 17, para la pista SQL (design.md de pista-sql, decisión 4).
--
-- Es el SQL con el que la migración de Alembic de la tienda crea sus cinco tablas a partir de los
-- modelos de openspec/proyecto-tienda.md ("Las tablas y la conexión"): `alembic upgrade head --sql`,
-- con Alembic 1.20.1, SQLModel 0.0.50 y SQLAlchemy 2.1.9, configurado como en migraciones-con-alembic.
-- Ejecutado el 2026-12-07 contra postgres:17 (17.12). Sin cambios salvo los espacios al final de línea;
-- no incluye la tabla alembic_version, que es de Alembic y no de la tienda.
--
-- Es la única forma de las tablas que el contenido muestra (proyecto-tienda.md, "La pista no cambia
-- la tienda publicada", punto 3). Lo crea scripts/check/sql/verificar.ts antes de ejecutar cada tema.

CREATE TABLE cliente (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    email VARCHAR NOT NULL,
    password_hash VARCHAR NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (email)
);

CREATE TABLE producto (
    id SERIAL NOT NULL,
    nombre VARCHAR NOT NULL,
    precio INTEGER NOT NULL,
    stock INTEGER NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE pedido (
    id SERIAL NOT NULL,
    cliente_id INTEGER NOT NULL,
    estado VARCHAR NOT NULL,
    creado_en TIMESTAMP WITH TIME ZONE NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY(cliente_id) REFERENCES cliente (id)
);

CREATE TABLE lineapedido (
    pedido_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario INTEGER NOT NULL,
    PRIMARY KEY (pedido_id, producto_id),
    FOREIGN KEY(pedido_id) REFERENCES pedido (id),
    FOREIGN KEY(producto_id) REFERENCES producto (id)
);

CREATE TABLE pago (
    id SERIAL NOT NULL,
    pedido_id INTEGER NOT NULL,
    monto INTEGER NOT NULL,
    estado VARCHAR NOT NULL,
    clave_idempotencia VARCHAR,
    PRIMARY KEY (id),
    FOREIGN KEY(pedido_id) REFERENCES pedido (id),
    UNIQUE (clave_idempotencia)
);

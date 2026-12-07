-- Filas de ejemplo de la pista SQL (openspec/proyecto-tienda.md, "Filas de ejemplo").
-- Se cargan sobre esquema.sql. Las horas van en UTC.

-- password_hash es obligatoria; ningún tema la muestra, así que lleva un texto de relleno.
INSERT INTO cliente (id, nombre, email, password_hash) VALUES
    (1, 'Ana', 'ana@example.com', 'relleno'),
    (2, 'Luis', 'luis@correo.co', 'relleno'),
    (3, 'Marta', 'marta@example.com', 'relleno'),
    (4, 'Pedro', 'pedro@example.com', 'relleno');

INSERT INTO producto (id, nombre, precio, stock) VALUES
    (42, 'café', 38000, 30),
    (43, 'taza', 25000, 12),
    (44, 'molinillo', 120000, 4),
    (45, 'filtro', 12000, 80);

INSERT INTO pedido (id, cliente_id, estado, creado_en) VALUES
    (1201, 1, 'pagado', '2026-10-01 10:00:00+00'),
    (1202, 1, 'pagado', '2026-10-05 16:30:00+00'),
    (1203, 2, 'pagado', '2026-10-07 09:15:00+00'),
    (1204, 2, 'pendiente', '2026-10-09 11:00:00+00'),
    (1205, 3, 'enviado', '2026-10-09 18:45:00+00'),
    (1206, 3, 'pendiente', '2026-10-11 08:20:00+00'),
    (1207, 3, 'cancelado', '2026-10-12 13:05:00+00');

-- precio_unitario es el precio del producto al crear el pedido.
INSERT INTO lineapedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES
    (1201, 42, 1, 38000),
    (1201, 43, 1, 25000),
    (1202, 44, 1, 120000),
    (1202, 42, 1, 38000),
    (1203, 42, 2, 38000),
    (1204, 43, 1, 25000),
    (1205, 43, 2, 25000),
    (1206, 44, 1, 120000),
    (1207, 42, 2, 38000);

-- 1202 y 1206 suman 100000 o más y pagan un 10 % menos (regla 1 de la tienda).
INSERT INTO pago (id, pedido_id, monto, estado, clave_idempotencia) VALUES
    (501, 1201, 63000, 'aprobado', NULL),
    (502, 1202, 142200, 'aprobado', '8f14e45f-ceea-467a-9575-0b0d1b2c3a4f'),
    (503, 1203, 76000, 'aprobado', NULL),
    (504, 1205, 50000, 'aprobado', 'fe3d534c-dd97-43fb-bf23-8641c7a9e057'),
    (505, 1206, 108000, 'rechazado', '3570a895-eda9-4343-aa62-59700b5f550e');

-- Los id se escribieron a mano: cada secuencia sigue desde el mayor, para que un INSERT sin id no choque.
SELECT setval(pg_get_serial_sequence('cliente', 'id'), max(id)) FROM cliente;
SELECT setval(pg_get_serial_sequence('producto', 'id'), max(id)) FROM producto;
SELECT setval(pg_get_serial_sequence('pedido', 'id'), max(id)) FROM pedido;
SELECT setval(pg_get_serial_sequence('pago', 'id'), max(id)) FROM pago;

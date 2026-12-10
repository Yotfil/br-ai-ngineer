---
title: Normalización (1FN, 2FN, 3FN) y cuándo desnormalizar
short: Normalización
summary: "Cada dato en un solo lugar: las tres formas normales, las anomalías que evitan y cuándo conviene desnormalizar a propósito."
concepts:
  formas-normales:
    name: formas normales
    aliases:
      - normal forms
      - 1FN
      - 2FN
      - 3FN
      - 1NF
      - 2NF
      - 3NF
  desnormalizacion:
    name: desnormalización
    aliases:
      - denormalization
  vista-materializada:
    name: vista materializada
    aliases:
      - materialized view
      - vista
      - view
exercises:
  - type: classify
    prompt: ¿Qué forma normal se viola?
    categories:
      - 1FN
      - 2FN
      - 3FN
    items:
      - text: "Una columna `productos` con el texto `'café, taza'`"
        category: 1FN
        why: "Hay una lista dentro de una celda: la 1FN pide un solo valor por celda."
      - text: "En `lineapedido`, una columna `nombre_producto`, que depende solo de `producto_id`"
        category: 2FN
        why: "La clave de `lineapedido` es la pareja `(pedido_id, producto_id)`, y el nombre depende solo de una parte de ella."
      - text: "En `pedido`, una columna `email_cliente`, que depende del cliente y no del pedido"
        category: 3FN
        why: "El pedido determina el cliente y el cliente determina el email: es una dependencia transitiva, porque `cliente_id` no es la clave de `pedido`."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Cuál de estos es un caso razonable para desnormalizar?
        options:
          - Copiar el email del cliente en cada pedido «por si acaso»
          - Un panel que suma millones de pedidos por día y tarda 20 segundos; se crea una tabla de resumen diaria
          - Guardar los productos como texto separado por comas
          - Nunca se debe desnormalizar
        answer: 1
        why: "Desnormalizar se justifica con un problema de lectura medido (los 20 segundos) y un mecanismo claro para mantener la copia al día. Copiar el email «por si acaso» no resuelve nada medido, y la lista separada por comas ni siquiera cumple la 1FN."
---

## definition

**Normalizar** es repartir los datos en tablas para que cada dato viva en un solo lugar. Se hace por pasos, llamados **formas normales**: la primera (1FN) pide un solo valor por celda; la segunda (2FN), que cada columna dependa de toda la clave; y la tercera (3FN), que ninguna columna dependa de otra que no es la clave. **Desnormalizar** es lo contrario: copiar a propósito un dato que ya está en otra tabla, para leer más rápido.

La clave de una tabla es la columna, o las columnas, que identifican cada fila: su [[clave-primaria]].

## analogy

Es una agenda en la que anotas la dirección de tu mamá en cada cita con ella (el mismo dato copiado en muchas filas). Si se muda, tienes que corregir cuarenta citas, y seguro se te escapa una (la anomalía de actualización). Normalizar es tener su dirección en un solo contacto y que cada cita apunte a ese contacto (una tabla `cliente` y una clave foránea hacia ella).

## problem

Un dato copiado en varias filas acaba diciendo dos cosas distintas. Si el email de Ana está en cada uno de sus pedidos y lo cambias en uno solo, ya no sabes cuál es el bueno. Y con los datos mezclados en una sola tabla, no puedes guardar a un cliente que aún no ha comprado, y al borrar sus pedidos pierdes su email.

## code:example

### Paso 1. En otra base de datos: una tabla plana {fuera}

La tienda ya está normalizada. Este es el punto de partida que evita: una sola tabla, `pedido_plano`, con el email del cliente copiado en cada pedido y todos los productos en una celda. `BEGIN` abre una [[transaccion]], un grupo de cambios que se guarda o se deshace entero, y `ROLLBACK` la deshace: la tabla existe solo durante el ejemplo.

```sql
BEGIN;
CREATE TABLE pedido_plano (
    pedido_id INTEGER,
    email VARCHAR,          -- el email del cliente, en cada pedido
    productos VARCHAR       -- todos los productos en una celda
);
INSERT INTO pedido_plano VALUES
    (1201, 'ana@example.com', 'café, taza'),
    (1202, 'ana@example.com', 'molinillo, café');
UPDATE pedido_plano SET email = 'ana@nuevo.co'
WHERE pedido_id = 1202;    -- se cambió en un pedido, no en el otro
SELECT pedido_id, email FROM pedido_plano ORDER BY pedido_id;
ROLLBACK;
```

```text
BEGIN
CREATE TABLE
INSERT 0 2
UPDATE 1
 pedido_id |      email
-----------+-----------------
      1201 | ana@example.com
      1202 | ana@nuevo.co
(2 rows)

ROLLBACK
```

Ana tiene ahora dos emails, y nada dice cuál es el bueno: es una **anomalía de actualización**. La tabla tiene dos problemas más. No puedes guardar a Pedro, que aún no ha comprado, porque aquí un email solo existe dentro de un pedido (**anomalía de inserción**). Y si borras los dos pedidos de Ana, su email desaparece con ellos (**anomalía de borrado**).

### Paso 2. 1FN: un solo valor por celda

La primera forma normal pide un solo valor en cada celda: nada de listas como `'café, taza'`. En la tienda, cada producto de un pedido es una fila de `lineapedido`, la tabla intermedia de [[relaciones-entre-tablas]].

```sql
SELECT pedido_id, producto_id, cantidad
FROM lineapedido
WHERE pedido_id = 1201
ORDER BY producto_id;
```

```text
 pedido_id | producto_id | cantidad
-----------+-------------+----------
      1201 |          42 |        1
      1201 |          43 |        1
(2 rows)
```

Con una fila por producto, lo que identifica cada fila es la pareja `(pedido_id, producto_id)`: es la clave de `lineapedido`.

### Paso 3. 2FN: cada columna depende de toda la clave

La segunda forma normal pide que cada columna que no es parte de la clave dependa de la clave entera, no de una parte. `cantidad` depende de las dos columnas: cuántos cafés hay en el pedido 1201. El nombre del producto, en cambio, dependería solo de `producto_id`. Si `lineapedido` tuviera una columna `nombre_producto`, «café» se repetiría en cada línea del café. `GROUP BY` junta las líneas de cada producto y `count(*)` las cuenta ([[group-by-y-having]]):

```sql
SELECT producto_id, count(*) AS lineas
FROM lineapedido
GROUP BY producto_id
ORDER BY producto_id;
```

```text
 producto_id | lineas
-------------+--------
          42 |      4
          43 |      3
          44 |      2
(3 rows)
```

Por eso el nombre vive en `producto`, una sola vez:

```sql
SELECT id, nombre, precio
FROM producto
WHERE id = 42;
```

```text
 id | nombre | precio
----+--------+--------
 42 | café   |  38000
(1 row)
```

### Paso 4. 3FN: ninguna columna depende de otra que no es la clave

La tercera forma normal pide que ninguna columna dependa de otra columna que no es la clave. Si `pedido` tuviera una columna `email_cliente`, el email dependería de `cliente_id`, no del `id` del pedido: el pedido determina el cliente, y el cliente determina el email. Esa cadena se llama **dependencia transitiva**. Por eso el email vive en `cliente` y el pedido guarda solo `cliente_id`. Para ver el email junto al pedido, se unen las dos tablas con un [[inner-join]]:

```sql
SELECT p.id, c.email
FROM pedido p
JOIN cliente c ON c.id = p.cliente_id   -- el email se lee de cliente
WHERE p.cliente_id = 1
ORDER BY p.id;
```

```text
  id  |      email
------+-----------------
 1201 | ana@example.com
 1202 | ana@example.com
(2 rows)
```

El email sale dos veces en el resultado, pero está guardado una: cambiarlo es actualizar una fila. Las tres formas juntas dan las tablas de la tienda. William Kent las resumió en una frase: cada columna que no es clave tiene que decir algo de la clave, de toda la clave (2FN) y de nada más que la clave (3FN).

### Paso 5. Si la tienda lo hiciera: una vista materializada {fuera}

Desnormalizar tiene sentido cuando la lectura domina y lo has medido, y necesita algo que mantenga la copia al día: por ejemplo, una tabla de resumen que tu código actualiza, o una **vista materializada**. Una vista (`CREATE VIEW`) es una consulta guardada con nombre: PostgreSQL la ejecuta cada vez que la lees. Una vista materializada guarda el resultado, como una tabla: leerla es más rápido, pero no se entera de los cambios hasta que la refrescas con `REFRESH MATERIALIZED VIEW`. La tienda no tiene ninguna: suma sus líneas cada vez que lo necesita.

```sql
BEGIN;
CREATE MATERIALIZED VIEW ventas_por_producto AS
SELECT producto_id, sum(cantidad) AS unidades
FROM lineapedido
GROUP BY producto_id;
INSERT INTO lineapedido VALUES (1204, 42, 3, 38000);   -- 3 cafés más
SELECT unidades FROM ventas_por_producto WHERE producto_id = 42;
REFRESH MATERIALIZED VIEW ventas_por_producto;
SELECT unidades FROM ventas_por_producto WHERE producto_id = 42;
ROLLBACK;
```

```text
BEGIN
SELECT 3
INSERT 0 1
 unidades
----------
        6
(1 row)

REFRESH MATERIALIZED VIEW
 unidades
----------
        9
(1 row)

ROLLBACK
```

`SELECT 3` dice que la vista guardó tres filas, una por producto. Después de añadir tres cafés, sigue diciendo 6: es la foto del momento en que se creó. Tras el `REFRESH`, 9. Una vista normal habría dicho 9 sin refrescar, porque vuelve a ejecutar su consulta.

### Paso 6. En el proyecto: `precio_unitario` es el precio de aquella venta

`LineaPedido.precio_unitario` parece una copia de `producto.precio`, y no lo es. `crear_pedido` lo copia del producto al guardar cada línea ([[proyecto-crear-pedido]]):

```python
# app/pedidos/router.py, dentro de crear_pedido
for linea, producto in zip(datos.lineas, productos):
    session.add(LineaPedido(pedido_id=pedido.id, producto_id=producto.id,
                            cantidad=linea.cantidad,
                            precio_unitario=producto.precio))   # el de hoy
```

Desde ese momento, son dos datos distintos. Si el café sube a 40000, el producto cambia y la línea del pedido 1201 se queda con el precio al que se vendió:

```sql
BEGIN;
UPDATE producto SET precio = 40000 WHERE id = 42;   -- el café sube
SELECT l.pedido_id, l.precio_unitario, p.precio
FROM lineapedido l
JOIN producto p ON p.id = l.producto_id
WHERE l.producto_id = 42 AND l.pedido_id = 1201;
ROLLBACK;
```

```text
BEGIN
UPDATE 1
 pedido_id | precio_unitario | precio
-----------+-----------------+--------
      1201 |           38000 |  40000
(1 row)

ROLLBACK
```

## bad

```python
# app/pedidos/models.py, si el pedido copiara el email
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")
    email_cliente: str                   # copiado de cliente en cada pedido
    estado: str
    creado_en: datetime = Field(default_factory=ahora)
```

Cada pedido guarda su propia copia del email. Se nota cuando Ana cambia el suyo: sus pedidos viejos siguen con el anterior, y el mismo dato dice dos cosas distintas, como en el paso 1.

## good

```python
# app/pedidos/models.py
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")   # el email, en cliente
    estado: str
    creado_en: datetime = Field(default_factory=ahora)
```

El pedido guarda solo `cliente_id`. El email vive en `cliente`, se lee con un `JOIN` cuando hace falta, y cambiarlo es actualizar una sola fila.

## bridge:typescript

En el frontend, un estado normalizado guarda cada entidad una vez, por su id (`{ clientes: { 1: {...} }, pedidos: { 1201: { clienteId: 1 } } }`), en lugar de copiar el mismo cliente en cinco sitios. Es la misma idea: cada dato en un solo lugar. Un valor derivado que calculas una vez y guardas para no recalcularlo equivale a desnormalizar: se lee rápido, pero hay que recalcularlo cuando cambian los datos de los que sale.

## interview

Normalizar es repartir los datos en tablas para que cada dato viva en un solo lugar y evitar las anomalías de actualización, inserción y borrado. La 1FN pide un valor por celda; la 2FN, que cada columna dependa de toda la clave; y la 3FN, que no haya dependencias transitivas, como el email del cliente guardado en el pedido. En las tablas de una aplicación como la tienda apunto a la 3FN. Desnormalizo solo con un problema de lectura medido y con un mecanismo que mantenga la copia al día, como una vista materializada que se refresca. Y el precio copiado en la línea del pedido no es duplicar: es el precio de esa venta.

## myths

- **"`precio_unitario` es un dato repetido: la tabla no está normalizada."** Es otro dato: el precio de esa venta, que depende de la pareja de pedido y producto. Si el café sube a 40000, la línea del pedido 1201 sigue en 38000 (paso 6). Si la línea leyera el precio del producto, los pedidos viejos cambiarían de total cada vez que cambia el catálogo.
- **"Una vista guarda una copia de los datos."** Una vista normal no guarda nada: PostgreSQL ejecuta su consulta cada vez que la lees, así que siempre está al día. La que guarda el resultado es la vista materializada, y por eso se queda vieja hasta el `REFRESH`. Tampoco se puede cambiar a mano: un `UPDATE` sobre ella da `cannot change materialized view`.
- **"Desnormalizar es un error de diseño."** Es una decisión: copiar datos para leer más rápido. Es razonable cuando la lectura domina y lo has medido, y si algo mantiene la copia al día, como el `REFRESH` o el código que escribe la tabla de resumen. Sin eso, la copia acaba diciendo otra cosa que el original, como el email del paso 1.

## engines

- **La teoría es la misma.** Las formas normales hablan de tablas, columnas y claves, no de un motor: valen igual en MySQL, SQL Server y Oracle.
- **Vistas materializadas.** PostgreSQL las tiene, y se refrescan con `REFRESH MATERIALIZED VIEW`. MySQL no las tiene: su `CREATE VIEW` no tiene esa opción.
- **`JSONB`.** En PostgreSQL, una columna `JSONB` guarda un documento JSON dentro de la fila, con datos que no tienen columna propia: es una forma de desnormalizar. Su documentación dice que puede convivir con las tablas normales en la misma aplicación, y recomienda que esos documentos tengan una estructura más o menos fija.

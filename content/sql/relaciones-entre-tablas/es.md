---
title: Relaciones 1:1, 1:N y N:M
short: Relaciones entre tablas
summary: "Uno a muchos, muchos a muchos y uno a uno: en qué tabla va la clave foránea y por qué N:M necesita una tabla intermedia."
concepts:
  uno-a-muchos:
    name: relación uno a muchos
    aliases:
      - one-to-many relationship
      - "1:N"
  muchos-a-muchos:
    name: relación muchos a muchos
    aliases:
      - many-to-many relationship
      - "N:M"
  uno-a-uno:
    name: relación uno a uno
    aliases:
      - one-to-one relationship
      - "1:1"
  tabla-intermedia:
    name: tabla intermedia
    aliases:
      - junction table
      - tabla de enlace
      - link table
      - clave compuesta
      - composite key
exercises:
  - type: classify
    prompt: ¿Qué tipo de relación es?
    categories:
      - "1:1"
      - "1:N"
      - "N:M"
    items:
      - text: Un cliente y sus pedidos
        category: "1:N"
        why: "Un cliente tiene muchos pedidos y cada pedido es de un solo cliente: la clave foránea va en `pedido`, el lado de muchos."
      - text: Un pedido y sus productos
        category: "N:M"
        why: "Un pedido lleva varios productos y un producto está en muchos pedidos: hace falta la tabla intermedia `lineapedido`."
      - text: Un cliente y su perfil de facturación, uno por cliente
        category: "1:1"
        why: "Cada cliente tiene como mucho un perfil: una clave foránea hacia `cliente` que además es `UNIQUE`."
      - text: Un pedido y sus pagos
        category: "1:N"
        why: "Si un pago se rechaza, el pedido puede pagarse otra vez con un pago nuevo: cada pago es de un pedido, y la clave foránea va en `pago`."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: En la tabla intermedia `lineapedido`, ¿por qué la clave primaria es `(pedido_id, producto_id)`?
        options:
          - Por estética
          - Para impedir que el mismo producto aparezca dos veces en el mismo pedido
          - Porque PostgreSQL lo exige
          - Para que no se pueda borrar
        answer: 1
        why: "La clave compuesta hace única cada pareja de pedido y producto: el café no puede entrar dos veces en el pedido 1201. Si alguien compra tres cafés, se guarda una sola fila con `cantidad` 3."
---

## definition

Una **relación** dice cuántas filas de una tabla pueden ir con cuántas de otra. Hay tres tipos: **uno a muchos** (1:N), como un cliente y sus pedidos; **muchos a muchos** (N:M), como los pedidos y los productos; y **uno a uno** (1:1), como una persona y su pasaporte. Las tres se guardan con una [[clave-foranea]], una columna que apunta a una fila de otra tabla: lo que cambia es en qué tabla va.

## analogy

Piensa en una academia. Cada curso tiene un solo profesor, y un profesor dicta varios cursos: la ficha de cada curso anota quién lo dicta (uno a muchos: la clave va en el lado de muchos, el curso). Cada estudiante tiene un solo carné, y cada carné es de un estudiante (uno a uno). Y un estudiante toma varios cursos y un curso tiene varios estudiantes: la academia lleva una lista de inscripciones, una línea por estudiante y curso, donde además anota la nota final (muchos a muchos: la tabla intermedia, con sus propios datos).

## problem

Modelar mal una relación obliga a rodeos. El error más común en un muchos a muchos es guardar la lista en una columna: `productos = '42,43'`. Para la base de datos es un texto: no comprueba que esos productos existan, no tiene dónde guardar cuántas unidades van de cada uno y no puede unir ese texto con la tabla `producto`.

## code:example

### Paso 1. Uno a muchos: la clave foránea va en el lado de muchos

Un cliente puede tener muchos pedidos, y cada pedido es de un solo cliente: es una relación uno a muchos. Estos son los pedidos de Marta, el cliente 3.

```sql
SELECT id, cliente_id, estado
FROM pedido
WHERE cliente_id = 3
ORDER BY id;
```

```text
  id  | cliente_id |  estado
------+------------+-----------
 1205 |          3 | enviado
 1206 |          3 | pendiente
 1207 |          3 | cancelado
(3 rows)
```

Cada pedido guarda en `cliente_id` el cliente al que pertenece. La clave va en `pedido`, el lado de muchos: un pedido tiene un solo cliente, así que le basta una columna. Al revés no cabe: `cliente` necesitaría una columna con la lista de pedidos de Marta, y una celda guarda un solo valor. Pasa lo mismo con `pago.pedido_id`: si un pago se rechaza, el pedido puede pagarse otra vez con un pago nuevo, así que un pedido puede tener varios pagos.

### Paso 2. Muchos a muchos: una tabla intermedia

Un pedido lleva varios productos, y un mismo producto está en muchos pedidos: es una relación muchos a muchos. Aquí ninguna de las dos tablas puede guardar la clave de la otra, porque las dos necesitarían una lista. La solución es una **tabla intermedia**, con una fila por cada pareja de pedido y producto. En la tienda es `lineapedido`, y tiene dos claves foráneas: `pedido_id` y `producto_id`. El [[inner-join]] junta cada línea con su producto, para ver su nombre.

```sql
SELECT l.pedido_id, p.nombre
FROM lineapedido l
JOIN producto p ON p.id = l.producto_id
WHERE l.pedido_id IN (1201, 1202)
ORDER BY l.pedido_id, p.nombre;
```

```text
 pedido_id |  nombre
-----------+-----------
      1201 | café
      1201 | taza
      1202 | café
      1202 | molinillo
(4 rows)
```

El pedido 1201 tiene dos productos, y el café está en los dos pedidos: cada fila es una pareja.

### Paso 3. La clave primaria de la tabla intermedia son sus dos columnas

La clave primaria de `lineapedido` no es una columna, sino dos juntas: `(pedido_id, producto_id)`. Se llama **clave compuesta**. Así, la misma pareja no puede repetirse: el café no puede entrar dos veces en el pedido 1201.

```sql
INSERT INTO lineapedido (pedido_id, producto_id, cantidad, precio_unitario)
VALUES (1201, 42, 1, 38000);   -- el café ya está en el 1201
```

```text
ERROR:  duplicate key value violates unique constraint "lineapedido_pkey"
DETAIL:  Key (pedido_id, producto_id)=(1201, 42) already exists.
```

Cada columna sola sí se repite: el 1201 tiene dos líneas y el café está en varios pedidos. Lo que no se repite es la pareja. Si alguien compra tres cafés, no son tres filas: es una fila con `cantidad` 3.

### Paso 4. La relación guarda sus propios datos

`cantidad` y `precio_unitario` no son del pedido ni del producto: son de la pareja. Cuántos cafés lleva el pedido 1203 no cabe en `producto`, porque el café está en varios pedidos, ni en `pedido`, porque un pedido puede llevar varios productos.

```sql
SELECT pedido_id, cantidad, precio_unitario AS precio
FROM lineapedido
WHERE producto_id = 42   -- el café, pedido a pedido
ORDER BY pedido_id;
```

```text
 pedido_id | cantidad | precio
-----------+----------+--------
      1201 |        1 |  38000
      1202 |        1 |  38000
      1203 |        2 |  38000
      1207 |        2 |  38000
(4 rows)
```

`precio_unitario` es el precio que tenía el café en el momento de la compra: si mañana sube, estas filas no cambian.

### Paso 5. Si la tienda lo hiciera: un perfil por cliente, uno a uno {fuera}

La tienda solo tiene relaciones uno a muchos y una muchos a muchos. En una relación uno a uno, cada fila tiene como mucho una pareja en la otra tabla: por ejemplo, un perfil de facturación por cliente. Se modela como el uno a muchos, con una clave foránea, y además con `UNIQUE` en esa columna, para que un cliente no pueda tener dos perfiles. `BEGIN` abre una [[transaccion]], un grupo de cambios que se guarda o se deshace entero, y `ROLLBACK` la deshace: la tabla `perfil_facturacion` existe solo durante el ejemplo.

```sql
BEGIN;
CREATE TABLE perfil_facturacion (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER NOT NULL UNIQUE REFERENCES cliente (id),
    direccion VARCHAR NOT NULL
);
INSERT INTO perfil_facturacion (cliente_id, direccion)
VALUES (1, 'Calle 10 # 5-20');    -- el perfil de Ana
INSERT INTO perfil_facturacion (cliente_id, direccion)
VALUES (1, 'Carrera 7 # 1-15');   -- un segundo perfil para Ana
ROLLBACK;
```

```text
BEGIN
CREATE TABLE
INSERT 0 1
ERROR:  duplicate key value violates unique constraint "perfil_facturacion_cliente_id_key"
DETAIL:  Key (cliente_id)=(1) already exists.
ROLLBACK
```

`UNIQUE` rechaza el segundo perfil de Ana. Sin él, la tabla lo aceptaría y la relación sería uno a muchos.

### Paso 6. En el proyecto: `Pedido.lineas` y la clave compuesta de `LineaPedido`

En la tienda, las dos relaciones salen de los modelos de `app/pedidos/models.py` ([[orm-y-sesiones]]). `foreign_key` es una clave foránea, y los dos `primary_key=True` de `LineaPedido` forman la clave compuesta del paso 3.

```python
# app/pedidos/models.py
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")   # 1:N, lado de muchos
    estado: str
    creado_en: datetime = Field(default_factory=ahora)
    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")

class LineaPedido(SQLModel, table=True):   # la tabla intermedia
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int             # datos de la relación
    precio_unitario: int
    pedido: Pedido = Relationship(back_populates="lineas")
```

`lineas` no es una columna: en la tabla no existe. Es una `Relationship`, un atributo con el que SQLModel arma la lista de líneas de un pedido: la primera vez que lees `pedido.lineas`, consulta `lineapedido` con el `id` de ese pedido. Así, de filas planas sale un objeto con su lista dentro. Lo usa `crear_pago`, que calcula el monto con `calcular_total(pedido.lineas)`.

## bad

```python
# app/pedidos/models.py, si el pedido guardara sus productos en una columna
class Pedido(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")
    productos: str                 # "43,99": los id, separados por comas
    estado: str
```

Para la base de datos, `productos` es un texto: guarda `"43,99"` aunque el producto 99 no exista, no tiene dónde poner la cantidad y no se puede unir con `producto`. Para saber qué pedidos llevan la taza hay que leer el texto de cada fila, y un [[indice]], la estructura que acelera buscar por una columna (se explica, con su ejemplo, en un tema posterior de la pista), guarda el texto entero, no cada producto.

## good

```python
# app/pedidos/models.py
class LineaPedido(SQLModel, table=True):   # una fila por producto del pedido
    pedido_id: int = Field(foreign_key="pedido.id", primary_key=True)
    producto_id: int = Field(foreign_key="producto.id", primary_key=True)
    cantidad: int
    precio_unitario: int
```

Cada producto del pedido es una fila con su clave foránea: una línea con el producto 99 falla al guardar (`IntegrityError`, por `lineapedido_producto_id_fkey`), la cantidad tiene su columna y unir con `producto` es un `JOIN`.

## bridge:typescript

En TypeScript, un cliente llega con sus pedidos dentro (`cliente.pedidos[]`) y un pedido con sus productos (`pedido.productos[]`). En la base de datos no hay listas dentro de una fila: cada pedido apunta a su cliente con `cliente_id`, y cada pareja de pedido y producto es una fila de `lineapedido`. El objeto anidado lo arma tu API o el ORM al leer. La tentación es guardar ese arreglo tal cual en una columna, y es justo lo que pierde la clave foránea.

## interview

En uno a muchos pongo la clave foránea en el lado de muchos, por ejemplo `pedido.cliente_id`. En uno a uno uso una clave foránea que además es `UNIQUE`, como `perfil_facturacion.cliente_id`. En muchos a muchos creo una tabla intermedia con dos claves foráneas y una clave primaria compuesta por las dos, y ahí guardo los datos de la relación, como la cantidad o el precio en el momento de la compra. No guardo listas en una columna: la base de datos no puede comprobar que lo apuntado existe, no hay sitio para la cantidad y no se puede unir con un `JOIN`.

## myths

- **"La clave foránea de un uno a muchos puede ir en cualquiera de las dos tablas."** Va en el lado de muchos. En `pedido`, cada fila guarda un solo `cliente_id`; en `cliente`, la fila de Marta tendría que guardar sus tres pedidos en una celda, que es la lista en una columna de `bad`.
- **"La tabla intermedia necesita su propio `id`."** No le hace falta: su clave primaria puede ser la pareja. Si le pones un `id` propio como clave primaria, la pareja deja de ser única: el café entra dos veces en el pedido 1201 sin error, salvo que añadas `UNIQUE (pedido_id, producto_id)`.
- **"Una clave foránea entre dos tablas ya hace la relación uno a uno."** Sin `UNIQUE`, la misma tabla del paso 5 acepta dos perfiles para Ana: es uno a muchos. Lo que la hace uno a uno es que la columna de la clave foránea no se pueda repetir.

## engines

- **El modelado es el mismo.** MySQL, SQL Server y Oracle modelan las tres relaciones igual: los tres tienen claves foráneas, `UNIQUE` y claves primarias de varias columnas.
- **Arreglos y JSONB en PostgreSQL.** PostgreSQL deja guardar una lista en una columna, con un arreglo (`INTEGER[]`) o con `JSONB`, pero esa columna no puede ser una clave foránea hacia `producto`: PostgreSQL responde `foreign key constraint … cannot be implemented`. Su documentación lo dice así: buscar elementos dentro de un arreglo puede ser señal de un mal diseño, y conviene una tabla aparte con una fila por elemento.
- **Bases documentales.** En una base documental como MongoDB, que guarda documentos y no filas, su documentación recomienda meter el lado de muchos dentro del documento del lado de uno (embeberlo) cuando se leen juntos, para traer todo en una sola operación. Si ese lado es muy numeroso o crece sin límite, recomienda guardarlo aparte y apuntar a él con una referencia, como una clave foránea.

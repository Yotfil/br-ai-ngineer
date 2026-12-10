---
title: El problema N+1 y SQL frente a un ORM
short: N+1 y SQL frente a ORM
summary: "Leer una relación en un bucle envía una consulta por fila: el N+1. Se arregla cargándola antes, con selectinload o joinedload."
concepts:
  n-mas-1:
    name: problema N+1
    aliases:
      - N+1 problem
      - N+1
      - n+1 queries
  carga-anticipada:
    name: carga anticipada
    aliases:
      - eager loading
      - selectinload
      - joinedload
  carga-perezosa:
    name: carga perezosa
    aliases:
      - lazy loading
      - lazy
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Una página lista 200 pedidos con su número de líneas y va lenta. El registro de SQL muestra 201 consultas. ¿Qué haces?
        options:
          - Crear un índice en la tabla `pedido`
          - Cargar las líneas por adelantado con `selectinload`, o contarlas con una consulta con `LEFT JOIN`, `COUNT` y `GROUP BY`
          - Mostrar solo 10 pedidos por página y no tocar nada más
          - Cambiar a MySQL
        answer: 1
        why: "Es un N+1: una consulta para los pedidos y una más por cada uno. Si solo necesitas el número de líneas, lo más eficiente es una sola consulta con `LEFT JOIN`, `COUNT` y `GROUP BY`."
      - q: ¿Cuál es una desventaja real de `joinedload` para una colección grande?
        options:
          - No funciona en PostgreSQL
          - Repite los datos del pedido en cada fila del resultado, y lo que devuelve la base crece
          - Hace N+1 consultas
          - No permite filtrar
        answer: 1
        why: "Un `JOIN` con una colección devuelve una fila por cada línea, con las columnas del pedido repetidas en cada una. Para colecciones, `selectinload` (dos consultas, la segunda con `IN`) suele ser la mejor opción."
---

## definition

El **problema N+1** aparece cuando una consulta trae una lista de N filas y después se envía una consulta más por cada una, para traer sus datos relacionados: N+1 viajes a la base de datos en lugar de uno o dos. Pasa sobre todo con un [[orm]], que por defecto trae una relación la primera vez que la lees: es la **carga perezosa**. La **carga anticipada** la trae de antemano, para todas las filas a la vez.

## analogy

Vas al supermercado con una lista de 20 ingredientes (la consulta que trae la lista) y vuelves a casa después de comprar cada uno (una consulta por elemento). Llegas con todo, pero hiciste 20 viajes. Llevar la lista entera y comprarlo todo en un viaje es la carga anticipada.

## problem

Con dos pedidos no se nota: tres consultas. Con mil son mil y una, cada una con su viaje a la base de datos, y la página se vuelve lenta. Y el código no lo avisa: leer las líneas de un pedido parece leer un atributo más.

## code:example

### Paso 1. Una consulta trae los pedidos de Ana

Es la tienda vista desde Python, como en [[orm-y-sesiones]]: `Pedido` y `LineaPedido` son las tablas `pedido` y `lineapedido`, y la relación `Pedido.lineas` es la lista de líneas de un pedido. El `engine` se creó con `echo=True`, así que SQLAlchemy escribe en su registro cada consulta que envía. Ana tiene dos pedidos, el 1201 y el 1202.

```python
from sqlmodel import Session, select

with Session(engine) as session:          # engine con echo=True
    consulta = select(Pedido).where(Pedido.cliente_id == 1)   # los de Ana
    pedidos = session.exec(consulta).all()
    print(len(pedidos))
# 2
```

Este es el SQL que envía, según el registro (sin la fecha y la hora, ni el `BEGIN` y el `ROLLBACK` que lo rodean):

```text
SELECT pedido.id, pedido.cliente_id, pedido.estado, pedido.creado_en
FROM pedido
WHERE pedido.cliente_id = %(cliente_id_1)s::INTEGER
[generated in 0.00006s] {'cliente_id_1': 1}
```

Una consulta, con las columnas de `pedido`. Las líneas no vienen: la relación aún no se ha leído.

### Paso 2. Leer `pedido.lineas` en un bucle envía una consulta por pedido

Dentro del mismo `with`, el bucle lee las líneas de cada pedido:

```python
    for pedido in pedidos:                  # dentro del with del paso 1
        print(pedido.id, len(pedido.lineas))   # lineas: aquí va a la base
# 1201 2
# 1202 2
```

`pedido.lineas` parece un atributo como `pedido.id`, pero la primera vez que se lee, SQLAlchemy envía una consulta para traer esas líneas. Esto es lo que añade el registro: un `SELECT` justo antes de imprimir cada pedido.

```text
SELECT lineapedido.pedido_id, lineapedido.producto_id, lineapedido.cantidad, lineapedido.precio_unitario
FROM lineapedido
WHERE %(param_1)s::INTEGER = lineapedido.pedido_id
[generated in 0.00004s] {'param_1': 1201}
SELECT lineapedido.pedido_id, lineapedido.producto_id, lineapedido.cantidad, lineapedido.precio_unitario
FROM lineapedido
WHERE %(param_1)s::INTEGER = lineapedido.pedido_id
[cached since 0.0009967s ago] {'param_1': 1202}
```

Con el paso 1, son tres consultas para dos pedidos: una para la lista y una por cada pedido. Ese es el N+1, y así se detecta: mirando el registro de SQL. Cada consulta es rápida; lo que pesa es cuántas son, y un [[indice]] no reduce ese número.

### Paso 3. `selectinload` trae todas las líneas en una segunda consulta

`pedido.lineas` es una *colección*: una lista de objetos relacionados. `selectinload` le dice a SQLAlchemy que la cargue por adelantado, para todos los pedidos de la lista. Se importa de [[sqlalchemy]], la librería sobre la que está hecho SQLModel.

```python
from sqlalchemy.orm import selectinload

with Session(engine) as session:
    consulta = (select(Pedido).where(Pedido.cliente_id == 1)
                .options(selectinload(Pedido.lineas)))   # las líneas, ya
    pedidos = session.exec(consulta).all()
    for pedido in pedidos:
        print(pedido.id, len(pedido.lineas))   # ya cargadas: sin consulta
# 1201 2
# 1202 2
```

El registro muestra dos consultas, las dos antes del bucle: la de los pedidos, igual que en el paso 1, y esta, que pide las líneas de todos ellos con `IN`, una lista con los `id` de los pedidos ([[in-vs-exists]]).

```text
SELECT lineapedido.pedido_id, lineapedido.producto_id, lineapedido.cantidad, lineapedido.precio_unitario
FROM lineapedido
WHERE lineapedido.pedido_id IN (%(primary_keys_1)s::INTEGER, %(primary_keys_2)s::INTEGER)
[generated in 0.00006s] {'primary_keys_1': 1201, 'primary_keys_2': 1202}
```

Son dos consultas, haya dos pedidos o mil: la segunda lleva más `id` dentro del `IN`.

### Paso 4. `joinedload` lo trae todo en una consulta, y repite cada pedido

`joinedload` une las dos tablas con un `JOIN` en la misma consulta.

```python
from sqlalchemy.orm import joinedload

with Session(engine) as session:
    consulta = (select(Pedido).where(Pedido.cliente_id == 1)
                .options(joinedload(Pedido.lineas)))     # un JOIN
    pedidos = session.exec(consulta).unique().all()   # cada pedido, una vez
    for pedido in pedidos:
        print(pedido.id, len(pedido.lineas))
# 1201 2
# 1202 2
```

El registro muestra una sola consulta, con un `LEFT OUTER JOIN`, que es el [[left-join]]:

```text
SELECT pedido.id, pedido.cliente_id, pedido.estado, pedido.creado_en, lineapedido_1.pedido_id, lineapedido_1.producto_id, lineapedido_1.cantidad, lineapedido_1.precio_unitario
FROM pedido LEFT OUTER JOIN lineapedido AS lineapedido_1 ON pedido.id = lineapedido_1.pedido_id
WHERE pedido.cliente_id = %(cliente_id_1)s::INTEGER
[generated in 0.00003s] {'cliente_id_1': 1}
```

Un `JOIN` devuelve una fila por cada línea, y en cada una van otra vez los datos de su pedido. Esta consulta, más corta, enseña la forma de lo que llega:

```sql
SELECT p.id, p.estado, l.producto_id
FROM pedido p
LEFT JOIN lineapedido l ON l.pedido_id = p.id
WHERE p.cliente_id = 1
ORDER BY p.id, l.producto_id;
```

```text
  id  | estado | producto_id
------+--------+-------------
 1201 | pagado |          42
 1201 | pagado |          43
 1202 | pagado |          42
 1202 | pagado |          44
(4 rows)
```

Cuatro filas para dos pedidos: cada pedido sale tantas veces como líneas tiene. Por eso `.unique()`: deja cada pedido una sola vez. Sin él, SQLAlchemy da un error, `The unique() method must be invoked on this Result, as it contains results that include joined eager loads against collections`. Con pedidos de muchas líneas, lo que repite el `JOIN` hace crecer lo que devuelve la base; para colecciones, la documentación de SQLAlchemy recomienda `selectinload`.

### Paso 5. Si solo necesitas un número, una consulta de SQL

Para mostrar cuántas líneas tiene cada pedido no hace falta cargar las líneas: basta contarlas en la base, con `LEFT JOIN`, `COUNT` y `GROUP BY` ([[group-by]]).

```sql
SELECT p.id, count(l.producto_id) AS lineas
FROM pedido p
LEFT JOIN lineapedido l ON l.pedido_id = p.id
GROUP BY p.id
ORDER BY p.id;
```

```text
  id  | lineas
------+--------
 1201 |      2
 1202 |      2
 1203 |      1
 1204 |      1
 1205 |      1
 1206 |      1
 1207 |      1
(7 rows)
```

Una consulta para los siete pedidos, y a la aplicación solo llegan los números. Es el reparto habitual entre el ORM y SQL: el ORM para el día a día, porque escribe rápido las consultas simples, pasa los valores como parámetros ([[inyeccion-sql]]) y se lleva con las migraciones ([[migraciones-con-alembic]]); SQL escrito a mano para informes, agregaciones, [[window-function]]s y cambios sobre muchas filas a la vez, como [[proyecto-informe-de-ventas]]. Y en los dos casos, saber leer el SQL que el ORM envía.

### Paso 6. En el proyecto: `crear_pago` lee las líneas de un solo pedido

La relación vive en `app/pedidos/models.py`, dentro de `Pedido` ([[orm-y-sesiones]]):

```python
# app/pedidos/models.py, dentro de Pedido
    lineas: list["LineaPedido"] = Relationship(back_populates="pedido")
```

La usa `crear_pago`, el endpoint de `POST /v1/pagos`, para calcular cuánto cobrar ([[proyecto-pedidos-con-login]]):

```python
# app/pagos/router.py, dentro de crear_pago
    pedido = session.get(Pedido, datos.pedido_id)
    monto = calcular_total(pedido.lineas)   # con el descuento de la tienda
```

Con el pedido 1204, el registro muestra dos consultas: la de `session.get`, que busca el pedido por su clave, y la de las líneas, la misma del paso 2. Aquí está bien: N es 1, un solo pedido. El N+1 aparecería en un bucle que calculara el total de muchos pedidos, como el del ejemplo riesgoso.

## bad

```python
with Session(engine) as session:
    pedidos = session.exec(select(Pedido)).all()   # 1 consulta: los pedidos
    totales = {}
    for pedido in pedidos:
        totales[pedido.id] = calcular_total(pedido.lineas)  # 1 por pedido
```

Es el ejemplo de [[orm-y-sesiones]]. `calcular_total`, de `app/pedidos/service.py`, suma las líneas de un pedido. Con dos pedidos son tres consultas; con los siete pedidos de esta pista, ocho; con 100, 101.

## good

```python
from sqlalchemy.orm import selectinload

with Session(engine) as session:
    consulta = select(Pedido).options(selectinload(Pedido.lineas))
    pedidos = session.exec(consulta).all()   # 2 consultas: pedidos y líneas
    totales = {}
    for pedido in pedidos:
        totales[pedido.id] = calcular_total(pedido.lineas)   # ya cargadas
```

Con los siete pedidos, dos consultas: la de los pedidos y la de sus líneas, con los siete `id` dentro del `IN`.

## bridge:typescript

Una lista de 50 tarjetas en la que cada tarjeta pide sus propios datos al servidor con un `fetch`: una petición para la lista y 50 más, 51 en total. Es el mismo N+1, con peticiones HTTP en lugar de consultas. Y el arreglo es el mismo: un endpoint que devuelva la lista con lo que cada tarjeta necesita, o una sola petición con todos los `id` juntos, como el `IN` de `selectinload`.

## interview

El N+1 ocurre cuando traigo una lista con una consulta y el ORM envía otra por cada elemento al leer una relación: con mil pedidos, mil y una. Es fácil de meter porque leer `pedido.lineas` parece leer un atributo, y lo detecto mirando el registro de SQL. Lo resuelvo con carga anticipada: `selectinload`, una segunda consulta con `IN` para todas las filas, que suele ser la mejor para colecciones; o `joinedload`, un solo `JOIN`, que repite los datos del padre en cada fila. Si solo necesito un número, una consulta con `LEFT JOIN`, `COUNT` y `GROUP BY`. Uso el ORM para el día a día y bajo a SQL para informes, agregaciones y cambios masivos, y sé leer el SQL que el ORM genera.

## myths

- **"Leer `pedido.lineas` no consulta nada: es un atributo."** La primera vez que lo lees, SQLAlchemy envía un `SELECT` para traer las líneas (paso 2). Para que no pase sin darte cuenta, `raiseload(Pedido.lineas)`, en `.options()` como `selectinload`, hace que leerla sin haberla cargado dé un error, `'Pedido.lineas' is not available due to lazy='raise'`, en lugar de una consulta escondida.
- **"`joinedload` siempre es mejor, porque hace una sola consulta."** Con una colección, el `JOIN` repite los datos del pedido en cada línea, y hay que añadir `.unique()` (paso 4). Para colecciones, la documentación de SQLAlchemy dice que `selectinload` es, en la mayoría de los casos, la forma más simple y eficiente.
- **"`selectinload` hace una consulta por pedido, solo que antes del bucle."** Hace una sola consulta para las líneas de todos los pedidos, con sus `id` dentro de un `IN` (paso 3): con dos pedidos y con siete, dos consultas en total.

## engines

- **No depende del motor.** El N+1 lo provocan las consultas que envía el código, no la base de datos: con MySQL, SQL Server u Oracle el bucle del paso 2 enviaría igual una consulta por pedido, y cambiar de motor no lo arregla.
- **Otros ORM.** Django carga por adelantado con `select_related`, que hace un `JOIN`, y `prefetch_related`, que hace una consulta aparte por relación y junta los resultados en Python. En Hibernate, `join fetch`; en Entity Framework, `Include`; en TypeORM, `leftJoinAndSelect`.

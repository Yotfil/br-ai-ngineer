---
title: Diseño de una API REST
summary: Recursos con sustantivos en plural, la acción en el método, y lo que filtra o pagina una colección en la query string.
concepts:
  paginacion:
    name: paginación
    aliases:
      - pagination
  paginacion-por-cursor:
    name: paginación por cursor
    aliases:
      - cursor pagination
      - cursor
      - offset
  versionado-de-api:
    name: versionado de API
    aliases:
      - API versioning
exercises:
  - type: verdict
    prompt: "Revisa este diseño: ¿cada endpoint está bien o tiene un error?"
    items:
      - statement: GET /v1/clientes/7
        ok: true
        why: "Correcto: la colección en plural y, detrás, el id del elemento que quieres. Es la forma colección y elemento."
      - statement: POST /v1/crearPedido
        ok: false
        why: "Verbo en la URL. La acción ya la dice el método: crear un pedido es POST sobre la colección, POST /v1/pedidos."
      - statement: GET /v1/productos?categoria=cafe
        ok: true
        why: "Correcto: filtrar elige qué elementos de la colección quieres, así que va en la query string; la ruta sigue nombrando la colección."
      - statement: GET /v1/pedidos/1093/eliminar
        ok: false
        why: "Lleva un verbo en la ruta y usa GET para cambiar algo, cuando un GET solo debe leer. La forma REST es DELETE /v1/pedidos/1093."
      - statement: PATCH /v1/clientes/7
        ok: true
        why: "Correcto: PATCH sobre un elemento concreto de la colección cambia solo los campos que envías."
      - statement: GET /v1/cliente/7/pedido
        ok: false
        why: "Mezcla singulares con la convención de plurales, y pedido en singular no dice si quieres uno o todos. Los pedidos del cliente 7 serían /v1/clientes/7/pedidos."
      - statement: POST /v1/pedidos/1093/pagos
        ok: true
        why: "Correcto: crea un pago como sub-recurso del pedido, y la ruta ya dice de qué pedido es. Es una de las dos formas válidas; la otra, la que eligió la tienda, es POST /v1/pagos con el pedido en el cuerpo."
      - statement: GET /v1/pedidos?page=999999
        ok: false
        why: "Funciona, pero paginar por desplazamiento obliga a la base de datos a calcular todas las filas que se salta, y a esa profundidad son muchísimas. Con tanto volumen conviene un cursor."
---

## definition

Diseñar una API REST es elegir sus direcciones para que quien la usa pueda adivinarlas. Cada ruta nombra un **recurso** con un sustantivo, en plural cuando es una colección (`/v1/pedidos`), y la acción la dice el método HTTP: crear un pedido es `POST /v1/pedidos`, no `POST /v1/crearPedido`.

Lo que elige o recorta una colección va en la query string, después del `?`. Ahí va la **paginación**: devolver una colección larga por partes, una página cada vez. Y la ruta empieza con la versión, `/v1`, para poder cambiar la API algún día sin romper a quien ya la usa: eso es **versionar** la API.

## analogy

Las señales de un aeropuerto. Todas siguen el mismo esquema, «Puertas B → Puerta B5» (la colección y, dentro, un elemento), y ninguna dice «camine hacia el avión»: lo que haces lo decides tú (el método). La pantalla de salidas muestra los vuelos de diez en diez y pasa a los diez siguientes (la paginación). Y cuando el aeropuerto cambia de señales, deja las viejas un tiempo junto a las nuevas (la versión).

## problem

Si cada endpoint se nombra a su manera (`/v1/obtenerClientes`, `/v1/cliente/crear`), quien usa la API no puede adivinar ninguna ruta: tiene que buscarlas una por una en la documentación. Si una colección se devuelve entera, una tienda con miles de productos los envía todos en cada petición. Y si una API sin versión renombra un campo, todos los clientes que lo leían se rompen a la vez.

## code:wire

### Momento 1. Las rutas de la tienda: un sustantivo por recurso y el método para la acción

```http
GET    /v1/productos       # la colección de productos, por páginas
GET    /v1/productos/42    # un producto: la colección y su id
POST   /v1/pedidos         # crear un pedido
GET    /v1/pedidos         # los pedidos del cliente del token
GET    /v1/pedidos/1093    # un pedido
DELETE /v1/pedidos/1093    # cancelarlo
POST   /v1/pagos           # pagar un pedido: crea un pago
POST   /v1/clientes        # registrarse
GET    /v1/clientes/me     # tus datos
GET    /v1/clientes/1      # los datos del cliente 1, si eres tú
PUT    /v1/clientes/1      # reemplazar tus datos
PATCH  /v1/clientes/1      # cambiar solo algunos
POST   /v1/login           # obtener el token
```

Cada recurso tiene un sustantivo en plural (`productos`, `pedidos`, `pagos`, `clientes`), también al pedir un elemento: `/v1/clientes/1`, no `/v1/cliente/1`. La acción la pone el método: `GET` solo lee, y por eso cancelar es `DELETE` y no un `GET` a una ruta con un verbo ([[metodos-seguros-idempotentes]]); `PUT` reemplaza los datos enteros y `PATCH` cambia solo los campos que envías ([[metodos-http]]). `/v1/login` es la excepción: no lee ni crea un recurso de la tienda, entrega un token. La guía de diseño de APIs de Microsoft admite rutas así para lo que no encaja en un recurso, pero pide usarlas poco.

### Momento 2. Una página de productos: `pagina` y `tamano` en la query string

```http
GET /v1/productos?pagina=1&tamano=2 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=60

[{"id":42,"nombre":"café","precio":38000},{"id":43,"nombre":"taza","precio":25000}]
```

`pagina` dice qué página quieres y `tamano`, cuántos productos trae cada una; sin ellos, la tienda usa la página 1 y 20 productos. Van en la query string porque no nombran un recurso: recortan la colección ([[anatomia-url]]). Por la misma razón, filtrar (quedarte con los productos de una categoría, `?categoria=cafe`) y ordenar irían ahí; la tienda no filtra ni ordena, solo pagina. La respuesta es la lista, sin nada alrededor. `Cache-Control` es el de [[cache-http]]: cualquier caché puede guardar esta página 60 segundos.

### Momento 3. Más allá de la última página: una lista vacía

```http
GET /v1/productos?pagina=3&tamano=2 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=60

[]
```

Con los tres productos de los ejemplos, la página 2 trae el molinillo y la 3 ya no trae nada. No es un 404: la colección existe, solo que esa página está vacía. Como la respuesta no dice cuántas páginas hay, el cliente sabe que llegó al final cuando una página trae menos productos de los que pidió.

Esto es **paginar por desplazamiento** (en inglés, *offset*): la página 3 de tamaño 2 es «sáltate 4 y dame 2». Otras API llaman `page` a la página. Tiene dos costos. La base de datos calcula igualmente las filas que se salta, así que una página muy lejana es lenta: la documentación de PostgreSQL lo advierte para un `OFFSET` grande. Y si la lista va de lo más nuevo a lo más viejo y llega un producto mientras pasas de página, todo se corre un puesto: la página 2 repite el último producto de la 1.

`tamano` no tiene máximo en la tienda. Conviene ponérselo, y la guía de diseño de APIs de Microsoft lo recomienda contra los ataques de denegación de servicio: sin él, un cliente que pida un millón de productos por página obliga al servidor a leer y enviar la tabla entera.

### Momento 4. En otra API: paginar con cursor {fuera}

```http
GET /productos?limite=2&despues=42 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json

{"datos":[{"id":43,"nombre":"taza","precio":25000},
          {"id":44,"nombre":"molinillo","precio":120000}],
 "siguiente":"44"}
```

No es la tienda: es otra API con los mismos productos. En lugar de un número de página, el cliente envía un **cursor**, una marca de dónde terminó lo que ya vio: aquí, el id del último producto, 42. El servidor responde los que vienen después y el cursor para seguir, `"siguiente":"44"`; por eso la lista va dentro de un objeto, y no sola como en la tienda. Los nombres (`limite`, `despues`, `datos`, `siguiente`) son de este ejemplo: cada API elige los suyos, y Stripe, por ejemplo, llama `starting_after` al cursor.

La consulta ya no se salta filas: pide «los productos con id mayor que 42». Un producto nuevo no corre las páginas, porque el cursor apunta a un producto y no a una posición. A cambio, no puedes saltar a la página 50: solo avanzar de una en una.

## code:server

### Paso 1. El registro, el login y las dos lecturas

En la tienda, el diseño se ve en los decoradores. Estos son los de `app/clientes/router.py`, en el orden del archivo, con la línea `def` de cada uno y `...` en lugar del cuerpo.

```python
# app/clientes/router.py
@router.post("/v1/clientes", status_code=201, response_model=ClientePublico)   # crear: POST a la colección
def crear_cliente(datos: ClienteCrear, session: SessionDep): ...

@router.post("/v1/login", response_model=Token)               # una acción que no es un recurso
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep): ...

@router.get("/v1/clientes/me", response_model=ClientePublico)    # va antes que {id}: si no, "me" sería un id
def obtener_cliente_actual(cliente: ClienteActual): ...

@router.get("/v1/clientes/{id}", response_model=ClientePublico)  # un elemento de la colección
def obtener_cliente(id: int, cliente: ClienteActual): ...
```

### Paso 2. Reemplazar y modificar el mismo elemento

```python
# app/clientes/router.py (sigue)
@router.put("/v1/clientes/{id}", response_model=ClientePublico)     # la misma ruta: cambia el método
def reemplazar_cliente(id: int, datos: ClienteBase, cliente: ClienteActual, session: SessionDep): ...

@router.patch("/v1/clientes/{id}", response_model=ClientePublico)   # y el modelo de entrada
def actualizar_cliente(id: int, datos: ClienteActualizar, cliente: ClienteActual, session: SessionDep): ...
```

Seis rutas para un solo recurso, el cliente: la colección `/v1/clientes` y cada elemento `/v1/clientes/{id}`, y el método distingue leer, reemplazar y modificar. Por qué `me` va antes que `{id}` está en [[rutas-y-parametros]]; los cuerpos, en [[autenticacion-en-fastapi]] y [[metodos-http]]. El listado paginado de productos se ve en [[anatomia-url]] y en [[proyecto-api-completa]].

## bad

```http
GET  /v1/obtenerClientes
POST /v1/cliente/crear
GET  /v1/clientes/1/pedidos/1093/lineas/42/producto
```

Verbos en la ruta y singular mezclado con plural: quien usa la API no puede adivinar la ruta siguiente. La tercera encadena cuatro niveles para llegar a un producto que ya tiene su propia dirección, `/v1/productos/42`, y deja de servir si un día cambia cómo se relacionan esos recursos.

## good

```http
POST /v1/clientes
GET  /v1/pedidos/1093
GET  /v1/productos?pagina=2&tamano=10
```

Sustantivos en plural, el método dice la acción, cada recurso se pide por su propia dirección y la paginación va en la query string.

## bridge:typescript

Una tabla con botones de página («1 2 3 … 50») necesita saltar a cualquier página: encaja con paginar por número de página. Un scroll infinito solo pide «los siguientes»: encaja con un cursor, y no repite elementos aunque lleguen nuevos mientras el usuario baja. Cuando la API es de tu propio frontend, elige la paginación según la pantalla que la va a usar.

## interview

Modelo el dominio como recursos con sustantivos en plural, como `/v1/pedidos` y `/v1/clientes`, y dejo que el método diga la acción: `POST /v1/pedidos` crea y `DELETE /v1/pedidos/1093` cancela. Lo que filtra, ordena o pagina una colección va en la query string. Anido como mucho colección, elemento y colección; más allá, cada recurso va por su propia ruta. Para paginar uso número de página y tamaño cuando la tabla es moderada y la interfaz necesita saltar entre páginas, y un cursor cuando hay mucho volumen o datos que cambian, porque no obliga a la base de datos a calcular las filas que se salta; y siempre pongo un tamaño máximo. Versiono desde el primer día, normalmente en la ruta, como `/v1`, y solo saco una versión nueva ante un cambio incompatible, como quitar o renombrar un campo.

## myths

- **"Toda relación se expresa anidando rutas."** Un nivel sirve para decir de quién es algo: `/v1/clientes/1/pedidos` serían los pedidos del cliente 1. Más niveles cuestan de mantener y se rompen si la relación cambia; la guía de diseño de APIs de Microsoft recomienda no pasar de colección, elemento y colección. La tienda ni siquiera anida ese nivel: `GET /v1/pedidos` ya devuelve los pedidos del cliente del token, así que su id no hace falta en la ruta.
- **"Una acción que no es leer, crear, modificar o borrar necesita un verbo en la ruta."** Muchas veces la acción crea algo: pagar un pedido crea un pago. Se puede escribir como un **sub-recurso** del pedido, `POST /v1/pedidos/1093/pagos`, con el pedido en la ruta, o como una colección propia, `POST /v1/pagos`, con el pedido en el cuerpo. Las dos son válidas; la tienda eligió la segunda. Y cancelar lo resuelve el método `DELETE`.
- **"Versionar es cambiar la ruta en cada cambio."** Una versión nueva solo hace falta ante un cambio incompatible, el que rompe a quien ya usa la API: quitar o renombrar un campo de la respuesta o un parámetro. Añadir un campo a la respuesta no rompe a nadie. Y la versión no tiene que ir en la ruta: la API de GitHub, por ejemplo, la recibe en una cabecera, `X-GitHub-Api-Version`.

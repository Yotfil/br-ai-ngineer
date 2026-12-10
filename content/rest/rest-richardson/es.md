---
title: "REST: restricciones y modelo de Richardson"
summary: REST es un estilo de arquitectura definido por seis restricciones; el modelo de Richardson ordena en niveles cuánto se acerca una API a él.
concepts:
  restricciones-rest:
    name: restricciones REST
    aliases:
      - REST constraints
  modelo-de-richardson:
    name: modelo de Richardson
    aliases:
      - Richardson maturity model
  hateoas:
    name: HATEOAS
    aliases: []
---

## definition

**REST** es un estilo de arquitectura, no un protocolo ni un estándar: un conjunto de reglas, las **restricciones**, que Roy Fielding describió en su tesis doctoral en el año 2000. Son seis: cliente-servidor (la interfaz y los datos van por separado), sin estado, cacheable, interfaz uniforme, sistema en capas y, como opcional, código bajo demanda (el servidor puede enviar código, como un script, para que el cliente lo ejecute).

El **modelo de Richardson**, de Leonard Richardson, ordena en niveles del 0 al 3 los pasos hacia una API REST: recursos con su propia dirección (nivel 1), los métodos y los códigos de HTTP (nivel 2) y respuestas con enlaces que dicen qué se puede hacer después (nivel 3). A esa idea del nivel 3 se la llama **HATEOAS** (*Hypertext As The Engine Of Application State*): los enlaces guían al cliente.

## analogy

Una biblioteca. Cada libro tiene su propia signatura (el recurso con su dirección, nivel 1); todos se piden con los mismos formularios, uno para llevarlo y otro para devolverlo (los métodos de HTTP, nivel 2); y la ficha del libro te dice qué puedes hacer ahora: «disponible: llévatelo» o «prestado: resérvalo» (los enlaces del nivel 3). Una biblioteca de nivel 0 tendría una sola ventanilla, donde entregas una nota que dice lo que quieres.

## problem

Con una API de nivel 0, todo va por un solo `POST` a una sola dirección: el método no dice si la operación solo lee o cambia algo, así que ni un caché ni un reintento automático pueden fiarse de él ([[metodos-seguros-idempotentes]]). Con REST, la propia petición dice qué es: el método, la dirección del recurso y el código de la respuesta.

## code:wire

### Momento 1. Nivel 0, en otra API: todo por un solo `POST` {fuera}

```http
POST /api HTTP/1.1
Content-Type: application/json

{"accion":"cancelarPedido","id":1093}
```

Una sola dirección y un solo método; lo que se quiere hacer va dentro del cuerpo. Martin Fowler, en su artículo sobre el modelo, lo describe como usar HTTP solo de túnel. El nivel 1 ya da a cada recurso su propia dirección, pero sigue haciéndolo todo con `POST`. La tienda no es así: está en el nivel 2, como el momento siguiente.

### Momento 2. Nivel 2, la tienda: el recurso, el método y el código

```http
DELETE /v1/pedidos/1093 HTTP/1.1
Authorization: Bearer <token de Ana>

HTTP/1.1 204 No Content
```

El recurso es el pedido 1093, con su dirección; el método dice qué se hace con él, cancelarlo ([[metodos-seguros-idempotentes]]); y el código, cómo salió: 204, sin cuerpo. Con el pedido de otro cliente sería 403, y si ya no estuviera pendiente, 409. Así se usa la **interfaz uniforme**: todos los recursos de la tienda se manejan con los mismos métodos y responden con los mismos códigos.

### Momento 3. Así sería el nivel 3: la respuesta dice qué puedes hacer {fuera}

```http
GET /v1/pedidos/1093 HTTP/1.1
Authorization: Bearer <token de Ana>

HTTP/1.1 200 OK
Content-Type: application/json

{"id":1093,"estado":"pendiente",
 "enlaces":{"self":{"href":"/v1/pedidos/1093"},
            "pagar":{"href":"/v1/pagos","metodo":"POST"},
            "cancelar":{"href":"/v1/pedidos/1093","metodo":"DELETE"}}}
```

Es un ejemplo recortado, no la tienda: la tienda no envía enlaces. Los enlaces dicen qué se puede hacer ahora con el pedido: verlo, pagarlo o cancelarlo, cada uno con su dirección y su método. Con el pedido cancelado, los de pagar y cancelar no estarían, y el cliente no tendría que conocer la regla: le basta con ver qué enlaces llegan. Los nombres (`enlaces`, `href`, `metodo`) son de este ejemplo: según Fowler, no hay un estándar absoluto para escribirlos.

## code:server

En la tienda, el nivel 2 está en los decoradores de `app/pedidos/router.py`. Cada uno junta el método, la ruta completa (los routers de la tienda no usan prefijo) y, si no es 200, el código de estado.

```python
# app/pedidos/router.py
@router.post("/v1/pedidos", status_code=201, response_model=PedidoPublico)   # crear: 201
def crear_pedido(datos: PedidoCrear, cliente: ClienteActual, session: SessionDep, response: Response): ...

@router.get("/v1/pedidos")                                                   # la colección
def listar_pedidos(cliente: ClienteActual, session: SessionDep): ...

@router.get("/v1/pedidos/{id}")                                              # un elemento
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep): ...

@router.delete("/v1/pedidos/{id}", status_code=204)                          # cancelar: 204
def cancelar_pedido(id: int, cliente: ClienteActual, session: SessionDep): ...
```

Los cuerpos (`...`) están en [[proyecto-crear-pedido]], [[inyeccion-con-depends]], [[codigos-de-estado]] y [[metodos-seguros-idempotentes]]. La colección y cada pedido son dos recursos, con dos direcciones: `/v1/pedidos` y `/v1/pedidos/{id}`.

## bad

```http
POST /api   {"accion":"obtenerPedido","id":1093}
POST /api   {"accion":"cancelarPedido","id":1093}
```

Nivel 0: una sola dirección y un solo método. Leer y cancelar se ven iguales desde fuera, así que un caché no sabe que la primera es una lectura que podría guardar, y un reintento no sabe si repetir es seguro.

## good

```http
GET    /v1/pedidos/1093   → 200
DELETE /v1/pedidos/1093   → 204
```

Nivel 2: la dirección dice sobre qué recurso, el método qué se hace, y el código cómo salió.

## bridge:typescript

Un módulo cliente con `getAll`, `getById`, `create`, `update` y `remove` encaja casi uno a uno con una API de nivel 2. Si tu cliente tiene una sola función `ejecutarAccion(tipo, datos)` contra una sola dirección, estás consumiendo un nivel 0. Y con una API de nivel 3, tu código no arma las direcciones: sigue los enlaces que llegan en la respuesta.

## interview

REST es un estilo de arquitectura que definió Roy Fielding en el año 2000 con seis restricciones: cliente-servidor, sin estado, cacheable, interfaz uniforme, sistema en capas y código bajo demanda, que es opcional. El modelo de Richardson lo vuelve práctico: en el nivel 0 hay un solo endpoint al que todo llega por POST; en el 1, cada recurso tiene su dirección; en el 2 se usan los métodos y los códigos de HTTP; y en el 3, HATEOAS, las respuestas traen enlaces que dicen qué se puede hacer después. Mi API está en el nivel 2: rutas como `/v1/pedidos/{id}` con GET y DELETE, y 201, 204, 403 o 409 según el caso. Para Fielding, sin hipermedia no hay REST completo, así que una API de nivel 2 se acerca a REST pero no lo cumple entero.

## myths

- **"REST es HTTP con JSON."** REST es un conjunto de restricciones, no un formato, y una API con JSON por HTTP puede ser de nivel 0. La tienda cumple varias: es sin estado, porque cada petición lleva su token ([[http-sin-estado]]); es cacheable, porque marca con `Cache-Control` qué respuestas se pueden guardar ([[cache-http]]); tiene una interfaz uniforme; y admite capas, porque un proxy puede ir delante sin que el cliente lo note ([[https-tls]]).
- **"Una API de nivel 2 ya es REST."** Fowler cuenta que, para Fielding, el nivel 3 es una condición previa de REST: la hipermedia es una de sus restricciones. Los niveles son una forma de avanzar hacia REST, no su definición. La tienda es de nivel 2.
- **"REST es CRUD: cada recurso es una tabla que el cliente edita."** Para Fielding, un recurso es cualquier información que se pueda nombrar, y puede ser un proceso. `POST /v1/pagos` no guarda lo que envía el cliente: pone en marcha el cobro de un pedido, y el pago creado es el resultado.

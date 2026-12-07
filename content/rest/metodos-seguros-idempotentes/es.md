---
title: Métodos seguros e idempotentes
summary: Un método es seguro si no cambia nada en el servidor, e idempotente si repetirlo deja el servidor igual que enviarlo una vez.
concepts:
  idempotencia:
    name: idempotencia
    aliases:
      - idempotency
  metodo-seguro:
    name: método seguro
    aliases:
      - safe method
exercises:
  - type: choice
    prompt: ¿Qué método o respuesta corresponde?
    items:
      - q: ¿Cuál de estas operaciones es idempotente?
        options:
          - POST /pedidos
          - 'PATCH /productos/42 {"stock": "+1"}'
          - DELETE /pedidos/9
          - POST /pagos
        answer: 2
        why: "Repetir el DELETE deja el pedido igual que la primera vez. En la tienda, DELETE no lo borra, lo cancela: el segundo responde 409, pero el pedido sigue cancelado. Cada POST crea algo nuevo, y ese PATCH suma uno más en cada envío."
      - q: Un GET /v1/reportes/generar crea un archivo nuevo cada vez que se llama. ¿Qué principio rompe?
        options:
          - Solo la idempotencia
          - La seguridad del método (y también la idempotencia)
          - Ninguno, es válido
          - Solo el cacheo
        answer: 1
        why: "Un GET solo debe leer: si crea un archivo, cambia el servidor y deja de ser seguro. Y como cada llamada crea otro, repetirlo tampoco deja todo igual. Crear algo es trabajo de POST."
  - type: classify
    prompt: ¿Qué método HTTP corresponde?
    categories:
      - GET
      - POST
      - PUT
      - PATCH
      - DELETE
    items:
      - text: Crear un pedido nuevo
        category: POST
        why: "Crea un recurso nuevo cuya dirección elige el servidor; por eso, repetirlo crea otro."
      - text: Listar los productos de la categoría café
        category: GET
        why: "Solo lee; la categoría iría en la URL, como una opción de la lista."
      - text: Reemplazar todos los datos del cliente 7
        category: PUT
        why: "Se envían todos los datos para reemplazar los que hay; repetirlo deja al cliente igual."
      - text: Cambiar solo el estado del pedido a «enviado»
        category: PATCH
        why: "Cambia una parte del recurso, no el recurso entero."
      - text: Eliminar el producto 3
        category: DELETE
        why: "Pide quitar un recurso concreto; repetirlo no quita nada más."
---

## definition

Un método es **seguro** si solo lee: no cambia nada en el servidor. GET, HEAD y OPTIONS son seguros. Un método es **idempotente** si enviarlo una vez o varias deja el servidor igual: lo son los seguros, PUT y DELETE. POST no garantiza ninguna de las dos cosas, y PATCH, tampoco.

Recuerda qué pide cada uno ([[metodos-http]]): GET lee, POST crea o procesa, PUT reemplaza el recurso entero, PATCH cambia una parte y DELETE pide eliminarlo.

## analogy

El botón del ascensor es idempotente: oprimirlo cinco veces no llama a cinco ascensores (el estado, un ascensor en camino, es el mismo). Una máquina de dulces no lo es: cada moneda saca otro dulce (como cada POST crea otro pedido). Mirar el tablero de los pisos es seguro: no cambia nada (como un GET).

## problem

Cuando una petición se queda sin respuesta, quien la envió no sabe si llegó. Si el método es idempotente, reintentar no hace daño, y por eso un cliente puede repetirla solo. Si no lo es, el reintento puede crear un pedido de más: hay que protegerlo con una clave de idempotencia ([[idempotencia-en-la-practica]]).

## code:wire

### Momento 1. `POST` dos veces: dos pedidos

```http
POST /v1/pedidos HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"lineas":[{"producto_id":42,"cantidad":2}]}

HTTP/1.1 201 Created
Location: /v1/pedidos/1093

# la red falla, el cliente reintenta con el mismo cuerpo:
HTTP/1.1 201 Created
Location: /v1/pedidos/1094             # otro pedido: Ana tiene dos
```

Cada `POST` a la lista crea un pedido nuevo: no es idempotente. Pagar dos veces el mismo pedido, en cambio, no cobra dos veces en la tienda: el segundo pago responde 409, porque el pedido ya no está pendiente. Cómo se protege de verdad un reintento se ve en [[idempotencia-en-la-practica]].

### Momento 2. `DELETE` dos veces: el pedido sigue cancelado

```http
DELETE /v1/pedidos/1093 HTTP/1.1
Authorization: Bearer <token de Ana>

HTTP/1.1 204 No Content                # cancelado; sin cuerpo

# el reintento:
HTTP/1.1 409 Conflict                  # ya no estaba pendiente...
Content-Type: application/json

{"detail":"El pedido ya no está pendiente"}   # ...y sigue cancelado, como tras el primero
```

La respuesta cambió, 204 y luego 409, pero el pedido quedó igual las dos veces: cancelado. La idempotencia habla del estado del servidor, no de la respuesta.

### Momento 3. `PUT` dos veces: el cliente queda igual

```http
PUT /v1/clientes/1 HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"nombre":"Ana","email":"ana@nuevo.example"}

HTTP/1.1 200 OK                        # y el reintento recibe lo mismo
Content-Type: application/json

{"nombre":"Ana","email":"ana@nuevo.example","id":1}
```

`PUT` envía el valor final, no un cambio que se suma: repetirlo escribe otra vez los mismos datos.

## code:server

En la tienda, cancelar es este endpoint. `ClienteActual` es el cliente dueño del token y `SessionDep`, la sesión de base de datos ([[inyeccion-con-depends]]).

```python
# app/pedidos/router.py
@router.delete("/v1/pedidos/{id}", status_code=204)   # 204: la respuesta va sin cuerpo
def cancelar_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    pedido = session.get(Pedido, id)
    if pedido is None:                                  # 1. no existe: 404
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if pedido.cliente_id != cliente.id:                 # 2. es de otro cliente: 403
        raise HTTPException(status_code=403, detail="No es tu pedido")
    if pedido.estado != "pendiente":                    # 3. ya cancelado: 409, sin cambiar nada
        raise HTTPException(status_code=409, detail="El pedido ya no está pendiente")
    pedido.estado = "cancelado"                         # 4. no se borra: queda como cancelado
    session.commit()
```

FastAPI llama a esta función con cada `DELETE /v1/pedidos/{id}`. El paso 3 es el que hace idempotente el reintento: un pedido ya cancelado no cambia. Las tres comprobaciones son las mismas que hace el pago, con los mismos textos.

## bad

```http
GET /v1/pedidos/1093/cancelar
```

Un GET con efecto. El estándar define los métodos seguros para que los programas que recorren enlaces solos, como un buscador, y el cacheo que pide páginas por adelantado puedan enviar GET sin miedo: un GET no debería cambiar nada. Cualquiera de ellos cancelaría el pedido.

## good

```http
DELETE /v1/pedidos/1093
```

El método dice que la petición cambia algo, y no es una dirección que se pueda seguir como un enlace. Además, como DELETE es idempotente, el cliente puede reintentarlo si la red falla.

## bridge:typescript

Un bucle de reintento que envuelve `fetch` y se aplica a todas las peticiones es peligroso justo por esto: reintentar un GET o un DELETE está bien, pero reintentar el POST que crea un pedido puede crear dos. Una función de reintento bien hecha mira el método: solo repite los idempotentes, o las peticiones que llevan una clave de idempotencia.

## interview

Un método seguro solo lee: no debe cambiar el estado del servidor, como GET, HEAD y OPTIONS. Idempotente significa que el efecto de enviar la misma petición varias veces es el mismo que el de enviarla una: lo son los seguros, PUT y DELETE. POST no lo es, y PATCH no está garantizado. Importa por los reintentos: si una petición se queda sin respuesta, repetir una idempotente es inofensivo, pero repetir un POST puede duplicar un pedido o un pago. Por eso, para esas operaciones se usan claves de idempotencia.

## myths

- **"Idempotente significa que la respuesta es siempre la misma."** Lo que no cambia es el estado. En la tienda, el primer DELETE responde 204 y el segundo 409, y el pedido sigue cancelado. En una API que borra de verdad, el segundo DELETE puede responder 404 por la misma razón: el recurso ya no está.
- **"GET es seguro porque el framework lo garantiza."** Es una promesa que cumples tú. FastAPI ejecuta lo que escribas dentro de un GET, también si guarda algo en la base de datos.
- **"PATCH nunca es idempotente."** Puede serlo: el de la tienda escribe el email nuevo, y repetirlo deja el mismo email. Pero el estándar no lo garantiza, porque un PATCH también puede describir un cambio que se suma, como "añade 1 al stock", y cada reintento sumaría otro.

---
title: CORS y el preflight con OPTIONS
summary: CORS es el mecanismo con el que el servidor le dice al navegador qué otros orígenes pueden leer sus respuestas.
concepts:
  cors-concepto:
    name: CORS
    aliases: []
  preflight:
    name: preflight
    aliases: []
  origen:
    name: origen
    aliases:
      - origin
---

## definition

Un **origen** es la combinación de esquema, dominio y puerto de una dirección: `https://app.tienda.co` y `https://api.tienda.co` son orígenes distintos, porque cambia el dominio. Por seguridad, el navegador no deja que el JavaScript de una página lea las respuestas de otro origen. **CORS** (*Cross-Origin Resource Sharing*) es el mecanismo con el que el servidor le dice al navegador qué otros orígenes sí pueden leerlas, con las cabeceras `Access-Control-Allow-*`.

Antes de algunas peticiones, el navegador pregunta primero si puede enviarlas: es el **preflight**, una petición `OPTIONS` que lanza él solo.

## analogy

Un edificio con portero (el navegador). Si llegas de otra torre (otro origen) con un paquete grande, el portero llama antes al apartamento: «¿recibe paquetes de la torre B?» (el preflight), y solo te deja subir si el residente (el servidor) dice que sí. Con una visita corta no llama, pero solo te deja ver la respuesta del residente si este dijo que acepta visitas de tu torre (`Access-Control-Allow-Origin`).

## problem

Sin esa regla del navegador, cualquier página que visites podría pedir tus datos a otro sitio, con tus cookies, y leerlos. Sin CORS en la API, el frontend de la tienda, que vive en `https://app.tienda.co`, no podría leer ni una respuesta de `https://api.tienda.co`. Y mal configurado, por ejemplo aceptando cualquier origen junto con las cookies, la protección desaparece.

## code:wire

### Momento 1. El preflight: el navegador pregunta antes de crear un pedido

```http
OPTIONS /v1/pedidos HTTP/1.1
Host: api.tienda.co
Origin: https://app.tienda.co                       # desde dónde viene la página
Access-Control-Request-Method: POST                 # qué método quiere usar
Access-Control-Request-Headers: authorization, content-type   # y con qué cabeceras

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.tienda.co
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE
Access-Control-Allow-Headers: Accept, Accept-Language, Authorization, Content-Language, Content-Type, Idempotency-Key
Access-Control-Max-Age: 600                         # puede reutilizar esta respuesta 600 segundos
Content-Type: text/plain; charset=utf-8

OK
```

El navegador lo envía solo, antes del `POST`, porque la petición lleva `Authorization` y un `Content-Type: application/json`, que no están entre lo que se envía sin preguntar. Lo responde el middleware de CORS de la tienda, sin llegar al endpoint: 200 y el texto `OK`. Durante los 600 segundos de `Access-Control-Max-Age`, el navegador no vuelve a preguntar por esa petición. La respuesta está recortada: lleva también una cabecera `Vary` larga.

### Momento 2. La petición real

```http
POST /v1/pedidos HTTP/1.1
Host: api.tienda.co
Origin: https://app.tienda.co
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"lineas":[{"producto_id":42,"cantidad":2}]}

HTTP/1.1 201 Created
Location: /v1/pedidos/1093
Access-Control-Allow-Origin: https://app.tienda.co  # esta página puede leer la respuesta
Vary: Origin                                         # la respuesta depende del origen
```

Es el pedido de [[codigos-de-estado]], ahora desde el frontend. Con `Access-Control-Allow-Origin` igual a su origen, el navegador deja que la página lea la respuesta. `Vary: Origin` avisa a un caché de que esa cabecera cambia según quién pregunte ([[cabeceras]]). La respuesta está recortada: el pedido nuevo va en el cuerpo, que aquí no se muestra.

### Momento 3. Desde otro origen: el servidor responde, el navegador no deja leer

```http
OPTIONS /v1/pedidos HTTP/1.1
Host: api.tienda.co
Origin: https://otra-tienda.example
Access-Control-Request-Method: POST
Access-Control-Request-Headers: authorization, content-type

HTTP/1.1 400 Bad Request                             # sin Access-Control-Allow-Origin
Content-Type: text/plain; charset=utf-8

Disallowed CORS origin
```

El middleware rechaza el preflight con 400, y el navegador ya no envía el `POST`. La respuesta está recortada: lleva también las demás cabeceras del momento 1, salvo `Access-Control-Allow-Origin`.

```http
GET /v1/productos/42 HTTP/1.1
Host: api.tienda.co
Origin: https://otra-tienda.example

HTTP/1.1 200 OK                                      # sin Access-Control-Allow-Origin
Content-Type: application/json

{"id":42,"nombre":"café","precio":38000}
```

Un `GET` sin cabeceras propias no lleva preflight: llega, y la tienda responde 200 con el producto. Pero sin `Access-Control-Allow-Origin`, el navegador no deja que la página lea la respuesta; a tu código solo le llega un error sin detalles, y el motivo aparece en la consola. El servidor respondió: quien bloquea es el navegador.

## code:server

En la tienda, todo lo anterior lo hace este middleware de `app/main.py`, el de [[middleware-y-cors]].

```python
# app/main.py
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings     # cors_origins: el frontend y el de desarrollo

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,   # 1. a estos les devuelve Access-Control-Allow-Origin
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],             # 2. los de la tienda
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],  # 3. las del frontend
)
```

`settings.cors_origins` es `["https://app.tienda.co", "http://localhost:4200"]`. No lleva `allow_credentials`, la opción que deja enviar cookies a otro origen, porque el token de la tienda viaja en `Authorization`. `Accept`, `Accept-Language`, `Content-Language` y `Content-Type` se aceptan siempre: por eso aparecen en el momento 1 sin estar en la lista. Y `max_age` no se escribe: 600 es su valor por defecto.

## bad

```http
Origin: https://sitio-malo.example

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://sitio-malo.example   # devuelve el origen que llegue
Access-Control-Allow-Credentials: true                   # y deja enviar las cookies
```

Devolver el origen que llega es lo mismo que permitirlos todos. Con `Access-Control-Allow-Credentials: true`, cualquier página puede llamar a la API con las cookies de quien la visita y leer sus datos.

## good

```http
Origin: https://app.tienda.co

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.tienda.co        # solo si está en la lista
Vary: Origin
```

La API compara el origen con una lista de orígenes conocidos y solo a esos les devuelve `Access-Control-Allow-Origin`.

## bridge:typescript

El error de CORS que ves en la consola no quiere decir que tu petición no llegó: en el momento 3, la tienda respondió 200 y el navegador escondió la respuesta. A tu `fetch` solo le llega un error sin detalles; el porqué está en la consola. Con curl o con Postman nunca lo ves, porque CORS lo aplica el navegador. Y un proxy en el servidor de desarrollo lo «arregla» porque la petición sale del mismo origen que la página, no porque cambie nada en la API.

## interview

Un origen es el esquema, el dominio y el puerto, y el navegador no deja que una página lea respuestas de otro origen. CORS es la forma en que el servidor autoriza a orígenes concretos, con `Access-Control-Allow-Origin`. Si la petición usa un método o una cabecera que no están en una lista corta, como `Authorization` o un `Content-Type` JSON, el navegador primero envía un preflight `OPTIONS` con el método y las cabeceras que quiere usar, y el servidor responde qué permite. Protege al usuario del navegador, para que otra página no lea sus datos, pero no protege la API de curl o de otro servidor, así que no sustituye a la autenticación. En FastAPI lo configuro con `CORSMiddleware` y una lista explícita de orígenes.

## myths

- **"CORS protege mi API."** Protege al usuario del navegador: impide que otra página lea sus respuestas. Una petición desde curl o desde otro servidor no pasa por esa regla, y en el momento 3 la tienda respondió igual. Lo que protege la API es la autenticación.
- **"El error de CORS se arregla en el frontend."** El navegador decide con las cabeceras que envía el servidor, así que se arregla en la API, con `allow_origins`. El proxy de desarrollo no lo arregla: lo evita, porque hace que la petición salga del mismo origen.
- **"Toda petición a otro origen lleva preflight."** Solo las que se salen de lo básico. Un `GET`, `HEAD` o `POST` cuyas únicas cabeceras propias son `Accept`, `Accept-Language`, `Content-Language` o un `Content-Type` de formulario o de texto se envía directamente; por eso el `GET` del momento 3 no lo llevó. Con `Authorization` o con `Content-Type: application/json`, sí.

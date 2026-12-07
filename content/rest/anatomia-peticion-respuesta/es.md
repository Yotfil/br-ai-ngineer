---
title: Anatomía de una petición y una respuesta
summary: Un mensaje HTTP tiene una línea inicial, las cabeceras, una línea en blanco y, si hace falta, un cuerpo.
concepts:
  linea-inicial:
    name: línea inicial
    aliases:
      - start line
  body:
    name: cuerpo (body)
    aliases:
      - body
---

## definition

Una petición y una respuesta HTTP tienen la misma forma: una **línea inicial**, las cabeceras, una línea en blanco y, si hace falta, un **cuerpo** (*body*).

La línea inicial de una petición dice el método, la ruta y la versión de HTTP; la de una respuesta, la versión, el código de estado y una frase que lo describe. Las cabeceras son líneas `Nombre: valor` con datos sobre el mensaje, como el formato del cuerpo. El cuerpo es el contenido: los datos que se envían, como un JSON.

## analogy

Un paquete de mensajería. La etiqueta dice a quién va y qué tipo de envío es (la línea inicial). Las notas pegadas encima añaden instrucciones, como "frágil" o "contiene líquidos" (las cabeceras). Y dentro de la caja va lo que envías (el cuerpo).

## problem

Si una parte falta o no dice la verdad, el servidor no sabe leer el mensaje. Si envías el JSON del registro sin la cabecera `Content-Type: application/json`, la tienda no lo lee como JSON y responde 422, aunque el JSON esté bien escrito.

## code:wire

### Momento 1. La petición: Ana se registra

```http
POST /v1/clientes HTTP/1.1               # línea inicial: método, ruta y versión
Host: api.tienda.co                      # desde aquí, las cabeceras: una por línea
Content-Type: application/json           # el cuerpo es JSON
Accept: application/json                 # y espera JSON de vuelta
Content-Length: 72                       # el cuerpo mide 72 bytes

{"nombre":"Ana","email":"ana@example.com","password":"clave-de-ejemplo"}
```

La línea en blanco marca dónde terminan las cabeceras: todo lo que viene después es el cuerpo, y `Content-Length` dice cuántos bytes leer.

### Momento 2. La respuesta: la misma forma

```http
HTTP/1.1 201 Created                     # línea inicial: versión, código y frase
Content-Type: application/json
Content-Length: 49

{"nombre":"Ana","email":"ana@example.com","id":1}
```

El cuerpo de la respuesta trae los datos de Ana, con su `id` y sin la contraseña. Crear un pedido también responde 201, y además dice dónde quedó; eso se ve en [[codigos-de-estado]].

### Momento 3. El mismo cuerpo, sin `Content-Type`: 422

```http
POST /v1/clientes HTTP/1.1
Host: api.tienda.co
Content-Length: 72                       # falta Content-Type

{"nombre":"Ana","email":"ana@example.com","password":"clave-de-ejemplo"}

HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{"detail":[{"type":"model_attributes_type","loc":["body"],"msg":"Input should be a valid dictionary or object to extract fields from"}]}
```

FastAPI solo lee el cuerpo como JSON si `Content-Type` lo dice. Sin esa cabecera, el cuerpo le llega como texto, y un texto no se puede convertir en `ClienteCrear`: responde 422 (el error está recortado). El estándar tiene además otro código para un cuerpo en un formato que el servidor no admite, el 415 *Unsupported Media Type*, pero FastAPI responde 422.

## code:server

En la tienda, el registro es este endpoint. `guardar_cliente` y `SessionDep` se ven en [[modelos-y-response-model]].

```python
# app/clientes/router.py
from fastapi import APIRouter

from app.clientes.schemas import ClienteCrear, ClientePublico
from app.clientes.service import guardar_cliente   # se da por hecho: lo guarda con el hash
from app.deps import SessionDep                    # se da por hecho: una sesión por petición

router = APIRouter()

# 1. El método y la ruta salen de la línea inicial; el 201 irá en la de la respuesta.
@router.post("/v1/clientes", status_code=201, response_model=ClientePublico)
def crear_cliente(datos: ClienteCrear, session: SessionDep):   # 2. datos: el cuerpo, leído como JSON
    cliente = guardar_cliente(session, datos)   # un Cliente: id, nombre, email y password_hash
    return cliente                              # 3. el cuerpo de la respuesta: id, nombre y email
```

FastAPI llama a `crear_cliente` cuando la línea inicial es `POST /v1/clientes`. Antes, lee el cuerpo y lo valida con `ClienteCrear`; si no puede, responde 422 sin llamar a la función.

## bridge:typescript

`fetch(url, { method: "POST", headers, body })` arma este mensaje: el método y la URL van a la línea inicial, `headers` a las cabeceras y `body` al cuerpo. `Host` y `Content-Length` no los pones tú: el navegador los calcula y no te deja cambiarlos. La diferencia que más confunde: si pasas `body: JSON.stringify(datos)` sin cabeceras, `fetch` envía `Content-Type: text/plain;charset=UTF-8`, porque el cuerpo es un texto, y la tienda responde 422, como en el momento 3.

## interview

Un mensaje HTTP tiene una línea inicial, las cabeceras, una línea en blanco y un cuerpo opcional. En una petición, la línea inicial lleva el método, la ruta con su query string y la versión; en una respuesta, la versión, el código de estado y su frase. Las cabeceras son pares `Nombre: valor` con datos sobre el mensaje, como `Content-Type`, que dice el formato del cuerpo, o `Content-Length`, que dice cuántos bytes mide. La línea en blanco separa las cabeceras del cuerpo. Así el servidor sabe qué se pide y cómo leer lo que llega, y el cliente sabe si salió bien y cómo leer la respuesta.

## myths

- **"Un GET también puede llevar cuerpo, como un POST."** El estándar dice que el cuerpo de un GET no tiene un significado definido y que algunos servidores pueden rechazar la petición. Lo que un GET necesita va en la URL y en las cabeceras.
- **"Los nombres de las cabeceras distinguen mayúsculas."** No: `Content-Type` y `content-type` son la misma cabecera. En HTTP/2, además, viajan siempre en minúsculas.
- **"La línea en blanco es decoración."** Es la que marca el final de las cabeceras: quien lee el mensaje toma cada línea como una cabecera hasta encontrarla, y lo que sigue es el cuerpo.

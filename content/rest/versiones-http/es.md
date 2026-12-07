---
title: HTTP/1.1 vs. HTTP/2 vs. HTTP/3
summary: Las tres versiones llevan los mismos métodos, códigos y cabeceras; cambia cómo viajan por la red.
concepts:
  http2:
    name: HTTP/2
    aliases: []
  http3:
    name: HTTP/3
    aliases: []
  multiplexacion:
    name: multiplexación
    aliases:
      - multiplexing
---

## definition

**HTTP/1.1** envía los mensajes como texto, y por cada conexión las respuestas llegan una tras otra. **HTTP/2** envía los mismos mensajes en tramas binarias y lleva muchas peticiones a la vez por una sola conexión, cada una en su propio *stream* (flujo): eso es la **multiplexación**. **HTTP/3** hace lo mismo sobre QUIC, un protocolo que va sobre UDP, otro protocolo de transporte, en lugar de sobre TCP ([[url-a-respuesta]]).

Los métodos, los códigos de estado y las cabeceras son los mismos en las tres: cambia cómo viajan.

## analogy

Una caja de supermercado. Con HTTP/1.1, cada caja atiende a un cliente detrás de otro, y el navegador abre varias cajas a la vez para no esperar tanto (varias conexiones). Con HTTP/2, una sola caja pasa intercalados los productos de todos (los streams en una conexión), pero si la cinta se atasca, esperan todos (un paquete TCP perdido). Con HTTP/3, cada cliente tiene su propia cinta en la misma caja: si una se atasca, las demás siguen (los streams de QUIC).

## problem

Una página que pide decenas de recursos espera mucho con HTTP/1.1: cada conexión los atiende uno tras otro, y los navegadores abren unas pocas por dominio, hoy normalmente seis. HTTP/2 lleva todas las peticiones por una conexión, pero sobre TCP un paquete perdido detiene todos los streams hasta que se recupera. HTTP/3 lo evita, porque en QUIC cada stream avanza por su cuenta.

## code:wire

### Momento 1. HTTP/1.1: texto, una respuesta tras otra

```http
GET /v1/productos/42 HTTP/1.1
Host: api.tienda.co
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 41

{"id":42,"nombre":"café","precio":38000}
```

Es texto que se puede leer: la línea inicial, las cabeceras, una línea en blanco y el cuerpo ([[anatomia-peticion-respuesta]]). La conexión queda abierta para la siguiente petición, que es lo normal en HTTP/1.1, pero en ella las respuestas salen en el mismo orden que las peticiones: una lenta hace esperar a las que van detrás.

### Momento 2. HTTP/2: la misma petición, y otra a la vez

```http
# stream 1
:method: GET
:scheme: https
:authority: api.tienda.co                # en lugar de Host
:path: /v1/productos/42
accept: application/json                 # los nombres, siempre en minúsculas

# stream 3, en la misma conexión y al mismo tiempo
:method: GET
:scheme: https
:authority: api.tienda.co
:path: /v1/clientes/me
authorization: Bearer <token de Ana>
```

Esto es una forma de escribirlo para leerlo: en la red van tramas binarias, y las cabeceras van comprimidas con un formato llamado HPACK. Las cuatro que empiezan por dos puntos son *pseudocabeceras*: llevan lo que en HTTP/1.1 iba en la línea inicial y en `Host`. Cada petición va en su propio stream; los que abre el cliente llevan números impares, cada uno mayor que el anterior: aquí, el 1 y el 3. Las dos respuestas pueden llegar intercaladas, sin que una espere a la otra.

### Momento 3. HTTP/3: el servidor lo anuncia con `Alt-Svc`

```http
HTTP/1.1 200 OK
Alt-Svc: h3=":443"; ma=3600              # «en el puerto 443 también hablo HTTP/3»
```

Un servidor que habla HTTP/3 lo anuncia en una respuesta por HTTP/1.1 o HTTP/2 con la cabecera `Alt-Svc` (*alternative service*): `h3` es HTTP/3, `":443"`, el puerto, y `ma` (*max age*), cuántos segundos vale el anuncio; sin `ma`, vale 24 horas. Desde entonces, el navegador puede conectarse por QUIC, sobre UDP, con TLS 1.3 dentro del propio QUIC. Las respuestas de la aplicación de la tienda no llevan esta cabecera.

### Momento 4. Del lado del servidor: el código de la tienda no cambia

Este tema no tiene bloque de servidor, porque ningún endpoint de la tienda sabe en qué versión llegó la petición: FastAPI recibe el mismo método, la misma ruta y las mismas cabeceras. Uvicorn, el servidor que ejecuta la tienda ([[despliegue-uvicorn-docker]]), habla HTTP/1.1; su documentación dice que también admite HTTP/2, como función experimental que hay que activar (`--http zttp --http2`), y la tienda no la activa. Si delante de la aplicación hay un proxy ([[https-tls]]), el navegador habla con él, y es él quien decide qué versión usa con el navegador.

## bridge:typescript

En la pestaña Network de DevTools puedes mostrar la columna **Protocol** (clic derecho sobre la cabecera de la tabla): dice `h2` para HTTP/2 y `h3` para HTTP/3. Tu código con `fetch` no cambia: la versión la acuerdan el navegador y el servidor, y tú recibes la misma `Response`.

## interview

HTTP/1.1 manda texto y, aunque la conexión se reutiliza, las respuestas salen una tras otra, así que los navegadores abren varias conexiones por dominio. HTTP/2 conserva los mismos métodos, códigos y cabeceras, pero los envía en tramas binarias, con las cabeceras comprimidas, y multiplexa muchas peticiones en streams de una sola conexión TCP; su límite es que un paquete TCP perdido frena todos los streams. HTTP/3 lleva lo mismo sobre QUIC, que va sobre UDP, con streams independientes y TLS 1.3 integrado, y un servidor lo anuncia con `Alt-Svc`. Al código de la API no le cambia nada: la versión la decide quien habla con el navegador.

## myths

- **"HTTP/2 cambia la API."** Los métodos, los códigos y las cabeceras son los mismos; cambia cómo viajan. Los endpoints de la tienda no saben en qué versión llegó la petición.
- **"HTTP/2 acabó con el bloqueo por la cabeza de la fila."** Ese bloqueo (*head-of-line blocking*) es que algo atascado al frente haga esperar a todo lo que va detrás. HTTP/2 lo quitó dentro de HTTP: una respuesta lenta ya no frena a las demás. Pero en TCP sigue: un paquete perdido frena todos los streams, y el propio estándar de HTTP/2 lo dice. Lo resuelve HTTP/3, con streams independientes.
- **"HTTP/3 sustituye a HTTP/2."** Un servidor puede ofrecer las dos versiones, y anunciar HTTP/3 con `Alt-Svc` en una respuesta por HTTP/1.1 o HTTP/2, como en el momento 3. Un navegador que todavía no sabe que el servidor habla HTTP/3 empieza por una de las otras.

---
title: Qué pasa cuando escribes una URL y das Enter
summary: El navegador busca la IP del dominio (DNS), abre una conexión (TCP), la cifra (TLS), envía la petición y recibe la respuesta.
concepts:
  dns:
    name: DNS
    aliases: []
  tcp:
    name: TCP
    aliases: []
  ttfb:
    name: TTFB
    aliases: []
---

## definition

Cuando escribes `https://api.tienda.co/v1/productos/42` y das Enter, pasan cuatro cosas antes de que veas el café: el navegador busca la dirección IP del dominio, abre una conexión con ese servidor, la cifra y, por esa conexión, envía la petición HTTP y recibe la respuesta.

Cada paso tiene su nombre. **DNS** es el sistema que convierte un nombre como `api.tienda.co` en una dirección IP, el número con el que se encuentra un servidor en internet. **TCP** es el protocolo que abre la conexión y garantiza que los bytes lleguen completos y en orden. **TLS** es el cifrado de esa conexión.

## analogy

Llamar a una tienda para preguntar un precio. Buscas su número en el directorio (DNS: el nombre se convierte en un número). Marcas y esperas a que alguien conteste (TCP: la línea queda abierta). Acuerdan hablar en clave para que nadie más entienda (TLS). Y entonces haces tu pregunta y escuchas la respuesta (la petición y la respuesta HTTP).

## problem

Si no conoces el viaje, no sabes dónde buscar cuando algo falla. Si el dominio no se encuentra, no hay respuesta HTTP: tu servidor ni se entera, y no es un 500. Un certificado vencido corta la conexión antes de que salga la petición, y un timeout puede ocurrir antes de que tu código llegue a ejecutarse.

## code:wire

### Momento 1. DNS: el nombre se convierte en una IP

```http
# ¿Qué IP tiene api.tienda.co?
api.tienda.co  →  203.0.113.10
```

El navegador necesita una IP para conectarse. Si ya la buscó hace poco, la tiene guardada en su caché; si no, la pide a un servidor DNS. `203.0.113.10` es una dirección reservada para ejemplos de documentación (RFC 5737): no la usa ningún servidor real.

### Momento 2. TCP y TLS: se abre la conexión y se cifra

```http
# TCP, tres mensajes con 203.0.113.10, puerto 443:
navegador → servidor   SYN       "¿abrimos una conexión?"
servidor → navegador   SYN-ACK   "sí, abrámosla"
navegador → servidor   ACK       "listo"
# TLS: el servidor muestra su certificado y acuerdan las claves de cifrado
```

A esos tres mensajes se les llama el *handshake* (apretón de manos) de TCP. El puerto es 443 porque la URL empieza por `https` y no dice otro: es el puerto por defecto de HTTPS. Después, TLS cifra la conexión; cómo lo hace se ve en [[https-tls]].

### Momento 3. La petición viaja dentro de la conexión cifrada

```http
GET /v1/productos/42 HTTP/1.1
Host: api.tienda.co              # el dominio: en esa IP puede haber más de un sitio
Accept: application/json         # la respuesta que espera: JSON
```

La cabecera `Host` repite el dominio, porque la conexión se abrió con la IP y no con el nombre: así el servidor sabe a cuál de sus sitios va la petición.

### Momento 4. La respuesta: el primer byte y el resto

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 41               # el cuerpo mide 41 bytes: la é de café ocupa dos

{"id":42,"nombre":"café","precio":38000}
```

El tiempo que pasa hasta que llega el primer byte de esta respuesta se llama **TTFB** (*time to first byte*). DevTools lo mide desde que sale la petición: incluye el viaje de ida y vuelta por la red y lo que tarda el servidor en preparar la respuesta.

## code:server

En la tienda, la petición del momento 3 la atiende este endpoint. `router` es el `APIRouter` del archivo y `repository`, el módulo con las consultas de productos.

```python
# app/productos/router.py
from typing import Annotated
from fastapi import APIRouter, Path

from app.productos import repository     # se da por hecho: las consultas de productos

router = APIRouter()

@router.get("/v1/productos/{id}")
def obtener_producto(id: Annotated[int, Path(gt=0)]):
    # 1. Cuando se ejecuta esta línea, DNS, TCP y TLS ya ocurrieron.
    # 2. FastAPI ya leyó la petición: sacó id=42 de la ruta /v1/productos/42.
    return repository.buscar(id)         # 3. el café: el JSON del momento 4 (sin el caso 404)
```

Cuando FastAPI llama a esta función, todo el viaje anterior ya terminó: la función solo ve una petición HTTP ya leída. Es habitual que delante de la aplicación haya otro programa, un *proxy* que termina TLS: recibe la conexión cifrada, la descifra y le pasa a la aplicación la petición en HTTP normal.

## bridge:typescript

En DevTools, en la pestaña **Network**, la vista **Timing** de cada petición muestra estas fases: `DNS Lookup` (el momento 1), `Initial connection` (el momento 2, TCP y TLS juntos), `Request sent` (el 3), `Waiting (TTFB)` y `Content Download` (el 4). Si una petición tarda, ese desglose te dice si el culpable es la red o el servidor. La diferencia que más confunde: `await fetch(url)` termina cuando llegan las cabeceras de la respuesta, no el cuerpo; el cuerpo lo esperas aparte, con `await respuesta.json()`.

## interview

Primero el navegador busca la IP del dominio: si no la tiene en caché, hace una consulta DNS. Con la IP abre una conexión TCP con el handshake de tres mensajes, SYN, SYN-ACK y ACK, al puerto 443, el de HTTPS por defecto; y sobre ella negocia TLS: el servidor presenta su certificado y acuerdan las claves de cifrado. Por esa conexión cifrada envía la petición HTTP, con la cabecera `Host` para decir a qué dominio va. Delante de la aplicación suele haber un proxy que termina TLS y le pasa la petición; la aplicación responde y el navegador recibe la respuesta. El TTFB mide cuánto tarda en llegar su primer byte.

## myths

- **"El backend recibe la petición tal como salió del navegador."** Entre los dos suele haber otros programas: un CDN, un balanceador o un proxy, que pueden quitar o añadir cabeceras. Por ejemplo, `X-Forwarded-For` lleva la IP del cliente original, porque la que ve tu aplicación es la del proxy.
- **"Cada petición repite DNS, TCP y TLS."** La IP queda guardada un tiempo en caché, y en HTTP/1.1 la conexión se reutiliza por defecto para las peticiones siguientes (conexión persistente). Por eso la primera petición a un dominio suele tardar más: es la que hace los tres pasos.
- **"El TTFB es lo que tarda mi backend."** Es más: DevTools cuenta en `Waiting (TTFB)` también el viaje de ida y vuelta por la red, y MDN lo define desde el principio, con DNS, TCP y TLS incluidos. Un TTFB alto apunta al servidor, pero no siempre es solo tu código.
- **"Si la URL no dice puerto, no hay puerto."** Siempre hay uno: si la URL no lo escribe, es 80 para `http` y 443 para `https`.

---
title: Cabeceras esenciales y negociación de contenido
summary: Las cabeceras son datos sobre el mensaje, una por línea, que dicen qué lleva, qué se espera y quién lo envía.
concepts:
  content-type:
    name: Content-Type
    aliases: []
  negociacion-de-contenido:
    name: negociación de contenido
    aliases:
      - content negotiation
---

## definition

Las cabeceras son datos sobre el mensaje, una por línea, con la forma `Nombre: valor`. Unas describen el cuerpo: `Content-Type` dice su formato y `Content-Length`, cuántos bytes mide. Otras dicen qué espera el cliente (`Accept`), quién es (`Authorization`), cuánto tiempo se puede guardar la respuesta (`Cache-Control`) o dónde quedó algo que se creó (`Location`).

La **negociación de contenido** es el mecanismo con el que el cliente pide un formato, con `Accept`, y el servidor elige qué enviar.

## analogy

Las notas en el sobre de un pedido a domicilio. "Contiene sopa" describe lo que va dentro (`Content-Type`). "Prefiero sin picante" dice lo que quieres recibir (`Accept`). "Muestro mi carné de cliente" dice quién eres (`Authorization`), y "consumir antes de una hora", cuánto dura (`Cache-Control`).

## problem

Si `Content-Type` no dice la verdad, el servidor no sabe leer el cuerpo: el login de la tienda espera un formulario, y si le llega JSON responde 422. Sin negociación de contenido, para servir el mismo recurso en dos formatos habría que inventar rutas como `/v1/productos/42.xml`.

## code:wire

### Momento 1. Un producto: cabeceras de la petición y de la respuesta

```http
GET /v1/productos/42 HTTP/1.1
Host: api.tienda.co
Accept: application/json                # qué formato quiere el cliente

HTTP/1.1 200 OK
Content-Type: application/json          # en qué formato va el cuerpo
Content-Length: 41                      # cuántos bytes mide
Cache-Control: public, max-age=60       # se puede guardar 60 segundos
ETag: "a1b2c3"                          # la versión de este producto

{"id":42,"nombre":"café","precio":38000}
```

Las de la petición las pone el cliente y las de la respuesta, el servidor. `Cache-Control` y `ETag` son las del caché, que se explican en [[cache-http]].

### Momento 2. El login: el mismo servidor recibe otro formato

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded   # un formulario, no JSON
Content-Length: 52

username=ana%40example.com&password=clave-de-ejemplo

HTTP/1.1 200 OK
Content-Type: application/json                    # la respuesta, en cambio, es JSON

{"access_token":"<token de Ana>","token_type":"bearer"}
```

`application/x-www-form-urlencoded` es el formato de un formulario: pares `clave=valor` unidos por `&`, con los caracteres especiales codificados, como la `@` que viaja como `%40` ([[anatomia-url]]). El registro de la tienda recibe JSON y el login, un formulario: `Content-Type` es lo que le dice al servidor cuál de los dos llega.

### Momento 3. La negociación: pide XML y recibe JSON

```http
GET /v1/productos/42 HTTP/1.1
Accept: application/xml                 # pide XML...

HTTP/1.1 200 OK
Content-Type: application/json          # ...y recibe JSON: la tienda solo sirve JSON

{"id":42,"nombre":"café","precio":38000}
```

`Accept` dice qué formatos quiere el cliente. Si el servidor no tiene ninguno de ellos, el estándar le deja dos caminos: responder `406 Not Acceptable` o no hacer caso de `Accept` y enviar el formato que tiene. FastAPI no mira `Accept`, así que la tienda hace lo segundo: el cliente debe leer el `Content-Type` de la respuesta. Un servidor que sí elige el formato según `Accept` añade `Vary: Accept` a la respuesta, para que un caché no le entregue la copia en JSON a quien pidió XML.

## code:server

En la tienda, el momento 2 lo atiende este endpoint, el de [[autenticacion-en-fastapi]]. `Token`, `autenticar`, `crear_token` y `SessionDep` se importan de otros archivos de la tienda.

```python
# app/clientes/router.py (sigue)
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm

@router.post("/v1/login", response_model=Token)
# 1. OAuth2PasswordRequestForm hace que FastAPI lea el cuerpo como formulario: con JSON, 422.
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep):
    cliente = autenticar(session, form.username, form.password)   # 2. username trae el email
    if cliente is None:                 # 3. no coinciden: 401 con la cabecera WWW-Authenticate
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos",
                            headers={"WWW-Authenticate": "Bearer"})
    return Token(access_token=crear_token(cliente.id), token_type="bearer")   # 4. sale como JSON
```

`headers=` es como un endpoint añade cabeceras a una respuesta de error: la cabecera `WWW-Authenticate: Bearer` le dice al cliente qué tipo de credencial espera la API, y el estándar la exige en un 401.

## bridge:typescript

En DevTools, en **Response Headers**, ves las que puso el servidor; en **Request Headers**, las de tu petición. `Content-Type` de la petición depende de lo que pases como `body` a `fetch`: con un texto, como `JSON.stringify(datos)`, envía `text/plain;charset=UTF-8` si no dices otra cosa, así que para JSON tienes que poner `"Content-Type": "application/json"`. La diferencia que más confunde: con `body: new URLSearchParams({ username, password })`, `fetch` envía él solo `application/x-www-form-urlencoded`, justo lo que espera el login de la tienda.

## interview

`Content-Type` dice el formato del cuerpo que va en el mensaje; `Accept` dice qué formatos quiere recibir el cliente, y si el servidor no tiene ninguno puede responder 406 o enviar el que tiene. `Authorization` lleva las credenciales, normalmente un token Bearer, y el 401 que las pide lleva `WWW-Authenticate`. `Cache-Control` y `ETag` controlan el caché. `Location` dice dónde quedó el recurso creado en un 201. La negociación de contenido es el mecanismo con el que el servidor elige qué enviar según `Accept`, y en ese caso responde con `Vary` para que los cachés guarden una copia por cada valor.

## myths

- **"`Content-Type` y `Accept` son lo mismo."** `Content-Type` describe el cuerpo que va en ese mensaje, sea petición o respuesta. `Accept` solo va en la petición y dice lo que el cliente quiere recibir. El login de la tienda recibe un formulario y responde JSON.
- **"Si pido XML, el servidor me da XML o un error."** También puede no hacer caso de `Accept` y enviar lo que tiene, como la tienda, que responde JSON. Por eso el cliente mira el `Content-Type` de la respuesta antes de leerla.
- **"`Location` en un 201 es opcional."** Sin ella, el estándar dice que el recurso creado es el de la dirección de la petición: tras `POST /v1/pedidos`, sería la lista de pedidos y no el pedido nuevo. Por eso la tienda responde `Location: /v1/pedidos/1093` ([[codigos-de-estado]]).

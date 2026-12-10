---
title: "HTTP no guarda estado: cookies, sesiones y tokens"
summary: "HTTP es sin estado: el servidor no recuerda las peticiones anteriores, así que cada petición tiene que volver a decir quién la envía."
concepts:
  stateless:
    name: sin estado (stateless)
    aliases:
      - stateless
  cookie:
    name: cookie
    aliases: []
  sesion:
    name: sesión
    aliases:
      - session
---

## definition

HTTP es **sin estado** (*stateless*): cada petición se entiende sola, y el servidor no recuerda las anteriores. Por eso, después del login, cada petición tiene que volver a decir quién la envía.

Hay dos formas habituales de hacerlo. En una **sesión**, el servidor guarda quién entró y le da al navegador un identificador en una **cookie**, un dato que el navegador guarda y devuelve solo en cada petición a ese servidor. Con un **token**, como en la tienda, el cliente recibe un texto firmado que dice quién es, y lo envía él mismo en cada petición.

## analogy

Un guardarropa y la pulsera de un festival. En el guardarropa te dan una ficha con el número 47 (el identificador de la cookie); tu abrigo se queda dentro (los datos de la sesión, en el servidor) y el empleado lo busca con tu ficha. En el festival te ponen una pulsera que dice «válida hasta el domingo», con el sello del organizador (el token firmado), y el guardia de cada puerta solo mira el sello y la fecha, sin consultar ninguna lista. Ninguno de los dos te recuerda: cada vez tienes que mostrar la ficha o la pulsera (cada petición lleva su prueba).

## problem

Sin esa prueba en cada petición, el servidor no sabe quién la envía: en la tienda, `GET /v1/clientes/me` sin token responde 401, aunque hayas hecho login un segundo antes. Y si un servidor guarda las sesiones en la memoria de su proceso y la API corre en varios procesos, el que no atendió el login no conoce la sesión: el usuario recibe 401 al azar. Por eso las sesiones se guardan en un almacén que comparten todos los procesos, como Redis.

## code:wire

### Momento 1. Sin token, la tienda no sabe quién eres

```http
GET /v1/clientes/me HTTP/1.1

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer                # «necesito un token Bearer»
Content-Type: application/json

{"detail":"Not authenticated"}
```

La respuesta la da `OAuth2PasswordBearer`, la dependencia que lee el token, antes de llegar al endpoint ([[autenticacion-en-fastapi]]). `WWW-Authenticate: Bearer` le dice al cliente qué tipo de credencial espera la API.

### Momento 2. El login: la tienda entrega un token

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded

username=ana%40example.com&password=clave-de-ejemplo

HTTP/1.1 200 OK
Content-Type: application/json

{"access_token":"<token de Ana>","token_type":"bearer"}
```

El email y la contraseña viajan como formulario, no como JSON ([[cabeceras]]). El token es un JWT: un texto firmado que lleva el id de Ana y la hora a la que vence ([[jwt]]).

### Momento 3. Con el token, la misma petición sí funciona

```http
GET /v1/clientes/me HTTP/1.1
Authorization: Bearer <token de Ana>    # el cliente lo envía en cada petición

HTTP/1.1 200 OK
Content-Type: application/json

{"nombre":"Ana","email":"ana@example.com","id":1}
```

El servidor no recordó el login: la prueba viene en esta petición. Si la siguiente no lleva `Authorization`, vuelve el 401 del momento 1.

### Momento 4. En otra API: una sesión con cookie {fuera}

```http
POST /login HTTP/1.1                    # con el usuario y la contraseña, que aquí no se muestran

HTTP/1.1 200 OK
Set-Cookie: sid=a8f3c2; HttpOnly; Path=/; SameSite=lax; Secure

GET /perfil HTTP/1.1
Cookie: sid=a8f3c2                      # el navegador la añade solo
```

La tienda no usa cookies: su estado viaja en el token. En una API con sesiones, la respuesta del login lleva `Set-Cookie`, con la que el servidor pide guardar la cookie, y el navegador la devuelve en `Cookie` en cada petición siguiente a ese servidor. `sid` es el identificador de la sesión: con él, el servidor busca en su almacén quién entró. `HttpOnly` impide que el JavaScript de la página lea la cookie, y `Secure`, que viaje sin HTTPS. `Path=/` hace que se envíe a todas las rutas del servidor, y `SameSite=lax`, que no se envíe en las peticiones que lanza otro sitio, salvo cuando el usuario llega a esta página navegando con un `GET`. En FastAPI, esa cabecera la escribe `response.set_cookie("sid", "a8f3c2", httponly=True, secure=True, samesite="lax")`.

## code:server

En la tienda, quien «recuerda» a Ana es esta dependencia de `app/core/security.py`, la de [[autenticacion-en-fastapi]]. FastAPI la ejecuta antes de cada endpoint que pide `ClienteActual`, en cada petición: lee el token, comprueba la firma y la fecha, y busca al cliente.

```python
# app/core/security.py (sigue)
def get_cliente_actual(
    token: Annotated[str, Depends(oauth2_scheme)],          # 1. el token que trae esta petición
    session: Annotated[Session, Depends(get_session)],
) -> Cliente:
    error = HTTPException(status_code=401, detail="Credenciales inválidas",
                          headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])   # 2. cada vez
    except InvalidTokenError:          # firma que no coincide, token vencido o mal formado
        raise error
    cliente = session.get(Cliente, int(payload["sub"]))      # 3. de la base de datos
    if cliente is None:
        raise error
    return cliente                     # 4. y no guarda nada para la petición siguiente
```

No hay ninguna variable donde el servidor guarde quién entró. Por eso un token de la tienda vale hasta que vence, a los 30 minutos: esta función solo mira la firma, la fecha y que el cliente exista, así que no hay forma de anularlo antes.

## bad

```python
clientes_conectados = {}                  # vive en la memoria de este proceso

def guardar_sesion(sid: str, cliente_id: int):   # al hacer login
    clientes_conectados[sid] = cliente_id

def cliente_de(sid: str) -> int | None:          # en cada petición siguiente
    return clientes_conectados.get(sid)
```

Funciona con un solo proceso. Con varios, cada uno tiene su propio diccionario: si el login lo atendió uno y la petición siguiente llega a otro, `cliente_de` devuelve `None` y el cliente recibe 401. Al reiniciar la API, se pierden todas las sesiones.

## good

```python
@router.get("/v1/clientes/me", response_model=ClientePublico)
def obtener_cliente_actual(cliente: ClienteActual):   # el token se comprueba en cada petición
    return cliente
```

Cada endpoint pide `ClienteActual`, y quien llama lo demuestra con su token: cualquier proceso lo comprueba con la misma clave, sin guardar nada.

## bridge:typescript

Con un token, tu código lo añade a cada `fetch` en la cabecera `Authorization`, porque HTTP no recuerda el login; por eso suele vivir en una función que envuelve `fetch`. Con cookies, el navegador las añade solo. La diferencia que más confunde: si la API está en otro origen, `fetch` no envía las cookies salvo que le pases `credentials: "include"`, porque por defecto `credentials` vale `"same-origin"`.

## interview

HTTP es sin estado: el servidor no asocia una petición con la anterior, así que cada petición tiene que llevar la prueba de quién la envía. Hay dos formas. Con sesiones, el servidor guarda los datos y el cliente lleva un identificador en una cookie, que el navegador envía solo; cerrar una sesión es borrarla, pero con varios procesos hace falta un almacén compartido, como Redis. Con tokens firmados, como un JWT en la cabecera `Authorization`, cualquier proceso lo comprueba con la clave sin guardar nada, pero el token sigue valiendo hasta que vence: en la tienda, 30 minutos.

## myths

- **"Sin estado significa que la API no guarda nada."** La tienda guarda clientes y pedidos en su base de datos. Lo que no guarda es la conversación: no sabe que esta petición viene después del login. Por eso Ana envía su token cada vez.
- **"O se usan cookies o se usan tokens."** Una cookie es un lugar donde viaja un valor, y ese valor puede ser un token. La tienda envía el suyo en la cabecera `Authorization` porque su frontend lo añade a cada petición.
- **"El token está cifrado: nadie puede leerlo."** Está firmado, no cifrado: su contenido va en base64url, que cualquiera deshace sin la clave. La firma impide cambiarlo, no leerlo ([[jwt]]). Por eso el de la tienda solo lleva el id del cliente y la fecha en que vence.

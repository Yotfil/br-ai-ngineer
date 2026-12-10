---
title: "HTTP keeps no state: cookies, sessions and tokens"
summary: "HTTP is stateless: the server does not remember previous requests, so each request has to say again who is sending it."
concepts:
  stateless:
    name: stateless
    aliases:
      - sin estado (stateless)
  cookie:
    name: cookie
    aliases: []
  sesion:
    name: session
    aliases:
      - sesión
---

## definition

HTTP is **stateless**: each request is understood on its own, and the server does not remember the previous ones. That is why, after the login, each request has to say again who is sending it.

There are two usual ways to do it. In a **session**, the server stores who logged in and gives the browser an identifier in a **cookie**, a piece of data that the browser stores and sends back on its own in every request to that server. With a **token**, as in the store, the client receives a signed text that says who it is, and sends it itself in every request.

## analogy

A cloakroom and a festival wristband. At the cloakroom they give you a ticket with number 47 (the cookie's identifier); your coat stays inside (the session data, on the server) and the attendant finds it with your ticket. At the festival they put a wristband on you that says "valid until Sunday", with the organizer's seal (the signed token), and the guard at each gate only looks at the seal and the date, without checking any list. Neither of them remembers you: every time you have to show the ticket or the wristband (each request carries its proof).

## problem

Without that proof in each request, the server does not know who is sending it: in the store, `GET /v1/clientes/me` without a token responds 401, even if you logged in a second earlier. And if a server keeps sessions in the memory of its process and the API runs in several processes, the one that did not handle the login does not know the session: the user gets a 401 at random. That is why sessions are kept in a store that all the processes share, such as Redis.

## code:wire

### Moment 1. Without a token, the store does not know who you are

```http
GET /v1/clientes/me HTTP/1.1

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer                # "I need a Bearer token"
Content-Type: application/json

{"detail":"Not authenticated"}
```

The response is given by `OAuth2PasswordBearer`, the dependency that reads the token, before reaching the endpoint ([[autenticacion-en-fastapi]]). `WWW-Authenticate: Bearer` tells the client what kind of credential the API expects.

### Moment 2. The login: the store hands out a token

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded

username=ana%40example.com&password=clave-de-ejemplo

HTTP/1.1 200 OK
Content-Type: application/json

{"access_token":"<Ana's token>","token_type":"bearer"}
```

The email and the password travel as a form, not as JSON ([[cabeceras]]). The token is a JWT: a signed text that carries Ana's id and the time at which it expires ([[jwt]]).

### Moment 3. With the token, the same request does work

```http
GET /v1/clientes/me HTTP/1.1
Authorization: Bearer <Ana's token>     # the client sends it in every request

HTTP/1.1 200 OK
Content-Type: application/json

{"nombre":"Ana","email":"ana@example.com","id":1}
```

The server did not remember the login: the proof comes in this request. If the next one does not carry `Authorization`, the 401 from moment 1 comes back.

### Moment 4. In another API: a session with a cookie {fuera}

```http
POST /login HTTP/1.1                    # with the user and the password, which are not shown here

HTTP/1.1 200 OK
Set-Cookie: sid=a8f3c2; HttpOnly; Path=/; SameSite=lax; Secure

GET /perfil HTTP/1.1
Cookie: sid=a8f3c2                      # the browser adds it on its own
```

The store does not use cookies: its state travels in the token. In an API with sessions, the login response carries `Set-Cookie`, with which the server asks to store the cookie, and the browser sends it back in `Cookie` in every following request to that server. `sid` is the session identifier: with it, the server looks up in its store who logged in. `HttpOnly` prevents the page's JavaScript from reading the cookie, and `Secure`, from traveling without HTTPS. `Path=/` makes it be sent to all the routes of the server, and `SameSite=lax`, not to be sent in requests launched by another site, except when the user arrives at this page by navigating with a `GET`. In FastAPI, that header is written by `response.set_cookie("sid", "a8f3c2", httponly=True, secure=True, samesite="lax")`.

## code:server

In the store, the one that "remembers" Ana is this dependency in `app/core/security.py`, the one from [[autenticacion-en-fastapi]]. FastAPI runs it before each endpoint that asks for `ClienteActual`, in every request: it reads the token, checks the signature and the date, and looks up the customer.

```python
# app/core/security.py (continued)
def get_cliente_actual(
    token: Annotated[str, Depends(oauth2_scheme)],          # 1. the token this request carries
    session: Annotated[Session, Depends(get_session)],
) -> Cliente:
    error = HTTPException(status_code=401, detail="Invalid credentials",
                          headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])   # 2. every time
    except InvalidTokenError:          # signature that does not match, expired or malformed token
        raise error
    cliente = session.get(Cliente, int(payload["sub"]))      # 3. from the database
    if cliente is None:
        raise error
    return cliente                     # 4. and it keeps nothing for the next request
```

There is no variable where the server keeps who logged in. That is why a store token is valid until it expires, after 30 minutes: this function only looks at the signature, the date and that the customer exists, so there is no way to cancel it earlier.

## bad

```python
clientes_conectados = {}                  # lives in the memory of this process

def guardar_sesion(sid: str, cliente_id: int):   # at login
    clientes_conectados[sid] = cliente_id

def cliente_de(sid: str) -> int | None:          # in each following request
    return clientes_conectados.get(sid)
```

It works with a single process. With several, each one has its own dictionary: if one handled the login and the next request reaches another, `cliente_de` returns `None` and the client gets a 401. When the API restarts, all the sessions are lost.

## good

```python
@router.get("/v1/clientes/me", response_model=ClientePublico)
def obtener_cliente_actual(cliente: ClienteActual):   # the token is checked in every request
    return cliente
```

Each endpoint asks for `ClienteActual`, and whoever calls proves it with their token: any process checks it with the same key, without storing anything.

## bridge:typescript

With a token, your code adds it to every `fetch` in the `Authorization` header, because HTTP does not remember the login; that is why it usually lives in a function that wraps `fetch`. With cookies, the browser adds them on its own. The difference that confuses people most: if the API is on another origin, `fetch` does not send the cookies unless you pass it `credentials: "include"`, because by default `credentials` is `"same-origin"`.

## interview

HTTP is stateless: the server does not associate a request with the previous one, so each request has to carry the proof of who is sending it. There are two ways. With sessions, the server stores the data and the client carries an identifier in a cookie, which the browser sends on its own; closing a session is deleting it, but with several processes a shared store is needed, such as Redis. With signed tokens, such as a JWT in the `Authorization` header, any process checks it with the key without storing anything, but the token stays valid until it expires: in the store, 30 minutes.

## myths

- **"Stateless means the API stores nothing."** The store keeps customers and orders in its database. What it does not keep is the conversation: it does not know that this request comes after the login. That is why Ana sends her token every time.
- **"Either cookies or tokens are used."** A cookie is a place where a value travels, and that value can be a token. The store sends its own in the `Authorization` header because its frontend adds it to every request.
- **"The token is encrypted: nobody can read it."** It is signed, not encrypted: its content goes in base64url, which anyone can undo without the key. The signature prevents changing it, not reading it ([[jwt]]). That is why the store's token only carries the customer's id and the date on which it expires.

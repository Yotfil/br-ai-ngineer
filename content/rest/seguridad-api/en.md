---
title: Basic API security
summary: "Don't trust what arrives: validate, query with parameters, authorize each object, return no extra data; and guard where the token lives."
concepts:
  almacenamiento-del-token:
    name: token storage
    aliases:
      - dónde guardar el token
  xss:
    name: XSS
    aliases: []
  csrf:
    name: CSRF
    aliases: []
---

## definition

Basic API security starts with **not trusting what arrives**: validating every piece of data against a model, building database queries with parameters and not with the text received, checking on every request who makes it and whether the object it asks for is theirs, and returning only the fields the client should see. All of that lives on the server, because anyone can call the API without going through your frontend.

In the browser, two more attacks remain. **XSS**: a page ends up treating an attacker's text as code, and that script reads what the page stores. **CSRF**: another page makes the browser send your API a request with the user's cookies. **Where to store the token** in the frontend depends on both.

## analogy

A building with checkpoints on every floor. The doorman checks your ID at every door, not just at the entrance, and looks at whether that office is yours (authorizing each object). Packages are opened before being taken up (validating what arrives). And nobody leaves the master key under the doormat, where anyone passing by finds it (where the token is stored).

## problem

OWASP's list of API risks (API Security Top 10, 2023 edition) starts with broken object level authorization: changing the id in the request, `/v1/pedidos/1093` to `/v1/pedidos/1094`, and receiving someone else's order, because the server only checked that there was a token. Next come broken authentication and broken object property level authorization: the client reads or changes fields it should not.

## code:wire

### Moment 1. SQL injection in the login: 401

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded

username=%27+OR+%271%27%3D%271&password=%27+OR+%271%27%3D%271

HTTP/1.1 401 Unauthorized
Content-Type: application/problem+json
WWW-Authenticate: Bearer

{"type":"about:blank","title":"Unauthorized","status":401,
 "detail":"Incorrect email or password","instance":"/v1/login"}
```

The attacker sends `' OR '1'='1` as the email and as the password; in the form, `%27` is the quote, `%3D` the equals sign and `+` the space. If the API built the SQL by pasting that text, the quote would close the SQL's own, and `'1'='1'` would make the condition always true. That is **SQL injection** ([[inyeccion-sql]]). The store looks up the email with a parameterized query: the text travels separately, as data, there is no customer with that email, and the response is the usual 401.

### Moment 2. Changing the id: Luis tries to modify Ana, 403

```http
PATCH /v1/clientes/1 HTTP/1.1
Authorization: Bearer <Luis's token>
Content-Type: application/json

{"nombre":"Luis"}

HTTP/1.1 403 Forbidden
Content-Type: application/problem+json

{"type":"about:blank","title":"Forbidden","status":403,
 "detail":"You cannot modify another customer's data","instance":"/v1/clientes/1"}
```

Luis has a valid token, so he passes authentication ([[autenticacion-autorizacion]]). What fails is the authorization of the object: customer 1 is not him. This is OWASP's first risk: checking that there is a token is not enough, you must check that the object belongs to whoever asks for it.

### Moment 3. Extra fields: Ana tries to change her id and her password

```http
PATCH /v1/clientes/1 HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json

{"id":2,"password_hash":"x","rol":"admin"}

HTTP/1.1 200 OK
Content-Type: application/json

{"nombre":"Ana","email":"ana@example.com","id":1}
```

Ana sends fields that a client must never touch: her `id`, her password hash and a role that the store does not even have. The response is 200 with her data unchanged, because the input model only declares `nombre` and `email`, and the rest is discarded. If the API copied everything that arrives onto the customer, it would be *mass assignment*, which OWASP includes in the third risk of its list.

### Moment 4. In another API, one that identifies with cookies: CSRF {fuera}

```http
POST /perfil/email HTTP/1.1
Host: api.otra.example
Origin: https://sitio-malo.example   # the browser adds it: the attacker's page
Cookie: sid=a8f3c2
Content-Type: application/x-www-form-urlencoded

email=atacante%40malo.example
```

This is not the store. The user visits an attacker's page, which has a form that submits itself to another API, one that identifies its users with the session cookie `sid` ([[http-sin-estado]]). The browser adds the cookie, because it belongs to that site, unless its `SameSite` attribute prevents it, and the API believes the user meant to change their email. The defenses OWASP gives: a CSRF token that the server generates and that the legitimate page sends in every form, checking that the `Origin` header is its own and, as an additional defense, `SameSite`. The store does not use cookies: the token travels in `Authorization`, which the browser does not add on its own, so this attack does not reach it.

## code:server

### Step 1. What comes in: validate the body and query with parameters

```python
# app/clientes/schemas.py
class ClienteCrear(ClienteBase):          # ClienteBase: name of 2 letters or more and a valid email
    password: str = Field(min_length=8)   # 1. whatever does not meet the model gets 422 before the endpoint

# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    # 2. the email is not pasted into the SQL: it travels separately, as a parameter
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

`ClienteCrear` is the registration model ([[modelos-y-response-model]]): FastAPI rejects with 422 whatever does not meet it, and the endpoint does not even run. `buscar_por_email` is the login query from moment 1 ([[autenticacion-en-fastapi]]): the SQL it generates carries a placeholder, `WHERE cliente.email = :email_1`, and the email is sent separately ([[orm-y-sesiones]]).

### Step 2. What is done and what goes out: authorize the object and filter the response

```python
# app/clientes/router.py
@router.patch("/v1/clientes/{id}", response_model=ClientePublico)   # 3. the response, without password_hash
def actualizar_cliente(id: int, datos: ClienteActualizar, cliente: ClienteActual, session: SessionDep):
    if id != cliente.id:                  # 4. the token is valid, but is this customer theirs?
        raise HTTPException(status_code=403, detail="You cannot modify another customer's data")
    return modificar_cliente(session, cliente, datos.model_dump(exclude_none=True))
```

`ClienteActual` already identified the customer with their token; comparing the id in the route with theirs is the authorization of the object (moment 2). `ClienteActualizar` only admits `nombre` and `email` (moment 3; [[metodos-http]]). And `response_model=ClientePublico` filters the response: the database's `Cliente` has `password_hash`, but only `nombre`, `email` and `id` go out.

## bad

```python
from sqlalchemy import text

email = "' OR '1'='1"                     # what the attacker sent
consulta = text(f"SELECT * FROM cliente WHERE email = '{email}'")   # the text, pasted into the SQL
print(consulta)
# SELECT * FROM cliente WHERE email = '' OR '1'='1'
```

The attacker's quote closes the SQL's own and `OR '1'='1'` makes the condition always true: when executed, this query returns all the customers.

## good

```python
# app/clientes/service.py
select(Cliente).where(Cliente.email == email)   # WHERE cliente.email = :email_1
```

The SQL carries a placeholder and the email travels separately: even if it contains quotes, the database treats it as data. With the attacker's email, it finds no one.

## bridge:typescript

Storing the token in `localStorage` is the most convenient thing in an SPA, but any script on the page reads it: a single XSS is enough to take it. Storing it in memory, in a variable of your API client module, leaves it within reach of that page only, at the cost of losing it on reload. An `HttpOnly` cookie cannot be read by JavaScript, but the browser sends it on its own: with it, the CSRF risk returns.

## interview

I trust nothing that arrives: I validate every input with models on the server, I query the database with parameters to prevent SQL injection and I accept only the fields the client can change, to prevent *mass assignment*. On every request I authenticate and authorize on the object, checking that it belongs to whoever asks for it, because it is the first risk on OWASP's list, and I return only the necessary fields with a response model. If the API identifies with cookies, I defend against CSRF with a CSRF token, checking Origin and with SameSite. And in the browser I do not store the token in localStorage, because any XSS reads it.

## myths

- **"If the frontend validates, the backend does not need to."** Anyone can call the API without going through the frontend, with a command-line tool or a script. That is why the store validates with its models on the server, and OWASP asks for it in its security guide for REST APIs: do not trust input parameters.
- **"CSRF affects any API."** CSRF works because the browser adds a site's cookies on its own to requests toward it, even when another page starts them. If the credential travels in a header that the frontend's code sets, like `Authorization: Bearer`, the browser does not add it on its own, and the attacker's form does not carry it. As soon as an API identifies with cookies, it needs a defense against CSRF.
- **"An API that returns JSON has nothing to do with XSS."** XSS happens when a browser treats as code something that was not. The API helps ensure its response is never interpreted as HTML: it sends it with its correct `Content-Type` and, as OWASP recommends for responses that a browser reads, with `X-Content-Type-Options: nosniff`, which forces the browser to use the declared type without guessing it from the content. The same guide also asks, in the responses a browser may read, for `Cache-Control: no-store`, so that no cache stores the response ([[cache-http]]); `Content-Security-Policy: frame-ancestors 'none'`, so that no page shows it inside a frame, and `X-Frame-Options: DENY`, which does the same in older browsers; and `Strict-Transport-Security`, so that the browser always uses HTTPS ([[https-tls]]).
- **"In the browser, the safest thing is to keep the token in memory."** It is better than `localStorage`, but a malicious script running on the same page can reach it just the same. The IETF guide for browser-based applications (RFC 10017, August 2026) describes a pattern that goes further: a backend of the frontend's own keeps the tokens on the server, and the browser only has an `HttpOnly`, `Secure` and `SameSite=Strict` session cookie. There is no token in the browser to steal; in return, since it uses a cookie, that backend has to defend against CSRF.

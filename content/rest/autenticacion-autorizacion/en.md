---
title: Authentication vs. authorization, JWT and OAuth2
summary: "Authentication checks who you are (401 if it fails); authorization decides whether you may do what you ask (403 if it fails)."
concepts:
  jwt:
    name: JWT
    aliases:
      - JSON Web Token
  oauth2:
    name: OAuth2
    aliases: []
  refresh-token:
    name: refresh token
    aliases: []
exercises:
  - type: choice
    prompt: Which status code does this case return?
    items:
      - q: A token with a valid signature but with exp in the past reaches your API.
        options:
          - "200"
          - "401"
          - "403"
          - "419"
        answer: 1
        why: "The signature is fine, but exp says the token has expired, and an expired token no longer proves who the customer is: authentication fails. In the store, the customer logs in again to get another one."
      - q: A user with role "customer" calls DELETE /v1/productos/42, which requires the admin role.
        options:
          - "401"
          - "403"
          - "404"
          - "405"
        answer: 1
        why: "The API knows who they are: what is missing is permission, because their role is not among the ones that route accepts. This is authorization; a 401 would ask for credentials they already sent."
---

## definition

**Authentication** checks who you are; if it fails, the response is 401. **Authorization** decides whether you may do what you ask; if it fails, it is 403: the API knows who you are and does not let you.

In the store, the customer proves who they are with a **JWT** (*JSON Web Token*): a text with data in JSON and a signature that only whoever has the key can calculate. **OAuth2** is a standard for an application to get limited access to an API on behalf of a user; it also defines the **refresh token**, which is used to ask for a new token when the previous one expires.

## analogy

At a hotel, the front desk looks at your ID and gives you a key card (authentication: the login that hands out the token). The card opens your room, but not another guest's (authorization: the 403). It stops working the day you leave (`exp`, the date the token expires). And if you give the laundry service a card that only opens your closet, without handing over yours, that is OAuth2: limited access on your behalf.

## problem

If they get mixed up, the response misleads: a 401 tells the client it did not send valid credentials, and when Luis asks for Ana's data that is not true, because his token is valid; what he lacks is permission, and that is 403. And if the server does not check the token's signature, anyone can change the id it carries inside and pass as another customer.

## code:wire

### Moment 1. The token on the inside

```http
Authorization: Bearer <header>.<payload>.<signature>

# header, in base64url:   {"alg":"HS256","typ":"JWT"}
# payload, in base64url:  {"sub":"1","exp":1796493775}
# signature: calculated with HS256 over the first two parts and the server's key
```

A JWT is three parts separated by dots, each in *base64url*, a way of writing bytes as text that is undone without any key. The header says the signature algorithm (`alg`), here HS256, the one the store uses, and that it is a JWT (`typ`). The payload carries the data: `sub` (*subject*), whose token it is, as text, and `exp`, when it expires, in seconds since January 1, 1970: here, December 5, 2026, at 18:02:55 UTC, 30 minutes after the login. How it is created and checked in Python is in [[autenticacion-en-fastapi]].

`Bearer` is one of the ways of using the `Authorization` header. With **Basic**, the client sends the username and the password joined by a colon and in Base64 on every request. An **API key** is a fixed key that the client sends on every request; it is useful for limiting who uses an API, but it must not be the only thing that protects sensitive data.

### Moment 2. An expired or altered token: 401

```http
GET /v1/clientes/me HTTP/1.1
Authorization: Bearer <Ana's token, expired>

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer
Content-Type: application/json

{"detail":"Invalid credentials"}
```

The store responds the same if someone changes the `sub` from `"1"` to `"2"` to pass as Luis: the signature no longer matches. This is authentication: the store cannot know who you are. The 401 carries `WWW-Authenticate`, the header that the standard requires in that response to say which credential is expected.

### Moment 3. Luis asks for Ana's data: 403

```http
GET /v1/clientes/1 HTTP/1.1
Authorization: Bearer <Luis's token>

HTTP/1.1 403 Forbidden
Content-Type: application/json

{"detail":"You cannot see another customer's data"}
```

Luis's token is valid: the store knows it is Luis. But customer 1 is Ana, and the store's only authorization rule is "only what is yours"; repeating with the same token changes nothing. Another way to authorize is by **roles**: each user has one, such as customer or administrator (*admin*), and each route says which roles can use it; a customer who calls a `DELETE` reserved for administrators gets 403. The store has no roles. The 401 and the 403 of an order are in [[codigos-de-estado]].

### Moment 4. In another API: renewing with a refresh token {fuera}

```http
POST /token HTTP/1.1
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&refresh_token=<refresh token>

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store                 # the standard forbids storing this response
Pragma: no-cache

{"access_token":"<new token>","token_type":"Bearer","expires_in":3600,"refresh_token":"<another refresh token>"}
```

The store has no refresh token: when its token expires, after 30 minutes, the client logs in again. In an API that has it, the login hands out two tokens: the access token, which lasts a short time, and the refresh token, which is only good for asking for another access token. This is the request that OAuth2 defines (RFC 6749): `grant_type=refresh_token` and the refresh token, as a form. The response brings the new token, `expires_in` (in how many seconds it expires) and, if the server wants, a new refresh token. `/token` is the example's address.

## code:server

### Step 1. What the store signs: `crear_token`

```python
# app/core/security.py (continued)
def crear_token(cliente_id: int) -> str:
    expira = datetime.now(UTC) + timedelta(minutes=settings.token_minutos)   # 1. 30 minutes
    return jwt.encode({"sub": str(cliente_id), "exp": expira},   # 2. only the id and the date
                      settings.secret_key, algorithm="HS256")    # 3. the signature, with the key
```

`login` calls it when the email and the password match ([[autenticacion-en-fastapi]]). Only the server has `settings.secret_key`, so only it can sign a token that the store accepts. The payload carries neither the password nor anything the client must not see, because anyone can read it. How the token is checked on every request is in [[http-sin-estado]].

### Step 2. The authorization: `obtener_cliente`

```python
# app/clientes/router.py (continued)
@router.get("/v1/clientes/{id}", response_model=ClientePublico)
def obtener_cliente(id: int, cliente: ClienteActual):   # 1. without a valid token, it already responded 401
    if id != cliente.id:                                 # 2. is what they ask for theirs?
        raise HTTPException(status_code=403, detail="You cannot see another customer's data")
    return cliente                                       # 3. it is theirs: 200 with their data
```

First the authentication: `ClienteActual` runs `get_cliente_actual`, which responds 401 before getting here. Then the authorization, which is a comparison: the id in the route with the one in the token. If they match, the response is 200 with the data.

## bad

```python
datos = jwt.decode(token, options={"verify_signature": False})   # does not check the signature
cliente = session.get(Cliente, int(datos["sub"]))                # the customer the token says
```

With a token whose `sub` someone changed to `"2"`, `jwt.decode` returns `{'sub': '2'}` without complaining, and the API serves as Luis someone who is not Luis.

## good

```python
datos = jwt.decode(token, settings.secret_key, algorithms=["HS256"])   # the signature and the date
```

With the key and the list of accepted algorithms, the altered token raises `InvalidSignatureError` and an expired one, `ExpiredSignatureError`: the store responds 401 to both.

## bridge:typescript

In the frontend, the 401 and the 403 ask for different things. On a 401 from the store, the user has to log in again, because there is no refresh token; on a 403, repeating is no use, and what is called for is telling them they do not have permission. If your function that wraps `fetch` treats both the same, a 403 sends the user to the login for no reason.

## interview

Authentication checks who the client is and, if it fails, responds 401 with `WWW-Authenticate`; authorization decides whether they may do what they ask and, if not, responds 403. In my API the client authenticates with a JWT signed with HS256 that only carries their id in `sub` and the date in `exp`, and the server checks the signature and the date on every request. Authorization is checked on the server, on every request and on the object that is requested: a customer only sees their own data. OAuth2 is a delegated authorization standard; for an application to act on behalf of a user the Authorization Code flow with PKCE is used, and OpenID Connect adds identity with an ID Token. A refresh token is used to ask for a new access token without asking for the password again.

## myths

- **"OAuth2 is a protocol for logging in."** It is for delegated authorization: an application gets limited access to an API on behalf of a user, without knowing their password. Identity is added by **OpenID Connect**, a layer on top of OAuth2 that also delivers an *ID Token*: a JWT with the data of the user's authentication.
- **"The store's login follows OAuth2, so it is the recommended one."** It uses the form of OAuth2's *password flow* (`username` and `password`, as FastAPI's documentation teaches), and OAuth2's current security recommendations (RFC 9700, from 2025) say that this flow must not be used, because it exposes the user's password to the application. In the store, the application and the server have the same owner, so the password does not reach a third party. The RFC forbids this flow anyway, even if the application is trusted: the password passes through more places where it can leak, the user gets used to typing it outside the server that hands out the tokens, and the flow is not designed for two-factor authentication. Instead, it recommends the *Authorization Code* flow: the user types their password only on the server that hands out the tokens, the application receives a code that it exchanges for the token, and *PKCE* (*Proof Key for Code Exchange*) protects that code if someone intercepts it.
- **"Base64 encrypts the data."** Base64 is undone without any key. With Basic, the username and the password in fact travel in the clear, and its standard says it is not a secure method unless it goes over HTTPS. The JWT payload is not secret either: the signature prevents changing it, not reading it.
- **"If the frontend does not show the button, nobody can do it."** Anyone can send the request without the page, with their own token. Authorization is checked on the server, on every request and on the specific object, as `obtener_cliente` does with the id.

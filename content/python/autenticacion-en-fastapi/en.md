---
title: "Authentication in FastAPI: OAuth2, JWT and password hashing"
short: "Auth: OAuth2 and hashing"
summary: "The customer sends their email and password once and gets a signed JWT. A dependency checks it on every request."
concepts:
  hashing-de-contrasenas:
    name: password hashing
    aliases:
      - hashing de contraseñas
      - Argon2
      - pwdlib
      - hash
  oauth2-password-flow:
    name: OAuth2 password flow
    aliases:
      - flujo de contraseña de OAuth2
      - OAuth2PasswordBearer
exercises:
  - type: choice
    prompt: Which status code does it return?
    items:
      - q: Someone changes one character of the JWT payload and sends it.
        options:
          - "200"
          - "401"
          - "403"
          - "422"
        answer: 1
        why: "The signature was calculated with the original content, so it no longer matches: `jwt.decode` raises `InvalidSignatureError`, a case of `InvalidTokenError`, and `get_cliente_actual` responds 401. It is not 403: with a token that is not valid, the API does not even know who it is."
  - type: choice
    prompt: Quick question
    items:
      - q: Is a JWT's payload secret?
        options:
          - Yes, it is encrypted
          - No, it is base64url-encoded and anyone can read it; the signature only guarantees it was not altered
          - Only if you use HS256
          - Only over HTTPS
        answer: 1
        why: "All three parts of the token are in base64url, which anyone can undo without any key. HS256 signs, it does not encrypt, and HTTPS only protects the trip: whoever receives the token reads it just the same. That is why the payload carries the customer's id and nothing sensitive."
---

## definition

**Authentication** checks who you are; authorization, what you can do ([[autenticacion-autorizacion]]). In the store, the customer authenticates once, in `POST /v1/login`, with their email and their password, and receives a *token*: a text signed by the API that says who they are. Afterwards they send it in every request, in the `Authorization: Bearer <token>` header, and a dependency checks it.

The password is not stored as it is: its **hash** is stored, a transformation from which the original cannot be recovered, calculated with Argon2, an algorithm designed for passwords. The login follows the **OAuth2 password flow** ([[oauth2]]): the standard way to ask for a token with a user and a password.

## analogy

A concert wristband. They put it on you at the entrance after checking your ticket (the login checks the password). Inside, nobody asks you for the ticket again: the security guard only checks that the wristband is authentic and not expired (the dependency checks the token's signature and date). But anyone can read what the wristband says (the content of the token is not secret).

## problem

If you store passwords as they are, or with a fast hash like SHA-256, a leaked database hands over your customers' passwords: with a fast hash, a huge number of passwords can be tried per second until each one is found. And an endpoint that does not check whose token it is lets any customer read another customer's data.

## code:example

### Step 1. The password is stored as a hash, never as it is

`pwdlib` is a library for password hashing. It is added with `uv add "pwdlib[argon2]"`, which also installs Argon2, the algorithm that FastAPI's documentation recommends. `PasswordHash.recommended()` creates the object that calculates the hashes. Each hash carries its own *salt*, a random text that is mixed with the password: that is why the same password gives a different hash each time, and the way to check it is `verify`.

```python
from pwdlib import PasswordHash

hasher = PasswordHash.recommended()            # calculates the hashes with Argon2
guardado = hasher.hash("clave-de-ejemplo")     # this is what goes to the database
print(guardado.startswith("$argon2id$"))       # the hash starts by saying how it was made
# True
print(hasher.hash("clave-de-ejemplo") == guardado)   # another salt, another hash
# False
print(hasher.verify("clave-de-ejemplo", guardado), hasher.verify("otra-clave", guardado))
# True False
```

`argon2id` is the variant of Argon2 recommended by OWASP, an open project that publishes security guides for web applications. In the store, this lives in `app/core/security.py`:

```python
# app/core/security.py
from pwdlib import PasswordHash

hasher = PasswordHash.recommended()

def crear_hash(password: str) -> str:                 # when registering a customer
    return hasher.hash(password)

def verificar_password(password: str, password_hash: str) -> bool:   # in the login
    return hasher.verify(password, password_hash)
```

`guardar_cliente` uses `crear_hash` when someone signs up ([[orm-y-sesiones]]).

### Step 2. The token is a JWT: anyone can read it and nobody can change it without the key

A **JWT** (*JSON Web Token*) is JSON data with a signature ([[jwt]]). `jwt.encode`, from PyJWT (`uv add pyjwt`), creates it. `sub` (*subject*) says whose token it is, and `exp`, when it expires. `HS256` is the signature algorithm: it calculates it with the key and with the content, so without the key nobody can sign a valid token. `jwt.decode` checks the signature and the date, and returns the data; with `algorithms` you say which algorithms you accept.

```python
from datetime import UTC, datetime, timedelta

import jwt

CLAVE = "clave-secreta-de-ejemplo-de-32-bytes"   # in the store: settings.secret_key
expira = datetime.now(UTC) + timedelta(minutes=30)
token = jwt.encode({"sub": "1", "exp": expira}, CLAVE, algorithm="HS256")
print(token.count("."))       # three parts separated by dots: header, payload and signature
# 2
datos = jwt.decode(token, CLAVE, algorithms=["HS256"])   # checks the signature and exp
print(datos["sub"])
# 1
```

`sub` goes as text, `"1"` and not `1`: the JWT specification says it is a text, and PyJWT rejects a number when checking the token, with `InvalidSubjectError`. The HS256 key must have at least 32 bytes; with a shorter one, PyJWT warns. In the store it is a random text, which FastAPI's documentation generates with `openssl rand -hex 32`.

The middle part, the *payload*, is the data. The three parts go in *base64url*, a way of writing bytes as text that is undone without any key: the token is signed, not encrypted. What the signature prevents is changing it. If someone changes `sub` to `"2"` to pass as Luis, the signature no longer matches:

```python
import base64, json

cabecera, payload, firma = token.split(".")
datos = json.loads(base64.urlsafe_b64decode(payload + "=="))   # without any key
print(datos["sub"], "exp" in datos)            # anyone can read it
# 1 True
falso = base64.urlsafe_b64encode(b'{"sub":"2"}').rstrip(b"=").decode()   # now it says Luis
try:
    jwt.decode(f"{cabecera}.{falso}.{firma}", CLAVE, algorithms=["HS256"])
except jwt.InvalidTokenError as error:         # the general error of a token that is not valid
    print(type(error).__name__)
# InvalidSignatureError
```

`"=="` restores the padding that base64url removes at the end. `InvalidSignatureError` is a case of `InvalidTokenError`, like `ExpiredSignatureError`, the one for an expired token: catching `InvalidTokenError` catches them all.

### Step 3. `autenticar` gives no hints about what failed

`autenticar`, in `app/clientes/service.py`, looks up the customer by their email and checks their password. If the email does not exist, it checks the password anyway against `HASH_DE_RELLENO`, the hash of any word, which `app/core/security.py` calculates once with `hasher.hash("relleno")`. That way it takes the same time whether the email exists or not. If it took less, someone could measure the response time and find out which emails have an account: it is what FastAPI's documentation calls a *timing attack*.

```python
# app/clientes/service.py (continued)
from app.core.security import HASH_DE_RELLENO, verificar_password

def autenticar(session: Session, email: str, password: str) -> Cliente | None:
    cliente = buscar_por_email(session, email)
    if cliente is None:
        verificar_password(password, HASH_DE_RELLENO)   # takes the same time as with a customer
        return None
    if not verificar_password(password, cliente.password_hash):
        return None
    return cliente                     # None in both failures: the caller does not know which one it was
```

### Step 4. `POST /v1/login` receives an OAuth2 form and returns the token

`crear_token` puts the customer's id in `sub`, as text, and makes the token expire after `settings.token_minutos` minutes (30):

```python
# app/core/security.py (continued)
def crear_token(cliente_id: int) -> str:
    expira = datetime.now(UTC) + timedelta(minutes=settings.token_minutos)
    return jwt.encode({"sub": str(cliente_id), "exp": expira},
                      settings.secret_key, algorithm="HS256")
```

`OAuth2PasswordRequestForm` reads the login data as a form, not as JSON, because the OAuth2 specification asks for it, and the email arrives in a field called `username`, the name that specification uses. To read forms, FastAPI needs `python-multipart`, which `uv add fastapi` does not install: it is added with `uv add python-multipart`.

```python
# app/clientes/router.py (continued)
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm

@router.post("/v1/login", response_model=Token)   # Token, autenticar and crear_token: imported
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep):
    cliente = autenticar(session, form.username, form.password)   # username carries the email
    if cliente is None:
        raise HTTPException(status_code=401, detail="Incorrect email or password",
                            headers={"WWW-Authenticate": "Bearer"})
    return Token(access_token=crear_token(cliente.id), token_type="bearer")
# POST /v1/login   username=ana@example.com&password=clave-de-ejemplo
# {"access_token":"<Ana's token>","token_type":"bearer"}
```

If all goes well, it responds 200 with a `Token`, the model in `app/clientes/schemas.py` with `access_token` and `token_type`. If the email or the password do not match, it responds 401 with "Incorrect email or password", without saying which of the two failed. The `WWW-Authenticate: Bearer` header goes with a 401 to say what kind of credential the API expects. If JSON is sent instead of a form, FastAPI responds 422, because it finds neither `username` nor `password`.

### Step 5. `get_cliente_actual` checks the token on every request

`OAuth2PasswordBearer` is a FastAPI dependency: it reads the `Authorization` header, checks that it starts with `Bearer` and returns the token. If the header is missing, it responds 401 itself with `{"detail":"Not authenticated"}`, without reaching your code. `tokenUrl` says where the token is requested, for the API's documentation.

```python
# app/core/security.py (continued)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/v1/login")   # the token is requested at the login
```

```python
# app/core/security.py (continued)
def get_cliente_actual(
    token: Annotated[str, Depends(oauth2_scheme)],          # 1. the token from the header
    session: Annotated[Session, Depends(get_session)],
) -> Cliente:
    error = HTTPException(status_code=401, detail="Invalid credentials",
                          headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])   # 2.
    except InvalidTokenError:          # signature that does not match, expired or malformed token
        raise error
    cliente = session.get(Cliente, int(payload["sub"]))      # 3. the customer from the token
    if cliente is None:                # the token is valid, but that customer no longer exists
        raise error
    return cliente
```

It is the store's second 401: "Invalid credentials", when the token arrives but is not valid. It is `def` and not `async def` because it uses the synchronous session ([[endpoints-async-vs-sync]]). It asks for the session with `Annotated[Session, Depends(get_session)]` and not with `SessionDep` because `app/deps.py`, where `SessionDep` lives, imports this file: if this one imported `deps.py`, each would need the other to load, and Python stops with an `ImportError` (a *circular import*).

### Step 6. In the project: each customer sees only their data

`ClienteActual`, from `app/deps.py`, is `Annotated[Cliente, Depends(get_cliente_actual)]`: a `Cliente` that comes out of that dependency ([[inyeccion-con-depends]]). FastAPI runs `get_cliente_actual` before every endpoint that asks for it, so without a valid token the endpoint does not even run.

```python
# app/clientes/router.py (continued)
@router.get("/v1/clientes/me", response_model=ClientePublico)
def obtener_cliente_actual(cliente: ClienteActual):     # the customer from the token
    return cliente

@router.get("/v1/clientes/{id}", response_model=ClientePublico)
def obtener_cliente(id: int, cliente: ClienteActual):
    if id != cliente.id:                                 # the token belongs to another customer
        raise HTTPException(status_code=403, detail="You cannot see another customer's data")
    return cliente
```

This is already authorization. With Luis's token (id 2), `GET /v1/clientes/1` responds 403 with "You cannot see another customer's data": the API knows who he is and does not let him. With Ana's, it responds 200 with her data. `/me` goes before `/{id}`, as [[rutas-y-parametros]] explains.

## bad

```python
def crear_token(cliente: Cliente) -> str:
    datos = {"sub": cliente.email, "password_hash": cliente.password_hash}   # and no exp
    return jwt.encode(datos, "1234", algorithm="HS256")   # the key, written in the code
```

Whoever sees the token reads the password hash, because the payload is not encrypted. Without `exp`, a stolen token is valid forever. And with the key in the code, whoever reads the repository can sign tokens for any customer; besides, it is so short that PyJWT warns with `InsecureKeyLengthWarning`.

## good

```python
def crear_token(cliente_id: int) -> str:
    expira = datetime.now(UTC) + timedelta(minutes=settings.token_minutos)
    return jwt.encode({"sub": str(cliente_id), "exp": expira},   # only the id, and it expires
                      settings.secret_key, algorithm="HS256")    # the key, from the configuration
```

The token carries only the customer's id and expires after 30 minutes, and the key comes from `settings.secret_key`, outside the code.

## bridge:typescript

On a frontend you stored the token, and a function that wrapped `fetch` added `Authorization: Bearer` to it; here you are on the other side, checking it. A frontend's protected routes are similar to `ClienteActual`, with a fundamental difference: the frontend's only decides which screen you see, and the real security is the backend's dependency, because anyone can call the API without going through the frontend.

## interview

Authentication says who you are and authorization, what you can do. In the login I follow the OAuth2 password flow: I receive a form with `username` and `password`, compare the password with its Argon2 hash and, if it matches, return a signed JWT with the customer's id in `sub` and a short expiration. A dependency reads the token from `Authorization: Bearer`, checks the signature and the date and loads the customer; if anything fails, it responds 401. If the token is valid but what it asks for belongs to another customer, I respond 403. And since the JWT's payload can be read, it carries nothing sensitive.

## myths

- **"401 and 403 are the same."** 401 says "I don't know who you are": the token is missing or not valid. 403 says "I know who you are and I won't let you": Luis, with a valid token, asking for Ana's data. Responding 403 to an altered token would tell the client that their token is valid.
- **"The JWT's payload is secret."** It goes in base64url, which anyone can undo without the key, as in step 2. HS256 signs, it does not encrypt. HTTPS protects the token while it travels ([[https-tls]]), but whoever receives it reads it just the same. That is why the store puts the id in `sub` and nothing else.
- **"The login receives JSON, like the other endpoints."** `OAuth2PasswordRequestForm` reads a form, with the email in `username`. If the application sends `{"email": …, "password": …}` as JSON, FastAPI responds 422, because it finds neither `username` nor `password`.

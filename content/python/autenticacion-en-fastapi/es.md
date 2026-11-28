---
title: "Autenticación en FastAPI: OAuth2, JWT y hashing de contraseñas"
short: "Auth: OAuth2 y hashing"
summary: "El cliente envía su email y su contraseña una vez y recibe un JWT firmado. Una dependencia lo comprueba en cada petición."
concepts:
  hashing-de-contrasenas:
    name: hashing de contraseñas
    aliases:
      - password hashing
      - Argon2
      - pwdlib
      - hash
  oauth2-password-flow:
    name: flujo de contraseña de OAuth2
    aliases:
      - OAuth2 password flow
      - OAuth2PasswordBearer
exercises:
  - type: choice
    prompt: ¿Qué código de estado devuelve?
    items:
      - q: Alguien cambia un carácter del payload del JWT y lo envía.
        options:
          - "200"
          - "401"
          - "403"
          - "422"
        answer: 1
        why: "La firma se calculó con el contenido original, así que ya no coincide: `jwt.decode` lanza `InvalidSignatureError`, un caso de `InvalidTokenError`, y `get_cliente_actual` responde 401. No es 403: con un token que no vale, la API ni siquiera sabe quién es."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿El payload de un JWT es secreto?
        options:
          - Sí, está cifrado
          - No, está codificado en base64url y cualquiera lo lee; la firma solo garantiza que no se alteró
          - Solo si usas HS256
          - Solo en HTTPS
        answer: 1
        why: "Las tres partes del token van en base64url, que cualquiera deshace sin ninguna clave. HS256 firma, no cifra, y HTTPS solo protege el viaje: quien recibe el token lo lee igual. Por eso el payload lleva el id del cliente y nada sensible."
---

## definition

La **autenticación** comprueba quién eres; la autorización, qué puedes hacer ([[autenticacion-autorizacion]]). En la tienda, el cliente se autentica una vez, en `POST /v1/login`, con su email y su contraseña, y recibe un *token*: un texto firmado por la API que dice quién es. Después lo envía en cada petición, en la cabecera `Authorization: Bearer <token>`, y una dependencia lo comprueba.

La contraseña no se guarda tal cual: se guarda su **hash**, una transformación de la que no se puede recuperar la original, calculada con Argon2, un algoritmo pensado para contraseñas. El login sigue el **flujo de contraseña de OAuth2** ([[oauth2]]): la forma estándar de pedir un token con un usuario y una contraseña.

## analogy

La manilla de un concierto. Te la ponen en la entrada después de revisar tu boleta (el login comprueba la contraseña). Adentro nadie te vuelve a pedir la boleta: el de seguridad solo mira que la manilla sea auténtica y no esté vencida (la dependencia comprueba la firma y la fecha del token). Pero cualquiera puede leer lo que pone la manilla (el contenido del token no es secreto).

## problem

Si guardas las contraseñas tal cual, o con un hash rápido como SHA-256, una base de datos filtrada entrega las contraseñas de tus clientes: con un hash rápido se prueban muchísimas contraseñas por segundo hasta dar con cada una. Y un endpoint que no comprueba de quién es el token deja que cualquier cliente lea los datos de otro.

## code:example

### Paso 1. La contraseña se guarda como hash, nunca tal cual

`pwdlib` es una librería para el hash de contraseñas. Se añade con `uv add "pwdlib[argon2]"`, que instala también Argon2, el algoritmo que recomienda la documentación de FastAPI. `PasswordHash.recommended()` crea el objeto que calcula los hashes. Cada hash lleva su propia *sal*, un texto al azar que se mezcla con la contraseña: por eso la misma contraseña da cada vez un hash distinto, y la forma de comprobarla es `verify`.

```python
from pwdlib import PasswordHash

hasher = PasswordHash.recommended()            # calcula los hashes con Argon2
guardado = hasher.hash("clave-de-ejemplo")     # esto es lo que va a la base de datos
print(guardado.startswith("$argon2id$"))       # el hash empieza diciendo cómo se hizo
# True
print(hasher.hash("clave-de-ejemplo") == guardado)   # otra sal, otro hash
# False
print(hasher.verify("clave-de-ejemplo", guardado), hasher.verify("otra-clave", guardado))
# True False
```

`argon2id` es la variante de Argon2 que recomienda OWASP, un proyecto abierto que publica guías de seguridad para aplicaciones web. En la tienda, esto vive en `app/core/security.py`:

```python
# app/core/security.py
from pwdlib import PasswordHash

hasher = PasswordHash.recommended()

def crear_hash(password: str) -> str:                 # al registrar a un cliente
    return hasher.hash(password)

def verificar_password(password: str, password_hash: str) -> bool:   # en el login
    return hasher.verify(password, password_hash)
```

`crear_hash` la usa `guardar_cliente` cuando alguien se registra ([[orm-y-sesiones]]).

### Paso 2. El token es un JWT: cualquiera lo lee y nadie lo cambia sin la clave

Un **JWT** (*JSON Web Token*) son datos en JSON con una firma ([[jwt]]). `jwt.encode`, de PyJWT (`uv add pyjwt`), lo crea. `sub` (*subject*) dice de quién es el token, y `exp`, cuándo vence. `HS256` es el algoritmo de la firma: la calcula con la clave y con el contenido, así que sin la clave nadie puede firmar un token válido. `jwt.decode` comprueba la firma y la fecha, y devuelve los datos; con `algorithms` le dices qué algoritmos aceptas.

```python
from datetime import UTC, datetime, timedelta

import jwt

CLAVE = "clave-secreta-de-ejemplo-de-32-bytes"   # en la tienda: settings.secret_key
expira = datetime.now(UTC) + timedelta(minutes=30)
token = jwt.encode({"sub": "1", "exp": expira}, CLAVE, algorithm="HS256")
print(token.count("."))       # tres partes separadas por puntos: cabecera, payload y firma
# 2
datos = jwt.decode(token, CLAVE, algorithms=["HS256"])   # comprueba la firma y exp
print(datos["sub"])
# 1
```

`sub` va como texto, `"1"` y no `1`: la especificación de JWT dice que es un texto, y PyJWT rechaza un número al comprobar el token, con `InvalidSubjectError`. La clave de HS256 debe tener al menos 32 bytes; con una más corta, PyJWT avisa. En la tienda es un texto al azar, que la documentación de FastAPI genera con `openssl rand -hex 32`.

La parte del medio, el *payload*, son los datos. Las tres partes van en *base64url*, una forma de escribir bytes como texto que se deshace sin ninguna clave: el token está firmado, no cifrado. Lo que la firma impide es cambiarlo. Si alguien cambia `sub` por `"2"` para hacerse pasar por Luis, la firma ya no coincide:

```python
import base64, json

cabecera, payload, firma = token.split(".")
datos = json.loads(base64.urlsafe_b64decode(payload + "=="))   # sin ninguna clave
print(datos["sub"], "exp" in datos)            # cualquiera lo lee
# 1 True
falso = base64.urlsafe_b64encode(b'{"sub":"2"}').rstrip(b"=").decode()   # ahora dice Luis
try:
    jwt.decode(f"{cabecera}.{falso}.{firma}", CLAVE, algorithms=["HS256"])
except jwt.InvalidTokenError as error:         # el error general de un token que no vale
    print(type(error).__name__)
# InvalidSignatureError
```

`"=="` repone el relleno que base64url quita al final. `InvalidSignatureError` es un caso de `InvalidTokenError`, como `ExpiredSignatureError`, el de un token vencido: atrapando `InvalidTokenError` se atrapan todos.

### Paso 3. `autenticar` no da pistas sobre qué falló

`autenticar`, en `app/clientes/service.py`, busca al cliente por su email y comprueba su contraseña. Si el email no existe, comprueba igualmente la contraseña contra `HASH_DE_RELLENO`, el hash de una palabra cualquiera, que `app/core/security.py` calcula una vez con `hasher.hash("relleno")`. Así tarda lo mismo exista el email o no. Si tardara menos, alguien podría medir el tiempo de respuesta y averiguar qué emails tienen cuenta: es lo que la documentación de FastAPI llama un *ataque de tiempo*.

```python
# app/clientes/service.py (sigue)
from app.core.security import HASH_DE_RELLENO, verificar_password

def autenticar(session: Session, email: str, password: str) -> Cliente | None:
    cliente = buscar_por_email(session, email)
    if cliente is None:
        verificar_password(password, HASH_DE_RELLENO)   # tarda lo mismo que con un cliente
        return None
    if not verificar_password(password, cliente.password_hash):
        return None
    return cliente                     # None en los dos fallos: quien llama no sabe cuál fue
```

### Paso 4. `POST /v1/login` recibe un formulario de OAuth2 y devuelve el token

`crear_token` pone en `sub` el id del cliente, como texto, y hace que el token venza a los `settings.token_minutos` minutos (30):

```python
# app/core/security.py (sigue)
def crear_token(cliente_id: int) -> str:
    expira = datetime.now(UTC) + timedelta(minutes=settings.token_minutos)
    return jwt.encode({"sub": str(cliente_id), "exp": expira},
                      settings.secret_key, algorithm="HS256")
```

`OAuth2PasswordRequestForm` lee los datos del login como un formulario, no como JSON, porque así lo pide la especificación de OAuth2, y el email llega en un campo llamado `username`, el nombre que usa esa especificación. Para leer formularios, FastAPI necesita `python-multipart`, que `uv add fastapi` no instala: se añade con `uv add python-multipart`.

```python
# app/clientes/router.py (sigue)
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm

@router.post("/v1/login", response_model=Token)   # Token, autenticar y crear_token: importados
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep):
    cliente = autenticar(session, form.username, form.password)   # username trae el email
    if cliente is None:
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos",
                            headers={"WWW-Authenticate": "Bearer"})
    return Token(access_token=crear_token(cliente.id), token_type="bearer")
# POST /v1/login   username=ana@example.com&password=clave-de-ejemplo
# {"access_token":"<token de Ana>","token_type":"bearer"}
```

Si todo va bien, responde 200 con un `Token`, el modelo de `app/clientes/schemas.py` con `access_token` y `token_type`. Si el email o la contraseña no coinciden, responde 401 con "Email o contraseña incorrectos", sin decir cuál de los dos falló. La cabecera `WWW-Authenticate: Bearer` acompaña a un 401 para decir qué tipo de credencial espera la API. Si se envía JSON en lugar de un formulario, FastAPI responde 422, porque no encuentra `username` ni `password`.

### Paso 5. `get_cliente_actual` comprueba el token en cada petición

`OAuth2PasswordBearer` es una dependencia de FastAPI: lee la cabecera `Authorization`, comprueba que empieza por `Bearer` y devuelve el token. Si la cabecera falta, responde ella misma 401 con `{"detail":"Not authenticated"}`, sin llegar a tu código. `tokenUrl` dice dónde se pide el token, para la documentación de la API.

```python
# app/core/security.py (sigue)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/v1/login")   # el token se pide en el login
```

```python
# app/core/security.py (sigue)
def get_cliente_actual(
    token: Annotated[str, Depends(oauth2_scheme)],          # 1. el token de la cabecera
    session: Annotated[Session, Depends(get_session)],
) -> Cliente:
    error = HTTPException(status_code=401, detail="Credenciales inválidas",
                          headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])   # 2.
    except InvalidTokenError:          # firma que no coincide, token vencido o mal formado
        raise error
    cliente = session.get(Cliente, int(payload["sub"]))      # 3. el cliente del token
    if cliente is None:                # el token vale, pero ese cliente ya no existe
        raise error
    return cliente
```

Es el segundo 401 de la tienda: "Credenciales inválidas", cuando el token llega pero no vale. Es `def` y no `async def` porque usa la sesión síncrona ([[endpoints-async-vs-sync]]). Pide la sesión con `Annotated[Session, Depends(get_session)]` y no con `SessionDep` porque `app/deps.py`, donde vive `SessionDep`, importa este archivo: si este importara `deps.py`, cada uno necesitaría al otro para cargarse, y Python se detiene con un `ImportError` (un *import circular*).

### Paso 6. En el proyecto: cada cliente ve solo sus datos

`ClienteActual`, de `app/deps.py`, es `Annotated[Cliente, Depends(get_cliente_actual)]`: un `Cliente` que sale de esa dependencia ([[inyeccion-con-depends]]). FastAPI ejecuta `get_cliente_actual` antes de cada endpoint que lo pide, así que sin un token válido el endpoint ni se ejecuta.

```python
# app/clientes/router.py (sigue)
@router.get("/v1/clientes/me", response_model=ClientePublico)
def obtener_cliente_actual(cliente: ClienteActual):     # el cliente del token
    return cliente

@router.get("/v1/clientes/{id}", response_model=ClientePublico)
def obtener_cliente(id: int, cliente: ClienteActual):
    if id != cliente.id:                                 # el token es de otro cliente
        raise HTTPException(status_code=403, detail="No puedes ver los datos de otro cliente")
    return cliente
```

Esto ya es autorización. Con el token de Luis (id 2), `GET /v1/clientes/1` responde 403 con "No puedes ver los datos de otro cliente": la API sabe quién es y no le deja. Con el de Ana, responde 200 con sus datos. `/me` va antes que `/{id}`, como explica [[rutas-y-parametros]].

## bad

```python
def crear_token(cliente: Cliente) -> str:
    datos = {"sub": cliente.email, "password_hash": cliente.password_hash}   # y sin exp
    return jwt.encode(datos, "1234", algorithm="HS256")   # la clave, escrita en el código
```

Quien vea el token lee el hash de la contraseña, porque el payload no está cifrado. Sin `exp`, un token robado vale para siempre. Y con la clave en el código, quien lea el repositorio puede firmar tokens de cualquier cliente; además es tan corta que PyJWT avisa con `InsecureKeyLengthWarning`.

## good

```python
def crear_token(cliente_id: int) -> str:
    expira = datetime.now(UTC) + timedelta(minutes=settings.token_minutos)
    return jwt.encode({"sub": str(cliente_id), "exp": expira},   # solo el id, y vence
                      settings.secret_key, algorithm="HS256")    # la clave, de la configuración
```

El token lleva solo el id del cliente y vence a los 30 minutos, y la clave sale de `settings.secret_key`, fuera del código.

## bridge:typescript

En un frontend guardabas el token, y una función que envolvía `fetch` le añadía `Authorization: Bearer`; aquí estás del otro lado, comprobándolo. Las rutas protegidas de un frontend se parecen a `ClienteActual`, con una diferencia de fondo: la del frontend solo decide qué pantalla ves, y la seguridad real es la dependencia del backend, porque cualquiera puede llamar a la API sin pasar por el frontend.

## interview

La autenticación dice quién eres y la autorización, qué puedes hacer. En el login sigo el flujo de contraseña de OAuth2: recibo un formulario con `username` y `password`, comparo la contraseña con su hash de Argon2 y, si coincide, devuelvo un JWT firmado con el id del cliente en `sub` y una expiración corta. Una dependencia lee el token de `Authorization: Bearer`, comprueba la firma y la fecha y carga al cliente; si algo falla, responde 401. Si el token vale pero lo que pide es de otro cliente, respondo 403. Y como el payload del JWT se puede leer, no lleva nada sensible.

## myths

- **"401 y 403 son lo mismo."** El 401 dice "no sé quién eres": falta el token o no vale. El 403 dice "sé quién eres y no te dejo": Luis, con un token válido, pidiendo los datos de Ana. Responder 403 a un token alterado le diría al cliente que su token sí vale.
- **"El payload del JWT es secreto."** Va en base64url, que cualquiera deshace sin la clave, como en el paso 2. HS256 firma, no cifra. HTTPS protege el token mientras viaja ([[https-tls]]), pero quien lo recibe lo lee igual. Por eso la tienda pone en `sub` el id y nada más.
- **"El login recibe JSON, como los demás endpoints."** `OAuth2PasswordRequestForm` lee un formulario, con el email en `username`. Si la aplicación envía `{"email": …, "password": …}` como JSON, FastAPI responde 422, porque no encuentra `username` ni `password`.

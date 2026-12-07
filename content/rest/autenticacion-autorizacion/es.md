---
title: Autenticación vs. autorización, JWT y OAuth2
summary: "La autenticación comprueba quién eres (401 si falla); la autorización decide si puedes hacer lo que pides (403 si falla)."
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
    prompt: ¿Qué código de estado devuelve este caso?
    items:
      - q: Un token con firma válida pero con exp en el pasado llega a tu API.
        options:
          - "200"
          - "401"
          - "403"
          - "419"
        answer: 1
        why: "La firma está bien, pero exp dice que el token venció, y un token vencido ya no prueba quién es el cliente: falla la autenticación. En la tienda, el cliente vuelve a hacer login para tener otro."
      - q: Un usuario con rol «cliente» llama a DELETE /v1/productos/42, que exige rol admin.
        options:
          - "401"
          - "403"
          - "404"
          - "405"
        answer: 1
        why: "La API sabe quién es: lo que falta es permiso, porque su rol no está entre los que esa ruta admite. Es autorización; un 401 le pediría unas credenciales que ya envió."
---

## definition

La **autenticación** comprueba quién eres; si falla, la respuesta es 401. La **autorización** decide si puedes hacer lo que pides; si falla, es 403: la API sabe quién eres y no te deja.

En la tienda, el cliente demuestra quién es con un **JWT** (*JSON Web Token*): un texto con datos en JSON y una firma que solo puede calcular quien tiene la clave. **OAuth2** es un estándar para que una aplicación obtenga acceso limitado a una API en nombre de un usuario; define también el **refresh token**, que sirve para pedir un token nuevo cuando el anterior vence.

## analogy

En un hotel, la recepción mira tu cédula y te da una tarjeta (la autenticación: el login que entrega el token). La tarjeta abre tu habitación, pero no la de otro huésped (la autorización: el 403). Deja de funcionar el día que te vas (`exp`, la fecha en que vence el token). Y si le das a la lavandería una tarjeta que solo abre tu clóset, sin entregarle la tuya, eso es OAuth2: un acceso limitado en tu nombre.

## problem

Si se confunden, la respuesta engaña: un 401 le dice al cliente que no envió credenciales válidas, y cuando Luis pide los datos de Ana eso no es cierto, porque su token vale; lo que no tiene es permiso, y eso es 403. Y si el servidor no comprueba la firma del token, cualquiera puede cambiar el id que lleva dentro y hacerse pasar por otro cliente.

## code:wire

### Momento 1. El token por dentro

```http
Authorization: Bearer <cabecera>.<payload>.<firma>

# cabecera, en base64url:  {"alg":"HS256","typ":"JWT"}
# payload, en base64url:   {"sub":"1","exp":1796493775}
# firma: calculada con HS256 sobre las dos primeras partes y la clave del servidor
```

Un JWT son tres partes separadas por puntos, cada una en *base64url*, una forma de escribir bytes como texto que se deshace sin ninguna clave. La cabecera dice el algoritmo de la firma (`alg`), aquí HS256, el que usa la tienda, y que es un JWT (`typ`). El payload lleva los datos: `sub` (*subject*), de quién es el token, como texto, y `exp`, cuándo vence, en segundos desde el 1 de enero de 1970: aquí, el 5 de diciembre de 2026 a las 18:02:55 UTC, 30 minutos después del login. Cómo se crea y se comprueba en Python está en [[autenticacion-en-fastapi]].

`Bearer` es una de las formas de usar la cabecera `Authorization`. Con **Basic**, el cliente envía en cada petición el usuario y la contraseña unidos por dos puntos y en Base64. Una **API key** es una clave fija que el cliente envía en cada petición; sirve para limitar quién usa una API, pero no debe ser lo único que proteja datos sensibles.

### Momento 2. Un token vencido o cambiado: 401

```http
GET /v1/clientes/me HTTP/1.1
Authorization: Bearer <token de Ana, vencido>

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer
Content-Type: application/json

{"detail":"Credenciales inválidas"}
```

Lo mismo responde la tienda si alguien cambia el `sub` de `"1"` a `"2"` para hacerse pasar por Luis: la firma ya no coincide. Es autenticación: la tienda no puede saber quién eres. El 401 lleva `WWW-Authenticate`, la cabecera que el estándar exige en esa respuesta para decir qué credencial espera.

### Momento 3. Luis pide los datos de Ana: 403

```http
GET /v1/clientes/1 HTTP/1.1
Authorization: Bearer <token de Luis>

HTTP/1.1 403 Forbidden
Content-Type: application/json

{"detail":"No puedes ver los datos de otro cliente"}
```

El token de Luis vale: la tienda sabe que es Luis. Pero el cliente 1 es Ana, y la única regla de autorización de la tienda es «solo lo tuyo»; repetir con el mismo token no cambia nada. Otra forma de autorizar es por **roles**: cada usuario tiene uno, como cliente o administrador (*admin*), y cada ruta dice qué roles la pueden usar; un cliente que llama a un `DELETE` reservado a los administradores recibe 403. La tienda no tiene roles. El 401 y el 403 de un pedido están en [[codigos-de-estado]].

### Momento 4. En otra API: renovar con un refresh token {fuera}

```http
POST /token HTTP/1.1
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&refresh_token=<refresh token>

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store                 # el estándar prohíbe guardar esta respuesta
Pragma: no-cache

{"access_token":"<token nuevo>","token_type":"Bearer","expires_in":3600,"refresh_token":"<otro refresh token>"}
```

La tienda no tiene refresh token: cuando el suyo vence, a los 30 minutos, el cliente vuelve a hacer login. En una API que lo tiene, el login entrega dos tokens: el de acceso, que dura poco, y el refresh token, que solo sirve para pedir otro de acceso. Esta es la petición que define OAuth2 (RFC 6749): `grant_type=refresh_token` y el refresh token, como formulario. La respuesta trae el token nuevo, `expires_in` (en cuántos segundos vence) y, si el servidor quiere, un refresh token nuevo. `/token` es la dirección del ejemplo.

## code:server

### Paso 1. Qué firma la tienda: `crear_token`

```python
# app/core/security.py (sigue)
def crear_token(cliente_id: int) -> str:
    expira = datetime.now(UTC) + timedelta(minutes=settings.token_minutos)   # 1. 30 minutos
    return jwt.encode({"sub": str(cliente_id), "exp": expira},   # 2. solo el id y la fecha
                      settings.secret_key, algorithm="HS256")    # 3. la firma, con la clave
```

La llama `login` cuando el email y la contraseña coinciden ([[autenticacion-en-fastapi]]). Solo el servidor tiene `settings.secret_key`, así que solo él puede firmar un token que la tienda acepte. El payload no lleva la contraseña ni nada que el cliente no deba ver, porque cualquiera lo lee. Cómo se comprueba el token en cada petición está en [[http-sin-estado]].

### Paso 2. La autorización: `obtener_cliente`

```python
# app/clientes/router.py (sigue)
@router.get("/v1/clientes/{id}", response_model=ClientePublico)
def obtener_cliente(id: int, cliente: ClienteActual):   # 1. sin un token válido, ya respondió 401
    if id != cliente.id:                                 # 2. ¿es suyo lo que pide?
        raise HTTPException(status_code=403, detail="No puedes ver los datos de otro cliente")
    return cliente                                       # 3. es el suyo: 200 con sus datos
```

Primero la autenticación: `ClienteActual` ejecuta `get_cliente_actual`, que responde 401 antes de llegar aquí. Después la autorización, que es una comparación: el id de la ruta con el del token. Si coinciden, la respuesta es 200 con los datos.

## bad

```python
datos = jwt.decode(token, options={"verify_signature": False})   # no comprueba la firma
cliente = session.get(Cliente, int(datos["sub"]))                # el cliente que diga el token
```

Con un token al que alguien le cambió el `sub` a `"2"`, `jwt.decode` devuelve `{'sub': '2'}` sin quejarse, y la API atiende como Luis a quien no lo es.

## good

```python
datos = jwt.decode(token, settings.secret_key, algorithms=["HS256"])   # la firma y la fecha
```

Con la clave y la lista de algoritmos aceptados, el token cambiado lanza `InvalidSignatureError` y uno vencido, `ExpiredSignatureError`: la tienda responde 401 a los dos.

## bridge:typescript

En el frontend, el 401 y el 403 piden cosas distintas. Ante un 401 de la tienda, el usuario tiene que volver a hacer login, porque no hay refresh token; ante un 403, repetir no sirve, y lo que toca es decirle que no tiene permiso. Si tu función que envuelve `fetch` trata los dos igual, un 403 manda al usuario al login sin motivo.

## interview

La autenticación comprueba quién es el cliente y, si falla, responde 401 con `WWW-Authenticate`; la autorización decide si puede hacer lo que pide y, si no, responde 403. En mi API el cliente se autentica con un JWT firmado con HS256 que solo lleva su id en `sub` y la fecha en `exp`, y el servidor comprueba la firma y la fecha en cada petición. La autorización se comprueba en el servidor, en cada petición y sobre el objeto que se pide: un cliente solo ve sus propios datos. OAuth2 es un estándar de autorización delegada; para que una aplicación actúe en nombre de un usuario se usa el flujo Authorization Code con PKCE, y OpenID Connect añade la identidad con un ID Token. Un refresh token sirve para pedir un token de acceso nuevo sin volver a pedir la contraseña.

## myths

- **"OAuth2 es un protocolo para hacer login."** Es de autorización delegada: una aplicación obtiene acceso limitado a una API en nombre de un usuario, sin conocer su contraseña. La identidad la añade **OpenID Connect**, una capa encima de OAuth2 que entrega además un *ID Token*: un JWT con los datos de la autenticación del usuario.
- **"El login de la tienda sigue OAuth2, así que es lo recomendado."** Usa el formulario del *flujo de contraseña* de OAuth2 (`username` y `password`, como enseña la documentación de FastAPI), y las recomendaciones de seguridad vigentes de OAuth2 (RFC 9700, de 2025) dicen que ese flujo no debe usarse, porque expone la contraseña del usuario a la aplicación. En la tienda, la aplicación y el servidor son del mismo dueño, así que la contraseña no llega a un tercero. El RFC prohíbe ese flujo igual, aunque la aplicación sea de confianza: la contraseña pasa por más sitios donde puede filtrarse, el usuario se acostumbra a escribirla fuera del servidor que entrega los tokens, y el flujo no está pensado para la verificación en dos pasos. En su lugar, recomienda el flujo *Authorization Code*: el usuario escribe su contraseña solo en el servidor que entrega los tokens, la aplicación recibe un código que cambia por el token, y *PKCE* (*Proof Key for Code Exchange*) protege ese código si alguien lo intercepta.
- **"Base64 cifra los datos."** Base64 se deshace sin ninguna clave. Con Basic, el usuario y la contraseña viajan de hecho en claro, y su estándar dice que no es un método seguro si no va sobre HTTPS. El payload del JWT tampoco es secreto: la firma impide cambiarlo, no leerlo.
- **"Si el frontend no muestra el botón, nadie puede hacerlo."** Cualquiera puede enviar la petición sin la página, con su propio token. La autorización se comprueba en el servidor, en cada petición y sobre el objeto concreto, como hace `obtener_cliente` con el id.

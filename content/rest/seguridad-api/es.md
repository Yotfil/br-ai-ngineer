---
title: Seguridad básica de una API
summary: "No fiarse de lo que llega: validar, consultar con parámetros, autorizar cada objeto y no devolver de más; y cuidar dónde vive el token."
concepts:
  almacenamiento-del-token:
    name: dónde guardar el token
    aliases:
      - token storage
  xss:
    name: XSS
    aliases: []
  csrf:
    name: CSRF
    aliases: []
---

## definition

La seguridad básica de una API empieza por **no fiarse de lo que llega**: validar cada dato contra un modelo, armar las consultas a la base de datos con parámetros y no con el texto recibido, comprobar en cada petición quién la hace y si el objeto que pide es suyo, y devolver solo los campos que el cliente debe ver. Todo eso vive en el servidor, porque cualquiera puede llamar a la API sin pasar por tu frontend.

En el navegador quedan dos ataques más. **XSS**: una página acaba tratando como código un texto del atacante, y ese script lee lo que la página guarda. **CSRF**: otra página hace que el navegador envíe a tu API una petición con las cookies del usuario. De los dos depende **dónde guardar el token** en el frontend.

## analogy

Un edificio con controles en cada piso. El portero revisa el carné en cada puerta, no solo en la entrada, y mira si esa oficina es la tuya (autorizar cada objeto). Los paquetes se abren antes de subirlos (validar lo que llega). Y nadie deja la llave maestra debajo del tapete, donde cualquiera que pase la encuentra (dónde se guarda el token).

## problem

La lista de riesgos de APIs de OWASP (API Security Top 10, edición de 2023) empieza por la autorización rota a nivel de objeto: cambiar el id de la petición, `/v1/pedidos/1093` por `/v1/pedidos/1094`, y recibir el pedido de otro, porque el servidor solo comprobó que había un token. Le siguen la autenticación rota y la autorización rota a nivel de propiedad: el cliente lee o cambia campos que no debía.

## code:wire

### Momento 1. Inyección SQL en el login: 401

```http
POST /v1/login HTTP/1.1
Content-Type: application/x-www-form-urlencoded

username=%27+OR+%271%27%3D%271&password=%27+OR+%271%27%3D%271

HTTP/1.1 401 Unauthorized
Content-Type: application/problem+json
WWW-Authenticate: Bearer

{"type":"about:blank","title":"Unauthorized","status":401,
 "detail":"Email o contraseña incorrectos","instance":"/v1/login"}
```

El atacante envía `' OR '1'='1` como email y como contraseña; en el formulario, `%27` es la comilla, `%3D` el igual y `+` el espacio. Si la API armara el SQL pegando ese texto, la comilla cerraría la del SQL y `'1'='1'` haría la condición siempre cierta. Eso es la **inyección SQL** ([[inyeccion-sql]]). La tienda busca el email con una consulta con parámetros: el texto viaja aparte, como un dato, no hay ningún cliente con ese email, y la respuesta es el 401 de siempre.

### Momento 2. Cambiar el id: Luis intenta modificar a Ana, 403

```http
PATCH /v1/clientes/1 HTTP/1.1
Authorization: Bearer <token de Luis>
Content-Type: application/json

{"nombre":"Luis"}

HTTP/1.1 403 Forbidden
Content-Type: application/problem+json

{"type":"about:blank","title":"Forbidden","status":403,
 "detail":"No puedes modificar los datos de otro cliente","instance":"/v1/clientes/1"}
```

Luis tiene un token válido, así que pasa la autenticación ([[autenticacion-autorizacion]]). Lo que falla es la autorización del objeto: el cliente 1 no es él. Es el primer riesgo de OWASP: comprobar que hay un token no basta, hay que comprobar que ese objeto es de quien lo pide.

### Momento 3. Campos de más: Ana intenta cambiar su id y su contraseña

```http
PATCH /v1/clientes/1 HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"id":2,"password_hash":"x","rol":"admin"}

HTTP/1.1 200 OK
Content-Type: application/json

{"nombre":"Ana","email":"ana@example.com","id":1}
```

Ana envía campos que un cliente nunca debe tocar: su `id`, el hash de su contraseña y un rol que la tienda ni siquiera tiene. La respuesta es 200 con sus datos sin cambiar, porque el modelo de entrada solo declara `nombre` y `email`, y lo demás se descarta. Si la API copiara al cliente todo lo que llega, sería una **asignación masiva** (*mass assignment*), que OWASP incluye en el tercer riesgo de su lista.

### Momento 4. En otra API, que identifica con cookies: CSRF {fuera}

```http
POST /perfil/email HTTP/1.1
Host: api.otra.example
Origin: https://sitio-malo.example   # la pone el navegador: la página del atacante
Cookie: sid=a8f3c2
Content-Type: application/x-www-form-urlencoded

email=atacante%40malo.example
```

No es la tienda. El usuario visita la página de un atacante, que tiene un formulario que se envía solo a otra API, una que identifica a sus usuarios con la cookie de sesión `sid` ([[http-sin-estado]]). El navegador añade la cookie, porque es de ese sitio, salvo que su atributo `SameSite` lo impida, y la API cree que el usuario quiso cambiar su email. Las defensas que da OWASP: un token CSRF que genera el servidor y que la página legítima envía en cada formulario, comprobar que la cabecera `Origin` es la propia y, como defensa adicional, `SameSite`. La tienda no usa cookies: el token viaja en `Authorization`, que el navegador no añade por su cuenta, así que este ataque no la alcanza.

## code:server

### Paso 1. Lo que entra: validar el cuerpo y consultar con parámetros

```python
# app/clientes/schemas.py
class ClienteCrear(ClienteBase):          # ClienteBase: nombre de 2 letras o más y un email válido
    password: str = Field(min_length=8)   # 1. lo que no cumple el modelo recibe 422 antes del endpoint

# app/clientes/service.py
def buscar_por_email(session: Session, email: str) -> Cliente | None:
    # 2. el email no se pega en el SQL: viaja aparte, como un parámetro
    return session.exec(select(Cliente).where(Cliente.email == email)).first()
```

`ClienteCrear` es el modelo del registro ([[modelos-y-response-model]]): FastAPI rechaza con 422 lo que no lo cumple, y el endpoint ni se ejecuta. `buscar_por_email` es la consulta del login del momento 1 ([[autenticacion-en-fastapi]]): el SQL que genera lleva un marcador, `WHERE cliente.email = :email_1`, y el email se envía aparte ([[orm-y-sesiones]]).

### Paso 2. Lo que se hace y lo que sale: autorizar el objeto y filtrar la respuesta

```python
# app/clientes/router.py
@router.patch("/v1/clientes/{id}", response_model=ClientePublico)   # 3. la respuesta, sin password_hash
def actualizar_cliente(id: int, datos: ClienteActualizar, cliente: ClienteActual, session: SessionDep):
    if id != cliente.id:                  # 4. el token vale, pero ¿este cliente es el suyo?
        raise HTTPException(status_code=403, detail="No puedes modificar los datos de otro cliente")
    return modificar_cliente(session, cliente, datos.model_dump(exclude_none=True))
```

`ClienteActual` ya identificó al cliente con su token; comparar el id de la ruta con el suyo es la autorización del objeto (momento 2). `ClienteActualizar` solo admite `nombre` y `email` (momento 3; [[metodos-http]]). Y `response_model=ClientePublico` filtra la respuesta: el `Cliente` de la base de datos tiene `password_hash`, pero solo salen `nombre`, `email` e `id`.

## bad

```python
from sqlalchemy import text

email = "' OR '1'='1"                     # lo que envió el atacante
consulta = text(f"SELECT * FROM cliente WHERE email = '{email}'")   # el texto, pegado en el SQL
print(consulta)
# SELECT * FROM cliente WHERE email = '' OR '1'='1'
```

La comilla del atacante cierra la del SQL y `OR '1'='1'` hace la condición siempre cierta: ejecutada, esta consulta devuelve todos los clientes.

## good

```python
# app/clientes/service.py
select(Cliente).where(Cliente.email == email)   # WHERE cliente.email = :email_1
```

El SQL lleva un marcador y el email viaja aparte: aunque traiga comillas, la base de datos lo trata como un dato. Con el email del atacante, no encuentra a nadie.

## bridge:typescript

Guardar el token en `localStorage` es lo más cómodo en una SPA, pero cualquier script de la página lo lee: un solo XSS basta para llevárselo. Guardarlo en memoria, en una variable de tu módulo cliente de la API, lo deja solo al alcance de esa página, a cambio de perderlo al recargar. Una cookie `HttpOnly` no la puede leer JavaScript, pero el navegador la envía sola: con ella vuelve el riesgo de CSRF.

## interview

No me fío de nada de lo que llega: valido cada entrada con modelos en el servidor, consulto la base de datos con parámetros para evitar la inyección SQL y acepto solo los campos que el cliente puede cambiar, para evitar la asignación masiva. En cada petición autentico y autorizo sobre el objeto, comprobando que es de quien lo pide, porque es el primer riesgo de la lista de OWASP, y devuelvo solo los campos necesarios con un modelo de respuesta. Si la API identifica con cookies, me defiendo del CSRF con un token CSRF, comprobando Origin y con SameSite. Y en el navegador no guardo el token en localStorage, porque cualquier XSS lo lee.

## myths

- **"Si el frontend valida, el backend no necesita hacerlo."** Cualquiera puede llamar a la API sin pasar por el frontend, con una herramienta de línea de comandos o un script. Por eso la tienda valida con sus modelos en el servidor, y OWASP lo pide en su guía de seguridad para APIs REST: no fiarse de los parámetros de entrada.
- **"CSRF afecta a cualquier API."** CSRF funciona porque el navegador añade solo las cookies de un sitio a las peticiones hacia él, aunque las inicie otra página. Si la credencial viaja en una cabecera que pone el código del frontend, como `Authorization: Bearer`, el navegador no la añade por su cuenta, y el formulario del atacante no la lleva. En cuanto una API identifica con cookies, necesita una defensa contra CSRF.
- **"Una API que devuelve JSON no tiene nada que ver con XSS."** El XSS ocurre cuando un navegador trata como código algo que no lo era. La API ayuda a que su respuesta nunca se interprete como HTML: la envía con su `Content-Type` correcto y, como recomienda OWASP para las respuestas que lee un navegador, con `X-Content-Type-Options: nosniff`, que obliga al navegador a usar el tipo declarado sin adivinarlo por el contenido. La misma guía pide además, en las respuestas que puede leer un navegador, `Cache-Control: no-store`, para que ninguna caché guarde la respuesta ([[cache-http]]); `Content-Security-Policy: frame-ancestors 'none'`, para que ninguna página la muestre dentro de un marco, y `X-Frame-Options: DENY`, que hace lo mismo en navegadores antiguos; y `Strict-Transport-Security`, para que el navegador use siempre HTTPS ([[https-tls]]).
- **"En el navegador, lo más seguro es guardar el token en memoria."** Es mejor que `localStorage`, pero un script malicioso que corre en la misma página puede alcanzarlo igual. La guía de la IETF para aplicaciones de navegador (RFC 10017, de agosto de 2026) describe un patrón que va más allá: un backend propio del frontend guarda los tokens en el servidor, y el navegador solo tiene una cookie de sesión `HttpOnly`, `Secure` y `SameSite=Strict`. No hay token en el navegador que robar; a cambio, como usa una cookie, ese backend tiene que defenderse del CSRF.

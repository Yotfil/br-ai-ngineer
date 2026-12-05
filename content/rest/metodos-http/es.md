---
title: Métodos HTTP y PUT vs. PATCH
summary: "El método dice qué quieres hacer con el recurso: leerlo, crear algo, reemplazarlo, modificar una parte o eliminarlo."
concepts:
  put-vs-patch:
    name: PUT vs. PATCH
    aliases: []
  get-vs-post:
    name: GET vs. POST
    aliases: []
exercises:
  - type: choice
    prompt: ¿Qué método o respuesta corresponde?
    items:
      - q: Quieres cambiar solo la dirección de envío de un pedido existente.
        options:
          - GET
          - POST
          - PUT
          - PATCH
        answer: 3
        why: "Cambias una parte de un recurso que ya existe, y eso es PATCH: envías solo el dato nuevo. Con PUT tendrías que enviar el pedido completo."
      - q: El cliente hace clic en «Confirmar compra» y se crea un pedido nuevo con id generado por el servidor.
        options:
          - POST
          - PUT
          - PATCH
          - GET
        answer: 0
        why: "Es el servidor quien elige la dirección del recurso nuevo, así que la petición va a la colección con POST, como POST /v1/pedidos. Con PUT, quien elige la dirección es el cliente."
      - q: Un health check solo quiere saber si /v1/productos/42 existe y cuándo cambió, sin descargar el body.
        options:
          - GET
          - HEAD
          - OPTIONS
          - POST
        answer: 1
        why: "HEAD pide lo mismo que un GET, pero la respuesta llega sin cuerpo: las cabeceras bastan para saber si existe y si cambió. Es lo que prevé el estándar; la tienda, en concreto, no atiende HEAD y responde 405."
      - q: Un formulario de administración envía todos los campos de un producto para sobrescribirlo.
        options:
          - PATCH
          - POST
          - PUT
          - DELETE
        answer: 2
        why: "Se envía la representación completa para reemplazar la que hay en una dirección que ya se conoce, y eso es PUT. PATCH solo cambiaría una parte."
---

## definition

El método es la primera palabra de una petición, y dice qué quieres hacer con el recurso. **GET** lo lee, **POST** envía datos para que el servidor cree algo o los procese, **PUT** lo reemplaza entero, **PATCH** modifica una parte y **DELETE** pide eliminarlo.

Hay dos más: **HEAD** es un GET cuya respuesta llega sin cuerpo (*body*), solo con las cabeceras, y **OPTIONS** pregunta qué se puede hacer con un recurso.

## analogy

Una ficha de cliente en un archivador. GET es leerla, y POST, entregar una ficha nueva para que el archivo le ponga número. PUT es cambiar la ficha entera por otra, y PATCH, corregir solo el email con corrector. DELETE es sacarla del archivador; HEAD, preguntar si existe sin sacarla, y OPTIONS, preguntar qué te dejan hacer con ella.

## problem

Los métodos le dicen a todo el camino qué puede hacer con una petición. Una lectura con GET la puede guardar un caché y repetirla un cliente sin miedo; los datos de un GET van en la URL, y los de un POST, en el cuerpo. Si usas POST para todo, pierdes eso, y quien lee `POST /v1/actualizarCliente` tiene que adivinar qué hace.

## code:wire

### Momento 1. `PUT` envía el cliente completo

```http
PUT /v1/clientes/1 HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"nombre":"Ana","email":"ana@nuevo.example"}    # los dos datos que se pueden cambiar

HTTP/1.1 200 OK
Content-Type: application/json

{"nombre":"Ana","email":"ana@nuevo.example","id":1}
```

Ana tenía el email `ana@example.com` y lo cambia. Con `PUT` envía la representación completa de lo que un cliente puede cambiar, nombre y email, aunque el nombre siga igual.

### Momento 2. A un `PUT` le falta un campo: 422

```http
PUT /v1/clientes/1 HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"email":"ana@nuevo.example"}                   # falta el nombre

HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{"detail":[{"type":"missing","loc":["body","nombre"],"msg":"Field required"}]}
```

`PUT` reemplaza el recurso entero, así que hay que enviarlo entero: en la tienda, si falta un campo, la respuesta es 422 (el error está recortado). En una API cuyo modelo tenga campos opcionales, un `PUT` sin ellos no falla: los deja con su valor por defecto, y lo que había se pierde.

### Momento 3. `PATCH` envía solo lo que cambia

```http
PATCH /v1/clientes/1 HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"email":"ana@nuevo.example"}                   # solo el email: el nombre no se toca

HTTP/1.1 200 OK
Content-Type: application/json

{"nombre":"Ana","email":"ana@nuevo.example","id":1}
```

Es el mismo cambio del momento 1, con `PATCH`. Si Ana envía `{}`, no cambia nada y la respuesta es 200 con sus datos.

### Momento 4. `HEAD` y `OPTIONS`: del estándar, no de la tienda

```http
HEAD /v1/productos/42 HTTP/1.1

HTTP/1.1 405 Method Not Allowed                 # esta ruta no acepta HEAD...
Allow: GET                                      # ...y estos son los métodos que sí
```

`HEAD` sirve para saber si algo existe, o si cambió, sin descargarlo. FastAPI no lo añade a una ruta declarada con `@router.get`, así que la tienda responde 405, con la cabecera `Allow` que el estándar exige en ese código. El `OPTIONS` que ves en el navegador antes de un `PUT` es la comprobación previa de CORS ([[cors]]); en la tienda lo responde su middleware, no un endpoint.

## code:server

### Paso 1. El modelo de `PATCH`: los mismos campos, opcionales

`ClienteBase` es el modelo de [[modelos-y-response-model]], con `nombre` y `email` obligatorios: es lo que recibe `PUT`. `PATCH` recibe este otro, en el que los dos pueden faltar.

```python
# app/clientes/schemas.py (sigue)
class ClienteActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=2)   # None: "no lo cambies"
    email: EmailStr | None = None
```

### Paso 2. Los dos endpoints

`ClienteActual` es el cliente dueño del token ([[inyeccion-con-depends]]). `modificar_cliente`, de `app/clientes/service.py`, aplica los cambios, rechaza un email que ya usa otro cliente (la tienda responde 409) y guarda.

```python
# app/clientes/router.py
@router.put("/v1/clientes/{id}", response_model=ClientePublico)
def reemplazar_cliente(id: int, datos: ClienteBase, cliente: ClienteActual, session: SessionDep):
    if id != cliente.id:                        # 1. solo se cambian los datos propios
        raise HTTPException(status_code=403, detail="No puedes modificar los datos de otro cliente")
    return modificar_cliente(session, cliente, datos.model_dump())   # 2. PUT: los dos campos

@router.patch("/v1/clientes/{id}", response_model=ClientePublico)
def actualizar_cliente(id: int, datos: ClienteActualizar, cliente: ClienteActual, session: SessionDep):
    if id != cliente.id:
        raise HTTPException(status_code=403, detail="No puedes modificar los datos de otro cliente")
    return modificar_cliente(session, cliente, datos.model_dump(exclude_none=True))   # 2. solo lo que llegó
```

La diferencia está en el modelo y en el `model_dump`. Con `exclude_none=True`, el diccionario deja fuera los campos que no llegaron y los que llegaron como `null`, así que ningún dato puede quedar vacío. La documentación de FastAPI usa `exclude_unset=True`, que deja fuera solo los que no llegaron: con esa forma, un `{"nombre": null}` llega hasta la base de datos, que lo rechaza, y la respuesta es un 500.

## bad

```http
POST /v1/cancelarPedido
POST /v1/actualizarCliente
```

Todo es POST y la acción va escrita en la ruta, con un nombre que cada API inventa. Un cliente, un caché o quien lea los registros no sabe qué hace cada petición sin conocer esta API.

## good

```http
DELETE /v1/pedidos/1093
PATCH /v1/clientes/1
```

El método dice la acción y la ruta, el recurso: quien conozca HTTP sabe qué pide cada una. En la tienda, `DELETE` cancela el pedido: lo deja como `cancelado`, sin borrarlo.

## bridge:typescript

La petición `OPTIONS` que ves en la pestaña Network antes de tu `PUT` no la escribiste tú: la lanza el navegador para comprobar CORS ([[cors]]). La diferencia que más confunde: si guardas con `fetch` y `method: "PUT"` un formulario a medias, la tienda responde 422; en una API con campos opcionales, en cambio, el `PUT` sale bien y borra los campos que no enviaste. Para guardar solo lo que cambió, usa `PATCH`.

## interview

GET lee un recurso sin cambiarlo; POST envía datos para crear un recurso en una colección o para procesarlos; PUT reemplaza por completo el recurso en esa dirección, así que hay que enviarlo entero; PATCH aplica un cambio parcial; DELETE pide eliminarlo, y el servidor decide si lo borra de verdad. HEAD es un GET sin cuerpo en la respuesta, útil para mirar las cabeceras, y OPTIONS pregunta qué se puede hacer con el recurso; el navegador lo usa en la comprobación previa de CORS. La diferencia clave entre PUT y PATCH es reemplazo total frente a cambio parcial. Además, PUT es idempotente, repetirlo deja el recurso igual, y PATCH no siempre lo es ([[metodos-seguros-idempotentes]]).

## myths

- **"PUT y PATCH son lo mismo."** PUT reemplaza el recurso entero y PATCH cambia solo lo que envías. En la tienda se nota enseguida: un `PUT` sin el nombre responde 422, y un `PATCH` sin el nombre lo deja como estaba.
- **"PUT solo sirve para actualizar."** También puede crear: si en la dirección no hay nada, el servidor crea el recurso con lo que enviaste y responde 201. La diferencia con POST es quién elige la dirección: con PUT, el cliente; con POST, el servidor.
- **"DELETE tiene que borrar el registro."** DELETE pide quitar el recurso, y el estándar deja al servidor decidir si lo destruye o no. La tienda cancela el pedido y lo conserva; responde 204, sin cuerpo.
- **"Si una ruta acepta GET, también acepta HEAD."** El estándar pide a los servidores de uso general que atiendan HEAD, pero FastAPI no lo añade a las rutas de `@router.get`. Por eso la tienda responde 405 a un `HEAD`: no lo des por hecho, compruébalo.

---
title: "Idempotencia en la práctica: claves y pagos duplicados"
summary: Una clave que genera el cliente y envía en Idempotency-Key deja reintentar un pago sin cobrarlo dos veces.
concepts:
  clave-de-idempotencia:
    name: clave de idempotencia
    aliases:
      - idempotency key
      - Idempotency-Key
  reintentos:
    name: reintentos
    aliases:
      - retries
---

## definition

Un **reintento** es volver a enviar una petición cuya respuesta no llegó: se cortó la red o el servidor tardó demasiado. Con `GET`, `PUT` o `DELETE` es seguro, porque repetirlos deja el servidor igual ([[metodos-seguros-idempotentes]]); con un `POST` que paga, no.

La **clave de idempotencia** resuelve el `POST`. El cliente genera un valor único para cada intención de pago y lo envía en la cabecera `Idempotency-Key`, en el primer intento y en cada reintento. El servidor guarda la clave junto al pago; si la vuelve a recibir, devuelve ese pago en lugar de cobrar otra vez.

## analogy

Un pago en ventanilla con un número de referencia que escribes tú (la clave). Si no sabes si el banco lo recibió y vuelves con el mismo número (el reintento con la misma clave), el cajero ve que ese número ya está pagado y te da el comprobante que ya existe (el pago guardado), sin cobrarte otra vez. Para un pago distinto escribes un número distinto.

## problem

Entre el cliente y la API hay redes que se cortan. Si la respuesta de un pago se pierde, el cliente no sabe si se cobró, y lo natural es reintentar. En una API que no lo controla, cada reintento es un cobro más. En la tienda no hay doble cobro, pero el reintento recibe un error y el cliente sigue sin saber qué pasó (momento 1).

## code:wire

### Momento 1. Sin clave: el reintento recibe un 409

```http
POST /v1/pagos HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json

{"pedido_id":1093}

HTTP/1.1 201 Created                 # esta respuesta se pierde por el camino
Content-Type: application/json

{"id":501,"pedido_id":1093,"monto":76000,"estado":"aprobado"}
```

```http
POST /v1/pagos HTTP/1.1              # el reintento: la misma petición

HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{"type":"about:blank","title":"Conflict","status":409,
 "detail":"El pedido ya no está pendiente","instance":"/v1/pagos"}
```

Ana paga el pedido 1093, de 76000 pesos. El pago se aprobó y el pedido quedó en `pagado`, pero la respuesta no llegó. El reintento choca con la regla de la tienda, que solo cobra un pedido pendiente: la tienda cobró una sola vez, pero Ana recibe un error en lugar de su pago y no sabe con certeza qué pasó.

### Momento 2. Con clave: el primer intento

```http
POST /v1/pagos HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f

{"pedido_id":1093}

HTTP/1.1 201 Created                 # también se pierde
Content-Type: application/json

{"id":501,"pedido_id":1093,"monto":76000,"estado":"aprobado"}
```

Empezando de nuevo, con el pedido pendiente. Antes de enviar, el cliente genera la clave: un UUID, un identificador aleatorio con tan pocas probabilidades de repetirse que se trata como único. Es lo que recomienda el borrador del IETF sobre esta cabecera. La tienda la guarda en el pago, en su campo `clave_idempotencia`.

### Momento 3. El reintento con la misma clave: el mismo pago

```http
POST /v1/pagos HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f

{"pedido_id":1093}

HTTP/1.1 201 Created
Content-Type: application/json

{"id":501,"pedido_id":1093,"monto":76000,"estado":"aprobado"}
```

La tienda encuentra un pago con esa clave y de ese mismo pedido, y lo devuelve tal cual: el mismo 201 y el mismo pago 501, sin cobrar otra vez. Ahora el reintento le da a Ana lo que esperaba, aunque el pedido ya esté pagado, porque la clave se mira antes que el estado.

### Momento 4. La misma clave con otro pedido: 422

```http
POST /v1/pagos HTTP/1.1
Authorization: Bearer <token de Ana>
Content-Type: application/json
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f

{"pedido_id":1094}

HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{"type":"about:blank","title":"Unprocessable Content","status":422,
 "detail":"Esa clave ya se usó para pagar otro pedido","instance":"/v1/pagos"}
```

El pedido 1094 (una taza) también es de Ana y está pendiente, pero la clave ya pagó el 1093. Devolver el pago 501 le haría creer que el 1094 quedó pagado. La clave y el pedido valen por separado; lo que no se puede procesar es la combinación, y por eso es un 422. Es el código que propone el borrador del IETF (`draft-ietf-httpapi-idempotency-key-header-09`, de noviembre de 2026) para una clave que se reutiliza con otra petición. Es un borrador: aún no es un estándar.

## code:server

### Paso 1. Primero, el pedido: que exista y que sea tuyo

```python
# app/pagos/router.py
@router.post("/v1/pagos", status_code=201, response_model=PagoPublico)
def crear_pago(datos: PagoCrear, cliente: ClienteActual, session: SessionDep,
               tareas: BackgroundTasks,
               idempotency_key: Annotated[str | None, Header()] = None):   # 1. la cabecera Idempotency-Key
    pedido = session.get(Pedido, datos.pedido_id)
    if pedido is None:                                 # 2. ¿existe el pedido?
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    if pedido.cliente_id != cliente.id:                # 3. ¿es tuyo?
        raise HTTPException(status_code=403, detail="No es tu pedido")
```

`Header()` lee la cabecera `Idempotency-Key`: FastAPI cambia el guion bajo del nombre del parámetro por un guion. Si no llega, vale `None` y el pago funciona igual, sin esta protección.

### Paso 2. Después, la clave; y al final, el estado

```python
# app/pagos/router.py (sigue)
    if idempotency_key is not None:
        previo = session.exec(select(Pago).where(Pago.clave_idempotencia == idempotency_key)).first()
        if previo is not None and previo.pedido_id != pedido.id:   # 4. la clave pagó otro pedido
            raise HTTPException(status_code=422, detail="Esa clave ya se usó para pagar otro pedido")
        if previo is not None:                                     # 5. el reintento: su pago, sin cobrar
            return previo
    if pedido.estado != "pendiente":                               # 6. clave nueva o sin clave
        raise HTTPException(status_code=409, detail="El pedido ya no está pendiente")
    # desde aquí, como la versión publicada: calcular_total, cobrar, guardar el pago
    # con su clave, dejar el pedido en "pagado" si se aprobó y encolar el correo
```

Esta es la corrección de [[proyecto-pedidos-con-login]], cuya versión busca la clave antes de mirar el pedido y por eso devuelve el pago a quien envíe la clave: Luis, con la clave de Ana y un pedido suyo, recibía el pago 501 de Ana. Ahora recibe 403 si pide el pedido de Ana, y 422 si usa la clave con un pedido suyo, sin ver nada del pago.

Frente al borrador, a la tienda le faltan tres cosas: la clave no caduca (el borrador pide que cada API publique cuánto dura), solo se compara el pedido y no el cuerpo entero (el borrador permite guardar una huella del cuerpo para eso), y la cabecera es opcional.

## bad

```http
# primer intento: la respuesta se pierde
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f   → 201
# reintento con una clave nueva
Idempotency-Key: 6d0c2b7a-1f3e-4c8d-9a5b-2e7f0d1c3b4a   → 409
```

Para el servidor, una clave nueva es una intención de pago nueva: no encuentra nada guardado, ve el pedido ya pagado y responde 409. Ana sigue sin su pago; en una API sin la regla del pedido pendiente, sería un segundo cobro.

## good

```http
# primer intento: la respuesta se pierde
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f   → 201, pago 501
# reintento con la misma clave
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f   → 201, pago 501
```

La clave identifica la intención, no el intento: se genera una vez, al decidir pagar, y se repite en cada reintento.

## bridge:typescript

Desactivar el botón «Pagar» después del clic evita el doble clic, pero no protege de un reintento de tu función que envuelve `fetch` ni de una respuesta perdida. Lo robusto es generar la clave con `crypto.randomUUID()` al decidir pagar, conservarla mientras dure ese pago y enviarla en cada intento como `Idempotency-Key`.

## interview

Un reintento es seguro con los métodos idempotentes, pero no con un POST que paga. Para eso, el cliente genera una clave única por intención de pago, normalmente un UUID, y la envía en la cabecera Idempotency-Key en cada intento. El servidor guarda la clave con el pago: si vuelve a llegar para el mismo pedido, devuelve el pago guardado sin cobrar; si llega con otro pedido, responde 422. Antes de mirar la clave compruebo que el pedido es de quien paga, para que una clave ajena no dé acceso a nada. Y conozco el límite de buscar la clave y después guardarla: dos peticiones a la vez pueden cobrar dos veces, así que reservaría la clave antes de cobrar.

## myths

- **"Si el pago fue rechazado, se reintenta con la misma clave."** Un rechazo también es un resultado: la tienda responde 201 con `"estado":"rechazado"` y deja el pedido pendiente. Repetido con la misma clave, devuelve ese mismo rechazo sin volver a cobrar. Para intentarlo otra vez hace falta una clave nueva, porque es otra intención de pago.
- **"Con la clave, es imposible cobrar dos veces."** Si dos peticiones con la misma clave llegan a la vez, las dos pueden buscarla antes de que ninguna guarde su pago, y entonces las dos llaman a la pasarela de pagos (el servicio que hace el cobro; en la tienda lo representa la función `cobrar`). La columna `clave_idempotencia` es única, así que la base de datos rechaza el segundo pago al guardarlo, pero el cobro ya se intentó dos veces. Es el límite de esta versión. La solución es reservar la clave antes de cobrar: guardar primero la fila con la clave y cobrar solo si se pudo guardar; quien no la consiga, no cobra. Para esa segunda petición, el borrador del IETF propone un 409. Y conviene pasar la clave también a la pasarela, si la admite.
- **"Si no llega la respuesta, se reintenta enseguida, todas las veces que haga falta."** Si el servidor falla por exceso de carga, reintentar de inmediato le suma carga, y si todos los clientes reintentan a la vez, el fallo sigue. Los reintentos se hacen esperando cada vez más (en inglés, *backoff*) y con una parte al azar en la espera (*jitter*), para que no coincidan. Y sin una clave, solo se reintenta lo idempotente.

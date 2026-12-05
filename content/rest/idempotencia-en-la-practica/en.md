---
title: "Idempotency in practice: keys and duplicate payments"
summary: A key the client generates and sends in Idempotency-Key lets a payment be retried without charging it twice.
concepts:
  clave-de-idempotencia:
    name: idempotency key
    aliases:
      - clave de idempotencia
      - Idempotency-Key
  reintentos:
    name: retries
    aliases:
      - reintentos
---

## definition

A **retry** is sending again a request whose response never arrived: the network dropped or the server took too long. With `GET`, `PUT` or `DELETE` it is safe, because repeating them leaves the server the same ([[metodos-seguros-idempotentes]]); with a `POST` that pays, it is not.

The **idempotency key** solves the `POST`. The client generates a unique value for each intent to pay and sends it in the `Idempotency-Key` header, on the first attempt and on every retry. The server stores the key with the payment; if it receives the key again, it returns that payment instead of charging again.

## analogy

A payment at a bank counter with a reference number that you write yourself (the key). If you are not sure whether the bank received it and you come back with the same number (the retry with the same key), the teller sees that this number is already paid and gives you the receipt that already exists (the stored payment), without charging you again. For a different payment you write a different number.

## problem

Between the client and the API there are networks that drop. If the response to a payment is lost, the client does not know whether it was charged, and the natural reaction is to retry. In an API that does not handle this, every retry is one more charge. In the store there is no double charge, but the retry receives an error and the client still does not know what happened (moment 1).

## code:wire

### Moment 1. Without a key: the retry receives a 409

```http
POST /v1/pagos HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json

{"pedido_id":1093}

HTTP/1.1 201 Created                 # this response is lost on the way
Content-Type: application/json

{"id":501,"pedido_id":1093,"monto":76000,"estado":"aprobado"}
```

```http
POST /v1/pagos HTTP/1.1              # the retry: the same request

HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{"type":"about:blank","title":"Conflict","status":409,
 "detail":"The order is no longer pending","instance":"/v1/pagos"}
```

Ana pays order 1093, for 76000 pesos. The payment was approved and the order was left as `pagado`, but the response did not arrive. The retry runs into the store's rule, which only charges a pending order: the store charged only once, but Ana receives an error instead of her payment and does not know for sure what happened.

### Moment 2. With a key: the first attempt

```http
POST /v1/pagos HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f

{"pedido_id":1093}

HTTP/1.1 201 Created                 # this one is lost too
Content-Type: application/json

{"id":501,"pedido_id":1093,"monto":76000,"estado":"aprobado"}
```

Starting over, with the order pending. Before sending, the client generates the key: a UUID, a random identifier so unlikely to repeat that it is treated as unique. This is what the IETF draft on this header recommends. The store saves it on the payment, in its `clave_idempotencia` field.

### Moment 3. The retry with the same key: the same payment

```http
POST /v1/pagos HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f

{"pedido_id":1093}

HTTP/1.1 201 Created
Content-Type: application/json

{"id":501,"pedido_id":1093,"monto":76000,"estado":"aprobado"}
```

The store finds a payment with that key and for that same order, and returns it as it is: the same 201 and the same payment 501, without charging again. Now the retry gives Ana what she expected, even though the order is already paid, because the key is checked before the status.

### Moment 4. The same key with another order: 422

```http
POST /v1/pagos HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f

{"pedido_id":1094}

HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{"type":"about:blank","title":"Unprocessable Content","status":422,
 "detail":"That key was already used to pay for another order","instance":"/v1/pagos"}
```

Order 1094 (a mug) is also Ana's and is pending, but the key already paid 1093. Returning payment 501 would make her believe that 1094 was paid. The key and the order are each valid on their own; what cannot be processed is the combination, and that is why it is a 422. It is the code proposed by the IETF draft (`draft-ietf-httpapi-idempotency-key-header-09`, from November 2026) for a key that is reused with a different request. It is a draft: it is not a standard yet.

## code:server

### Step 1. First, the order: it must exist and be yours

```python
# app/pagos/router.py
@router.post("/v1/pagos", status_code=201, response_model=PagoPublico)
def crear_pago(datos: PagoCrear, cliente: ClienteActual, session: SessionDep,
               tareas: BackgroundTasks,
               idempotency_key: Annotated[str | None, Header()] = None):   # 1. the Idempotency-Key header
    pedido = session.get(Pedido, datos.pedido_id)
    if pedido is None:                                 # 2. does the order exist?
        raise HTTPException(status_code=404, detail="Order not found")
    if pedido.cliente_id != cliente.id:                # 3. is it yours?
        raise HTTPException(status_code=403, detail="Not your order")
```

`Header()` reads the `Idempotency-Key` header: FastAPI turns the underscore in the parameter name into a hyphen. If it does not arrive, it is `None` and the payment works the same, without this protection.

### Step 2. Then, the key; and last, the status

```python
# app/pagos/router.py (continued)
    if idempotency_key is not None:
        previo = session.exec(select(Pago).where(Pago.clave_idempotencia == idempotency_key)).first()
        if previo is not None and previo.pedido_id != pedido.id:   # 4. the key paid another order
            raise HTTPException(status_code=422, detail="That key was already used to pay for another order")
        if previo is not None:                                     # 5. the retry: its payment, without charging
            return previo
    if pedido.estado != "pendiente":                               # 6. new key or no key
        raise HTTPException(status_code=409, detail="The order is no longer pending")
    # from here on, like the published version: calcular_total, cobrar, save the payment
    # with its key, leave the order as "pagado" if it was approved and queue the email
```

This is the fix for [[proyecto-pedidos-con-login]], whose version looks up the key before looking at the order and therefore returns the payment to whoever sends the key: Luis, with Ana's key and an order of his own, received Ana's payment 501. Now he receives 403 if he asks for Ana's order, and 422 if he uses the key with an order of his own, without seeing anything of the payment.

Compared with the draft, the store is missing three things: the key does not expire (the draft asks each API to publish how long it lasts), only the order is compared and not the whole body (the draft allows storing a fingerprint of the body for that), and the header is optional.

## bad

```http
# first attempt: the response is lost
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f   → 201
# retry with a new key
Idempotency-Key: 6d0c2b7a-1f3e-4c8d-9a5b-2e7f0d1c3b4a   → 409
```

For the server, a new key is a new intent to pay: it finds nothing stored, sees the order already paid and responds 409. Ana still does not have her payment; in an API without the pending-order rule, it would be a second charge.

## good

```http
# first attempt: the response is lost
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f   → 201, payment 501
# retry with the same key
Idempotency-Key: 8f14e45f-ceea-467a-9575-0b0d1b2c3a4f   → 201, payment 501
```

The key identifies the intent, not the attempt: it is generated once, when deciding to pay, and repeated on every retry.

## bridge:typescript

Disabling the "Pay" button after the click prevents the double click, but it does not protect against a retry from your function that wraps `fetch` or against a lost response. The robust approach is to generate the key with `crypto.randomUUID()` when deciding to pay, keep it for as long as that payment lasts and send it on every attempt as `Idempotency-Key`.

## interview

A retry is safe with idempotent methods, but not with a POST that pays. For that, the client generates a unique key per intent to pay, normally a UUID, and sends it in the Idempotency-Key header on every attempt. The server stores the key with the payment: if it arrives again for the same order, it returns the stored payment without charging; if it arrives with another order, it responds 422. Before looking at the key I check that the order belongs to whoever is paying, so that someone else's key does not give access to anything. And I know the limit of looking up the key and then saving it: two simultaneous requests can charge twice, so I would reserve the key before charging.

## myths

- **"If the payment was declined, retry with the same key."** A decline is also a result: the store responds 201 with `"estado":"rechazado"` and leaves the order pending. Repeated with the same key, it returns that same decline without charging again. To try again a new key is needed, because it is another intent to pay.
- **"With the key, it is impossible to charge twice."** If two requests with the same key arrive at the same time, both can look it up before either saves its payment, and then both call the payment gateway (the service that makes the charge; in the store it is represented by the `cobrar` function). The `clave_idempotencia` column is unique, so the database rejects the second payment when saving it, but the charge was already attempted twice. It is the limit of this version. The solution is to reserve the key before charging: save the row with the key first and charge only if it could be saved; whoever does not get it, does not charge. For that second request, the IETF draft proposes a 409. And it is a good idea to pass the key to the gateway as well, if it supports it.
- **"If the response does not arrive, retry right away, as many times as needed."** If the server is failing from overload, retrying immediately adds load to it, and if all the clients retry at once, the failure continues. Retries are done waiting longer each time (*backoff*) and with a random part in the wait (*jitter*), so that they do not coincide. And without a key, only what is idempotent is retried.

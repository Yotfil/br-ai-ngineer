---
title: Safe and idempotent methods
summary: A method is safe if it changes nothing on the server, and idempotent if repeating it leaves the server the same as sending it once.
concepts:
  idempotencia:
    name: idempotency
    aliases:
      - idempotencia
  metodo-seguro:
    name: safe method
    aliases:
      - método seguro
exercises:
  - type: choice
    prompt: Which method or response fits?
    items:
      - q: Which of these operations is idempotent?
        options:
          - POST /pedidos
          - 'PATCH /productos/42 {"stock": "+1"}'
          - DELETE /pedidos/9
          - POST /pagos
        answer: 2
        why: "Repeating the DELETE leaves the order the same as the first time. In the store, DELETE does not erase it, it cancels it: the second one responds 409, but the order is still cancelled. Each POST creates something new, and that PATCH adds one more on every send."
      - q: A GET /v1/reportes/generar creates a new file every time it is called. Which principle does it break?
        options:
          - Only idempotency
          - Method safety (and idempotency too)
          - None, it is valid
          - Only caching
        answer: 1
        why: "A GET should only read: if it creates a file, it changes the server and stops being safe. And since each call creates another one, repeating it does not leave everything the same either. Creating something is a job for POST."
  - type: classify
    prompt: Which HTTP method fits?
    categories:
      - GET
      - POST
      - PUT
      - PATCH
      - DELETE
    items:
      - text: Create a new order
        category: POST
        why: "It creates a new resource whose address the server chooses; that is why repeating it creates another one."
      - text: List the products in the coffee category
        category: GET
        why: "It only reads; the category would go in the URL, as an option of the list."
      - text: Replace all the data of customer 7
        category: PUT
        why: "All the data is sent to replace what is there; repeating it leaves the customer the same."
      - text: Change only the order status to “shipped”
        category: PATCH
        why: "It changes one part of the resource, not the whole resource."
      - text: Delete product 3
        category: DELETE
        why: "It asks to remove one specific resource; repeating it removes nothing more."
---

## definition

A method is **safe** if it only reads: it changes nothing on the server. GET, HEAD and OPTIONS are safe. A method is **idempotent** if sending it once or several times leaves the server the same: the safe ones, PUT and DELETE are. POST guarantees neither, and neither does PATCH.

Remember what each one asks for ([[metodos-http]]): GET reads, POST creates or processes, PUT replaces the whole resource, PATCH changes a part and DELETE asks to remove it.

## analogy

The elevator button is idempotent: pressing it five times does not call five elevators (the state, one elevator on its way, is the same). A candy machine is not: each coin gets another candy (like each POST creating another order). Looking at the floor display is safe: it changes nothing (like a GET).

## problem

When a request gets no response, whoever sent it does not know whether it arrived. If the method is idempotent, retrying does no harm, and that is why a client can repeat it on its own. If it is not, the retry can create an extra order: it has to be protected with an idempotency key ([[idempotencia-en-la-practica]]).

## code:wire

### Moment 1. `POST` twice: two orders

```http
POST /v1/pedidos HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json

{"lineas":[{"producto_id":42,"cantidad":2}]}

HTTP/1.1 201 Created
Location: /v1/pedidos/1093

# the network fails, the client retries with the same body:
HTTP/1.1 201 Created
Location: /v1/pedidos/1094             # another order: Ana has two
```

Each `POST` to the list creates a new order: it is not idempotent. Paying the same order twice, on the other hand, does not charge twice in the store: the second payment responds 409, because the order is no longer pending. How a retry is really protected is covered in [[idempotencia-en-la-practica]].

### Moment 2. `DELETE` twice: the order is still cancelled

```http
DELETE /v1/pedidos/1093 HTTP/1.1
Authorization: Bearer <Ana's token>

HTTP/1.1 204 No Content                # cancelled; no body

# the retry:
HTTP/1.1 409 Conflict                  # it was no longer pending...
Content-Type: application/json

{"detail":"The order is no longer pending"}   # ...and it is still cancelled, as after the first one
```

The response changed, 204 and then 409, but the order ended up the same both times: cancelled. Idempotency is about the server's state, not about the response.

### Moment 3. `PUT` twice: the customer stays the same

```http
PUT /v1/clientes/1 HTTP/1.1
Authorization: Bearer <Ana's token>
Content-Type: application/json

{"nombre":"Ana","email":"ana@nuevo.example"}

HTTP/1.1 200 OK                        # and the retry gets the same
Content-Type: application/json

{"nombre":"Ana","email":"ana@nuevo.example","id":1}
```

`PUT` sends the final value, not a change that gets added: repeating it writes the same data again.

## code:server

In the store, cancelling is this endpoint. `ClienteActual` is the customer who owns the token and `SessionDep`, the database session ([[inyeccion-con-depends]]).

```python
# app/pedidos/router.py
@router.delete("/v1/pedidos/{id}", status_code=204)   # 204: the response goes without a body
def cancelar_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    pedido = session.get(Pedido, id)
    if pedido is None:                                  # 1. it does not exist: 404
        raise HTTPException(status_code=404, detail="Order not found")
    if pedido.cliente_id != cliente.id:                 # 2. it belongs to another customer: 403
        raise HTTPException(status_code=403, detail="Not your order")
    if pedido.estado != "pendiente":                    # 3. already cancelled: 409, changing nothing
        raise HTTPException(status_code=409, detail="The order is no longer pending")
    pedido.estado = "cancelado"                         # 4. it is not erased: it stays as cancelled
    session.commit()
```

FastAPI calls this function on every `DELETE /v1/pedidos/{id}`. Step 3 is what makes the retry idempotent: an order that is already cancelled does not change. The three checks are the same ones the payment does, with the same texts.

## bad

```http
GET /v1/pedidos/1093/cancelar
```

A GET with an effect. The standard defines safe methods so that programs that follow links on their own, such as a search engine, and caching that requests pages in advance can send GET without fear: a GET should not change anything. Any of them would cancel the order.

## good

```http
DELETE /v1/pedidos/1093
```

The method says the request changes something, and it is not an address that can be followed like a link. Also, since DELETE is idempotent, the client can retry it if the network fails.

## bridge:typescript

A retry loop that wraps `fetch` and applies to every request is dangerous precisely because of this: retrying a GET or a DELETE is fine, but retrying the POST that creates an order can create two. A well-built retry function looks at the method: it only repeats the idempotent ones, or the requests that carry an idempotency key.

## interview

A safe method only reads: it must not change the server's state, like GET, HEAD and OPTIONS. Idempotent means the effect of sending the same request several times is the same as sending it once: the safe ones, PUT and DELETE are. POST is not, and PATCH is not guaranteed. It matters because of retries: if a request gets no response, repeating an idempotent one is harmless, but repeating a POST can duplicate an order or a payment. That is why idempotency keys are used for those operations.

## myths

- **"Idempotent means the response is always the same."** What does not change is the state. In the store, the first DELETE responds 204 and the second 409, and the order is still cancelled. In an API that really deletes, the second DELETE can respond 404 for the same reason: the resource is no longer there.
- **"GET is safe because the framework guarantees it."** It is a promise you keep yourself. FastAPI runs whatever you write inside a GET, even if it saves something in the database.
- **"PATCH is never idempotent."** It can be: the store's one writes the new email, and repeating it leaves the same email. But the standard does not guarantee it, because a PATCH can also describe a change that gets added, such as "add 1 to the stock", and each retry would add another.

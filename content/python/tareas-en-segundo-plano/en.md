---
title: Background tasks with BackgroundTasks
short: Background tasks
summary: "BackgroundTasks runs a function after the response is sent. It is for short jobs, like the email that confirms a payment."
concepts:
  background-tasks:
    name: BackgroundTasks
    aliases:
      - tareas en segundo plano
      - background tasks
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: When does a task added with `tareas.add_task(...)` run?
        options:
          - Before the handler
          - In parallel with the handler
          - After the response is sent
          - When the server restarts
        answer: 2
        why: "`add_task` only saves the task. FastAPI runs it when the handler has already finished and the response has gone out, so the client does not wait for it. It does not run before the handler or at the same time as it, and it has nothing to do with restarting the server."
---

## definition

**BackgroundTasks** runs a function *after* the response is sent: the client does not wait for it to finish. It is used for short jobs that do not change the response, like sending a confirmation email.

It is asked for as one more parameter of the endpoint, the function that FastAPI runs for a route, which is also called a *handler*.

## analogy

Paying in a coffee shop. They charge you, they hand you the coffee (the response) and you leave. The receipt reaches your email a moment later (the background task): you did not have to stay at the counter waiting for it.

## problem

If the payment endpoint sends the email before responding, the client also waits for the mail server: if that server is slow, the payment seems slow, even though the charge has already finished. And if the email fails, the client receives an error for something that has nothing to do with their payment.

## code:example

### Step 1. `add_task` leaves the task for after the response

A parameter with the type `BackgroundTasks` does not come from the request: FastAPI creates the object and passes it to you. `tareas.add_task` receives the function, without calling it, and the arguments it will be called with. It does not run it yet: it saves it for when the response has gone out.

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()

def avisar(texto: str) -> None:
    print(texto)

@app.post("/v1/pagos", status_code=201)
def crear_pago(tareas: BackgroundTasks):
    tareas.add_task(avisar, "3. the task, with the response already sent")   # does not run yet
    print("1. the endpoint")
    return {"id": 501}                      # 2. FastAPI sends the response
```

With `POST /v1/pagos`, the client receives 201 with `{"id":501}`, and the console shows:

```text
1. the endpoint
3. the task, with the response already sent
```

### Step 2. The task can be `def` or `async def`, with arguments by position or by name

FastAPI accepts both forms: it awaits an `async def` function, and it runs a `def` one in a separate thread, like `def` endpoints ([[endpoints-async-vs-sync]]). The arguments that follow the function in `add_task` reach it in that order, and the ones with a name, by their name. If you add several tasks, they run one after another, in the order in which you added them.

```python
async def registrar_pago(pago_id: int, monto: int) -> None:   # async def is also valid
    print(f"payment {pago_id}: {monto}")

@app.post("/v1/pagos", status_code=201)
def crear_pago(tareas: BackgroundTasks):    # the endpoint from step 1, with another task
    tareas.add_task(registrar_pago, 501, monto=63000)   # one by position and one by name
    return {"id": 501}
```

After the response, the console shows `payment 501: 63000`.

### Step 3. If the task fails, the client already has their response

```python
def avisar(texto: str) -> None:
    raise RuntimeError("the mail server is not responding")   # any failure

@app.post("/v1/pagos", status_code=201)
def crear_pago(tareas: BackgroundTasks):
    tareas.add_task(avisar, "it never gets printed")
    return {"id": 501}

# POST /v1/pagos
# {"id":501}
```

The client receives 201 with the payment: the response went out before the task started. Only the server sees the error, in its log.

### Step 4. In the project: the confirmation email when paying

It is the end of `crear_pago`, in `app/pagos/router.py`, the endpoint for `POST /v1/pagos`, which the store's application calls when a customer pays an order. `enviar_confirmacion(email, pedido_id)`, from `app/core/correo.py`, sends the email; its inside is not shown. The whole endpoint, with the `Idempotency-Key` header, is in [[proyecto-pedidos-con-login]].

```python
# app/pagos/router.py (the end of crear_pago)
@router.post("/v1/pagos", status_code=201, response_model=PagoPublico)
def crear_pago(datos: PagoCrear, cliente: ClienteActual, session: SessionDep,
               tareas: BackgroundTasks,
               idempotency_key: Annotated[str | None, Header()] = None):
    # before: looks up the order, checks that it is the customer's and is pending, and charges
    session.add(pago)
    if aprobado:
        pedido.estado = "pagado"
    session.commit()
    session.refresh(pago)
    if aprobado:                      # the email, only if the charge was approved
        tareas.add_task(enviar_confirmacion, cliente.email, pedido.id)
    return pago                       # FastAPI responds 201, and then the email goes out
```

The task is queued only if the charge was approved, and FastAPI runs it after responding 201 with the payment. The email goes out when paying, not when creating the order: [[proyecto-crear-pedido]] does not use `BackgroundTasks`.

## bad

```python
@app.post("/v1/pagos", status_code=201)
def crear_pago(cliente: ClienteActual):
    enviar_confirmacion(cliente.email, 1201)    # the client waits for the email to go out
    return {"id": 501}
```

The response does not go out until the email has been sent: if the mail server is slow, the payment seems slow. And if it fails, the error is raised inside the endpoint and the client receives a 500.

## good

```python
@app.post("/v1/pagos", status_code=201)
def crear_pago(cliente: ClienteActual, tareas: BackgroundTasks):
    tareas.add_task(enviar_confirmacion, cliente.email, 1201)   # goes out after responding
    return {"id": 501}
```

The response goes out right away and the email, afterwards. If the email fails, the client already has their 201.

## bridge:typescript

In Express you can call `res.send()`, which sends the response, and keep running code in the same function: what follows runs with the response already sent. In FastAPI the response goes out when the function ends with `return`, so what must go afterwards is queued with `add_task`.

## interview

With BackgroundTasks I queue short work that does not change the response, like the confirmation email of a payment. I ask for it as a parameter of the endpoint, I call `add_task` with the function and its arguments, and FastAPI runs it after sending the response. The task can be `def` or `async def`, and it runs in the same process as the server, so for heavy jobs I use a separate tool, like Celery. If the task fails, the client already has their response: only the server sees the error.

## myths

- **"The task runs at the same time as the endpoint."** It runs afterwards: first the endpoint finishes, then the response goes out and only then does the task start, as the console in step 1 shows.
- **"`tareas.add_task(enviar_confirmacion(email, 1201))` is also valid."** With parentheses, `enviar_confirmacion` runs at that moment, before responding, and `add_task` receives what it returns, `None`, instead of the function. The email goes out all the same, but the client waits for it; and at the end, FastAPI tries to run `None` as a task and fails.
- **"BackgroundTasks is for any background job."** The task runs in the same process as the server. FastAPI's documentation recommends it for small tasks, like sending an email, and for heavy calculations that do not need that same process it points to bigger tools, like Celery.

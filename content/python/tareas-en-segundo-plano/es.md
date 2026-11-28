---
title: Tareas en segundo plano con BackgroundTasks
short: Tareas en segundo plano
summary: "BackgroundTasks ejecuta una función después de enviar la respuesta. Sirve para trabajos cortos, como el correo que confirma un pago."
concepts:
  background-tasks:
    name: BackgroundTasks
    aliases:
      - tareas en segundo plano
      - background tasks
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Cuándo se ejecuta una tarea agregada con `tareas.add_task(...)`?
        options:
          - Antes del handler
          - En paralelo con el handler
          - Después de enviar la respuesta
          - Al reiniciar el servidor
        answer: 2
        why: "`add_task` solo guarda la tarea. FastAPI la ejecuta cuando el handler ya terminó y la respuesta salió, así que el cliente no la espera. No va antes del handler ni a la vez que él, y no tiene nada que ver con reiniciar el servidor."
---

## definition

**BackgroundTasks** sirve para ejecutar una función *después* de enviar la respuesta: el cliente no espera a que termine. Se usa para trabajos cortos que no cambian la respuesta, como enviar un correo de confirmación.

Se pide como un parámetro más del endpoint, la función que FastAPI ejecuta para una ruta, a la que también se llama *handler*.

## analogy

Pagar en una cafetería. Te cobran, te entregan el café (la respuesta) y te vas. El recibo te llega al correo un momento después (la tarea en segundo plano): no tuviste que quedarte en la caja esperándolo.

## problem

Si el endpoint del pago envía el correo antes de responder, el cliente espera también al servidor de correo: si ese servidor tarda, el pago parece lento, aunque el cobro ya terminó. Y si el correo falla, el cliente recibe un error por algo que no tiene que ver con su pago.

## code:example

### Paso 1. `add_task` deja la tarea para después de la respuesta

Un parámetro con el tipo `BackgroundTasks` no sale de la petición: FastAPI crea el objeto y te lo pasa. `tareas.add_task` recibe la función, sin llamarla, y los argumentos con los que se llamará. No la ejecuta todavía: la guarda para cuando la respuesta haya salido.

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()

def avisar(texto: str) -> None:
    print(texto)

@app.post("/v1/pagos", status_code=201)
def crear_pago(tareas: BackgroundTasks):
    tareas.add_task(avisar, "3. la tarea, con la respuesta ya enviada")   # aún no se ejecuta
    print("1. el endpoint")
    return {"id": 501}                      # 2. FastAPI envía la respuesta
```

Con `POST /v1/pagos`, el cliente recibe 201 con `{"id":501}`, y la consola muestra:

```text
1. el endpoint
3. la tarea, con la respuesta ya enviada
```

### Paso 2. La tarea puede ser `def` o `async def`, con argumentos por posición o por nombre

FastAPI acepta las dos formas: una función `async def` la espera, y una `def` la ejecuta en un hilo aparte, como a los endpoints `def` ([[endpoints-async-vs-sync]]). Los argumentos que siguen a la función en `add_task` le llegan en ese orden, y los que llevan nombre, por su nombre. Si añades varias tareas, se ejecutan una detrás de otra, en el orden en que las añadiste.

```python
async def registrar_pago(pago_id: int, monto: int) -> None:   # async def también vale
    print(f"pago {pago_id}: {monto}")

@app.post("/v1/pagos", status_code=201)
def crear_pago(tareas: BackgroundTasks):    # el endpoint del paso 1, con otra tarea
    tareas.add_task(registrar_pago, 501, monto=63000)   # uno por posición y otro por nombre
    return {"id": 501}
```

Después de la respuesta, la consola muestra `pago 501: 63000`.

### Paso 3. Si la tarea falla, el cliente ya tiene su respuesta

```python
def avisar(texto: str) -> None:
    raise RuntimeError("el servidor de correo no responde")   # un fallo cualquiera

@app.post("/v1/pagos", status_code=201)
def crear_pago(tareas: BackgroundTasks):
    tareas.add_task(avisar, "no llega a imprimirse")
    return {"id": 501}

# POST /v1/pagos
# {"id":501}
```

El cliente recibe 201 con el pago: la respuesta salió antes de que la tarea empezara. El error solo lo ve el servidor, en su registro.

### Paso 4. En el proyecto: el correo de confirmación al pagar

Es el final de `crear_pago`, en `app/pagos/router.py`, el endpoint de `POST /v1/pagos`, que llama la aplicación de la tienda cuando un cliente paga un pedido. `enviar_confirmacion(email, pedido_id)`, de `app/core/correo.py`, envía el correo; su interior no se muestra. El endpoint entero, con la cabecera `Idempotency-Key`, está en [[proyecto-pedidos-con-login]].

```python
# app/pagos/router.py (el final de crear_pago)
@router.post("/v1/pagos", status_code=201, response_model=PagoPublico)
def crear_pago(datos: PagoCrear, cliente: ClienteActual, session: SessionDep,
               tareas: BackgroundTasks,
               idempotency_key: Annotated[str | None, Header()] = None):
    # antes: busca el pedido, comprueba que es del cliente y está pendiente, y cobra
    session.add(pago)
    if aprobado:
        pedido.estado = "pagado"
    session.commit()
    session.refresh(pago)
    if aprobado:                      # el correo, solo si el cobro se aprobó
        tareas.add_task(enviar_confirmacion, cliente.email, pedido.id)
    return pago                       # FastAPI responde 201, y después sale el correo
```

La tarea se encola solo si el cobro se aprobó, y FastAPI la ejecuta después de responder 201 con el pago. El correo sale al pagar, no al crear el pedido: [[proyecto-crear-pedido]] no usa `BackgroundTasks`.

## bad

```python
@app.post("/v1/pagos", status_code=201)
def crear_pago(cliente: ClienteActual):
    enviar_confirmacion(cliente.email, 1201)    # el cliente espera a que salga el correo
    return {"id": 501}
```

La respuesta no sale hasta que el correo se envió: si el servidor de correo tarda, el pago parece lento. Y si falla, el error salta dentro del endpoint y el cliente recibe un 500.

## good

```python
@app.post("/v1/pagos", status_code=201)
def crear_pago(cliente: ClienteActual, tareas: BackgroundTasks):
    tareas.add_task(enviar_confirmacion, cliente.email, 1201)   # sale después de responder
    return {"id": 501}
```

La respuesta sale enseguida y el correo, después. Si el correo falla, el cliente ya tiene su 201.

## bridge:typescript

En Express puedes llamar a `res.send()`, que envía la respuesta, y seguir ejecutando código en la misma función: lo que sigue corre con la respuesta ya enviada. En FastAPI la respuesta sale cuando la función termina con `return`, así que lo que deba ir después se encola con `add_task`.

## interview

Con BackgroundTasks encolo trabajo corto que no cambia la respuesta, como el correo de confirmación de un pago. Lo pido como parámetro del endpoint, llamo a `add_task` con la función y sus argumentos, y FastAPI la ejecuta después de enviar la respuesta. La tarea puede ser `def` o `async def`, y corre en el mismo proceso que el servidor, así que para trabajos pesados uso una herramienta aparte, como Celery. Si la tarea falla, el cliente ya tiene su respuesta: el error solo lo ve el servidor.

## myths

- **"La tarea se ejecuta a la vez que el endpoint."** Se ejecuta después: primero termina el endpoint, después sale la respuesta y solo entonces empieza la tarea, como muestra la consola del paso 1.
- **"`tareas.add_task(enviar_confirmacion(email, 1201))` también vale."** Con paréntesis, `enviar_confirmacion` se ejecuta en ese momento, antes de responder, y `add_task` recibe lo que devuelve, `None`, en lugar de la función. El correo sale igual, pero el cliente lo espera; y al terminar, FastAPI intenta ejecutar `None` como tarea y falla.
- **"BackgroundTasks sirve para cualquier trabajo en segundo plano."** La tarea corre en el mismo proceso que el servidor. La documentación de FastAPI la recomienda para tareas pequeñas, como enviar un correo, y para cálculos pesados que no necesitan ese mismo proceso remite a herramientas más grandes, como Celery.

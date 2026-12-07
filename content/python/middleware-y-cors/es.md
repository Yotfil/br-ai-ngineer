---
title: Middleware y CORS en FastAPI
short: Middleware y CORS
summary: "Un middleware rodea a todos los endpoints: ve cada petición y cada respuesta. CORSMiddleware dice qué orígenes pueden leer la API."
concepts:
  middleware:
    name: middleware
    aliases: []
  cors-middleware:
    name: CORSMiddleware
    aliases: []
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué equivale a `await call_next(request)` en un middleware de Express?
        options:
          - "`req.clone()`"
          - "`next()`"
          - "`res.send()`"
          - "`app.use()`"
        answer: 1
        why: "Los dos pasan la petición al siguiente eslabón: en Express, `next()` llama al siguiente middleware, y en FastAPI, `call_next` la lleva hasta el endpoint. `call_next` además te devuelve la respuesta, para cambiarla antes de que salga. `app.use()` registra un middleware, `res.send()` responde y `clone()` copia una petición de `fetch`."
---

## definition

Un **middleware** es una función que se ejecuta en cada petición antes de que llegue a su endpoint, y en cada respuesta antes de que salga. Sirve para lo que toca a todas por igual: medir tiempos, escribir logs o añadir cabeceras.

`CORSMiddleware` es el middleware de FastAPI para CORS ([[cors-concepto]]), la regla del navegador que no deja a una página leer la respuesta de una API de otro *origen* (otra combinación de protocolo, dominio y puerto), salvo que la API lo permita con unas cabeceras.

## analogy

El portero de un edificio de oficinas. Todos pasan por él al entrar y al salir (cada petición y cada respuesta), y las oficinas (los endpoints) no tienen que hacer nada. `CORSMiddleware` es un portero con la lista de empresas autorizadas (los orígenes): a sus visitas les da el pase (las cabeceras de CORS) que el navegador exige para dejarles leer la respuesta.

## problem

Sin un middleware, medir el tiempo de cada respuesta obliga a copiar las mismas líneas en cada endpoint. Y sin CORS configurado, la aplicación de la tienda, en `https://app.tienda.co`, no puede leer las respuestas de `api.tienda.co`: el navegador las bloquea, aunque la API haya respondido bien.

## code:example

### Paso 1. Un middleware se ejecuta antes y después de cada endpoint

`@app.middleware("http")` registra un middleware. Recibe la petición (`request`) y `call_next`, una función que pasa la petición al endpoint que le toca y devuelve su respuesta. Lo que va antes de `call_next` ocurre antes del endpoint; lo que va después, con la respuesta ya hecha. Se escribe con `async def`, porque `call_next` se espera con `await` ([[async-y-event-loop]]).

```python
from fastapi import FastAPI, Request

app = FastAPI()

@app.middleware("http")
async def avisar(request: Request, call_next):
    print("1. llega", request.url.path)       # antes del endpoint
    response = await call_next(request)      # 2. FastAPI ejecuta el endpoint
    print("3. sale", response.status_code)   # después, con la respuesta ya hecha
    return response

@app.get("/v1/productos")
def listar_productos():
    print("2. endpoint")
    return []
```

Con `GET /v1/productos`, la consola muestra:

```text
1. llega /v1/productos
2. endpoint
3. sale 200
```

### Paso 2. Un middleware puede cambiar la respuesta

El ejemplo de la documentación de FastAPI mide cuánto tarda cada petición y lo añade a la respuesta como una cabecera, `X-Process-Time`. `time.perf_counter()` es un reloj para medir intervalos, en segundos; la documentación lo prefiere a `time.time()` porque puede ser más preciso.

```python
import time

@app.middleware("http")
async def medir_tiempo(request: Request, call_next):
    inicio = time.perf_counter()
    response = await call_next(request)                # el endpoint, y su respuesta
    response.headers["X-Process-Time"] = str(time.perf_counter() - inicio)
    return response

# GET /v1/productos
# X-Process-Time: 0.0003672500606626272
```

El número cambia en cada petición.

### Paso 3. `CORSMiddleware` deja que el frontend lea las respuestas

Cuando la página de `https://app.tienda.co` llama a la API, el navegador envía la cabecera `Origin` con su origen. `CORSMiddleware` lo compara con `allow_origins` y, si está, añade a la respuesta `Access-Control-Allow-Origin`; sin esa cabecera, el navegador no deja que la página lea la respuesta. `app.add_middleware` es la otra forma de añadir un middleware: recibe su clase, `CORSMiddleware`, y sus opciones.

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://app.tienda.co"],                   # quién puede leer las respuestas
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],   # por defecto, solo GET
    allow_headers=["Authorization", "Content-Type"],           # las que la página puede enviar
)
# GET /v1/productos   Origin: https://app.tienda.co
# Access-Control-Allow-Origin: https://app.tienda.co
```

`allow_headers` son las cabeceras que la página puede enviar; aparte de esas, `Accept`, `Accept-Language`, `Content-Language` y `Content-Type` se aceptan siempre. Antes de un `POST` con la cabecera `Authorization`, el navegador pregunta si puede enviarlo con una petición `OPTIONS`, la comprobación previa ([[preflight]]). `CORSMiddleware` la responde él mismo, sin llegar al endpoint: 200 si el origen está en la lista y 400 con "Disallowed CORS origin" si no. A una petición normal desde un origen que no está, la API responde igual, pero sin `Access-Control-Allow-Origin`, y el navegador no deja leer la respuesta.

### Paso 4. En el proyecto: los dos middlewares de `app/main.py`

FastAPI pasa cada petición por estos dos middlewares antes de llegar a los routers. `settings.cors_origins` es `["https://app.tienda.co", "http://localhost:4200"]`: el frontend de la tienda y el que se usa en desarrollo.

```python
# app/main.py
import time

from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings   # se da por hecho: cors_origins

@app.middleware("http")                 # app: la de FastAPI(), creada antes en este archivo
async def medir_tiempo(request: Request, call_next):
    inicio = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(time.perf_counter() - inicio)
    return response
```

```python
# app/main.py (sigue)
app.add_middleware(                     # se añade después: queda por fuera de medir_tiempo
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],                # los de la tienda
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],   # las del frontend
)
```

Los métodos son los de las rutas de la tienda, y las cabeceras, las que envía su frontend, también `Idempotency-Key`, la del pago. No lleva `allow_credentials`, la opción que deja al navegador enviar cookies a otro origen (por defecto es `False`), porque el token de la tienda viaja en la cabecera `Authorization`, no en una cookie. El orden importa: la documentación de FastAPI dice que el último middleware que se añade es el más externo, el que recibe primero la petición y entrega la respuesta al final. Por eso CORS va al final: sus cabeceras llegan también a las respuestas de error de los endpoints, como un 404, y responde las peticiones `OPTIONS` sin pasar por `medir_tiempo`. `X-Process-Time` es una cabecera propia: un navegador de otro origen solo puede leerla si se añade a `expose_headers`, y la tienda no la expone.

## bad

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # cualquier origen...
    allow_credentials=True,       # ...y con las cookies de quien navega
)
```

Con esta combinación, la respuesta devuelve como permitido el origen que llegue, sea cual sea, junto con `Access-Control-Allow-Credentials: true`: cualquier página puede hacer peticiones con las cookies de tus clientes y leer las respuestas. La documentación de FastAPI dice que ni `allow_origins`, ni `allow_methods`, ni `allow_headers` pueden ser `["*"]` si `allow_credentials` es `True`.

## good

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,   # el frontend de la tienda y el de desarrollo
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)
```

Una lista explícita de orígenes, métodos y cabeceras, sin `allow_credentials`, porque la tienda no usa cookies.

## bridge:typescript

Un middleware de FastAPI es como uno de Express. En Express lo registras con `app.use()`, recibe `(req, res, next)` y llama a `next()` para pasar la petición al siguiente middleware; aquí, `await call_next(request)` hace ese papel. La diferencia que más confunde: `call_next` te devuelve la respuesta, así que puedes cambiarla antes de que salga, como hace `medir_tiempo`; en Express, quien responde llama a `res.send()`, que envía la respuesta. `clone()`, en cambio, es el método de la `Request` de `fetch` que crea una copia de la petición. Y el error de CORS que veías en la consola del navegador se arregla aquí, en la API, no en el frontend.

## interview

Un middleware rodea a todos los endpoints: recibe la petición, la pasa con `call_next` y puede cambiar la respuesta; lo uso para lo que toca a todas por igual, como medir tiempos o añadir cabeceras. CORS es una regla del navegador: con `CORSMiddleware` digo qué orígenes pueden leer las respuestas, con una lista explícita y sin `*`, y qué métodos y cabeceras acepto; las peticiones `OPTIONS` previas las responde él. No uso `allow_credentials` si el token viaja en `Authorization` y no en una cookie. Y lo añado el último, para que sea el más externo y sus cabeceras vayan también en las respuestas de los demás middlewares.

## myths

- **"CORS protege mi API."** Lo aplican los navegadores, y solo protege a quien navega: que otra página no lea sus datos. Un programa que no es un navegador, como `curl`, llama a la API y lee la respuesta sin mirar esas cabeceras. A la API la protege la autenticación ([[autenticacion-en-fastapi]]).
- **"El orden en que añado los middlewares da igual."** El último que se añade es el más externo. Si un middleware responde por su cuenta, sin llamar a `call_next`, y está por fuera de CORS, su respuesta no pasa por CORS y sale sin `Access-Control-Allow-Origin`: el navegador no deja leerla. Con CORS el último, la misma respuesta sí lleva sus cabeceras.
- **"Con CORS configurado, todas las respuestas llevan sus cabeceras."** Las de los endpoints y las de los middlewares que CORS envuelve, sí. Pero cuando nadie atrapa un error, el 500 lo responde `ServerErrorMiddleware`, una capa de Starlette, la librería sobre la que está hecho FastAPI, que va siempre por fuera de todos los demás middlewares: ese 500 sale sin las cabeceras de CORS, y el navegador muestra un error de CORS en lugar del 500.

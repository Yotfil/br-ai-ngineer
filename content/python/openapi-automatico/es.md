---
title: OpenAPI automático y documentación
short: OpenAPI
summary: "FastAPI describe tu API en un esquema OpenAPI a partir de las rutas y los modelos, y lo muestra como documentación en /docs y /redoc."
concepts:
  openapi:
    name: OpenAPI
    aliases: []
---

## definition

**OpenAPI** es un formato estándar para describir una API: qué rutas tiene, qué datos recibe cada una y qué puede responder. FastAPI escribe esa descripción por ti, a partir de tus rutas, sus parámetros y sus modelos, y la convierte en una página web donde puedes leer la API y probarla.

A esa descripción se le llama **esquema**: un documento JSON que siempre coincide con tu código, porque sale de él.

## analogy

La carta de un restaurante que se reimprime sola cada vez que cambias una receta (el esquema). Si añades un plato (una ruta) o cambias un ingrediente (un campo de un modelo), la carta nueva ya lo dice. Lo que la cocina hace por su cuenta, como avisar que un plato se acabó (un 404 que lanzas con `raise`), solo aparece si lo apuntas en la carta (`responses`).

## problem

Una documentación escrita a mano se desactualiza en cuanto cambias un campo, y el frontend termina enviando datos que la API ya no acepta. Y aunque el esquema sea automático, no adivina los errores que lanza tu código: si no los declaras, la documentación de `GET /v1/pedidos/{id}` no dice que puede responder 403 o 404.

## code:example

### Paso 1. FastAPI escribe el esquema sin que hagas nada

`app.openapi()` devuelve el esquema como un diccionario de Python. Este endpoint no tiene ninguna línea de documentación, y aun así el esquema ya trae su ruta y sus respuestas.

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class ClienteCrear(BaseModel):
    nombre: str
    email: str

@app.post("/v1/clientes", status_code=201)
def crear_cliente(datos: ClienteCrear):
    return datos

print(list(app.openapi()["paths"]["/v1/clientes"]["post"]["responses"]))
# ['201', '422']
```

El 201 sale de `status_code=201`, y el 422 lo añade FastAPI porque valida el cuerpo con `ClienteCrear` y responde 422 si no cumple ([[modelos-y-response-model]]). El esquema dice también la versión del formato: `app.openapi()["openapi"]` es `"3.1.0"`.

### Paso 2. Tres direcciones: `/docs`, `/redoc` y `/openapi.json`

FastAPI sirve el esquema y dos páginas que lo muestran, sin que escribas ninguna ruta para ellas. Con la aplicación arrancada en tu máquina:

```text
http://127.0.0.1:8000/docs           # Swagger UI: lees cada endpoint y lo pruebas
http://127.0.0.1:8000/redoc          # ReDoc: la misma API, para leerla
http://127.0.0.1:8000/openapi.json   # el esquema en JSON, del que salen las otras dos
```

En `/docs` rellenas los datos de un endpoint y envías la petición desde el navegador, sin otra herramienta.

### Paso 3. El nombre de la API, las etiquetas y el resumen de cada endpoint

`title` y `version` dan nombre a la API; `version` es la de tu API, no la de OpenAPI. `tags` agrupa los endpoints en la documentación, y `summary` es la frase que aparece junto a cada uno.

```python
app = FastAPI(title="API de la tienda", version="1.0.0")

@app.get("/v1/pedidos/{id}", tags=["pedidos"], summary="Obtener un pedido")
def obtener_pedido(id: int):
    return {"id": id}

esquema = app.openapi()
print(esquema["info"])
# {'title': 'API de la tienda', 'version': '1.0.0'}
print(esquema["paths"]["/v1/pedidos/{id}"]["get"]["summary"])
# Obtener un pedido
```

Sin `summary`, FastAPI usa el nombre de la función: en el paso 1, `crear_cliente` aparece como "Crear Cliente".

### Paso 4. Lo que lanzas con `raise` no aparece si no lo declaras

El esquema sale de la firma de la función y de su decorador. Lo que la función hace por dentro, como lanzar un 404, FastAPI no lo ve:

```python
from fastapi import HTTPException

app = FastAPI()

@app.get("/v1/pedidos/{id}")
def obtener_pedido(id: int):
    raise HTTPException(status_code=404, detail="Pedido no encontrado")   # siempre 404, para el ejemplo

print(list(app.openapi()["paths"]["/v1/pedidos/{id}"]["get"]["responses"]))
# ['200', '422']
```

Para que la documentación lo diga, se declara en `responses`: un diccionario con cada código y su descripción, como `responses={404: {"description": "El pedido no existe"}}`.

### Paso 5. En el proyecto: el nombre, las etiquetas y los errores de `GET /v1/pedidos/{id}`

`app/main.py` da el nombre y la versión de la API y pone una etiqueta a cada router al incluirlo ([[estructura-del-proyecto]]):

```python
# app/main.py
app = FastAPI(title="API de la tienda", version="1.0.0")   # el título de /docs

app.include_router(productos_router, tags=["productos"])   # cada router, en su grupo
app.include_router(clientes_router, tags=["clientes"])     # el login queda aquí: vive en este router
app.include_router(pedidos_router, tags=["pedidos"])
app.include_router(pagos_router, tags=["pagos"])
```

Y `obtener_pedido` declara los dos errores que lanza, el 403 y el 404 de [[codigos-de-estado]]:

```python
# app/pedidos/router.py
@router.get(
    "/v1/pedidos/{id}",
    response_model=PedidoPublico,
    summary="Obtener un pedido",
    responses={
        403: {"description": "El pedido es de otro cliente"},
        404: {"description": "El pedido no existe"},
    },
)
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    ...   # el interior no cambia: busca el pedido y lanza el 403 o el 404
```

Con esto, la documentación de la tienda agrupa sus endpoints en cuatro etiquetas, y la de `GET /v1/pedidos/{id}` lista cuatro respuestas: 200, 403, 404 y 422. Los demás endpoints muestran como resumen el nombre de su función, como "Crear Pedido".

## bad

```python
@router.get("/v1/pedidos/{id}", response_model=PedidoPublico)
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    """Devuelve un pedido. Responde 403 si es de otro cliente y 404 si no existe."""
```

FastAPI usa el texto de la función (lo que va entre comillas triples, su *docstring*) como descripción del endpoint, así que la frase se ve en `/docs`. Pero la lista de respuestas sigue diciendo 200 y 422: el 403 y el 404 solo están en el texto.

## good

```python
@router.get("/v1/pedidos/{id}", response_model=PedidoPublico,
            responses={403: {"description": "El pedido es de otro cliente"},
                       404: {"description": "El pedido no existe"}})
def obtener_pedido(id: int, cliente: ClienteActual, session: SessionDep):
    ...
```

Los dos errores están en la lista de respuestas del esquema, cada uno con su código y su descripción.

## bridge:typescript

Si has consumido una API con Swagger, `/docs` es eso mismo. La diferencia que más sorprende viniendo del frontend: aquí nadie escribe la documentación, sale de los type hints y de los modelos. Y de `/openapi.json` se pueden generar los tipos y las funciones de un cliente de TypeScript: la documentación de FastAPI tiene una guía para hacerlo con herramientas como Hey API o OpenAPI Generator, en lugar de escribir las interfaces a mano.

## interview

FastAPI genera un esquema OpenAPI a partir de las rutas, los type hints y los modelos de Pydantic, así que la documentación siempre coincide con el código. Lo sirve en `/openapi.json` y lo muestra en `/docs`, con Swagger UI, donde se puede probar cada endpoint, y en `/redoc`. El 422 de validación aparece solo; los errores que lanzo con `raise`, como un 403 o un 404, los declaro en `responses` para que el esquema los liste. Con `title`, `version`, `tags` y `summary` la documentación se lee mejor.

## myths

- **"La documentación incluye todos los errores que lanza mi código."** Solo los que declaras en `responses`. El 422 sí aparece sin escribir nada, porque lo produce la validación de FastAPI, y FastAPI sabe qué valida por la firma del endpoint; un `raise` dentro de la función no lo ve.
- **"La `version` de `FastAPI(...)` es la versión de OpenAPI."** Es la de tu API, la que tú decides subir cuando cambia. La del formato la pone FastAPI en el esquema: `"openapi": "3.1.0"`.
- **"`/docs` solo existe mientras desarrollas."** Está en cualquier sitio donde corra la aplicación, también en producción, mientras no la quites. Se desactiva con `docs_url=None` y `redoc_url=None` en `FastAPI(...)`, u `openapi_url=None`, que apaga también las otras dos porque las dos leen el esquema. La tienda las deja como vienen.

---
title: Modelos de entrada y salida, validación y response_model
short: Modelos y response_model
summary: "Un modelo para lo que entra y otro para lo que sale. Con response_model, FastAPI valida la respuesta y solo envía los campos del de salida."
concepts:
  response-model:
    name: response_model
    aliases: []
  modelos-de-entrada-y-salida:
    name: modelos de entrada y salida
    aliases:
      - input and output models
exercises:
  - type: choice
    prompt: ¿Qué código de estado devuelve?
    items:
      - q: El endpoint devuelve un diccionario sin el campo `id`, que es obligatorio en `ClientePublico`.
        options:
          - 200 sin id
          - "422"
          - "500"
          - "204"
        answer: 2
        why: "FastAPI valida lo que devuelve la función con `ClientePublico` antes de enviarlo, y sin `id` no lo cumple. El error está en el código del servidor, no en la petición, así que en lugar de enviar datos incompletos responde 500."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué hace FastAPI con los campos que no están en el modelo de salida?
        options:
          - Los devuelve igual
          - Los filtra
          - Lanza 422
          - Los convierte a null
        answer: 1
        why: "FastAPI pasa lo que devuelve la función por el modelo de salida y envía solo los campos que declara. Los demás se quedan fuera, sin error y sin convertirse en `null`: así el hash de la contraseña nunca llega al cliente."
---

## definition

Un **modelo de entrada** describe lo que el cliente puede enviar, y un **modelo de salida**, lo que la API devuelve. Los dos son modelos de Pydantic ([[dataclasses-y-pydantic]]), clases que revisan y convierten datos. `response_model`, en el decorador del endpoint, le dice a FastAPI cuál es el de salida: antes de enviar la respuesta, la valida con ese modelo y deja solo sus campos.

Separarlos importa porque lo que guardas no es lo que quieres mostrar. Un cliente se guarda con el *hash* de su contraseña, una transformación de la que no se puede recuperar la original, y ese dato no debe salir nunca de la API.

## analogy

Un restaurante. La hoja donde el mesero apunta tu pedido (el modelo de entrada) solo tiene casillas para lo que puedes pedir. La carta que te muestran (el modelo de salida) lleva el nombre y el precio de cada plato, pero no lo que la cocina sabe y tú no tienes por qué ver, como lo que le costaron los ingredientes (el hash de la contraseña).

## problem

Con un solo modelo para todo, la respuesta del registro devuelve la contraseña que el cliente acaba de enviar. Y si devuelves el cliente tal como sale de la base de datos, la respuesta lleva el hash de su contraseña: nada falla, así que nadie se entera hasta que alguien mira la respuesta.

## code:example

### Paso 1. Un modelo de entrada: lo que puede enviar quien se registra

Para registrarse, un cliente envía su nombre, su email y una contraseña. `Field(min_length=2)` añade una regla a un campo: el texto debe tener al menos 2 caracteres. `EmailStr` es un tipo de Pydantic que solo acepta un texto con forma de email. Para comprobarlo usa otra librería, `email-validator`, que no viene con Pydantic: sin ella, definir el modelo ya falla con un `ImportError`. Se añade con `uv add "pydantic[email]"`, que instala Pydantic con su extra `email`, el grupo de librerías opcionales que Pydantic declara para validar emails ([[entornos-y-dependencias]]).

```python
from pydantic import BaseModel, EmailStr, Field, ValidationError

class ClienteCrear(BaseModel):              # lo que envía quien se registra
    nombre: str = Field(min_length=2)       # al menos 2 caracteres
    email: EmailStr                         # un texto con forma de email
    password: str = Field(min_length=8)     # al menos 8 caracteres

try:
    ClienteCrear(nombre="Ana", email="ana.example.com", password="clave-de-ejemplo")
except ValidationError as error:
    print(error)                            # qué campo falló y por qué
# 1 validation error for ClienteCrear
# email
#   value is not a valid email address: An email address must have an @-sign. [type=value_error, input_value='ana.example.com', input_type=str]
```

En un endpoint, FastAPI hace esta misma validación con el cuerpo de la petición ([[rutas-y-parametros]]): si no cumple el modelo, responde 422 sin ejecutar tu función ([[codigos-de-estado]]).

### Paso 2. Un modelo de salida: lo que la API devuelve

De un cliente, la API devuelve su `id`, su nombre y su email; la contraseña, nunca. `model_validate` crea un modelo a partir de un diccionario, y `model_dump` lo devuelve como diccionario.

```python
class ClientePublico(BaseModel):            # lo que la API devuelve de un cliente
    id: int
    nombre: str
    email: EmailStr

cliente = {"id": 1, "nombre": "Ana", "email": "ana@example.com",
           "password": "clave-de-ejemplo"}          # trae también la contraseña
publico = ClientePublico.model_validate(cliente)    # crea el modelo desde el diccionario
print(publico.model_dump())
# {'id': 1, 'nombre': 'Ana', 'email': 'ana@example.com'}
```

La contraseña no da error: por defecto, Pydantic ignora los campos que el modelo no declara. No entran en el modelo y, por eso, tampoco salen.

### Paso 3. Una clase base para no repetir campos

`ClienteCrear` y `ClientePublico` repiten `nombre` y `email`. Se pueden poner en una clase base y hacer que las otras dos **hereden** de ella: `class ClientePublico(ClienteBase)` quiere decir que `ClientePublico` tiene todos los campos de `ClienteBase`, más los que declara.

```python
class ClienteBase(BaseModel):               # lo que comparten la entrada y la salida
    nombre: str = Field(min_length=2)
    email: EmailStr

class ClienteCrear(ClienteBase):            # hereda nombre y email, y añade la contraseña
    password: str = Field(min_length=8)

class ClientePublico(ClienteBase):          # hereda nombre y email, y añade el id
    id: int

print(ClientePublico.model_validate(cliente).model_dump())
# {'nombre': 'Ana', 'email': 'ana@example.com', 'id': 1}
```

Los campos de la clase base van primero; por eso ahora el `id` sale al final. Y una regla del email se cambia en un solo sitio y vale para la entrada y para la salida.

### Paso 4. `response_model`: FastAPI filtra lo que devuelve tu endpoint

En un endpoint no llamas tú a `model_validate`. `response_model=ClientePublico`, en el decorador, le dice a FastAPI con qué modelo sale la respuesta: antes de enviarla, valida lo que devuelve tu función con ese modelo, como en el paso 2, y envía solo sus campos.

```python
from fastapi import FastAPI

app = FastAPI()

@app.post("/v1/clientes", status_code=201, response_model=ClientePublico)
def crear_cliente(datos: ClienteCrear):      # datos llega ya validado con ClienteCrear
    cliente = datos.model_dump()             # un diccionario con nombre, email y password
    cliente["id"] = 1                        # como si la base de datos le hubiera dado un id
    return cliente                           # lleva la contraseña: FastAPI la deja fuera

# POST /v1/clientes   {"nombre":"Ana","email":"ana@example.com","password":"clave-de-ejemplo"}
# {"nombre":"Ana","email":"ana@example.com","id":1}
```

La contraseña no sale: FastAPI no la cambia a `null` ni da un error, simplemente la deja fuera. Si tu función devuelve justo un `ClientePublico`, puedes anotarlo como tipo de retorno, `-> ClientePublico`, y FastAPI hace lo mismo. `response_model` es para cuando devuelves otra cosa, como este diccionario o un objeto de la base de datos, porque el editor marcaría como error un tipo de retorno que no coincide. Si pones los dos, FastAPI usa `response_model`.

### Paso 5. En el proyecto: el registro de clientes

Los tres modelos del paso 3 viven en `app/clientes/schemas.py`. `guardar_cliente`, de `app/clientes/service.py`, guarda el cliente con el hash de su contraseña y devuelve el `Cliente` guardado, que lleva `id`, `nombre`, `email` y `password_hash`; cómo se calcula el hash se ve en [[autenticacion-en-fastapi]]. `SessionDep` es la sesión de base de datos que explica [[inyeccion-con-depends]].

```python
# app/clientes/router.py
from fastapi import APIRouter

from app.clientes.schemas import ClienteCrear, ClientePublico
from app.clientes.service import guardar_cliente   # se da por hecho: lo guarda con el hash
from app.deps import SessionDep                    # se da por hecho: una sesión por petición

router = APIRouter()

@router.post("/v1/clientes", status_code=201, response_model=ClientePublico)
def crear_cliente(datos: ClienteCrear, session: SessionDep):
    cliente = guardar_cliente(session, datos)   # un Cliente: id, nombre, email y password_hash
    return cliente                              # sale solo id, nombre y email
```

Es `POST /v1/clientes`, el registro de la tienda: lo llama la aplicación de la tienda cuando alguien crea su cuenta, y no pide token, porque quien se registra todavía no tiene cuenta. Responde 201 con el `id`, el `nombre` y el `email`; `password_hash` no sale nunca. Si el email ya lo usa otro cliente, la tienda responde 409 ([[codigos-de-estado]]). `ClientePublico` es también la respuesta de `GET /v1/clientes/me` y de `GET /v1/clientes/{id}`, y `PedidoPublico` hace lo mismo con los pedidos en [[proyecto-crear-pedido]].

## bad

```python
@router.post("/v1/clientes", status_code=201)          # sin modelo de salida
def crear_cliente(datos: ClienteCrear, session: SessionDep):
    cliente = guardar_cliente(session, datos)
    return cliente      # sale todo lo que tiene el Cliente, también password_hash
```

Sin modelo de salida, FastAPI convierte en JSON todos los campos del `Cliente`, también `password_hash`. No falla nada: se nota cuando alguien mira la respuesta del registro.

## good

```python
@router.post("/v1/clientes", status_code=201, response_model=ClientePublico)
def crear_cliente(datos: ClienteCrear, session: SessionDep):
    cliente = guardar_cliente(session, datos)
    return cliente      # sale solo lo que declara ClientePublico
```

Con `response_model=ClientePublico`, la respuesta lleva el `id`, el `nombre` y el `email`, y el hash se queda en la base de datos.

## bridge:typescript

Es la idea de los DTO (*data transfer objects*, objetos que solo sirven para mover datos): un tipo para lo que entra y otro para lo que sale. La diferencia que más confunde: en TypeScript, una `interface ClientePublico` no quita nada, porque los tipos se borran al compilar y no cambian lo que hace el programa; si el objeto tiene la contraseña, la contraseña sale. Para quitarla necesitas algo que se ejecute, como un esquema de Zod, que por defecto descarta las claves que no declara. Un modelo de Pydantic hace eso por sí mismo: es un tipo que también actúa cuando el programa se ejecuta.

## interview

Separo los modelos: uno de entrada, como `ClienteCrear`, que valida lo que el cliente puede enviar, y otro de salida, como `ClientePublico`, con una clase base para los campos que comparten. Si el cuerpo no cumple el de entrada, FastAPI responde 422 sin ejecutar el endpoint. Con `response_model`, o con el tipo de retorno, FastAPI pasa lo que devuelvo por el modelo de salida y solo envía sus campos, así que el hash de la contraseña no sale aunque el objeto lo tenga. Y si lo que devuelvo no cumple el modelo de salida, responde 500, porque el error es mío y no del cliente.

## myths

- **"Si mi respuesta no cumple el modelo de salida, el cliente recibe un 422."** El 422 es para lo que envía el cliente. Si lo que no cumple es lo que devuelve tu función, por ejemplo un diccionario sin el `id` que `ClientePublico` exige, el código roto es el tuyo: FastAPI no envía esos datos, ni con un 200 ni con un 204 (éxito sin cuerpo), y responde 500.
- **"Si el cliente envía un campo que el modelo no tiene, da error."** Por defecto, Pydantic lo ignora: si quien se registra envía también `"id": 99`, `ClienteCrear` no tiene ese campo y no entra en `datos`. Por eso el cliente no puede elegir su `id`. Si prefieres rechazarlo, `model_config = ConfigDict(extra="forbid")` en el modelo hace que falle con "Extra inputs are not permitted", y FastAPI responde 422.
- **"Para devolver un objeto de la base de datos, el modelo de salida necesita `from_attributes=True`."** Con Pydantic a solas, sí: `ClientePublico.model_validate(cliente)` con un objeto de otra clase falla con "Input should be a valid dictionary or instance of ClientePublico", y con `from_attributes=True` lee sus atributos. Pero FastAPI valida la respuesta con `from_attributes=True` por su cuenta: por eso ni `ClientePublico` ni el `PedidoPublico` de [[proyecto-crear-pedido]] lo llevan.

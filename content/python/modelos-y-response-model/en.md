---
title: Input and output models, validation and response_model
short: Models and response_model
summary: "One model for input, another for output. With response_model, FastAPI validates the response and sends only the output model's fields."
concepts:
  response-model:
    name: response_model
    aliases: []
  modelos-de-entrada-y-salida:
    name: input and output models
    aliases:
      - modelos de entrada y salida
exercises:
  - type: choice
    prompt: Which status code does it return?
    items:
      - q: The endpoint returns a dictionary without the `id` field, which is required in `ClientePublico`.
        options:
          - 200 without id
          - "422"
          - "500"
          - "204"
        answer: 2
        why: "FastAPI validates what the function returns with `ClientePublico` before sending it, and without `id` it does not comply. The error is in the server's code, not in the request, so instead of sending incomplete data it responds 500."
  - type: choice
    prompt: Quick question
    items:
      - q: What does FastAPI do with fields that aren't in the output model?
        options:
          - Returns them anyway
          - Filters them out
          - Raises 422
          - Converts them to null
        answer: 1
        why: "FastAPI passes what the function returns through the output model and sends only the fields it declares. The rest are left out, with no error and without being converted to `null`: that is how the password hash never reaches the client."
---

## definition

An **input model** describes what the client can send, and an **output model**, what the API returns. Both are Pydantic models ([[dataclasses-y-pydantic]]), classes that check and convert data. `response_model`, in the endpoint's decorator, tells FastAPI which one is the output model: before sending the response, it validates it with that model and leaves only its fields.

Separating them matters because what you store is not what you want to show. A customer is stored with the *hash* of their password, a transformation from which the original cannot be recovered, and that piece of data must never leave the API.

## analogy

A restaurant. The sheet where the waiter writes down your order (the input model) only has boxes for what you can ask for. The menu they show you (the output model) has the name and the price of each dish, but not what the kitchen knows and you have no reason to see, like what the ingredients cost (the password hash).

## problem

With a single model for everything, the sign-up response returns the password the customer has just sent. And if you return the customer as it comes out of the database, the response carries the hash of their password: nothing fails, so nobody finds out until someone looks at the response.

## code:example

### Step 1. An input model: what someone signing up can send

To sign up, a customer sends their name, their email and a password. `Field(min_length=2)` adds a rule to a field: the text must have at least 2 characters. `EmailStr` is a Pydantic type that only accepts text shaped like an email. To check it, it uses another library, `email-validator`, which does not come with Pydantic: without it, defining the model already fails with an `ImportError`. It is added with `uv add 'pydantic[email]'`, which installs Pydantic with its `email` extra, the group of optional libraries that Pydantic declares for validating emails ([[entornos-y-dependencias]]).

```python
from pydantic import BaseModel, EmailStr, Field, ValidationError

class ClienteCrear(BaseModel):              # what someone signing up sends
    nombre: str = Field(min_length=2)       # at least 2 characters
    email: EmailStr                         # text shaped like an email
    password: str = Field(min_length=8)     # at least 8 characters

try:
    ClienteCrear(nombre="Ana", email="ana.example.com", password="clave-de-ejemplo")
except ValidationError as error:
    print(error)                            # which field failed and why
# 1 validation error for ClienteCrear
# email
#   value is not a valid email address: An email address must have an @-sign. [type=value_error, input_value='ana.example.com', input_type=str]
```

In an endpoint, FastAPI does this same validation with the request body ([[rutas-y-parametros]]): if it does not comply with the model, it responds 422 without running your function ([[codigos-de-estado]]).

### Step 2. An output model: what the API returns

Of a customer, the API returns their `id`, their name and their email; the password, never. `model_validate` creates a model from a dictionary, and `model_dump` returns it as a dictionary.

```python
class ClientePublico(BaseModel):            # what the API returns of a customer
    id: int
    nombre: str
    email: EmailStr

cliente = {"id": 1, "nombre": "Ana", "email": "ana@example.com",
           "password": "clave-de-ejemplo"}          # it also carries the password
publico = ClientePublico.model_validate(cliente)    # creates the model from the dictionary
print(publico.model_dump())
# {'id': 1, 'nombre': 'Ana', 'email': 'ana@example.com'}
```

The password does not cause an error: by default, Pydantic ignores the fields that the model does not declare. They do not get into the model and, for that reason, they do not come out either.

### Step 3. A base class to avoid repeating fields

`ClienteCrear` and `ClientePublico` repeat `nombre` and `email`. They can be put in a base class, and the other two made to **inherit** from it: `class ClientePublico(ClienteBase)` means that `ClientePublico` has all the fields of `ClienteBase`, plus the ones it declares.

```python
class ClienteBase(BaseModel):               # what the input and the output share
    nombre: str = Field(min_length=2)
    email: EmailStr

class ClienteCrear(ClienteBase):            # inherits nombre and email, and adds the password
    password: str = Field(min_length=8)

class ClientePublico(ClienteBase):          # inherits nombre and email, and adds the id
    id: int

print(ClientePublico.model_validate(cliente).model_dump())
# {'nombre': 'Ana', 'email': 'ana@example.com', 'id': 1}
```

The fields of the base class go first; that is why the `id` now comes out last. And a rule for the email is changed in a single place and applies to both the input and the output.

### Step 4. `response_model`: FastAPI filters what your endpoint returns

In an endpoint you do not call `model_validate` yourself. `response_model=ClientePublico`, in the decorator, tells FastAPI which model the response goes out with: before sending it, it validates what your function returns with that model, as in step 2, and sends only its fields.

```python
from fastapi import FastAPI

app = FastAPI()

@app.post("/v1/clientes", status_code=201, response_model=ClientePublico)
def crear_cliente(datos: ClienteCrear):      # datos arrives already validated with ClienteCrear
    cliente = datos.model_dump()             # a dictionary with nombre, email and password
    cliente["id"] = 1                        # as if the database had given it an id
    return cliente                           # it carries the password: FastAPI leaves it out

# POST /v1/clientes   {"nombre":"Ana","email":"ana@example.com","password":"clave-de-ejemplo"}
# {"nombre":"Ana","email":"ana@example.com","id":1}
```

The password does not come out: FastAPI does not change it to `null` or give an error, it simply leaves it out. If your function returns exactly a `ClientePublico`, you can annotate it as the return type, `-> ClientePublico`, and FastAPI does the same. `response_model` is for when you return something else, like this dictionary or a database object, because the editor would flag as an error a return type that does not match. If you put both, FastAPI uses `response_model`.

### Step 5. In the project: customer sign-up

The three models from step 3 live in `app/clientes/schemas.py`. `guardar_cliente`, from `app/clientes/service.py`, stores the customer with the hash of their password and returns the stored `Cliente`, which carries `id`, `nombre`, `email` and `password_hash`; how the hash is calculated is covered in [[autenticacion-en-fastapi]]. `SessionDep` is the database session that [[inyeccion-con-depends]] explains.

```python
# app/clientes/router.py
from fastapi import APIRouter

from app.clientes.schemas import ClienteCrear, ClientePublico
from app.clientes.service import guardar_cliente   # taken for granted: it stores it with the hash
from app.deps import SessionDep                    # taken for granted: one session per request

router = APIRouter()

@router.post("/v1/clientes", status_code=201, response_model=ClientePublico)
def crear_cliente(datos: ClienteCrear, session: SessionDep):
    cliente = guardar_cliente(session, datos)   # a Cliente: id, nombre, email and password_hash
    return cliente                              # only id, nombre and email come out
```

It is `POST /v1/clientes`, the store's sign-up: the store's application calls it when someone creates their account, and it asks for no token, because whoever is signing up does not have an account yet. It responds 201 with the `id`, the `nombre` and the `email`; `password_hash` never comes out. If the email is already used by another customer, the store responds 409 ([[codigos-de-estado]]). `ClientePublico` is also the response of `GET /v1/clientes/me` and of `GET /v1/clientes/{id}`, and `PedidoPublico` does the same with orders in [[proyecto-crear-pedido]].

## bad

```python
@router.post("/v1/clientes", status_code=201)          # no output model
def crear_cliente(datos: ClienteCrear, session: SessionDep):
    cliente = guardar_cliente(session, datos)
    return cliente      # everything the Cliente has comes out, password_hash too
```

Without an output model, FastAPI converts all the fields of the `Cliente` to JSON, `password_hash` too. Nothing fails: you notice when someone looks at the sign-up response.

## good

```python
@router.post("/v1/clientes", status_code=201, response_model=ClientePublico)
def crear_cliente(datos: ClienteCrear, session: SessionDep):
    cliente = guardar_cliente(session, datos)
    return cliente      # only what ClientePublico declares comes out
```

With `response_model=ClientePublico`, the response carries the `id`, the `nombre` and the `email`, and the hash stays in the database.

## bridge:typescript

It is the idea of DTOs (*data transfer objects*, objects that only exist to move data): one type for what comes in and another for what goes out. The difference that confuses most: in TypeScript, an `interface ClientePublico` removes nothing, because types are erased when compiling and do not change what the program does; if the object has the password, the password comes out. To remove it you need something that runs, like a Zod schema, which by default discards the keys it does not declare. A Pydantic model does that by itself: it is a type that also acts when the program runs.

## interview

I separate the models: one for input, like `ClienteCrear`, which validates what the client can send, and one for output, like `ClientePublico`, with a base class for the fields they share. If the body does not comply with the input one, FastAPI responds 422 without running the endpoint. With `response_model`, or with the return type, FastAPI passes what I return through the output model and sends only its fields, so the password hash does not come out even if the object has it. And if what I return does not comply with the output model, it responds 500, because the error is mine and not the client's.

## myths

- **"If my response does not comply with the output model, the client receives a 422."** The 422 is for what the client sends. If what does not comply is what your function returns, for example a dictionary without the `id` that `ClientePublico` requires, the broken code is yours: FastAPI does not send that data, neither with a 200 nor with a 204 (success with no body), and responds 500.
- **"If the client sends a field that the model does not have, it gives an error."** By default, Pydantic ignores it: if whoever is signing up also sends `"id": 99`, `ClienteCrear` does not have that field and it does not get into `datos`. That is why the customer cannot choose their `id`. If you prefer to reject it, `model_config = ConfigDict(extra="forbid")` in the model makes it fail with "Extra inputs are not permitted", and FastAPI responds 422.
- **"To return a database object, the output model needs `from_attributes=True`."** With Pydantic on its own, yes: `ClientePublico.model_validate(cliente)` with an object of another class fails with "Input should be a valid dictionary or instance of ClientePublico", and with `from_attributes=True` it reads its attributes. But FastAPI validates the response with `from_attributes=True` on its own: that is why neither `ClientePublico` nor the `PedidoPublico` from [[proyecto-crear-pedido]] carries it.

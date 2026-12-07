---
title: Anatomy of a request and a response
summary: An HTTP message has a start line, headers, a blank line and, if needed, a body.
concepts:
  linea-inicial:
    name: start line
    aliases:
      - línea inicial
  body:
    name: body
    aliases:
      - cuerpo (body)
---

## definition

An HTTP request and response have the same shape: a **start line**, headers, a blank line and, if needed, a **body**.

The start line of a request gives the method, the path and the HTTP version; that of a response gives the version, the status code and a reason phrase that describes it. Headers are `Name: value` lines with data about the message, such as the format of the body. The body is the content: the data being sent, such as a JSON.

## analogy

A courier parcel. The label says who it goes to and what kind of shipment it is (the start line). The notes stuck on top add instructions, like "fragile" or "contains liquids" (the headers). And inside the box goes what you are sending (the body).

## problem

If a part is missing or does not tell the truth, the server cannot read the message. If you send the registration JSON without the `Content-Type: application/json` header, the store does not read it as JSON and responds 422, even though the JSON is well written.

## code:wire

### Moment 1. The request: Ana signs up

```http
POST /v1/clientes HTTP/1.1               # start line: method, path and version
Host: api.tienda.co                      # from here on, the headers: one per line
Content-Type: application/json           # the body is JSON
Accept: application/json                 # and it expects JSON back
Content-Length: 72                       # the body is 72 bytes long

{"nombre":"Ana","email":"ana@example.com","password":"clave-de-ejemplo"}
```

The blank line marks where the headers end: everything after it is the body, and `Content-Length` says how many bytes to read.

### Moment 2. The response: the same shape

```http
HTTP/1.1 201 Created                     # start line: version, code and reason phrase
Content-Type: application/json
Content-Length: 49

{"nombre":"Ana","email":"ana@example.com","id":1}
```

The body of the response carries Ana's data, with her `id` and without the password. Creating an order also responds 201, and it also says where it ended up; that is covered in [[codigos-de-estado]].

### Moment 3. The same body, without `Content-Type`: 422

```http
POST /v1/clientes HTTP/1.1
Host: api.tienda.co
Content-Length: 72                       # Content-Type is missing

{"nombre":"Ana","email":"ana@example.com","password":"clave-de-ejemplo"}

HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{"detail":[{"type":"model_attributes_type","loc":["body"],"msg":"Input should be a valid dictionary or object to extract fields from"}]}
```

FastAPI only reads the body as JSON if `Content-Type` says so. Without that header, the body reaches it as text, and a text cannot be converted into `ClienteCrear`: it responds 422 (the error is trimmed). The standard also has another code for a body in a format the server does not support, 415 *Unsupported Media Type*, but FastAPI responds 422.

## code:server

In the store, registration is this endpoint. `guardar_cliente` and `SessionDep` are covered in [[modelos-y-response-model]].

```python
# app/clientes/router.py
from fastapi import APIRouter

from app.clientes.schemas import ClienteCrear, ClientePublico
from app.clientes.service import guardar_cliente   # taken for granted: saves it with the hash
from app.deps import SessionDep                    # taken for granted: one session per request

router = APIRouter()

# 1. The method and the path come from the start line; the 201 will go in the response's.
@router.post("/v1/clientes", status_code=201, response_model=ClientePublico)
def crear_cliente(datos: ClienteCrear, session: SessionDep):   # 2. datos: the body, read as JSON
    cliente = guardar_cliente(session, datos)   # a Cliente: id, nombre, email and password_hash
    return cliente                              # 3. the response body: id, nombre and email
```

FastAPI calls `crear_cliente` when the start line is `POST /v1/clientes`. Before that, it reads the body and validates it with `ClienteCrear`; if it cannot, it responds 422 without calling the function.

## bridge:typescript

`fetch(url, { method: "POST", headers, body })` builds this message: the method and the URL go to the start line, `headers` to the headers and `body` to the body. You do not set `Host` and `Content-Length` yourself: the browser calculates them and does not let you change them. The difference that confuses most: if you pass `body: JSON.stringify(datos)` without headers, `fetch` sends `Content-Type: text/plain;charset=UTF-8`, because the body is a text, and the store responds 422, as in moment 3.

## interview

An HTTP message has a start line, headers, a blank line and an optional body. In a request, the start line carries the method, the path with its query string and the version; in a response, the version, the status code and its reason phrase. Headers are `Name: value` pairs with data about the message, such as `Content-Type`, which says the format of the body, or `Content-Length`, which says how many bytes long it is. The blank line separates the headers from the body. This way the server knows what is being asked and how to read what arrives, and the client knows whether it went well and how to read the response.

## myths

- **"A GET can also carry a body, like a POST."** The standard says the body of a GET has no defined meaning and that some servers may reject the request. What a GET needs goes in the URL and in the headers.
- **"Header names are case-sensitive."** They are not: `Content-Type` and `content-type` are the same header. In HTTP/2, moreover, they always travel in lowercase.
- **"The blank line is decoration."** It is what marks the end of the headers: whoever reads the message takes each line as a header until finding it, and what follows is the body.

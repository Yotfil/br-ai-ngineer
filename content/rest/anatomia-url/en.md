---
title: Anatomy of a URL
summary: "A URL says which resource you want and where it is: scheme, host, port, path, query string and fragment."
concepts:
  query-string:
    name: query string
    aliases: []
  parametro-de-ruta:
    name: path parameter
    aliases:
      - parámetro de ruta
  fragmento:
    name: fragment
    aliases:
      - fragmento
---

## definition

A URL says which resource you want and where it is. Its parts always go in this order: `scheme://host:port/path?query#fragment`.

The **scheme** (`https`) is the protocol; the **host** (`api.tienda.co`), the server; the **port**, the door of that server you come in through; the **path** (`/v1/productos`), the resource. The **query string** is the `key=value` pairs that come after the `?`, separated by `&`. The **fragment**, what comes after the `#`, is used only by the browser: it never travels to the server.

## analogy

A full postal address. The scheme is the delivery method (regular or registered mail), the host is the building, the port, the service window, and the path, the apartment. The query string is extra instructions ("deliver only in the morning"). The fragment is a note that you use when you arrive and that the mail carrier never reads.

## problem

Each part has its role: the path identifies the resource (`/v1/productos/42`) and the query string changes what you see of it: in the store, which page of the list; in other APIs, also filters and sorting. If you mix up the roles you end up with paths like `/v1/productos/pagina/2/tamano/10`, which cannot be combined or left half done: there is no way to ask for only the size.

## code:wire

### Moment 1. From the URL to the request: the fragment stays in the browser

```http
# The URL: https://api.tienda.co:443/v1/productos?pagina=2&tamano=10#taza
GET /v1/productos?pagina=2&tamano=10 HTTP/1.1   # path and query string; no #taza
Host: api.tienda.co                              # the host, in its header
```

The browser uses the host and the port to open the connection, and puts the host in the `Host` header. The path and the query string go in the start line. Port 443 is the one used by default with `https`, so writing it or not makes no difference. The `#taza` fragment does not leave the browser.

### Moment 2. A path parameter: the 42 is part of the path

```http
GET /v1/productos/42 HTTP/1.1                    # the 42 identifies the product
Host: api.tienda.co
```

A **path parameter** is a piece of the path that changes from one request to another: here, the product id. The query string, in contrast, adds options to a path that already identifies something: the list of products can be requested with or without `?pagina=2`.

## code:server

In the store, these two requests are handled by the two product endpoints you saw in [[rutas-y-parametros]].

```python
# app/productos/router.py
from typing import Annotated
from fastapi import APIRouter, Path

from app.productos import repository     # taken for granted: the product queries

router = APIRouter()

@router.get("/v1/productos")             # 1. ?pagina=2&tamano=10 arrives as pagina=2, tamano=10
def listar_productos(pagina: int = 1, tamano: int = 20):   # without them in the URL: 1 and 20
    return repository.listar(pagina, tamano)

@router.get("/v1/productos/{id}")        # 2. /v1/productos/42 arrives as id=42
def obtener_producto(id: Annotated[int, Path(gt=0)]):     # from the path, greater than 0
    return repository.buscar(id)                           # (without the 404 case)
```

FastAPI decides where each parameter comes from: `id` is between the braces of the path, so it is a path parameter; `pagina` and `tamano` are not, so they come from the query string, and they have a default value, so they are optional.

## bad

```http
GET /v1/productos/pagina/2/tamano/10
GET /v1/obtenerProducto?id=42
```

Pagination stuffed into the path forces you to always send both parts and in that order. And in `/v1/obtenerProducto?id=42` the product, which is the resource, goes in the query string, while the path carries a verb that the method already says.

## good

```http
GET /v1/productos?pagina=2&tamano=10
GET /v1/productos/42
```

The path names the resource, product 42 or the list of products, and the query string only changes which part of the list you see. Every option can be left out.

## bridge:typescript

In TypeScript, `new URL("https://api.tienda.co:443/v1/productos?pagina=2&tamano=10#taza")` gives you each part: `pathname` is `"/v1/productos"`, `search` is `"?pagina=2&tamano=10"` and `hash` is `"#taza"`. Its `port` is `""`, because 443 is the default port of `https`. The difference that confuses people most: `url.searchParams.get("pagina")` returns the text `"2"`, not the number 2; in FastAPI, `pagina: int` does that conversion for you.

## interview

A URL has a scheme, which is the protocol; a host, which is the server; a port, which if omitted is 80 for `http` and 443 for `https`; a path, which identifies the resource; a query string, with key-value pairs after the `?` to paginate, filter or sort; and a fragment, after the `#`, which only the browser uses and is never sent to the server. In an API, the path identifies the resource, with path parameters such as the id, and the query string changes the view of a collection. Special characters travel encoded with `%`.

## myths

- **"With HTTPS, the query string data is protected."** It travels encrypted over the network, but the full URL is kept in the browser history and in the server logs. A password or a token never goes in the query string.
- **"The fragment reaches the backend."** The standard leaves it out of the request: it is reserved for the browser. If your API needs a piece of data, it has to go in the path or in the query string.
- **"Special characters travel as they are."** They are encoded with `%` and two hexadecimal digits for each byte: a space travels as `%20`, and `café`, as `caf%C3%A9`, because the `é` takes two bytes in UTF-8.

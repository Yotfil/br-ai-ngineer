---
title: Designing a REST API
summary: Resources named with plural nouns, the action in the method, and what filters or paginates a collection in the query string.
concepts:
  paginacion:
    name: pagination
    aliases:
      - paginación
  paginacion-por-cursor:
    name: cursor pagination
    aliases:
      - paginación por cursor
      - cursor
      - offset
  versionado-de-api:
    name: API versioning
    aliases:
      - versionado de API
exercises:
  - type: verdict
    prompt: "Review this design: is each endpoint correct or does it have an error?"
    items:
      - statement: GET /v1/clientes/7
        ok: true
        why: "Correct: the collection in the plural and, after it, the id of the element you want. It is the collection and element form."
      - statement: POST /v1/crearPedido
        ok: false
        why: "Verb in the URL. The method already says the action: creating an order is a POST on the collection, POST /v1/pedidos."
      - statement: GET /v1/productos?categoria=cafe
        ok: true
        why: "Correct: filtering chooses which elements of the collection you want, so it goes in the query string; the path keeps naming the collection."
      - statement: GET /v1/pedidos/1093/eliminar
        ok: false
        why: "It has a verb in the path and uses GET to change something, when a GET should only read. The REST form is DELETE /v1/pedidos/1093."
      - statement: PATCH /v1/clientes/7
        ok: true
        why: "Correct: PATCH on a specific element of the collection changes only the fields you send."
      - statement: GET /v1/cliente/7/pedido
        ok: false
        why: "It mixes singulars with the plural convention, and a singular pedido does not say whether you want one or all of them. The orders of customer 7 would be /v1/clientes/7/pedidos."
      - statement: POST /v1/pedidos/1093/pagos
        ok: true
        why: "Correct: it creates a payment as a sub-resource of the order, and the path already says which order it belongs to. It is one of the two valid forms; the other, the one the store chose, is POST /v1/pagos with the order in the body."
      - statement: GET /v1/pedidos?page=999999
        ok: false
        why: "It works, but paginating by offset forces the database to calculate all the rows it skips, and at that depth there are a great many. With that much volume a cursor is better."
---

## definition

Designing a REST API is choosing its addresses so that whoever uses it can guess them. Each path names a **resource** with a noun, in the plural when it is a collection (`/v1/pedidos`), and the action is said by the HTTP method: creating an order is `POST /v1/pedidos`, not `POST /v1/crearPedido`.

What chooses or trims a collection goes in the query string, after the `?`. That is where **pagination** goes: returning a long collection in parts, one page at a time. And the path starts with the version, `/v1`, so the API can change someday without breaking whoever already uses it: that is **versioning** the API.

## analogy

The signs of an airport. They all follow the same pattern, "Gates B → Gate B5" (the collection and, inside it, an element), and none says "walk toward the plane": what you do is up to you (the method). The departures screen shows flights ten at a time and moves on to the next ten (pagination). And when the airport changes its signs, it leaves the old ones next to the new ones for a while (the version).

## problem

If each endpoint is named in its own way (`/v1/obtenerClientes`, `/v1/cliente/crear`), whoever uses the API cannot guess any path: they have to look them up one by one in the documentation. If a collection is returned whole, a store with thousands of products sends all of them in every request. And if an API with no version renames a field, all the clients that read it break at once.

## code:wire

### Moment 1. The store's paths: one noun per resource and the method for the action

```http
GET    /v1/productos       # the collection of products, in pages
GET    /v1/productos/42    # one product: the collection and its id
POST   /v1/pedidos         # create an order
GET    /v1/pedidos         # the orders of the customer in the token
GET    /v1/pedidos/1093    # one order
DELETE /v1/pedidos/1093    # cancel it
POST   /v1/pagos           # pay an order: creates a payment
POST   /v1/clientes        # sign up
GET    /v1/clientes/me     # your data
GET    /v1/clientes/1      # the data of customer 1, if it is you
PUT    /v1/clientes/1      # replace your data
PATCH  /v1/clientes/1      # change only some of it
POST   /v1/login           # get the token
```

Each resource has a plural noun (`productos`, `pedidos`, `pagos`, `clientes`), also when asking for one element: `/v1/clientes/1`, not `/v1/cliente/1`. The method gives the action: `GET` only reads, and that is why cancelling is `DELETE` and not a `GET` to a path with a verb ([[metodos-seguros-idempotentes]]); `PUT` replaces the whole data and `PATCH` changes only the fields you send ([[metodos-http]]). `/v1/login` is the exception: it neither reads nor creates a resource of the store, it hands out a token. Microsoft's API design guide allows paths like this for what does not fit a resource, but asks to use them sparingly.

### Moment 2. A page of products: `pagina` and `tamano` in the query string

```http
GET /v1/productos?pagina=1&tamano=2 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=60

[{"id":42,"nombre":"café","precio":38000},{"id":43,"nombre":"taza","precio":25000}]
```

`pagina` says which page you want and `tamano`, how many products each one brings; without them, the store uses page 1 and 20 products. They go in the query string because they do not name a resource: they trim the collection ([[anatomia-url]]). For the same reason, filtering (keeping the products of one category, `?categoria=cafe`) and sorting would go there; the store neither filters nor sorts, it only paginates. The response is the list, with nothing around it. `Cache-Control` is the one from [[cache-http]]: any cache can keep this page for 60 seconds.

### Moment 3. Past the last page: an empty list

```http
GET /v1/productos?pagina=3&tamano=2 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=60

[]
```

With the three products of the examples, page 2 brings the grinder and page 3 brings nothing. It is not a 404: the collection exists, that page is just empty. Since the response does not say how many pages there are, the client knows it reached the end when a page brings fewer products than it asked for.

This is **paginating by offset**: page 3 of size 2 is "skip 4 and give me 2". Other APIs call the page `page`. It has two costs. The database calculates the rows it skips all the same, so a very distant page is slow: the PostgreSQL documentation warns about this for a large `OFFSET`. And if the list goes from newest to oldest and a product arrives while you move between pages, everything shifts one place: page 2 repeats the last product of page 1.

`tamano` has no maximum in the store. It should have one, and Microsoft's API design guide recommends it against denial-of-service attacks: without it, a client that asks for a million products per page forces the server to read and send the whole table.

### Moment 4. In another API: paginating with a cursor {fuera}

```http
GET /productos?limite=2&despues=42 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json

{"datos":[{"id":43,"nombre":"taza","precio":25000},
          {"id":44,"nombre":"molinillo","precio":120000}],
 "siguiente":"44"}
```

This is not the store: it is another API with the same products. Instead of a page number, the client sends a **cursor**, a mark of where what it has already seen ended: here, the id of the last product, 42. The server answers with the ones that come after and the cursor to continue, `"siguiente":"44"`; that is why the list goes inside an object, and not on its own as in the store. The names (`limite`, `despues`, `datos`, `siguiente`) are from this example: each API chooses its own, and Stripe, for example, calls the cursor `starting_after`.

The query no longer skips rows: it asks for "the products with an id greater than 42". A new product does not shift the pages, because the cursor points to a product and not to a position. In return, you cannot jump to page 50: you can only move forward one page at a time.

## code:server

### Step 1. Sign-up, login and the two reads

In the store, the design shows in the decorators. These are the ones in `app/clientes/router.py`, in the order of the file, with the `def` line of each and `...` in place of the body.

```python
# app/clientes/router.py
@router.post("/v1/clientes", status_code=201, response_model=ClientePublico)   # create: POST to the collection
def crear_cliente(datos: ClienteCrear, session: SessionDep): ...

@router.post("/v1/login", response_model=Token)               # an action that is not a resource
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep): ...

@router.get("/v1/clientes/me", response_model=ClientePublico)    # goes before {id}: otherwise "me" would be an id
def obtener_cliente_actual(cliente: ClienteActual): ...

@router.get("/v1/clientes/{id}", response_model=ClientePublico)  # an element of the collection
def obtener_cliente(id: int, cliente: ClienteActual): ...
```

### Step 2. Replacing and modifying the same element

```python
# app/clientes/router.py (continued)
@router.put("/v1/clientes/{id}", response_model=ClientePublico)     # the same path: the method changes
def reemplazar_cliente(id: int, datos: ClienteBase, cliente: ClienteActual, session: SessionDep): ...

@router.patch("/v1/clientes/{id}", response_model=ClientePublico)   # and the input model
def actualizar_cliente(id: int, datos: ClienteActualizar, cliente: ClienteActual, session: SessionDep): ...
```

Six routes for a single resource, the customer: the collection `/v1/clientes` and each element `/v1/clientes/{id}`, and the method tells reading, replacing and modifying apart. Why `me` goes before `{id}` is in [[rutas-y-parametros]]; the bodies, in [[autenticacion-en-fastapi]] and [[metodos-http]]. The paginated list of products is seen in [[anatomia-url]] and in [[proyecto-api-completa]].

## bad

```http
GET  /v1/obtenerClientes
POST /v1/cliente/crear
GET  /v1/clientes/1/pedidos/1093/lineas/42/producto
```

Verbs in the path and singular mixed with plural: whoever uses the API cannot guess the next path. The third one chains four levels to reach a product that already has its own address, `/v1/productos/42`, and stops working if one day the way those resources relate changes.

## good

```http
POST /v1/clientes
GET  /v1/pedidos/1093
GET  /v1/productos?pagina=2&tamano=10
```

Plural nouns, the method says the action, each resource is requested by its own address and pagination goes in the query string.

## bridge:typescript

A table with page buttons ("1 2 3 … 50") needs to jump to any page: it fits paginating by page number. An infinite scroll only asks for "the next ones": it fits a cursor, and it does not repeat elements even if new ones arrive while the user scrolls down. When the API is for your own frontend, choose the pagination according to the screen that will use it.

## interview

I model the domain as resources with plural nouns, like `/v1/pedidos` and `/v1/clientes`, and let the method say the action: `POST /v1/pedidos` creates and `DELETE /v1/pedidos/1093` cancels. What filters, sorts or paginates a collection goes in the query string. I nest at most collection, element and collection; beyond that, each resource goes by its own path. To paginate I use page number and size when the table is moderate and the interface needs to jump between pages, and a cursor when there is a lot of volume or changing data, because it does not force the database to calculate the rows it skips; and I always set a maximum size. I version from day one, normally in the path, like `/v1`, and only release a new version for an incompatible change, like removing or renaming a field.

## myths

- **"Every relationship is expressed by nesting paths."** One level is enough to say whose something is: `/v1/clientes/1/pedidos` would be the orders of customer 1. More levels are costly to maintain and break if the relationship changes; Microsoft's API design guide recommends not going beyond collection, element and collection. The store does not even nest that level: `GET /v1/pedidos` already returns the orders of the customer in the token, so their id is not needed in the path.
- **"An action that is not reading, creating, modifying or deleting needs a verb in the path."** Many times the action creates something: paying an order creates a payment. It can be written as a **sub-resource** of the order, `POST /v1/pedidos/1093/pagos`, with the order in the path, or as a collection of its own, `POST /v1/pagos`, with the order in the body. Both are valid; the store chose the second. And cancelling is solved by the `DELETE` method.
- **"Versioning is changing the path with every change."** A new version is only needed for an incompatible change, one that breaks whoever already uses the API: removing or renaming a field of the response or a parameter. Adding a field to the response breaks nobody. And the version does not have to go in the path: the GitHub API, for example, receives it in a header, `X-GitHub-Api-Version`.

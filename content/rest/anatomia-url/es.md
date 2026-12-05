---
title: Anatomía de una URL
summary: "Una URL dice qué recurso quieres y dónde está: esquema, host, puerto, ruta, query string y fragmento."
concepts:
  query-string:
    name: query string
    aliases: []
  parametro-de-ruta:
    name: parámetro de ruta
    aliases:
      - path parameter
  fragmento:
    name: fragmento
    aliases:
      - fragment
---

## definition

Una URL dice qué recurso quieres y dónde está. Sus partes van siempre en este orden: `esquema://host:puerto/ruta?query#fragmento`.

El **esquema** (`https`) es el protocolo; el **host** (`api.tienda.co`), el servidor; el **puerto**, la puerta de ese servidor por la que entras; la **ruta** (`/v1/productos`), el recurso. La **query string** son los pares `clave=valor` que van después del `?`, separados por `&`. El **fragmento**, lo que va después del `#`, lo usa solo el navegador: nunca viaja al servidor.

## analogy

Una dirección postal completa. El esquema es el medio de envío (correo normal o certificado), el host es el edificio, el puerto, la ventanilla, y la ruta, el apartamento. La query string son instrucciones extra ("entregar solo por la mañana"). El fragmento es una nota que tú usas al llegar y que el cartero nunca lee.

## problem

Cada parte tiene su papel: la ruta identifica el recurso (`/v1/productos/42`) y la query string cambia lo que ves de él: en la tienda, qué página de la lista; en otras APIs, también filtros y orden. Si mezclas los papeles terminas con rutas como `/v1/productos/pagina/2/tamano/10`, que no se pueden combinar ni dejar a medias: no hay forma de pedir solo el tamaño.

## code:wire

### Momento 1. De la URL a la petición: el fragmento se queda en el navegador

```http
# La URL: https://api.tienda.co:443/v1/productos?pagina=2&tamano=10#taza
GET /v1/productos?pagina=2&tamano=10 HTTP/1.1   # ruta y query string; sin #taza
Host: api.tienda.co                              # el host, en su cabecera
```

El navegador usa el host y el puerto para abrir la conexión, y pone el host en la cabecera `Host`. La ruta y la query string van en la línea inicial. El puerto 443 es el que se usa por defecto con `https`, así que escribirlo o no da igual. El fragmento `#taza` no sale del navegador.

### Momento 2. Un parámetro de ruta: el 42 es parte de la ruta

```http
GET /v1/productos/42 HTTP/1.1                    # el 42 identifica el producto
Host: api.tienda.co
```

Un **parámetro de ruta** es un trozo de la ruta que cambia de una petición a otra: aquí, el id del producto. La query string, en cambio, añade opciones a una ruta que ya identifica algo: la lista de productos se puede pedir con o sin `?pagina=2`.

## code:server

En la tienda, estas dos peticiones las atienden los dos endpoints de productos que viste en [[rutas-y-parametros]].

```python
# app/productos/router.py
from typing import Annotated
from fastapi import APIRouter, Path

from app.productos import repository     # se da por hecho: las consultas de productos

router = APIRouter()

@router.get("/v1/productos")             # 1. ?pagina=2&tamano=10 llega como pagina=2, tamano=10
def listar_productos(pagina: int = 1, tamano: int = 20):   # sin ellos en la URL: 1 y 20
    return repository.listar(pagina, tamano)

@router.get("/v1/productos/{id}")        # 2. /v1/productos/42 llega como id=42
def obtener_producto(id: Annotated[int, Path(gt=0)]):     # de la ruta, mayor que 0
    return repository.buscar(id)                           # (sin el caso 404)
```

FastAPI decide de dónde sale cada parámetro: `id` está entre las llaves de la ruta, así que es un parámetro de ruta; `pagina` y `tamano` no lo están, así que salen de la query string, y tienen un valor por defecto, así que son opcionales.

## bad

```http
GET /v1/productos/pagina/2/tamano/10
GET /v1/obtenerProducto?id=42
```

La paginación metida en la ruta obliga a enviar las dos partes siempre y en ese orden. Y en `/v1/obtenerProducto?id=42` el producto, que es el recurso, va en la query string, mientras la ruta lleva un verbo que ya dice el método.

## good

```http
GET /v1/productos?pagina=2&tamano=10
GET /v1/productos/42
```

La ruta nombra el recurso, el producto 42 o la lista de productos, y la query string solo cambia qué parte de la lista ves. Cada opción se puede omitir.

## bridge:typescript

En TypeScript, `new URL("https://api.tienda.co:443/v1/productos?pagina=2&tamano=10#taza")` te da cada parte: `pathname` es `"/v1/productos"`, `search` es `"?pagina=2&tamano=10"` y `hash` es `"#taza"`. Su `port` es `""`, porque 443 es el puerto por defecto de `https`. La diferencia que más confunde: `url.searchParams.get("pagina")` devuelve el texto `"2"`, no el número 2; en FastAPI, `pagina: int` hace esa conversión por ti.

## interview

Una URL tiene esquema, que es el protocolo; host, que es el servidor; puerto, que si se omite es 80 para `http` y 443 para `https`; ruta, que identifica el recurso; query string, con pares clave-valor después del `?` para paginar, filtrar u ordenar; y fragmento, después del `#`, que solo usa el navegador y nunca se envía al servidor. En una API, la ruta identifica el recurso, con parámetros de ruta como el id, y la query string cambia la vista de una colección. Los caracteres especiales viajan codificados con `%`.

## myths

- **"Con HTTPS, los datos de la query string van protegidos."** Viajan cifrados por la red, pero la URL completa queda guardada en el historial del navegador y en los registros del servidor. Una contraseña o un token nunca van en la query string.
- **"El fragmento llega al backend."** El estándar lo deja fuera de la petición: está reservado para el navegador. Si tu API necesita un dato, tiene que ir en la ruta o en la query string.
- **"Los caracteres especiales viajan tal cual."** Se codifican con `%` y dos cifras hexadecimales por cada byte: un espacio viaja como `%20`, y `café`, como `caf%C3%A9`, porque la `é` ocupa dos bytes en UTF-8.

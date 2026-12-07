---
title: "Project: importing the product catalog"
short: "Project: catalog import"
summary: "The script that downloads the supplier's catalog, reads it, checks each row with Pydantic and leaves the valid products ready."
---

## context

We are going to look at the script the store uses to load the products its supplier sends: `scripts/importar_catalogo.py`. The supplier publishes its catalog in a CSV file, text with the name and the price of each product separated by commas, and the script is run from the `tienda-api/` folder every time it has to be loaded. It downloads the file, reads it, checks each row with a Pydantic model, discards the rows with a badly written price and counts the products that are ready to save. Everything is in that single file, which you will see from top to bottom.

## walkthrough

### Part 1. Downloading the supplier's file

```python
# scripts/importar_catalogo.py
import asyncio
import csv

import httpx                                     # the two from outside, installed in the project's environment
from pydantic import BaseModel, ValidationError, field_validator

URL_CATALOGO = "https://proveedor.example/catalogo.csv"

async def descargar_catalogo(url: str, ruta: str) -> None:
    async with httpx.AsyncClient() as cliente:   # closes it on exit, even if something fails
        respuesta = await cliente.get(url)       # while it arrives, the event loop is free
        respuesta.raise_for_status()             # 404 or 500: an error, instead of saving that page
    with open(ruta, "w", encoding="utf-8") as archivo:
        archivo.write(respuesta.text)            # text: the body of the response, as text
```

`descargar_catalogo` is the one from [[async-y-event-loop]]: it requests the file with `httpx` without stopping the event loop and saves it to disk with a `with` ([[context-managers]]). `URL_CATALOGO` is an example address: the `.example` domain is reserved for documentation and examples, so it does not lead anywhere real.

### Part 2. Reading the file

```python
# scripts/importar_catalogo.py (continued)
def leer_catalogo(ruta: str) -> list[dict]:
    with open(ruta, newline="", encoding="utf-8") as archivo:   # newline="": required by the csv module
        return list(csv.DictReader(archivo))   # on leaving with this return, the with closes the file
```

It is the `leer_catalogo` from [[context-managers]], unchanged: it returns one dictionary per row, with all the values as text.

### Part 3. The model of each product

```python
# scripts/importar_catalogo.py (continued)
class ProductoImportado(BaseModel):
    nombre: str
    precio: int

    @field_validator("precio", mode="before")   # receives the text, before Pydantic converts it
    @classmethod
    def precio_sin_decimales(cls, valor):
        return int(valor)       # Python's int() does not accept the dot: "25.000" raises an error
```

It is the model from [[dataclasses-y-pydantic]]: Pydantic converts the price of each row into a number, and the validator rejects a price that is not an integer written without decimals. It has no `stock`, because the supplier's file does not include it.

### Part 4. Checking each row with the model

```python
# scripts/importar_catalogo.py (continued)
def validar_filas(filas: list[dict]) -> list[ProductoImportado]:
    productos = []                         # a new list: filas is not touched
    for fila in filas:
        try:
            producto = ProductoImportado(nombre=fila["nombre"], precio=fila["precio"])
        except ValidationError:            # the model rejected the row: it is not saved
            print(f"discarded: {fila['nombre']}")
            continue                       # moves on to the next row without stopping the import
        productos.append(producto)         # a new model: the row that arrived stays the same
    return productos
```

It is the `validar_filas` from [[excepciones]], with the model instead of `int()`: if Pydantic rejects the row, it catches its `ValidationError`, discards the row and moves on to the next one. It returns a new list of models and changes neither `filas` nor its dictionaries ([[identidad-copias-mutabilidad]]).

### Part 5. The end of the file

```python
# scripts/importar_catalogo.py (end of the file)
if __name__ == "__main__":                  # when running the script, not when importing it
    asyncio.run(descargar_catalogo(URL_CATALOGO, "catalogo.csv"))   # first, the file to disk
    filas = leer_catalogo("catalogo.csv")
    productos = validar_filas(filas)
    print(f"products ready to save: {len(productos)}")
```

`asyncio.run` starts the event loop and waits for the download to finish ([[async-y-event-loop]]); the rest is the block from [[modulos-y-paquetes]], which only runs when the script is launched. It is the final version of the script you saw piece by piece in [[excepciones]], [[context-managers]] and [[modulos-y-paquetes]], which showed it with the file already downloaded and the price converted with `int()`.

### Part 6. Running it

```bash
# in the terminal, in the tienda-api/ folder
uv run python scripts/importar_catalogo.py
# discarded: taza
# products ready to save: 1
```

`uv run` runs it with the Python and the libraries of the project's environment, where `httpx` and Pydantic are ([[entornos-y-dependencias]]). With the supplier's two-row file, `café,38000` and `taza,25.000`, the model rejects the `taza` row and one product is left.

---
title: "Proyecto: importar el catálogo de productos"
short: "Proyecto: importar catálogo"
summary: "El script que descarga el catálogo del proveedor, lo lee, revisa cada fila con Pydantic y deja listos los productos que valen."
---

## context

Vamos a ver el script con el que la tienda carga los productos que le envía su proveedor: `scripts/importar_catalogo.py`. El proveedor publica su catálogo en un archivo CSV, texto con el nombre y el precio de cada producto separados por comas, y el script se ejecuta desde la carpeta `tienda-api/` cada vez que hay que cargarlo. Descarga el archivo, lo lee, revisa cada fila con un modelo de Pydantic, descarta las que traen el precio mal escrito y cuenta los productos que quedan listos para guardar. Todo está en ese único archivo, que verás de arriba abajo.

## walkthrough

### Parte 1. Descargar el archivo del proveedor

```python
# scripts/importar_catalogo.py
import asyncio
import csv

import httpx                                     # las dos de fuera, instaladas en el entorno del proyecto
from pydantic import BaseModel, ValidationError, field_validator

URL_CATALOGO = "https://proveedor.example/catalogo.csv"

async def descargar_catalogo(url: str, ruta: str) -> None:
    async with httpx.AsyncClient() as cliente:   # lo cierra al salir, aunque algo falle
        respuesta = await cliente.get(url)       # mientras llega, el event loop queda libre
        respuesta.raise_for_status()             # 404 o 500: error, en vez de guardar esa página
    with open(ruta, "w", encoding="utf-8") as archivo:
        archivo.write(respuesta.text)            # text: el cuerpo de la respuesta, como texto
```

`descargar_catalogo` es la de [[async-y-event-loop]]: pide el archivo con `httpx` sin parar el event loop y lo guarda en disco con un `with` ([[context-managers]]). `URL_CATALOGO` es una dirección de ejemplo: el dominio `.example` está reservado para documentación y ejemplos, así que no lleva a ningún sitio real.

### Parte 2. Leer el archivo

```python
# scripts/importar_catalogo.py (sigue)
def leer_catalogo(ruta: str) -> list[dict]:
    with open(ruta, newline="", encoding="utf-8") as archivo:   # newline="": lo pide el módulo csv
        return list(csv.DictReader(archivo))   # al salir con este return, el with cierra el archivo
```

Es la `leer_catalogo` de [[context-managers]], sin cambios: devuelve un diccionario por fila, con todos los valores como texto.

### Parte 3. El modelo de cada producto

```python
# scripts/importar_catalogo.py (sigue)
class ProductoImportado(BaseModel):
    nombre: str
    precio: int

    @field_validator("precio", mode="before")   # recibe el texto, antes de que Pydantic lo convierta
    @classmethod
    def precio_sin_decimales(cls, valor):
        return int(valor)       # el int() de Python no acepta el punto: "25.000" da error
```

Es el modelo de [[dataclasses-y-pydantic]]: Pydantic convierte el precio de cada fila en un número, y el validador descarta el precio que no es un entero escrito sin decimales. No tiene `stock`, porque el archivo del proveedor no lo trae.

### Parte 4. Revisar cada fila con el modelo

```python
# scripts/importar_catalogo.py (sigue)
def validar_filas(filas: list[dict]) -> list[ProductoImportado]:
    productos = []                         # una lista nueva: filas no se toca
    for fila in filas:
        try:
            producto = ProductoImportado(nombre=fila["nombre"], precio=fila["precio"])
        except ValidationError:            # el modelo rechazó la fila: no se guarda
            print(f"descartada: {fila['nombre']}")
            continue                       # sigue con la fila siguiente, sin detener la importación
        productos.append(producto)         # un modelo nuevo: la fila que llegó queda igual
    return productos
```

Es la `validar_filas` de [[excepciones]], con el modelo en lugar de `int()`: si Pydantic rechaza la fila, atrapa su `ValidationError`, la descarta y sigue con la siguiente. Devuelve una lista nueva de modelos y no cambia `filas` ni sus diccionarios ([[identidad-copias-mutabilidad]]).

### Parte 5. El final del archivo

```python
# scripts/importar_catalogo.py (el final del archivo)
if __name__ == "__main__":                  # al ejecutar el script, no al importarlo
    asyncio.run(descargar_catalogo(URL_CATALOGO, "catalogo.csv"))   # primero, el archivo a disco
    filas = leer_catalogo("catalogo.csv")
    productos = validar_filas(filas)
    print(f"productos listos para guardar: {len(productos)}")
```

`asyncio.run` arranca el event loop y espera a que termine la descarga ([[async-y-event-loop]]); lo demás es el bloque de [[modulos-y-paquetes]], que solo se ejecuta al lanzar el script. Es la última versión del script que fuiste viendo por piezas en [[excepciones]], [[context-managers]] y [[modulos-y-paquetes]], que lo mostraban con el archivo ya descargado y el precio convertido con `int()`.

### Parte 6. Ejecutarlo

```bash
# en la terminal, en la carpeta tienda-api/
uv run python scripts/importar_catalogo.py
# descartada: taza
# productos listos para guardar: 1
```

`uv run` lo ejecuta con el Python y las librerías del entorno del proyecto, donde están `httpx` y Pydantic ([[entornos-y-dependencias]]). Con el archivo de dos filas del proveedor, `café,38000` y `taza,25.000`, el modelo rechaza la taza y queda un producto.

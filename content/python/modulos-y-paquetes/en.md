---
title: Modules, packages and imports
short: Modules and packages
summary: A module is a .py file, and a package, a folder of modules. import uses what they define; __name__ says if a file is run or imported.
concepts:
  modulo:
    name: module
    aliases:
      - módulo
  paquete:
    name: package
    aliases:
      - paquete
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: When does the code inside `if __name__ == "__main__":` run?
        options:
          - Always
          - When the file is run directly, not when it's imported
          - Only in production
          - When it's imported for the first time
        answer: 1
        why: "When a module is imported, its `__name__` is the module's name, so the condition is false and the block does not run, not even the first time. `__name__` is only `\"__main__\"` in the file you run directly."
---

## definition

A **module** is a `.py` file: what you define in it (functions, variables, classes) can be used from another file with `import`. A **package** is a folder that groups modules, and it lets you write paths like `app.pedidos.service`: the package `app`, its subpackage `pedidos` and the module `service.py`.

That is how a project's code is split into small files, each with its own topic, instead of a single one with thousands of lines.

## analogy

A recipe binder. Each sheet is a module (a file with functions), each divider is a package (it groups the sheets on the same topic) and `import` is taking a recipe out to use it in your kitchen. `app.pedidos.service` is like saying "divider `app`, section `pedidos`, sheet `service`".

## problem

Without modules, all the store's code would live in one huge file, and two functions with the same name would clash. Misused, it gives surprises: if you name your file `json.py`, `import json` brings your file instead of Python's module.

## code:example

### Step 1. A file is a module, and `import` brings it in

`import precios` looks for the file `precios.py`, runs its code and lets you use what it defined with the prefix `precios.`.

```python
# precios.py
CAFE = 38000

def total(cantidad, precio):
    return cantidad * precio
```

```python
# tienda.py
import precios                            # finds precios.py in the same folder and runs it

print(precios.total(2, precios.CAFE))     # what is in precios.py is used with the prefix "precios."
```

It runs in the terminal, from the folder of the two files:

```bash
python3 tienda.py
# 76000
```

### Step 2. `from ... import` brings only some names

`from precios import CAFE, total` brings those two names, and you use them without a prefix. The name `precios` is not defined.

```python
# tienda.py
from precios import CAFE, total

print(total(2, CAFE))
```

```bash
python3 tienda.py
# 76000
```

### Step 3. A package is a folder of modules

A folder with an `__init__.py` file is a package. That file can be empty: it only has to exist.

```bash
mkdir catalogo                    # the package's folder
touch catalogo/__init__.py        # creates the file, empty
mv precios.py catalogo/           # the module from step 1 now goes inside
```

Dotted names say where each module is: `catalogo.precios` is the file `precios.py` in the folder `catalogo`.

```python
# tienda.py
from catalogo.precios import CAFE, total

print(total(2, CAFE))
```

```bash
python3 tienda.py
# 76000
```

### Step 4. `__name__` says whether the file is run or imported

Every module has a variable `__name__` with its name. If the file is imported, it is the module's name; if you run it directly, it is `"__main__"`.

```python
# catalogo/precios.py
CAFE = 38000

def total(cantidad, precio):
    return cantidad * precio

print(f"__name__ is {__name__}")        # a new line, at the end
```

```bash
python3 catalogo/precios.py             # run directly
# __name__ is __main__
python3 -c "import catalogo.precios"    # -c runs the code between quotes: here, an import
# __name__ is catalogo.precios
```

### Step 5. `if __name__ == "__main__":` runs only when the file is run

With that condition, a module works for both things: it can be imported without anything happening and, run directly, it does its job.

```python
# catalogo/precios.py
CAFE = 38000

def total(cantidad, precio):
    return cantidad * precio

if __name__ == "__main__":      # false when another file imports it
    print(total(3, CAFE))       # a quick test, only when it is run
```

```bash
python3 catalogo/precios.py
# 114000
python3 tienda.py               # imports catalogo.precios: the test does not run
# 76000
```

### Step 6. In the project: the script that imports the catalog

```python
# scripts/importar_catalogo.py (end of the file)
if __name__ == "__main__":                  # when running the script, not when importing it
    filas = leer_catalogo("catalogo.csv")   # taken for granted: the supplier's file, already downloaded
    productos = validar_filas(filas)
    print(f"products ready to save: {len(productos)}")
```

`leer_catalogo` and `validar_filas` are the functions from [[context-managers]] and [[excepciones]], defined higher up in the same file. The script runs from the `tienda-api/` folder every time the supplier's file arrives. With the two-row file from [[context-managers]], the taza's row is discarded:

```bash
python3 scripts/importar_catalogo.py
# discarded: taza
# products ready to save: 1
```

If a test imports the file to test `validar_filas`, that block does not run: the catalog is not loaded.

## bad

```python
# tienda.py
from precios import *         # brings everything precios.py defines, without saying what
from descuentos import *      # and everything in descuentos.py, which also defines total()
```

The second import covers the first one's `total` without warning, and `total(2, CAFE)` calls the one from `descuentos`. Whoever reads `tienda.py` cannot know which file each name comes from.

## good

```python
# tienda.py
from precios import CAFE, total   # each name says which module it comes from
import descuentos                 # its names are used with its prefix: descuentos.total()
```

Each name says where it comes from, and both `total` coexist: `total` is the one from `precios`, and `descuentos.total`, the other.

## bridge:typescript

`from precios import total` looks like TypeScript's `import { total } from "./precios"`. The difference that confuses most: in TypeScript you can only import what the file marks with `export`; in Python there is no `export`, and any name defined at the top level of the module can be imported. Also, Python does not look for the file by a path like `"./precios"`, but by module name, starting from the folder of the script you run.

## interview

A module is a `.py` file and a package is a folder of modules, with an `__init__.py` that can be empty. With `import modulo` I use its names with a prefix, and with `from modulo import nombre` I bring in individual names; I avoid `import *`, because it hides where each name comes from. Python runs a module's code only the first time it is imported. And `if __name__ == "__main__":` separates what should run when the file is run from what is defined to be imported, as in the store's script that imports the catalog.

## myths

- **"I can name my file `json.py` or `csv.py` with no problem."** Python looks for modules first in the folder of the script you run, before its standard library. `import json` brings your file, and `json.dumps(...)` fails with `AttributeError: module 'json' has no attribute 'dumps'`, because your file does not have it.
- **"`from precios import CAFE` does not run `precios.py`: it only brings `CAFE`."** It runs the whole file, just like `import precios`; the difference is which names are available afterwards. If `precios.py` prints something when it loads, it prints it with `from` too.
- **"Every `import` runs the module again."** Only the first time it is imported while the program runs. The following `import`s reuse the already loaded module: if you change `precios.py` with the program open, you will not see the change until you start it again.
- **"If two modules import each other, Python goes into a loop."** There is no loop: the second `import` receives the first module half loaded, with whatever it has defined up to that moment. If it asks it with `from ... import` for a name that does not exist yet, Python stops with an `ImportError`, and inside a package the message says `most likely due to a circular import`: it is a *circular import*. With `import modulo`, using its names with the prefix inside the functions, it does not fail, because the name is looked up when the function is called, when both have already finished loading.

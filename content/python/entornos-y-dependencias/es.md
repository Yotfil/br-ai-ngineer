---
title: Entornos virtuales y dependencias con uv
short: Entornos y uv
summary: Un entorno virtual aísla el Python y las librerías de cada proyecto. uv lo crea, instala las dependencias y fija sus versiones en uv.lock.
concepts:
  entorno-virtual:
    name: entorno virtual
    aliases:
      - virtual environment
      - venv
      - virtualenv
  uv:
    name: uv
    aliases: []
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué archivo cumple el papel de `package-lock.json` con uv?
        options:
          - pyproject.toml
          - requirements.txt
          - uv.lock
          - .python-version
        answer: 2
        why: "Los dos guardan la versión exacta de cada librería que se instala, también de las que necesitan tus dependencias, para que otra máquina instale lo mismo. `pyproject.toml` se parece más a `package.json`: dice qué necesita el proyecto, no qué versión exacta quedó instalada."
---

## definition

Un **entorno virtual** es una carpeta, normalmente `.venv`, con su propio Python y sus propias librerías, solo para un proyecto. Así dos proyectos pueden usar versiones distintas de la misma librería sin pisarse. **uv** es una herramienta que crea ese entorno, instala las dependencias (las librerías que el proyecto necesita) y las anota en dos archivos: `pyproject.toml` y `uv.lock`.

## analogy

Cada proyecto con su propia caja de herramientas (el entorno virtual), en lugar de una caja común para todo el taller (el Python del sistema). La lista de la caja (`pyproject.toml`) dice qué herramientas necesitas, y el inventario (`uv.lock`) dice la marca y el modelo exactos de cada una, para que otro taller arme una caja idéntica. uv es el encargado que arma la caja a partir del inventario.

## problem

Sin entorno virtual, todo se instala en el mismo Python: si un proyecto necesita una versión de una librería y otro necesita otra, uno de los dos se rompe. Y sin un archivo que fije las versiones, quien instala el proyecto un mes después puede recibir versiones más nuevas, y lo que funcionaba en tu máquina puede fallar en la suya.

## code:example

### Paso 1. Crear un entorno virtual y activarlo

`python3 -m venv .venv` crea el entorno en la carpeta `.venv`. Activarlo cambia, solo en esa terminal, qué Python se usa: desde ahí, `python` y `pip` son los de `.venv`.

```bash
python3 -m venv .venv          # crea .venv, con su propio Python
source .venv/bin/activate      # en macOS y Linux; en Windows: .venv\Scripts\activate
```

### Paso 2. Instalar con pip y anotar las versiones

Con el entorno activado, `pip install` instala dentro de `.venv` sin que se lo digas. Para que otra persona tenga las mismas librerías, se anotan en un archivo `requirements.txt`: `pip freeze` escribe las instaladas, una por línea, con su versión exacta (`nombre==versión`), y `pip install -r` las instala.

```bash
pip install fastapi                  # dentro de .venv, no en el Python del sistema
pip freeze > requirements.txt        # guarda en el archivo la lista de lo instalado
pip install -r requirements.txt      # en otra máquina, con su entorno: instala esa lista
```

### Paso 3. uv crea el proyecto

uv hace lo mismo con menos pasos. `uv init` crea la carpeta del proyecto con un `pyproject.toml`, el archivo que declara su nombre, la versión de Python que necesita y sus dependencias, y un `.python-version`, con la versión de Python que el proyecto usa por defecto. Crea además otros archivos que este tema no usa: un `README.md`, un [[gitignore]], un repositorio de Git en `.git` y una carpeta `src/` con el paquete del proyecto.

```bash
uv init tienda-api       # crea la carpeta, con pyproject.toml y .python-version
cd tienda-api
```

### Paso 4. `uv add` instala una dependencia y la anota

`uv add` añade la dependencia a `pyproject.toml` y, además, actualiza `uv.lock` y el entorno de `.venv`. `uv.lock` guarda la versión exacta de cada librería que se instala en el entorno, también de las que necesita FastAPI. No se edita a mano: lo escribe uv.

```bash
uv add fastapi           # pyproject.toml, uv.lock y .venv quedan al día de una vez
```

### Paso 5. Otra máquina: `uv sync` y `uv run`

Quien clona el proyecto no instala nada a mano: `uv sync` crea `.venv` e instala en él las versiones de `uv.lock`. Y `uv run` ejecuta un comando dentro del entorno sin activarlo; antes deja `uv.lock` y `.venv` al día con `pyproject.toml`.

```bash
uv sync                                       # .venv con las versiones de uv.lock
uv run python scripts/importar_catalogo.py    # con el Python de .venv, sin activar nada
```

El segundo comando ejecuta el script de la tienda que viste en [[modulos-y-paquetes]]. Este tema no tiene paso "En el proyecto": trata de herramientas, no de código de la tienda.

## bad

```bash
pip install fastapi      # sin entorno activado, y sin anotarlo en ningún archivo
```

Funciona en tu máquina, pero el proyecto no dice que necesita FastAPI ni qué versión. Quien lo clone y lo ejecute verá `ModuleNotFoundError: No module named 'fastapi'`.

## good

```bash
uv add fastapi           # se instala en .venv y queda anotado en pyproject.toml y uv.lock
```

La dependencia queda escrita: quien clone el proyecto ejecuta `uv sync` y tiene las mismas versiones que tú.

## bridge:typescript

`pyproject.toml` es el `package.json` de Python; `uv.lock` cumple el papel de `package-lock.json`, que fija el árbol exacto de dependencias; y `.venv` se parece a `node_modules`. La diferencia que más confunde: Node busca `node_modules` solo, empezando por la carpeta del archivo y subiendo por las carpetas de arriba. Python no busca `.venv`: lo usa si activas el entorno o si ejecutas con `uv run`. Además, `.venv` guarda también su propio Python, no solo las librerías.

## interview

Un entorno virtual es una carpeta, normalmente `.venv`, con su propio Python y sus propias librerías, para que las dependencias de un proyecto no choquen con las de otro ni con el sistema. Hoy uso uv: `uv add` instala una dependencia y la anota en `pyproject.toml`, y `uv.lock` fija la versión exacta de todo lo instalado, como el `package-lock.json` de npm. `uv.lock` va al repositorio y `.venv` no: quien clona el proyecto ejecuta `uv sync` y tiene las mismas versiones. Y con `uv run` ejecuto los comandos dentro del entorno sin activarlo.

## myths

- **"Si instalo una librería con `pip install`, el proyecto ya sabe que la necesita."** `pip install` la instala, pero no la escribe en ningún archivo del proyecto. Hasta que generas `requirements.txt` con `pip freeze`, o la añades con `uv add`, quien clone el proyecto no sabe que hace falta.
- **"`.venv` se sube al repositorio, así los demás no tienen que instalar nada."** La documentación de Python dice que un entorno virtual no se sube a Git ni se copia a otra carpeta o máquina: se vuelve a crear. Lo que se sube es `pyproject.toml` y `uv.lock`, y cada persona crea su `.venv` con `uv sync`.
- **"Con uv también hay que activar el entorno antes de cada comando."** `uv run` ejecuta el comando dentro del entorno del proyecto sin activarlo, y antes comprueba que esté al día con `uv.lock`. Solo hace falta activarlo si quieres ejecutar comandos sin `uv run`.

---
title: "Cómo guarda Git la información: blobs, trees, commits y hashes"
short: Blobs, trees y commits
summary: "Git guarda objetos que se llaman por el hash de su contenido: blobs, trees y commits. Cada commit es una foto completa del proyecto."
concepts:
  blob:
    name: blob
    aliases: []
  tree:
    name: tree
    aliases:
      - árbol
  hash-de-git:
    name: hash de un objeto
    aliases:
      - object hash
      - SHA-1
      - SHA-256
      - direccionado por contenido
      - content-addressed
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué guarda un objeto tree?
        options:
          - El contenido de un archivo
          - Los nombres de sus archivos y subcarpetas, cada uno con el hash de su blob o de su tree
          - La diferencia con el commit anterior
          - La lista de ramas
        answer: 1
        why: "El tree es una carpeta: guarda los nombres, y el contenido de cada archivo vive en su blob. Las diferencias entre dos commits no se guardan en ningún objeto: se calculan al comparar sus dos fotos."
  - type: classify
    prompt: ¿Blob, tree o commit?
    categories:
      - Blob
      - Tree
      - Commit
    items:
      - text: Las dos líneas de `.gitignore`, `.venv/` y `.env`, y nada más.
        category: Blob
        why: "Es el contenido de un archivo, sin su nombre ni su carpeta: eso es un blob."
      - text: La carpeta `app`, con `__init__.py` y las subcarpetas `core` y `pedidos`.
        category: Tree
        why: "Una carpeta es un tree: una línea por archivo o subcarpeta, cada una con el hash de su blob o de su tree."
      - text: "El mensaje `feat(core): decorador registrar`, con su autor y el hash de su padre."
        category: Commit
        why: "El mensaje, el autor y el padre son lo que añade un commit encima del tree raíz del proyecto."
      - text: El nombre `.gitignore` junto al hash de su contenido.
        category: Tree
        why: "El blob no guarda el nombre del archivo: el nombre está en el tree de su carpeta, en la línea que apunta al blob."
---

## definition

Git guarda lo que confirmas como **objetos** dentro de la carpeta `.git`, y llama a cada uno por el **hash** de su contenido: un código de 40 caracteres que calcula a partir de sus bytes y que es siempre el mismo para el mismo contenido. Hay cuatro tipos de objeto:

- **blob**: el contenido de un archivo, sin su nombre.
- **tree**: una carpeta. Lista los nombres de sus archivos y subcarpetas, cada uno con el hash de su blob o de su tree.
- **commit**: una versión del proyecto. Apunta al tree de la carpeta raíz y al commit anterior (su padre), con el autor, la fecha y el mensaje.
- **tag anotado**: un nombre fijo para un commit, con su propio autor y mensaje. Se explica en un tema posterior de la pista ([[tags-y-versiones]]).

## analogy

Es como un álbum de fotos completas del proyecto en el que cada recorte se guarda una sola vez: si alguien sale idéntico en dos fotos, las dos usan el mismo recorte (un blob que no cambió se reutiliza). Cada foto lleva una huella calculada con todo lo que contiene, incluida la huella de la foto anterior (el hash de un commit incluye el de su padre): si cambias un detalle de una foto vieja, cambian las huellas de esa foto y de todas las que vienen después.

## problem

Este modelo explica casi todo lo demás de Git. Como el contenido de un commit incluye el hash de su padre, cambiar un commit antiguo da un hash nuevo a ese commit y a todos los que lo siguen: eso es reescribir la historia, y se explica en un tema posterior de la pista ([[reescribir-historia]]). Y como el nombre de cada objeto sale de su contenido, si un byte se corrompe el hash deja de coincidir y Git lo detecta.

## code:example

### Paso 1. Un commit es un objeto con nombre propio

Este tema solo mira dentro de la carpeta `.git`: no cambia nada. Estás en `main`, en E, el commit del decorador `registrar` que hizo Diego; el anterior es B, el que creó `calcular_total`.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

`git cat-file` enseña un objeto: con `-t`, de qué tipo es, y con `-p`, lo que tiene dentro. `HEAD` es el commit en el que estás; se explica en el tema siguiente ([[ramas-y-head]]).

```bash
git cat-file -t HEAD   # qué tipo de objeto es
```

```text
commit
```

```bash
git cat-file -p HEAD   # qué tiene dentro
```

```text
tree bde3b19c0da2a3badeeb5b95b409d0af3090dd12
parent 328b2d19c68bcad553b7ee55c9b7f5d84682e7fe
author Diego <diego@example.com> 1791194400 +0000
committer Diego <diego@example.com> 1791194400 +0000

feat(core): decorador registrar
```

Un commit es un texto corto. `tree` es el hash de la carpeta raíz del proyecto en esta versión, y `parent`, el hash de su padre, B. `author` es quien escribió el cambio y `committer`, quien lo guardó en el repositorio (aquí, los dos son Diego), con la fecha en segundos contados desde 1970 y la zona horaria. Debajo va el mensaje, `feat(core): decorador registrar`.

### Paso 2. El tree es una carpeta

Para ver el tree se le pasa su hash a `git cat-file -p`. Bastan los primeros caracteres, siempre que ningún otro objeto empiece igual.

```bash
git cat-file -p bde3b19   # el tree del commit E
```

```text
100644 blob 055b8c02094e3efbb4d7afd655ff0a30b797abdc	.gitignore
040000 tree aaa5ec59a3277fda717e1216db21e310994bf695	app
```

Una línea por cada cosa que hay en la carpeta raíz: `.gitignore` es un blob, un archivo, y `app` es otro tree, una subcarpeta. Delante va el modo, que dice si es un archivo normal (`100644`) o una carpeta (`040000`), y detrás, el nombre: el nombre de un archivo vive en el tree, no en el blob.

### Paso 3. El blob es el contenido de un archivo, sin nombre

```bash
git cat-file -p 055b8c0   # el blob de .gitignore
```

```text
.venv/
.env
```

Son las dos líneas de `.gitignore`, `.venv/` y `.env`, y nada más: ni el nombre del archivo ni su carpeta. Esos datos los guarda el tree del paso 2.

### Paso 4. El nombre de cada objeto es el hash de su contenido

`git hash-object` calcula el hash que tendría el contenido de un archivo, sin guardar nada.

```bash
git hash-object .gitignore
```

```text
055b8c02094e3efbb4d7afd655ff0a30b797abdc
```

Es el mismo hash que el tree del paso 2 tiene para `.gitignore`: el nombre de un objeto sale de su contenido, no de cuándo ni de dónde se guardó. Git lo calcula con SHA-1; un repositorio nuevo puede usar SHA-256 si se crea con `git init --object-format=sha256`, pero de momento no puede intercambiar commits con uno de SHA-1.

Por eso dos archivos con el mismo contenido son un solo objeto. `git ls-tree -r` lista todos los archivos de un commit con el blob de cada uno (`-r` entra en las subcarpetas, y `--abbrev` acorta los hashes):

```bash
git ls-tree -r --abbrev HEAD
```

```text
100644 blob 055b8c0	.gitignore
100644 blob e69de29	app/__init__.py
100644 blob e69de29	app/core/__init__.py
100644 blob c40a868	app/core/registro.py
100644 blob e69de29	app/pedidos/__init__.py
100644 blob 968dfcd	app/pedidos/service.py
```

Los tres `__init__.py` están vacíos: tienen el mismo contenido y el mismo blob, `e69de29`, y Git lo guarda una sola vez.

### Paso 5. Lo que no cambió se reutiliza

Cada commit es una foto completa del proyecto, pero lo que no cambió no se copia: el tree nuevo apunta a los mismos objetos que el anterior. `328b2d1:app` es la carpeta `app` tal como estaba en B: el hash de B y, tras los dos puntos, la ruta.

```bash
git cat-file -p 328b2d1:app   # la carpeta app en B
```

```text
100644 blob e69de29bb2d1d6434b8b29ae775ad8c2e48c5391	__init__.py
040000 tree 221443980d85dd269c2be6935cb64e135093d2fe	pedidos
```

```bash
git cat-file -p HEAD:app      # la carpeta app en E
```

```text
100644 blob e69de29bb2d1d6434b8b29ae775ad8c2e48c5391	__init__.py
040000 tree 0b34f5692264b464e566d45c58ac4516b31d3f03	core
040000 tree 221443980d85dd269c2be6935cb64e135093d2fe	pedidos
```

E añadió la carpeta `core`, así que `app` cambió y tiene un tree nuevo. Pero `pedidos`, que E no tocó, tiene en los dos el mismo tree, `2214439`: el commit E lo reutiliza, con todos sus archivos dentro.

## interview

Git es un almacén de objetos que se llaman por el hash de su contenido. Un blob guarda el contenido de un archivo; un tree, una carpeta, con los nombres que apuntan a blobs y a otros trees; y un commit apunta al tree raíz y a su padre, con autor, fecha y mensaje. Por eso un commit es una foto completa del proyecto: si un archivo no cambió, el tree nuevo reutiliza el mismo blob y no se duplica nada. Como el hash de un commit incluye el de su padre, cambiar un commit antiguo cambia el hash de todos los siguientes, y eso es reescribir la historia. Y si un byte se corrompe, el hash deja de coincidir y Git lo detecta.

## myths

- **"Git guarda las diferencias entre una versión y la siguiente."** Guarda fotos completas: cada commit apunta a un tree con todo el proyecto, y la diferencia que ves con `git diff` se calcula al comparar dos fotos. Para ahorrar espacio, Git empaqueta a veces los objetos en un solo archivo, el *packfile*, donde puede guardar un objeto como la diferencia con otro parecido. Es una forma de comprimir: el modelo sigue siendo de fotos.
- **"Un commit pertenece a una rama."** El commit no sabe nada de ramas: en el paso 1 solo tiene su tree, su padre, el autor y el mensaje. Una rama es otra cosa, que apunta al commit desde fuera; se explica en el tema siguiente ([[ramas-y-head]]).
- **"Git apunta cuándo cambias el nombre de un archivo."** No lo guarda en ninguna parte: el tree nuevo tiene otro nombre que apunta al mismo blob. Git lo deduce después, al comparar dos commits, porque encuentra el mismo contenido, o uno muy parecido, con otro nombre.

## team

- Explicar este modelo a quien llega al equipo: un commit con otro hash es, para los demás, un commit distinto. Así se entiende por qué cambiar commits que ya están en una rama compartida da problemas, con el rebase ([[rebase]]) o con un push forzado; los dos se explican en temas posteriores de la pista ([[force-with-lease]]).
- Cuidado con los archivos binarios pesados, como imágenes o datos: cada versión es un blob entero, y quien copia el repositorio descarga todas. Para eso existe Git LFS, que guarda esos archivos fuera de Git; se explica en un tema posterior de la pista ([[git-lfs]]).

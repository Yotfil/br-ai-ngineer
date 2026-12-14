---
title: "Monorepo, submódulos y repositorios grandes"
short: Repositorios grandes
summary: "Varios proyectos en un repositorio o uno por proyecto, submódulos, Git LFS para archivos pesados y clones que traen menos."
concepts:
  monorepo:
    name: monorepo
    aliases:
      - multirepo
  submodulo:
    name: submódulo
    aliases:
      - submodule
      - git submodule
  git-lfs:
    name: Git LFS
    aliases:
      - large file storage
  clon-superficial:
    name: clon superficial
    aliases:
      - shallow clone
      - --depth
      - partial clone
      - sparse-checkout
exercises:
  - type: classify
    prompt: ¿Monorepo, submódulo, Git LFS o clon superficial?
    categories:
      - Monorepo
      - Submódulo
      - Git LFS
      - Clon superficial
    items:
      - text: Un cambio en una librería compartida y en los dos servicios que la usan tiene que revisarse e integrarse a la vez.
        category: Monorepo
        why: "Con los tres proyectos en el mismo repositorio, el cambio es un solo commit y un solo pull request que los toca a la vez."
      - text: Tu repositorio necesita una versión fija del código de otro repositorio, en una carpeta propia.
        category: Submódulo
        why: "Un submódulo es justo eso: una carpeta que apunta a un commit concreto de otro repositorio."
      - text: El repositorio tiene vídeos y diseños de cientos de megas que cambian a menudo.
        category: Git LFS
        why: "Git LFS guarda esos archivos aparte y deja en el repositorio solo un puntero de texto, así que clonar no descarga todas sus versiones."
      - text: La verificación automática solo necesita el último commit para ejecutar las pruebas.
        category: Clon superficial
        why: "`git clone --depth 1` trae solo el último commit: basta para ejecutar las pruebas y se descarga mucho menos."
---

## definition

Cuatro ideas para cuando un repositorio crece o se reparte:

- **Monorepo:** varios proyectos en un solo repositorio, frente a **multirepo**, un repositorio por proyecto.
- **Submódulo** (*submodule*): una carpeta de tu repositorio que apunta a un commit concreto de otro repositorio.
- **Git LFS** (*Large File Storage*): una extensión de Git que cambia los archivos pesados por un puntero de texto y guarda su contenido aparte, en el servidor.
- **Clon superficial** (*shallow clone*): un clon que trae solo los últimos commits, no toda la historia.

## analogy

Un monorepo es una sola biblioteca con secciones (los proyectos); un multirepo, una biblioteca por barrio. Un submódulo es una ficha en el estante que dice "ver el tomo 3, edición de marzo, en la otra biblioteca" (un commit concreto de otro repositorio). Git LFS es guardar los mapas gigantes (los archivos pesados) en un almacén y dejar en el estante una ficha con su ubicación (el puntero). Y un clon superficial es llevarte solo el último tomo de una colección, no todos.

## problem

Cuando hay varios proyectos que comparten código, hay que decidir si viven juntos o separados, y cada opción tiene su costo. Y cuando un repositorio pesa mucho, por su historia o por archivos grandes, clonarlo se vuelve lento: Git, por defecto, descarga todo, cada versión de cada archivo. La tienda no tiene estos problemas: es un solo repositorio pequeño. Pero en un equipo con varios servicios, o en la verificación automática, que clona el repositorio en cada cambio, aparecen pronto.

## code:example

### Paso 1. Un clon normal trae toda la historia; uno superficial, solo lo último

`git clone --depth 1` pide solo el último commit. Lo pruebas con el remoto de la tienda, que está en la carpeta de al lado. Primero con su ruta, como en los demás temas:

```bash
cd ..
git clone --depth 1 tienda-api.git copia
```

```text
Cloning into 'copia'...
warning: --depth is ignored in local clones; use file:// instead.
done.
```

El aviso dice que `--depth` no se aplica a un clon desde una carpeta de tu máquina: Git copia todo. Para que se aplique, el remoto se nombra como una dirección, con `file://` y la ruta completa (`$PWD` es la carpeta en la que estás):

```bash
git clone --depth 1 "file://$PWD/tienda-api.git" superficial
```

```text
Cloning into 'superficial'...
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (7/7), done.
remote: Total 9 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
Receiving objects: 100% (9/9), done.
```

```bash
cd superficial
git log --oneline
```

```text
f2e6e9b (grafted, HEAD -> main, origin/main, origin/HEAD) feat(core): decorador registrar
```

Un solo commit, E, marcado como `grafted`: para Git, la historia empieza ahí. Eso se nota en todo lo que mira hacia atrás. `git blame` atribuye a E las líneas que se escribieron en B:

```bash
git blame -L 1,3 --date=short app/pedidos/service.py
```

```text
^f2e6e9b (Diego 2026-10-05 1) from app.pedidos.models import LineaPedido
^f2e6e9b (Diego 2026-10-05 2)
^f2e6e9b (Diego 2026-10-05 3) def calcular_total(lineas: list[LineaPedido]) -> int:
```

El `^` delante del hash marca el commit donde empieza lo que se descargó: Git no sabe qué hubo antes, así que pone ahí a Diego, que no escribió esas líneas. El clon normal, `copia`, sí tiene los tres commits de `main`:

```bash
cd ../copia
git log --oneline
```

```text
f2e6e9b (HEAD -> main, origin/main, origin/HEAD) feat(core): decorador registrar
328b2d1 feat(pedidos): calcular el total
bce4b0e chore: estructura inicial de la tienda
```

### Paso 2. En otro repositorio: monorepo o multirepo {fuera}

La tienda es un solo proyecto en un solo repositorio. Una empresa con varios servicios puede tenerlos todos en uno, un monorepo:

```text
plataforma/
├── servicios/
│   ├── pagos/
│   └── envios/
└── librerias/
    └── comun/
```

Un cambio en `librerias/comun` y en los dos servicios que la usan es un solo commit y un solo pull request, y se revisa a la vez. A cambio, el repositorio crece y necesita herramientas que construyan y prueben solo lo que cada cambio afecta. Con un repositorio por proyecto, un multirepo, cada equipo va a su ritmo, pero `comun` se publica con número de versión y cada servicio decide cuándo actualizarse: hay que coordinar versiones. Monorepo no es lo mismo que monolito: los servicios del dibujo se despliegan por separado; solo comparten repositorio.

### Paso 3. En otro repositorio: un submódulo es un puntero a un commit de otro repositorio {fuera}

Si `comun` vive en su propio repositorio, otro repositorio puede incluirlo como submódulo: una carpeta que apunta a un commit concreto de `comun`. La dirección es de ejemplo:

```bash sin-ejecutar
# añade comun en librerias/comun, fijado en su commit actual
git submodule add https://example.com/equipo/comun.git librerias/comun
# quien clona necesita --recurse-submodules para traerlo
git clone --recurse-submodules https://example.com/equipo/plataforma.git
# si ya clonaste sin él
git submodule update --init --recursive
```

El repositorio principal guarda en qué commit está `comun`, no su contenido. Si `comun` avanza, el principal sigue en el commit que tenía hasta que alguien lo mueve (`git submodule update --remote`) y confirma el cambio. Eso suele confundir: es fácil olvidar `--recurse-submodules` o trabajar con una versión vieja sin darse cuenta. Por eso, cuando se puede, se prefiere un paquete con número de versión.

### Paso 4. En otro repositorio: Git LFS para archivos pesados {fuera}

Git guarda cada versión de cada archivo ([[objetos-de-git]]), y un clon las descarga todas: con vídeos o diseños pesados que cambian a menudo, el repositorio crece sin parar. Git LFS es una extensión que se instala aparte. Cambia esos archivos por un puntero de texto, guarda su contenido en el servidor y solo descarga la versión de cada archivo que sacas a tu directorio de trabajo:

```bash sin-ejecutar
git lfs install                # una vez por máquina
git lfs track "*.psd"          # escribe la regla en .gitattributes
git add .gitattributes         # la regla se versiona como cualquier archivo
```

Conviene hacerlo desde el principio: un archivo pesado que ya está en la historia sigue en ella aunque después se pase a LFS.

### Paso 5. En otro repositorio: traer menos {fuera}

Además del clon superficial, hay dos formas de descargar menos de un repositorio grande. El **clon parcial** (`git clone --filter=blob:none`) trae toda la historia, pero no el contenido de los archivos de cada versión, que Git descarga cuando lo necesita. Y **`sparse-checkout`** deja en tu directorio de trabajo solo algunas carpetas, por ejemplo `git sparse-checkout set servicios/pagos`.

```bash sin-ejecutar
git clone --filter=blob:none https://example.com/equipo/plataforma.git
git sparse-checkout set servicios/pagos   # solo esta carpeta en el disco
```

## interview

Un monorepo pone varios proyectos en un repositorio: facilita cambios que tocan varios a la vez y compartir código, si hay herramientas que construyan y prueben solo lo afectado. Un multirepo da independencia, pero obliga a coordinar versiones. Monorepo no es monolito: los servicios se pueden desplegar por separado. Un submódulo fija un commit de otro repositorio y hay que actualizarlo a mano, así que suele dar problemas y prefiero paquetes con versión. Para repositorios grandes, Git LFS para los archivos pesados, que cambia por punteros, y en la verificación automática, clones superficiales o parciales.

## myths

- **"Monorepo es lo mismo que monolito."** Un monorepo puede tener muchos servicios que se despliegan por separado, como `pagos` y `envios` en el paso 2: solo comparten repositorio.
- **"Un submódulo se actualiza solo."** El repositorio principal guarda un commit fijo del otro: si el otro avanza, el principal sigue en el suyo hasta que alguien lo mueve y lo confirma.
- **"Un clon superficial sirve igual para todo."** No trae la historia, así que lo que mira hacia atrás se queda corto: en el paso 1, `git log` solo ve un commit y `git blame` atribuye a Diego líneas que escribió otra persona. `git bisect` tampoco tiene commits más antiguos que probar.

## team

- Submódulos, solo si no hay alternativa; si se puede, un paquete con número de versión.
- Los archivos pesados, en Git LFS desde el principio, antes de que lleguen a la historia.
- En la verificación automática, clones superficiales: clona en cada cambio y no necesita la historia.
- Varias aplicaciones que comparten librerías suelen ir mejor en un monorepo, con una herramienta que construya y pruebe solo lo afectado.

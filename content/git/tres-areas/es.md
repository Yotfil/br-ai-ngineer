---
title: "Las tres áreas: working directory, staging e historial"
short: Las tres áreas
summary: "Un cambio pasa por tres lugares: tus archivos, el staging y el repositorio. git add y git commit lo llevan de uno al siguiente."
concepts:
  working-directory:
    name: working directory
    aliases:
      - directorio de trabajo
      - working tree
  staging:
    name: staging
    aliases:
      - staging area
      - index de Git
      - área de preparación
      - git add
  commit:
    name: commit
    aliases:
      - confirmación
      - git commit
      - commit atómico
      - atomic commit
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Añadiste `app/pedidos/service.py` al staging por error y quieres conservar tus cambios en el disco. ¿Qué comando usas?
        options:
          - "`git restore app/pedidos/service.py`"
          - "`git restore --staged app/pedidos/service.py`"
          - "`git diff --staged app/pedidos/service.py`"
          - "`git add -p app/pedidos/service.py`"
        answer: 1
        why: "`--staged` saca el archivo del staging y no toca el disco. Sin `--staged`, `git restore` no saca nada del staging: copia al disco la versión del staging, y lo que editaste después del `add` se pierde. `git diff --staged` solo muestra el cambio, y `git add -p` añadiría más."
      - q: ¿Qué compara `git diff --staged`?
        options:
          - El working directory con el staging
          - El staging con el último commit
          - El working directory con el último commit
          - La rama `main` con la rama `descuento`
        answer: 1
        why: "Muestra lo que entraría en el commit si lo hicieras ahora: lo que ya añadiste con `git add`. Sin `--staged`, `git diff` compara el disco con el staging, es decir, lo que editaste y todavía no añadiste."
---

## definition

Git guarda la historia de un proyecto en **commits**: versiones guardadas de todos sus archivos, cada una con su autor, su fecha y un mensaje que dice qué cambió. Antes de llegar a un commit, un cambio pasa por tres lugares: el **working directory** (tus archivos en el disco, los que editas), el **staging** (también llamado *index*: la versión propuesta del próximo commit) y el **repositorio** (la carpeta oculta `.git`, con los commits ya hechos). `git add` copia un archivo del working directory al staging, y `git commit` convierte el staging en un commit nuevo.

## analogy

Es como una mudanza: tu habitación (el working directory) es donde desordenas, y la caja abierta en la puerta (el staging) es donde eliges con cuidado qué va en el próximo viaje. Cuando la cierras, le pones una etiqueta y sale en el camión (`git commit`), ese viaje queda apuntado en el registro de la mudanza (un commit en el repositorio). Puedes tener media habitación revuelta y despachar solo una caja bien armada.

## problem

El staging te deja hacer commits **atómicos**: un commit por cada cambio lógico, que se revisa y se deshace sin tocar los demás. Si siempre añades todo con `git add .` (el punto es la carpeta actual: entra todo lo que cambió en ella), un mismo commit mezcla un arreglo, una mejora y el `print` que dejaste para depurar, y después no puedes deshacer uno sin deshacer los otros.

## code:example

### Paso 1. Git ve tus archivos en tres lugares

Los ejemplos de la pista ocurren en una copia reducida del repositorio de la tienda, `tienda-api`: quien teclea eres tú, como Carla, y tu compañero es Diego. Acabas de editar dos archivos: en `app/pedidos/service.py` le pusiste a `calcular_total` el decorador `registrar` ([[decoradores]]), y en `.gitignore`, la lista de lo que Git no debe mirar, añadiste `__pycache__/`, la carpeta donde Python guarda cada módulo ya compilado para cargarlo más rápido. `.gitignore` se explica en un tema posterior de la pista ([[gitignore]]).

```bash
git status -s     # -s: una línea por archivo
```

```text
 M .gitignore
 M app/pedidos/service.py
```

Cada línea tiene dos columnas de letras: la izquierda habla del staging y la derecha, del working directory. La `M` (de *modified*, modificado) está a la derecha: los dos archivos cambiaron en el disco, y ninguno de esos cambios está todavía en el staging.

### Paso 2. git add copia un archivo al staging

`git add` copia un archivo del working directory al staging: es decir «esto va en el próximo commit».

```bash
git add app/pedidos/service.py
git status -s
```

```text
 M .gitignore
M  app/pedidos/service.py
```

La `M` de `service.py` pasó a la columna izquierda: el staging ya tiene esa versión. La de `.gitignore` sigue a la derecha, porque no la añadiste.

### Paso 3. Qué compara cada git diff

`git diff` muestra lo que cambió, y con `--stat` lo resume en una línea por archivo, con cuántas líneas añade (`+`) o quita (`-`). Sin más opciones compara el working directory con el staging: lo que editaste y todavía no añadiste.

```bash
git diff --stat
```

```text
 .gitignore | 1 +
 1 file changed, 1 insertion(+)
```

Con `--staged`, compara el staging con el último commit: lo que entraría si hicieras commit ahora.

```bash
git diff --staged --stat
```

```text
 app/pedidos/service.py | 2 ++
 1 file changed, 2 insertions(+)
```

### Paso 4. git commit convierte el staging en un commit

En los dibujos de la pista cada letra es un commit, del más antiguo, a la izquierda, al más nuevo. A, B y E son los de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`, que escribió Diego. C y D, los que añaden el descuento de los pedidos grandes, están en otra rama (*branch*), `descuento`: una línea de trabajo aparte. `← HEAD` marca la rama en la que estás; las ramas y HEAD se explican en un tema posterior de la pista ([[ramas-y-head]]).

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

```bash
git commit -m "feat(pedidos): registrar cada cálculo del total"
```

```text
[main 394cf07] feat(pedidos): registrar cada cálculo del total
 1 file changed, 2 insertions(+)
```

El commit nuevo, G, lleva lo que había en el staging, y `main` avanzó hasta él. El mensaje sigue el formato del equipo de la tienda, [[conventional-commits]]: el tipo de cambio (`feat`, una funcionalidad nueva) y, entre paréntesis, la parte de la tienda que toca. Se explica en un tema posterior de la pista.

```text grafo
      C---D       descuento
     /
A---B---E---G     main ← HEAD
```

```bash
git status -s
```

```text
 M .gitignore
```

`.gitignore` sigue pendiente: lo que no pasó por el staging no entra en el commit.

### Paso 5. git add copia el archivo tal como está en ese momento

Ahora añades `.gitignore`, como hiciste con `service.py`:

```bash
git add .gitignore
git status -s
```

```text
M  .gitignore
```

Después vuelves a abrir `.gitignore` y le añades un comentario encima de la línea nueva:

```bash
git status -s
```

```text
MM .gitignore
```

Dos `M`: la de la izquierda dice que el staging tiene una versión distinta del último commit, y la de la derecha, que el disco tiene otra, distinta de la del staging. Un commit ahora llevaría la versión del `add`, sin el comentario; para que lo lleve, hay que volver a hacer `git add`.

### Paso 6. Si te pasa: hice add de un archivo que no debía

`git restore --staged` saca un archivo del staging y deja el disco como está.

```bash
git restore --staged .gitignore
git status -s
```

```text
 M .gitignore
```

La `M` volvió a la derecha, y el comentario sigue en el disco. Cuidado con olvidar `--staged`: `git restore .gitignore` a secas no saca nada del staging, sino que copia al disco la versión del staging, y lo que editaste después del `add` se pierde.

### Avanzado. git add -p elige trozos de un archivo

Con `-p` (de *patch*), `git add` te enseña uno por uno los trozos que cambiaron en un archivo, y te pregunta si añades cada uno al staging. Así, dos cambios sin relación en el mismo archivo pueden ir en dos commits.

```bash sin-ejecutar
git add -p app/pedidos/service.py   # y: lo añade; n: lo deja fuera
```

## bad

```bash
git add .                  # todo lo que cambió, sin mirarlo
git commit -m "cambios"
```

```text
[main c07ecff] cambios
 2 files changed, 3 insertions(+)
```

Entran los dos archivos sin que los mires: el decorador y la línea de `.gitignore` quedan en un mismo commit, y su mensaje no dice qué cambió. Después no se puede deshacer uno sin el otro.

## good

```bash
git status -s              # primero, qué cambió
```

```text
 M .gitignore
 M app/pedidos/service.py
```

```bash
git add app/pedidos/service.py
git diff --staged --stat   # lo que va a entrar en el commit
```

```text
 app/pedidos/service.py | 2 ++
 1 file changed, 2 insertions(+)
```

```bash
git commit -m "feat(pedidos): registrar cada cálculo del total"
```

```text
[main 4c5e75e] feat(pedidos): registrar cada cálculo del total
 1 file changed, 2 insertions(+)
```

Miras qué cambió, añades solo el decorador, revisas lo que va a entrar y escribes un mensaje que dice ese único cambio. `.gitignore` queda para su propio commit.

## interview

Git tiene tres áreas. El working directory son los archivos que edito; el staging, o index, es la versión propuesta del próximo commit; y el repositorio guarda los commits. `git add` copia al staging el contenido que el archivo tiene en ese momento, y `git commit` convierte el staging en un commit y avanza la rama. El staging existe para decidir exactamente qué entra en cada commit, incluso trozo a trozo con `git add -p`. Así hago commits atómicos: un cambio lógico por commit, fácil de revisar y de deshacer.

## myths

- **"`git add` sirve para que Git empiece a seguir un archivo, y basta con hacerlo una vez."** Cada `git add` copia el contenido que el archivo tiene en ese momento. Si lo editas después, el staging conserva la versión anterior y el commit lleva esa (el `MM` del paso 5): hay que repetir el `add` después de cada edición.
- **"El staging es una lista de los archivos modificados."** Es una foto completa de lo que tendrá el próximo commit: todos los archivos del último commit, con los cambios que añadiste encima. `git ls-files`, que lista lo que hay en el staging, muestra los seis archivos del repositorio aunque solo hayas añadido uno.
- **"`git commit` guarda lo que hay en mi carpeta."** Guarda lo que hay en el staging. Lo que cambiaste en el disco y no añadiste no entra: en el paso 4, `.gitignore` siguió pendiente después del commit.

## team

- Un commit por cambio lógico, revisado con `git diff --staged` antes de hacerlo: así cada commit se revisa y se deshace solo.
- Enseñar `git add -p` a quien llega al equipo: deja partir en varios commits los cambios de un mismo archivo.
- Un hook que impida hacer commit de archivos con claves o contraseñas, aunque alguien haga `git add .`. Un hook es un programa que Git ejecuta solo en un momento concreto, como antes de cada commit; se explica en un tema posterior de la pista ([[hook]]).

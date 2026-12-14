---
title: "Qué es una rama: un puntero. HEAD y detached HEAD"
short: Ramas y HEAD
summary: "Una rama es un archivo con el hash de un commit, y HEAD dice en qué rama estás. Si HEAD apunta a un commit sin rama, es un detached HEAD."
concepts:
  rama:
    name: rama
    aliases:
      - branch
      - git branch
      - git switch
      - puntero
  head:
    name: HEAD
    aliases: []
  detached-head:
    name: detached HEAD
    aliases:
      - HEAD separado
  commit-huerfano:
    name: commit huérfano
    aliases:
      - orphaned commit
      - commit inalcanzable
      - dangling commit
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Borras con `git branch -D` una rama que tiene dos commits que no están en ninguna otra. ¿Qué pasa con esos dos commits?
        options:
          - Se borran al momento, junto con la rama
          - Siguen en el repositorio, sin ninguna rama que llegue a ellos
          - Pasan a la rama en la que estás
          - Nada, porque Git se niega a borrar la rama
        answer: 1
        why: "Borrar una rama borra solo el nombre, el puntero. Los commits quedan huérfanos y Git los guarda un tiempo: con el hash que da la salida de `-D` se les vuelve a poner una rama. Quien se negaría es `-d`, no `-D`."
  - type: verdict
    prompt: "Detached HEAD: ¿cada afirmación es correcta o tiene un error?"
    items:
      - statement: Estar en detached HEAD es un error que hay que arreglar cuanto antes.
        ok: false
        why: "Es un estado normal para mirar cómo era el proyecto en un commit. Solo hay riesgo si haces commits ahí y te vas sin darles una rama."
      - statement: En detached HEAD, HEAD apunta directamente a un commit y no a una rama.
        ok: true
        why: "Correcto: el archivo `.git/HEAD` guarda el hash de un commit, en lugar de `ref:` y el nombre de una rama."
      - statement: Si haces un commit en detached HEAD y después cambias a `main`, ese commit queda sin ninguna rama que llegue a él.
        ok: true
        why: "Correcto: ninguna rama avanzó con él, así que solo lo encuentras con su hash. Git avisa al cambiar de rama y te da el hash."
      - statement: Si `main` apunta al mismo commit que HEAD, un commit hecho en detached HEAD hace avanzar `main`.
        ok: false
        why: "Una rama solo avanza si HEAD apunta a ella. En detached HEAD, HEAD apunta al commit, no a `main`, aunque estén en el mismo sitio: `main` no se mueve."
---

## definition

Una **rama** (*branch*) es un nombre que apunta a un commit. Git la guarda como un archivo con el hash de ese commit, y cuando haces un commit estando en ella, avanza sola hasta el commit nuevo. **HEAD** dice dónde estás: normalmente apunta a una rama, y esa es la que avanza. Si apunta directamente a un commit, sin rama, estás en **detached HEAD** (HEAD separado).

## analogy

Una rama es un separador de libro: crearlo o moverlo no copia ninguna página (crear una rama no copia archivos). HEAD es tu dedo, que normalmente está sobre un separador que avanza contigo cuando escribes (la rama en la que estás). En detached HEAD tu dedo está sobre una página sin separador: si escribes páginas nuevas y te vas, nada marca dónde quedaron (commits sin rama).

## problem

Como una rama es solo un nombre que apunta a un commit, crearla es instantáneo y no gasta espacio: por eso se usa una rama por tarea. Saber que HEAD es otro puntero explica `HEAD~1` y por qué los commits que haces en detached HEAD no quedan en ninguna rama: si te vas sin darles un nombre, nada los marca.

## code:example

### Paso 1. Una rama es un archivo con un hash

En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`. C y D, los que añaden el descuento de los pedidos grandes, están en la rama `descuento`.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

Git guarda cada rama como un archivo pequeño dentro de `.git/refs/heads/`. Su contenido es el hash completo del commit al que apunta; `cat` muestra un archivo en la terminal.

```bash
cat .git/refs/heads/descuento
```

```text
f671a8a0da02e6b9fa8c50a1a54f80da88d67e1b
```

Es el hash de D, el último commit de `descuento`. Git a veces junta las ramas en un solo archivo, `.git/packed-refs`, para ahorrar espacio, así que lo seguro es preguntarle a Git: `git rev-parse` da el hash al que apunta un nombre, y `--short` lo abrevia.

```bash
git rev-parse --short descuento
```

```text
f671a8a
```

### Paso 2. HEAD dice dónde estás

HEAD es otro archivo de `.git`. No guarda un hash, sino el nombre de una rama:

```bash
cat .git/HEAD
```

```text
ref: refs/heads/main
```

Estás en `main`. Por eso, cuando haces un commit, avanza `main`: Git mira a qué rama apunta HEAD y mueve esa.

### Paso 3. Crear una rama no copia nada

`git switch` cambia de rama, y con `-c` (de *create*) crea antes la rama nueva en el commit en el que estás. Existe desde Git 2.23; antes se hacía con `git checkout -b`, que hace lo mismo.

```bash
git switch -c registro-en-total
```

```text
Switched to a new branch 'registro-en-total'
```

La rama nueva apunta a E, como `main`: no se copió ningún archivo, solo se escribió un hash en un archivo nuevo. HEAD apunta ahora a `registro-en-total`.

```text grafo
      C---D   descuento
     /
A---B---E     main
              registro-en-total ← HEAD
```

Ahora le pones a `calcular_total` el decorador `registrar`, como en [[tres-areas]], y haces el commit:

```bash
git add app/pedidos/service.py
git commit -m "feat(pedidos): registrar cada cálculo del total"
```

```text
[registro-en-total 394cf07] feat(pedidos): registrar cada cálculo del total
 1 file changed, 2 insertions(+)
```

La salida empieza con el nombre de la rama en la que quedó el commit nuevo, G. Avanzó `registro-en-total`, la rama a la que apunta HEAD; `main` sigue en E.

```text grafo
      C---D    descuento
     /
A---B---E      main
         \
          G  registro-en-total ← HEAD
```

### Paso 4. Detached HEAD: mirar un commit sin rama

`HEAD~1` es el commit anterior a HEAD, su primer padre, y `HEAD~2`, el anterior a ese. Un [[merge-commit]], el commit que une dos ramas, tiene dos padres, y `HEAD^2` es el segundo; se explica en un tema posterior de la pista. `--detach` lleva HEAD a un commit sin pasar por ninguna rama:

```bash
git switch --detach HEAD~1
```

```text
HEAD is now at f2e6e9b feat(core): decorador registrar
```

HEAD apunta ahora directamente a E, el padre de G. En el dibujo va sin flecha, separado por una coma: `main` también está en E, pero HEAD no está en `main`, y un commit que hicieras ahora no movería ninguna rama.

```text grafo
      C---D    descuento
     /
A---B---E      main, HEAD
         \
          G  registro-en-total
```

```bash
cat .git/HEAD
```

```text
f2e6e9b9c27523428699c2b8356e1897f17cbeac
```

Ya no dice `ref:` y el nombre de una rama, sino el hash de E. Así se mira cómo era el proyecto en un commit, y es un estado normal. Para salir, vuelves a una rama:

```bash
git switch main
```

```text
Switched to branch 'main'
```

### Paso 5. Renombrar y borrar una rama

El equipo de la tienda pone delante del nombre de cada rama el tipo de cambio, como `feat/`. `git branch -m` renombra una rama, y `git branch -d` la borra:

```bash
git branch -m registro-en-total feat/registro-en-total
git branch -d feat/registro-en-total
```

```text
error: the branch 'feat/registro-en-total' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feat/registro-en-total'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

`-d` solo borra una rama si sus commits ya están integrados, aquí en la rama en la que estás, y G no está en `main`: Git se niega y dice cómo forzarlo. Con `-D` la borra igual:

```bash
git branch -D feat/registro-en-total
```

```text
Deleted branch feat/registro-en-total (was 394cf07).
```

Se borró el nombre, no el commit. Ninguna rama llega ya a G, así que el dibujo no lo muestra, pero sigue en el repositorio, y la salida da su hash:

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

```bash
git cat-file -t 394cf07   # el commit G sigue ahí
```

```text
commit
```

Un commit al que no llega ninguna rama es un **commit huérfano**. Git lo guarda un tiempo y después lo borra al limpiar el repositorio. Mientras tanto se recupera con su hash o con el reflog, el registro de por dónde pasó HEAD, que se explica en un tema posterior de la pista ([[reflog]]).

### Paso 6. Si te pasa: hice commits en detached HEAD y me cambié de rama

Este paso parte de una copia del repositorio tal como estaba al empezar el tema. Con `git switch --detach HEAD~1` llevaste HEAD a B, cambiaste `calcular_total` para que sume sin crear la lista, como en [[generadores]], e hiciste el commit: H, que no está en ninguna rama.

```text grafo
      C---D   descuento
     /
A---B---E     main
     \
      H       HEAD
```

Después te cambias a `main`, y Git avisa:

```bash
git switch main
```

```text
Warning: you are leaving 1 commit behind, not connected to
any of your branches:

  6d80a86 refactor(pedidos): sumar sin crear la lista

If you want to keep it by creating a new branch, this may be a good time
to do so with:

 git branch <new-branch-name> 6d80a86

Switched to branch 'main'
```

El aviso dice que dejas atrás un commit que no está en ninguna rama, da su hash y su mensaje, y propone crearle una. Ninguna rama llega a H, así que el dibujo ya no lo muestra:

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

Con el hash del aviso le das una rama, y H vuelve a tener un nombre:

```bash
git branch rescate 6d80a86
```

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
     \
      H       rescate
```

Si el aviso ya no está a la vista, el hash se busca en el reflog, que se explica en un tema posterior de la pista ([[reflog]]).

## bad

```bash
git add app/pedidos/service.py   # estás en detached HEAD, en B
git commit -m "refactor(pedidos): sumar sin crear la lista"
```

```text
[detached HEAD 6d80a86] refactor(pedidos): sumar sin crear la lista
 1 file changed, 1 insertion(+), 2 deletions(-)
```

Haces el commit en detached HEAD y sigues como si nada. La salida dice `detached HEAD` donde suele ir el nombre de la rama: el commit no está en ninguna, y en cuanto cambies de rama quedará sin nada que lo marque (el paso 6).

## good

```bash
git add app/pedidos/service.py   # estás en detached HEAD, en B
git commit -m "refactor(pedidos): sumar sin crear la lista"
```

```text
[detached HEAD 6d80a86] refactor(pedidos): sumar sin crear la lista
 1 file changed, 1 insertion(+), 2 deletions(-)
```

```bash
git switch -c suma-sin-lista     # antes de irte, una rama para el commit
```

```text
Switched to a new branch 'suma-sin-lista'
```

Antes de irte le das una rama al commit: `suma-sin-lista` apunta a él, y ya puedes cambiar a `main` sin perder nada.

## interview

Una rama es un puntero móvil a un commit: un archivo con un hash, así que crearla es instantáneo y no copia nada. HEAD indica dónde estoy: normalmente apunta a una rama, y por eso esa rama es la que avanza cuando hago un commit. `HEAD~1` es el primer padre de HEAD. Si muevo HEAD a un commit con `git switch --detach`, apunta directamente al commit: es un detached HEAD, un estado normal para mirar. Si hago commits ahí y me voy sin crear una rama, quedan huérfanos; los recupero con el hash que da el aviso de Git. Y borrar una rama borra el puntero, no los commits.

## myths

- **"Crear una rama es costoso, así que conviene tener pocas."** Crear una rama es escribir un hash en un archivo (el paso 1), sin copiar nada. Lo que cuesta es dejar que viva mucho tiempo: cuanto más se separa de `main`, más difícil es juntarlas.
- **"Borrar una rama borra sus commits."** Borra el puntero. En el paso 5, después de `git branch -D`, `git cat-file` sigue encontrando G: el commit queda huérfano y se recupera un tiempo con su hash.
- **"Detached HEAD es un error."** Es un estado normal para mirar cómo era el proyecto en un commit (el paso 4). Solo es un riesgo si haces commits ahí y te vas sin darles una rama (el paso 6).

## team

- Nombres de rama con el tipo de cambio y el asunto, como `feat/registro-en-total` o `fix/…`: se filtran y se automatizan fácilmente.
- Ramas de vida corta: una rama que vive muchos días se separa cada vez más de `main`, y juntarlas cuesta más.
- Borrar cada rama en cuanto se integra. Con la opción `fetch.prune` activada, Git quita por su cuenta las copias locales de las ramas que ya se borraron en el repositorio compartido del equipo, que se explica en un tema posterior de la pista ([[remotos]]).

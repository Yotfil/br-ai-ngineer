---
title: "Merge: fast-forward y merge de tres vías"
short: Merge
summary: "git merge integra otra rama en la tuya: si no se separaron, solo mueve la rama; si se separaron, crea un merge commit con dos padres."
concepts:
  fast-forward:
    name: fast-forward
    aliases:
      - avance rápido
      - --ff-only
      - --no-ff
  merge-commit:
    name: merge commit
    aliases:
      - commit de merge
      - merge de tres vías
      - three-way merge
  merge-base:
    name: base común
    aliases:
      - merge base
      - merge-base
      - ancestro común
      - common ancestor
exercises:
  - type: choice
    prompt: ¿Cómo queda el grafo?
    items:
      - q: Estás en `main` y ejecutas `git merge --no-edit descuento`. ¿Cómo queda `main`?
        code: |2
                C---D   descuento
               /
          A---B---E     main ← HEAD
        lang: text
        options:
          - A---B---E---M, y M tiene dos padres, E y D
          - A---B---C---D, con main y descuento en D
          - A---B---E, porque Git se niega a integrar ramas separadas
          - A---B---E---M, y M tiene un solo padre, E
        answer: 0
        why: "Las ramas se separaron en B: `main` tiene E y `descuento` tiene C y D, así que no puede ser un fast-forward. Git combina las dos puntas con la base común y crea M, un merge commit con dos padres. Solo se negaría con `--ff-only`."
      - q: Estás en `main` y ejecutas `git merge descuento`. ¿Cómo queda?
        code: |
          A---B         main ← HEAD
               \
                C---D   descuento
        lang: text
        options:
          - Un merge commit nuevo, M, con dos padres, B y D
          - A---B---C---D, con main y descuento en D
          - Git se niega, porque las ramas se separaron
          - Nada cambia, porque main ya tiene esos commits
        answer: 1
        why: "`main` no avanzó desde B, así que es ancestro de `descuento`: no hay nada que combinar. Git hace un fast-forward y solo mueve `main` hasta D, sin crear ningún commit. Con `--no-ff` habría creado un merge commit."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Un fast-forward ocurre cuando…
        options:
          - Las dos ramas no tienen conflictos
          - La rama en la que estás es ancestro de la que integras
          - Usas --no-ff
          - La otra rama tiene un solo commit
        answer: 1
        why: "Si tu rama es ancestro de la otra, no se separaron: basta con mover tu rama hasta la punta de la otra. Que no haya conflictos no basta, y `--no-ff` hace justo lo contrario: crea el merge commit aunque pudiera ser un fast-forward."
---

## definition

`git merge` integra en la rama en la que estás los commits de otra rama. Si tu rama no avanzó desde que salió la otra, Git solo la mueve hasta la punta de la otra (su último commit): es un **fast-forward**, y no crea ningún commit. Si las dos avanzaron por separado, hace un **merge de tres vías**: compara la **base común** (el último commit que tienen las dos) con las dos puntas, combina los cambios y crea un **merge commit**, un commit con dos padres (los dos commits de los que viene).

## analogy

Si tu compañero solo añadió páginas al final del cuaderno y tú no tocaste nada, basta con mover el separador hasta la última página (el fast-forward). Si los dos escribieron en copias distintas a partir de la página 10, alguien se sienta con la página 10 original y las dos versiones (la base común y las dos puntas), las combina y deja una nota: «aquí se unieron estas dos copias» (el merge commit).

## problem

El merge de tres vías es lo que le permite a Git saber quién cambió qué: si una línea cambió en un solo lado respecto de la base común, gana ese lado sin preguntar, y solo se detiene si los dos cambiaron la misma zona. Además, el merge no cambia ningún commit que ya existía: es seguro en las ramas que comparte el equipo, y su costo es una historia con más bifurcaciones.

## code:example

### Paso 1. Dos ramas que se separaron

Una rama (*branch*) es un nombre que apunta a un commit y avanza sola con cada commit que haces en ella; HEAD marca la rama en la que estás ([[ramas-y-head]]). En el dibujo, cada letra es un commit, del más antiguo, a la izquierda, al más nuevo. `main` tiene A, B y E: la estructura inicial, `calcular_total` y el decorador `registrar`, que hizo Diego. `descuento` salió de B y tiene C y D, los dos commits que añaden el descuento de los pedidos grandes.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

`git log --oneline --graph --all` muestra lo mismo desde Git: un commit por línea, del más nuevo, arriba, al más antiguo, con su hash ([[hash-de-git]]: su identificador, aquí abreviado a siete caracteres) y su mensaje; entre paréntesis, las ramas que apuntan a él.

```bash
git log --oneline --graph --all
```

```text
* f2e6e9b (HEAD -> main) feat(core): decorador registrar
| * f671a8a (descuento) feat(pedidos): descuento desde 100000
| * c43326f feat(pedidos): crear_descuento
|/
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

Las dos ramas comparten A y B, y después se separaron. B es su base común (*merge base*): el último commit que tienen las dos. `git merge-base` la encuentra y da su hash completo, que empieza como el de B en la salida de arriba.

```bash
git merge-base main descuento
```

```text
328b2d19c68bcad553b7ee55c9b7f5d84682e7fe
```

### Paso 2. El merge de tres vías crea un commit con dos padres

Como las dos ramas avanzaron, Git compara tres versiones: la base común, B, y las dos puntas, E y D. Lo que cambió en un solo lado respecto de la base entra sin preguntar: E añadió `registro.py` y D cambió `service.py`. `--no-edit` acepta el mensaje que Git propone para el commit nuevo; sin él, Git abre un editor para que puedas cambiarlo.

```bash
git merge --no-edit descuento
```

```text
Merge made by the 'ort' strategy.
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

`ort` es el método que Git usa por defecto para combinar dos ramas. Debajo, lo que cambió en `main`: lo que trajeron C y D a `service.py`. El commit nuevo, M, es un merge commit: tiene dos padres (los commits de los que viene), E y D.

```text grafo
      C---D       descuento
     /     \
A---B---E---M     main ← HEAD
```

Si los dos lados hubieran cambiado la misma zona de un archivo, Git se habría detenido con un **conflicto**, para que decidas tú cómo combinarlos; se explica, con su ejemplo, en un tema posterior de la pista ([[conflictos]]). Mientras un merge está detenido así, `git merge --abort` lo cancela y deja todo como estaba antes de empezar.

### Paso 3. M tiene dos padres

Sin `--all`, `git log --graph` muestra solo la historia de la rama en la que estás. Ahí se ven las dos líneas que se juntan en M:

```bash
git log --oneline --graph
```

```text
*   a1ec846 (HEAD -> main) Merge branch 'descuento'
|\
| * f671a8a (descuento) feat(pedidos): descuento desde 100000
| * c43326f feat(pedidos): crear_descuento
* | f2e6e9b feat(core): decorador registrar
|/
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

El primer padre de M es E, el commit en el que estaba `main`; el segundo es D, la punta de `descuento`. Con `--first-parent`, `git log` sigue solo el primer padre de cada merge: lee `main` como una lista de lo que se fue integrando, sin los commits de dentro de cada rama.

```bash
git log --oneline --first-parent
```

```text
a1ec846 (HEAD -> main) Merge branch 'descuento'
f2e6e9b feat(core): decorador registrar
328b2d1 feat(pedidos): calcular el total
bce4b0e chore: estructura inicial de la tienda
```

### Paso 4. Fast-forward: si main no avanzó, Git solo mueve la rama

Antes de este paso creaste desde `main` una rama nueva, `registro-en-total`, hiciste en ella un commit, G, que pone el decorador `registrar` sobre `calcular_total`, y volviste a `main`. Desde entonces `main` no ha avanzado: sigue en M, y M es un **ancestro** de G, porque se llega a M siguiendo los padres de G.

```text grafo
      C---D         descuento
     /     \
A---B---E---M       main ← HEAD
             \
              G     registro-en-total
```

```bash
git merge registro-en-total
```

```text
Updating a1ec846..75389ee
Fast-forward
 app/pedidos/service.py | 2 ++
 1 file changed, 2 insertions(+)
```

Como `main` es ancestro de la otra rama, no hay nada que combinar: Git solo mueve `main` hasta G, sin crear ningún commit. Eso es un fast-forward (avance rápido), y la salida lo dice; `Updating` indica desde qué commit hasta cuál se movió `main`.

```text grafo
      C---D         descuento
     /     \
A---B---E---M---G   main ← HEAD
                    registro-en-total
```

### Paso 5. Elegir: --no-ff y --ff-only

`--no-ff` crea el merge commit aunque bastara un fast-forward: así queda en la historia que hubo una rama. `--ff-only` hace lo contrario: acepta solo un fast-forward y, si no se puede, se niega. Para verlo hacen falta dos ramas separadas, así que este paso parte de una copia del repositorio tal como estaba al empezar el tema.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

```bash
git merge --ff-only descuento
```

```text
hint: Diverging branches can't be fast-forwarded, you need to either:
hint:
hint: 	git merge --no-ff
hint:
hint: or:
hint:
hint: 	git rebase
hint:
hint: Disable this message with "git config set advice.diverging false"
fatal: Not possible to fast-forward, aborting.
```

Git se niega, en la última línea, y no cambia nada. Antes sugiere dos salidas: un merge con `--no-ff`, o un rebase, otra forma de integrar que copia tus commits encima de la otra rama y se explica en un tema posterior de la pista ([[rebase]]). La penúltima línea dice cómo dejar de ver esas sugerencias.

## bad

```bash
git merge --no-edit descuento   # sin mirar qué trae
```

```text
Merge made by the 'ort' strategy.
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

Integras sin saber qué commits entran ni qué archivos cambian. Si la rama traía algo que no esperabas, lo descubres cuando ya está en `main`.

## good

```bash
git log --oneline main..descuento   # los commits que van a entrar
```

```text
f671a8a (descuento) feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

```bash
git diff --stat main...descuento    # qué cambian desde la base común
```

```text
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

```bash
git merge --no-edit descuento
```

```text
Merge made by the 'ort' strategy.
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

`main..descuento` lista los commits de `descuento` que `main` no tiene, y `git diff --stat main...descuento` resume qué cambian desde la base común (dos puntos y tres significan cosas distintas: se explica en un tema posterior de la pista). Con eso a la vista, integras.

## interview

Si la rama en la que estoy es ancestro de la que integro, Git hace un fast-forward: solo mueve la rama y no crea ningún commit. Si se separaron, hace un merge de tres vías: toma la base común y las dos puntas, combina los cambios y crea un merge commit con dos padres. Si las dos ramas cambiaron la misma zona desde la base, hay un conflicto y Git se detiene para que yo decida. Con `--no-ff` fuerzo el merge commit para que quede constancia de la rama, y con `--ff-only` me aseguro de no crear un merge sin querer. El merge no cambia ningún commit que ya existía, así que es seguro en ramas compartidas.

## myths

- **"El merge commit es un commit vacío, que solo une dos ramas."** Tiene su propia versión de todos los archivos: la que combina los dos lados y, si hubo un conflicto, cómo se resolvió. Comparado con E, su primer padre, M trae todo lo que hicieron C y D.
- **"El merge compara las dos puntas."** Compara tres versiones: la base común y las dos puntas. Gracias a la base sabe qué lado cambió cada línea: si solo cambió en uno, gana ese lado sin preguntar.
- **"El fast-forward pierde commits."** No pierde ninguno: en el paso 4, G está en `main`. Lo que se pierde es la constancia de que hubo una rama aparte, porque la historia queda en una sola línea; `--no-ff` la conserva.

## team

- Decidir con qué método entran los cambios a `main` y permitir en el repositorio solo ese: un merge commit, como el de este tema, o una de las otras dos formas de integrar, squash (todos los commits de la rama juntos en uno) y rebase (tus commits copiados encima de la otra rama), que se comparan en un tema posterior de la pista ([[merge-rebase-squash]]).
- Evitar los merge commits que no aportan nada al traer a tu rama los cambios de un compañero; cómo se configura se explica en un tema posterior de la pista ([[remotos]]).

---
title: "Deshacer cambios: restore, reset y revert"
short: Deshacer cambios
summary: "restore descarta cambios de archivos, reset lleva la rama a un commit anterior y revert añade un commit que deshace otro, sin reescribir."
concepts:
  git-restore:
    name: git restore
    aliases:
      - restore --staged
      - git checkout
  git-reset:
    name: git reset
    aliases:
      - --soft
      - --mixed
      - --hard
  git-revert:
    name: git revert
    aliases:
      - revertir
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Hay que deshacer un commit de `main` que el equipo ya tiene en sus copias. ¿Qué haces?
        options:
          - "`git reset --hard HEAD~1` y `git push --force`"
          - "`git revert` con el hash de ese commit"
          - "`git commit --amend`"
          - "`git restore app/pedidos/service.py`"
        answer: 1
        why: "En una rama compartida se deshace con `revert`: un commit nuevo que hace lo contrario, sin reescribir nada. `reset` y `--amend` cambian una historia que otros ya tienen, y `restore` solo toca cambios que aún no están en un commit."
      - q: ¿Qué hace `git reset --mixed HEAD~1`?
        options:
          - Mueve la rama y vacía el staging; el disco queda igual
          - Solo mueve la rama
          - Mueve la rama y deja el staging y el disco como el commit anterior
          - Crea un commit que deshace el último
        answer: 0
        why: "`--mixed` es el modo de `git reset` sin opción: la rama vuelve al commit anterior y el staging queda igual que ese commit, así que el cambio queda solo en el disco. Solo la rama es `--soft`; la rama, el staging y el disco es `--hard`; y un commit nuevo es `git revert`."
  - type: choice
    prompt: ¿Cómo queda el grafo?
    items:
      - q: Estás en `descuento` y ejecutas `git reset --soft HEAD~1`. ¿Cómo queda?
        code: |2
                C---D   descuento ← HEAD
               /
          A---B---E     main
        lang: text
        options:
          - A---B---C, y los cambios de D quedan en el staging
          - A---B---C, y los cambios de D se descartan
          - A---B---C---D---R, con un commit nuevo que deshace D
          - A---B---C---D, con el staging vacío
        answer: 0
        why: "`--soft` solo mueve la rama: `descuento` vuelve a C, y el staging y el disco se quedan como estaban, así que lo que cambiaba D queda en el staging, listo para otro commit. Los descartaría `--hard`, y un commit nuevo que deshace D es lo que hace `git revert`."
      - q: Estás en `descuento` y ejecutas `git revert --no-edit HEAD`. ¿Cómo queda?
        code: |2
                C---D   descuento ← HEAD
               /
          A---B---E     main
        lang: text
        options:
          - A---B---C, y D ya no está en la rama
          - A---B---C---D---R, y R deshace lo que hizo D
          - A---B---C---R, y R ocupa el lugar de D
          - A---B---C---D, con los cambios de D fuera del staging
        answer: 1
        why: "`revert` no mueve la rama hacia atrás: añade R, un commit nuevo que hace lo contrario de D. D sigue en la historia y nada se reescribe. Que D deje la rama es lo que hace `git reset`."
---

## definition

Git tiene tres comandos para deshacer, y cada uno trabaja sobre algo distinto:

- **`git restore`** trabaja sobre archivos: descarta un cambio del working directory o, con `--staged`, lo saca del staging. No toca la historia.
- **`git reset`** lleva la rama en la que estás a otro commit, normalmente uno anterior, y según el modo también deja el staging y el disco como ese commit. Reescribe la historia: los commits que deja atrás ya no están en la rama.
- **`git revert`** crea un commit nuevo que hace lo contrario de otro. No reescribe nada: el commit original sigue en la historia.

## analogy

`restore` es el borrador sobre lo que escribiste hoy en una hoja suelta y aún no pasaste al cuaderno (un cambio que no está en ningún commit). `reset` es arrancar las últimas páginas del cuaderno (los últimos commits de la rama): con `--soft` las dejas ordenadas en la mesa, listas para volver a pegarlas (el cambio queda en el staging); sin opción, sueltas en la mesa (el cambio queda en el disco); con `--hard`, a una papelera que se vacía sola al cabo de un tiempo (el commit queda sin rama, y lo que no estaba en ninguno se pierde). `revert` es una fe de erratas en la página siguiente: el error sigue en el cuaderno, pero queda corregido a la vista de todos.

## problem

Para deshacer bien hay que responder una pregunta: ¿el commit ya está en una rama que el equipo comparte? Si lo está, se deshace con `revert`, porque `reset` lo quitaría de una historia que otros ya tienen en sus copias, que dejarían de coincidir con la tuya. Si el commit solo está en tu máquina, puedes usar `reset`, o `git commit --amend`, que reemplaza el último commit y se explica en un tema posterior de la pista ([[reescribir-historia]]). Y conviene saber qué no tiene vuelta atrás: Git guarda lo que pasó por un commit o por el staging, pero un cambio que solo estaba en el disco y descartas con `restore` o con `reset --hard` se pierde.

## code:example

### Paso 1. git restore: deshacer en un archivo

Empiezas en la rama `descuento`, y ya cambiaste `calcular_total` para que sume sin crear la lista, como en [[generadores]], sin hacer el commit. `git restore --staged` saca del staging lo que añadiste con `git add`, y el cambio sigue en el disco:

```bash
git add app/pedidos/service.py
git restore --staged app/pedidos/service.py   # lo saca del staging; el disco no cambia
git status -s
```

```text
 M app/pedidos/service.py
```

La `M` está en la columna derecha: el archivo tiene un cambio en el disco y nada en el staging ([[tres-areas]]).

Sin `--staged`, `git restore` descarta el cambio del disco y deja el archivo como está en el staging, que ahora es igual que el último commit. Ese cambio no estaba en ningún commit ni en el staging, así que Git no lo guardó en ninguna parte: no se puede recuperar.

```bash
git restore app/pedidos/service.py   # descarta el cambio del disco, sin preguntar
git status
```

```text
On branch descuento
nothing to commit, working tree clean
```

No queda nada por confirmar: el archivo es otra vez el de D. Antes de Git 2.23, las dos cosas se hacían con `git checkout`, que cambiaba de rama y también restauraba archivos; desde esa versión, `git switch` se ocupa de las ramas y `git restore` de los archivos.

### Paso 2. git reset --soft: la rama vuelve atrás y el cambio queda en el staging

En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`. C y D, los que añaden el descuento de los pedidos grandes, están en `descuento`.

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

`git reset` lleva la rama en la que estás al commit que le indiques, y `HEAD~1` es el anterior a HEAD ([[ramas-y-head]]). Con `--soft`, solo mueve la rama:

```bash
git reset --soft HEAD~1
git status -s
```

```text
M  app/pedidos/service.py
```

`descuento` apunta ahora a C, y lo que cambiaba D está en el staging (la `M`, en la columna izquierda), listo para otro commit. D ya no está en ninguna rama:

```text grafo
      C       descuento ← HEAD
     /
A---B---E     main
```

Sirve, por ejemplo, para juntar varios commits en uno: un `reset --soft` y un solo `git commit` con todo.

### Paso 3. Sin opción: también se vacía el staging

Este paso parte otra vez de `descuento` en D, como el paso 2. Sin opción, `git reset` usa el modo `--mixed`: lleva la rama al commit y deja el staging igual que ese commit, así que el cambio queda solo en el disco.

```bash
git reset HEAD~1
```

```text
Unstaged changes after reset:
M	app/pedidos/service.py
```

La salida lo dice: `service.py` tiene cambios fuera del staging (*unstaged*), los de D. La rama queda en C, como en el paso 2:

```text grafo
      C       descuento ← HEAD
     /
A---B---E     main
```

### Paso 4. git reset --hard: también el disco

Otra copia de `descuento` en D, y otra vez con `calcular_total` cambiada sin commit, como al empezar el paso 1. Con `--hard`, `git reset` deja también el disco igual que el commit:

```bash
git reset --hard HEAD~1
```

```text
HEAD is now at c43326f feat(pedidos): crear_descuento
```

La salida dice en qué commit quedó HEAD: C.

```text grafo
      C       descuento ← HEAD
     /
A---B---E     main
```

Se perdieron dos cosas distintas. D no está en ninguna rama, pero sigue en el repositorio:

```bash
git cat-file -t f671a8a   # D, por su hash
```

```text
commit
```

Es un [[commit-huerfano]]: Git lo guarda un tiempo, y se recupera con el reflog, el registro de por dónde pasó HEAD, que se explica en el tema siguiente de la pista ([[reflog]]). El cambio de `calcular_total`, en cambio, no estaba en ningún commit ni en el staging: `--hard` lo borró del disco y no hay forma de recuperarlo.

En resumen, lo que cambia cada modo de `git reset`:

- `--soft`: solo la rama.
- Sin opción, `--mixed`: la rama y el staging.
- `--hard`: la rama, el staging y el disco.

### Paso 5. git revert: deshacer con un commit nuevo

Otra copia de `descuento` en D, sin cambios en el disco. `git revert` no lleva la rama hacia atrás: crea un commit nuevo, R, que hace lo contrario de otro. Sin `--no-edit` abriría un editor para escribir el mensaje; con él, acepta el que propone Git, como en [[merge]].

```bash
git revert --no-edit HEAD
```

```text
[descuento b7a44d3] Revert "feat(pedidos): descuento desde 100000"
 Date: Sat Oct 10 10:01:00 2026 +0000
 1 file changed, 1 insertion(+), 7 deletions(-)
```

La salida da el hash de R, su mensaje, que es `Revert` y el del commit que deshace, su fecha y qué cambió. R quita lo que añadió D, y `service.py` vuelve a ser el de C. D sigue en la historia, con R encima:

```text grafo
      C---D---R   descuento ← HEAD
     /
A---B---E         main
```

```bash
git log --oneline -3
```

```text
b7a44d3 (HEAD -> descuento) Revert "feat(pedidos): descuento desde 100000"
f671a8a feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

Como no se reescribe nada, es la forma de deshacer un commit que el equipo ya tiene: lo reciben como cualquier otro commit, y su historia sigue coincidiendo con la tuya.

### Paso 6. Si te pasa: hice un commit en la rama equivocada

Este paso parte de una copia del repositorio como estaba al empezar el tema, en `main`. Le pusiste a `calcular_total` el decorador `registrar`, como en [[tres-areas]], e hiciste el commit G. Querías hacerlo en una rama nueva, y quedó en `main`:

```text grafo
      C---D   descuento
     /
A---B---E---G main ← HEAD
```

Primero le das una rama a G, para no perderlo, y después devuelves `main` a E con `git reset --keep`:

```bash
git branch feat/registro-en-total   # una rama nueva, en G
git reset --keep HEAD~1             # main vuelve a E
```

`--keep` lleva la rama al commit como `--hard`, pero conserva los cambios sin commit y se niega a seguir si tuviera que pisar alguno: así no pierdes nada que no esté en un commit.

```text grafo
      C---D     descuento
     /
A---B---E       main ← HEAD
         \
          G     feat/registro-en-total
```

G ya está en su rama, y `main`, como antes del error. Para seguir trabajando en él, `git switch feat/registro-en-total`.

### Avanzado. Revertir un merge commit

Este paso parte de una copia en la que integraste `descuento` en `main` con un merge de tres vías: M, que tiene dos padres, E y D ([[merge]]).

```text grafo
      C---D     descuento
     /     \
A---B---E---M   main ← HEAD
```

Para deshacer un merge commit, `git revert` necesita saber cuál de sus padres era la línea principal: `-m 1` dice que el primero, E. R quita entonces lo que trajo la rama:

```bash
git revert -m 1 --no-edit HEAD
```

```text
[main 1922832] Revert "Merge branch 'descuento'"
 Date: Sat Oct 10 10:02:00 2026 +0000
 1 file changed, 1 insertion(+), 12 deletions(-)
```

```text grafo
      C---D         descuento
     /     \
A---B---E---M---R   main ← HEAD
```

Revertir un merge le dice a Git que no quieres esos cambios. Si después vuelves a integrar `descuento`, C y D no entran otra vez, porque ya están en la historia de `main`:

```bash
git merge descuento
```

```text
Already up to date.
```

## bad

```bash
git reset --hard HEAD~1   # en main, quitas E, que el equipo ya tiene
```

```text
HEAD is now at 328b2d1 feat(pedidos): calcular el total
```

```bash sin-ejecutar
git push --force          # obliga al repositorio compartido a perder E
```

Quitas de `main` un commit que el equipo ya tiene, y con `git push --force` obligas al repositorio compartido a olvidarlo también. Quien ya tenía E lo sigue teniendo en su copia, que deja de coincidir con la del equipo. El repositorio compartido y `git push --force` se explican en un tema posterior de la pista ([[remotos]]).

## good

```bash
git revert --no-edit HEAD   # en main, un commit nuevo que deshace E
```

```text
[main 2b2cd03] Revert "feat(core): decorador registrar"
 Date: Sat Oct 10 10:01:00 2026 +0000
 2 files changed, 12 deletions(-)
 delete mode 100644 app/core/__init__.py
 delete mode 100644 app/core/registro.py
```

```bash sin-ejecutar
git push                    # un push normal: el equipo lo recibe como cualquier commit
```

Un commit nuevo deshace E. Basta un `git push` normal: el equipo recibe R sin que su historia cambie, y queda escrito qué se deshizo.

## interview

Depende de si el commit ya está en una rama compartida. Si lo está, uso `git revert`, que crea un commit nuevo que deshace el cambio sin reescribir la historia. Si es local, uso `git reset`: `--soft` mueve solo la rama y deja el cambio en el staging; sin opción, que es `--mixed`, también vacía el staging y el cambio queda en el disco; y `--hard` deja además el disco como el commit, así que es el único modo con el que puedo perder trabajo sin commit. Los commits que deja atrás no se borran: quedan huérfanos y los recupero con el reflog ([[reflog]]). Para archivos sueltos uso `git restore`: descarta un cambio del disco o, con `--staged`, lo saca del staging.

## myths

- **"`git reset --hard` borra commits para siempre."** Los deja sin rama: en el paso 4, `git cat-file` sigue encontrando D después del reset, y el reflog ([[reflog]]) lo recupera durante un tiempo. Lo que sí destruye es lo que no estaba en ningún commit, como el cambio de `calcular_total`.
- **"`git revert` borra el commit."** Añade un commit que lo deshace. En el paso 5, `git log` muestra D y, encima, R.
- **"`git checkout .` es inofensivo."** El punto significa todos los archivos de la carpeta, y `git checkout` les copia la versión del staging: descarta sin preguntar todos los cambios que no habías añadido con `git add`, igual que `git restore .`.

## team

- `main` protegida contra el push forzado (`git push --force`): así, lo que ya está publicado solo se puede deshacer con `revert`. Las ramas protegidas se explican en un tema posterior de la pista ([[rama-protegida]]).
- Enseñar a quien llega la regla: ¿ya está publicado? `revert`; ¿solo en tu máquina? `reset`.
- Mover una rama con `reset --keep` en lugar de `--hard`: la rama llega al mismo sitio, pero los cambios sin commit se conservan, y si tuviera que pisar alguno, se niega.

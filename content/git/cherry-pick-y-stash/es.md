---
title: "cherry-pick y stash"
summary: "cherry-pick copia el cambio de un commit a tu rama como un commit nuevo. stash guarda tus cambios sin commit y te deja el directorio limpio."
concepts:
  cherry-pick:
    name: cherry-pick
    aliases:
      - git cherry-pick
      - backport
  stash:
    name: stash
    aliases:
      - git stash
      - stash pop
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Necesitas en la rama `release/1.0` solo un arreglo que ya entró en `main`. ¿Qué haces?
        options:
          - "`git merge main`"
          - "`git rebase main`"
          - "`git cherry-pick -x` con el hash del arreglo"
          - "`git switch main`"
        answer: 2
        why: "`cherry-pick` trae solo el cambio de ese commit, y `-x` anota en el mensaje de qué commit sale. `git merge main` y `git rebase main` traerían a la rama de versión todo lo que entró en `main`, y `git switch main` solo te cambia de rama."
      - q: Te piden un arreglo urgente en otra rama y tienes cambios a medias, entre ellos un archivo nuevo. ¿Qué haces antes de cambiar de rama?
        options:
          - "`git stash push -u -m \"wip\"`"
          - "`git stash apply`"
          - "`git stash drop`"
          - "`git cherry-pick -x`"
        answer: 0
        why: "`git stash push` guarda tus cambios y deja el directorio limpio; `-u` incluye el archivo nuevo, y `-m` le pone nombre. `apply` hace lo contrario, devolver un stash guardado; `drop` borra uno de la pila; y `cherry-pick` copia un commit, no guarda cambios sin commit."
---

## definition

**cherry-pick** copia el cambio que hizo un commit concreto y lo aplica en tu rama como un commit nuevo, con otro hash: el original sigue donde estaba. **stash** guarda aparte tus cambios sin commit y deja el directorio de trabajo como en el último commit, para que hagas otra cosa y los recuperes después.

## analogy

cherry-pick es fotocopiar una receta del cuaderno de otra persona (un commit de otra rama) y pegarla en el tuyo (tu rama): es una copia en otra página, con otro número (otro hash), y la hoja original sigue en su cuaderno. stash es meter en un cajón lo que tienes sobre la mesa (tus cambios sin commit) para atender una urgencia con la mesa despejada, y sacarlo después.

## problem

Las dos resuelven interrupciones. cherry-pick sirve para llevar un arreglo a otra rama sin traer nada más: el caso típico es una rama de una versión ya publicada, a la que solo debe llegar ese arreglo y no las funcionalidades a medio hacer. Su riesgo es que el mismo cambio queda dos veces, con dos hashes, y si después se integra la rama de la que salió, puede haber conflictos o confusión: se usa como excepción y con `-x`. stash sirve para dejar a un lado un cambio a medias cuando hay que atender otra cosa ya. Sus riesgos: es local, sin `-u` deja fuera los archivos nuevos, y los stashes olvidados se acumulan.

## code:example

### Paso 1. git stash guarda tus cambios y deja el directorio limpio

Estás en la rama `descuento`, a mitad de un cambio: `calcular_total` ya suma sin crear la lista, y apuntaste en un archivo nuevo, `notas.txt`, qué quieres probar. Te piden atender otra cosa y no quieres hacer un commit a medias.

```bash
git status -s
```

```text
 M app/pedidos/service.py
?? notas.txt
```

`git stash push` guarda esos cambios y deja el directorio como en el último commit. `-u` incluye los archivos nuevos que Git aún no rastrea, como `notas.txt`, y `-m` le pone un nombre para reconocerlo después:

```bash
git stash push -u -m "suma sin crear la lista, a medias"
```

```text
Saved working directory and index state On descuento: suma sin crear la lista, a medias
```

`git stash list` muestra la pila de cambios guardados. El más reciente es `stash@{0}`, y cada uno dice en qué rama lo creaste:

```bash
git stash list
```

```text
stash@{0}: On descuento: suma sin crear la lista, a medias
```

```bash
git status -s
```

`git status -s` ya no imprime nada: el directorio está limpio, y puedes cambiar de rama o hacer otra cosa.

### Paso 2. Recuperar los cambios: git stash pop

Cuando vuelves a tu cambio, `git stash pop` aplica el último stash y lo borra de la pila:

```bash
git stash pop
```

```text
On branch descuento
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   app/pedidos/service.py

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	notas.txt

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (7d984bb4d4340a07b7d7d4b7011cb2e1dc570c98)
```

La salida es la de `git status`: el cambio de `service.py` y `notas.txt` volvieron. La última línea dice que el stash se borró de la pila; la pila quedó vacía, así que `git stash list` ya no imprime nada:

```bash
git stash list
```

`git stash apply` hace lo mismo sin borrarlo de la pila, y `git stash drop` borra uno sin aplicarlo: `pop` es `apply` seguido de `drop`.

### Paso 3. Los riesgos del stash

- **Es local.** La pila vive solo en tu repositorio: `git push` sube ramas, no stashes. Si pierdes tu copia, pierdes lo que guardaste ahí.
- **Sin `-u`, los archivos nuevos se quedan.** `git stash` a secas guarda los cambios de los archivos que Git ya rastrea, y deja en el directorio los que aún no rastrea, como `notas.txt`.
- **Si `pop` choca, el stash no se borra.** Cuando el cambio guardado choca con lo que hay ahora en el archivo, Git te deja el conflicto y conserva el stash en la pila: lo resuelves y lo borras tú con `git stash drop`.
- **La pila es una sola para todo el repositorio.** No hay una por rama: cada entrada solo recuerda en qué rama la creaste, y la puedes aplicar en otra. Si la rama cambió tanto que el stash ya no encaja, `git stash branch` con un nombre crea una rama nueva desde el commit en el que hiciste el stash y aplica ahí los cambios.

### Paso 4. git cherry-pick copia el cambio de un commit

Terminaste el cambio y lo confirmaste en `descuento`: es G. En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`, que hizo Diego. C y D, los que añaden el descuento de los pedidos grandes, y G, el que acabas de hacer, están en `descuento`.

```text grafo
      C---D---G   descuento ← HEAD
     /
A---B---E         main
```

Quieres en `descuento` el decorador `registrar` de E, sin traer nada más de `main`. `git cherry-pick` aplica el cambio de un commit en tu rama, y para eso necesita su hash:

```bash
git log --oneline -1 main
```

```text
f2e6e9b (main) feat(core): decorador registrar
```

`-x` añade al mensaje del commit nuevo una línea que dice de qué commit sale:

```bash
git cherry-pick -x f2e6e9b
```

```text
[descuento 25b788e] feat(core): decorador registrar
 Author: Diego <diego@example.com>
 Date: Mon Oct 5 10:00:00 2026 +0000
 2 files changed, 12 insertions(+)
 create mode 100644 app/core/__init__.py
 create mode 100644 app/core/registro.py
```

El commit nuevo es E': el mismo cambio que E, con el mismo autor y la misma fecha, y otro hash, porque su padre es G y no B. E sigue en `main`, donde estaba: cherry-pick copia, no mueve.

```text grafo
      C---D---G---E'  descuento ← HEAD
     /
A---B---E             main
```

`git log -1` muestra el commit nuevo con el mensaje entero:

```bash
git log -1
```

```text
commit 25b788ef921eb66e4991fdddeda1a0c9c618f600 (HEAD -> descuento)
Author: Diego <diego@example.com>
Date:   Mon Oct 5 10:00:00 2026 +0000

    feat(core): decorador registrar

    (cherry picked from commit f2e6e9b9c27523428699c2b8356e1897f17cbeac)
```

La última línea es la que añadió `-x`, con el hash completo de E. Si el cambio choca con lo que tiene tu rama, cherry-pick se detiene con un conflicto, como un merge ([[conflictos]]): lo resuelves, haces `git add` y sigues con `git cherry-pick --continue`, o vuelves a como estabas con `git cherry-pick --abort`.

### Paso 5. Si la tienda mantuviera una versión anterior: llevar un arreglo a release/1.0 {fuera}

La tienda no mantiene versiones anteriores: tiene una sola versión en producción, la de `main`, y no tiene ramas de versión. Un equipo que sí las mantiene tiene, por ejemplo, una rama `release/1.0` que nació de la versión publicada, y en la que solo entran arreglos. Es el uso de cherry-pick que más se pregunta, el *backport*: el arreglo entra primero en `main` y desde ahí se copia a la rama de versión.

```bash sin-ejecutar
git switch release/1.0
git cherry-pick -x <hash>   # el hash del arreglo, ya integrado en main
```

Un `git merge main` traería a `release/1.0` todo lo que entró en `main` desde esa versión, también lo que aún no se publica, y un `git rebase main` pondría la rama de versión encima de todo `main`. cherry-pick trae solo el arreglo, y `-x` deja escrito en la rama de versión de qué commit de `main` sale.

## bad

```bash
git stash
```

```text
Saved working directory and index state WIP on descuento: f671a8a feat(pedidos): descuento desde 100000
```

```bash
git status -s
```

```text
?? notas.txt
```

El stash como almacén de días: sin nombre, Git lo llama "WIP on" con la rama y el último commit, así que dentro de tres días no sabrás qué era. Sin `-u`, `notas.txt` se quedó fuera. Y como solo existe en tu repositorio, un `git stash drop` equivocado o un portátil perdido se lo llevan.

## good

```bash
git switch -c wip/suma-sin-lista
```

```text
Switched to a new branch 'wip/suma-sin-lista'
```

```bash
git add -A
git commit -m "wip: suma sin crear la lista"
```

```text
[wip/suma-sin-lista 40fe974] wip: suma sin crear la lista
 2 files changed, 2 insertions(+), 2 deletions(-)
 create mode 100644 notas.txt
```

```bash sin-ejecutar
git push -u origin wip/suma-sin-lista   # con respaldo en el remoto
```

Para algo que va a durar más que una interrupción, un commit a medias en una rama propia: tiene nombre, guarda también `notas.txt`, y subido al remoto tiene respaldo.

## interview

cherry-pick aplica el cambio de un commit concreto como un commit nuevo en mi rama; el original sigue donde estaba. Lo uso sobre todo para llevar un arreglo de `main` a una rama de versión, con `-x` para dejar escrito de dónde sale. El riesgo es tener el mismo cambio con dos hashes, que confunde las integraciones posteriores, así que es la excepción. stash guarda mis cambios sin commit para atender otra cosa: lo uso para interrupciones cortas, con `-u` y un nombre. La pila es local y una sola para todo el repositorio; si va a durar más, prefiero un commit a medias en una rama.

## myths

- **"cherry-pick mueve el commit a mi rama."** Copia su cambio como un commit nuevo, con otro hash: en el paso 4, E sigue en `main` y E' es otro commit en `descuento`.
- **"Cada rama tiene sus stashes."** La pila es una sola para todo el repositorio; cada entrada solo recuerda en qué rama la creaste ("On descuento") y se puede aplicar en otra.
- **"stash guarda también mis archivos nuevos."** Sin `-u`, no: en `bad`, después de `git stash`, `notas.txt` sigue en el directorio.

## team

- En un equipo con ramas de versión, el arreglo urgente entra primero en `main` y de ahí se lleva a la rama de versión con `git cherry-pick -x`: así no existe un arreglo en una versión que le falte a `main`.
- stash, para minutos u horas. Para más, una rama con un commit a medias, subida al remoto.

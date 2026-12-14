---
title: "Rebase: qué hace y por qué reescribe la historia"
short: Rebase
summary: "git rebase copia los commits de tu rama encima de la punta de otra. Las copias son commits nuevos: por eso reescribe la historia."
concepts:
  historia-lineal:
    name: historia lineal
    aliases:
      - linear history
exercises:
  - type: choice
    prompt: ¿Cómo queda el grafo?
    items:
      - q: Estás en `descuento` y ejecutas `git rebase main`. ¿Cómo queda?
        code: |2
                C---D   descuento ← HEAD
               /
          A---B---E     main
        lang: text
        options:
          - A---B---E---M, con un merge commit nuevo en main
          - A---B---E---C'--D', con descuento en D' y main en E
          - A---B---E---C---D, con main y descuento en D
          - Nada cambia, porque main no se mueve
        answer: 1
        why: "El rebase copia C y D encima de E: las copias, C' y D', son commits nuevos, porque tienen otro padre. Solo se mueve `descuento`; `main` sigue en E hasta que la integres. Un merge commit no aparece en un rebase."
  - type: verdict
    prompt: "Diego ya tiene en su repositorio los commits C y D de tu rama `descuento`. ¿Cada afirmación es correcta o tiene un error?"
    items:
      - statement: Puedes hacer `git rebase main` en `descuento` sin ninguna consecuencia para Diego.
        ok: false
        why: "Tu rama pasa a tener C' y D', y Diego sigue con C y D: el mismo cambio en commits distintos. Al juntar su trabajo con el tuyo, la historia lleva las dos versiones."
      - statement: Después del rebase, tus commits tienen hashes distintos de los que tiene Diego.
        ok: true
        why: "Correcto: cada copia tiene otro padre, y el hash de un commit incluye el de su padre."
      - statement: Para subir tu rama después del rebase hace falta forzar el push.
        ok: true
        why: "Correcto: el repositorio compartido tiene C y D, que tu rama ya no contiene, y Git rechaza el push si no lo fuerzas."
      - statement: Tu rebase borra también C y D del repositorio de Diego.
        ok: false
        why: "Un rebase solo cambia tu repositorio. Diego conserva C y D, y por eso conviven las dos versiones."
---

## definition

`git rebase main` toma los commits de tu rama que `main` no tiene y los vuelve a aplicar, uno a uno, encima del último commit de `main`. Cada copia hace el mismo cambio que el original, pero tiene otro padre, así que es un commit nuevo, con otro hash: por eso se dice que el rebase **reescribe la historia**. Los originales quedan sin ninguna rama. La regla de oro: no hagas rebase de commits que otras personas ya tienen.

## analogy

Es como pasar a limpio tu propuesta como si la hubieras empezado después de leer la última versión del documento oficial (los commits de tu rama, aplicados sobre la punta de `main`). El contenido es casi el mismo, pero es una copia nueva, con otra fecha (commits nuevos, con otro hash). Si ya habías repartido la versión anterior, ahora circulan dos con el mismo contenido y nadie sabe cuál vale (commits duplicados).

## problem

El rebase deja una **historia lineal**: una sola línea de commits, como si tu rama hubiera empezado en la punta actual de `main`, y la integración final puede ser un [[fast-forward]]. Además, los conflictos se resuelven en tu rama, antes de integrar, y no en `main`. El precio es que reescribe: si alguien ya tenía tus commits originales, al juntar su trabajo con el tuyo aparecen duplicados, o alguien fuerza la subida de su rama y borra trabajo ajeno.

## code:example

### Paso 1. git rebase copia tus commits encima de main

Estás en `descuento`. En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`, que hizo Diego. C y D, los que añaden el descuento de los pedidos grandes, son los de tu rama. Desde que `descuento` salió de B, `main` avanzó con E.

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

`git rebase main` toma C y D, los commits de tu rama que `main` no tiene, y los vuelve a aplicar uno a uno encima de E:

```bash
git rebase main
```

```text
Successfully rebased and updated refs/heads/descuento.
```

La salida dice que terminó y que actualizó la rama `descuento`. C' y D' son las copias: hacen el mismo cambio que C y D, pero encima de E. `descuento` apunta ahora a D', y `main` no se movió. Ninguna rama llega ya a C ni a D, así que el dibujo no los muestra.

```text grafo
          C'--D'  descuento ← HEAD
         /
A---B---E         main
```

### Paso 2. Las copias son commits nuevos

`git log --oneline --graph --all` muestra ahora una sola línea, como si tu rama hubiera empezado en E:

```bash
git log --oneline --graph --all
```

```text
* e5421f3 (HEAD -> descuento) feat(pedidos): descuento desde 100000
* 37f92a4 feat(pedidos): crear_descuento
* f2e6e9b (main) feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

Los hashes de C' y D', `37f92a4` y `e5421f3`, no son los de C y D, `c43326f` y `f671a8a`. Cada commit guarda el hash de su padre ([[hash-de-git]]), y el padre de C' ya no es B, sino E: el cambio es el mismo, pero el commit es otro.

### Paso 3. Los originales no se borraron

`git reflog descuento` muestra por dónde pasó la rama, del movimiento más reciente al más antiguo; `--no-decorate` deja fuera los nombres de rama, para que las líneas sean más cortas. El reflog se explica en un tema posterior de la pista ([[reflog]]).

```bash
git reflog --no-decorate descuento
```

```text
e5421f3 descuento@{0}: rebase (finish): refs/heads/descuento onto f2e6e9b9c27523428699c2b8356e1897f17cbeac
f671a8a descuento@{1}: commit: feat(pedidos): descuento desde 100000
c43326f descuento@{2}: commit: feat(pedidos): crear_descuento
328b2d1 descuento@{3}: branch: Created from HEAD
```

La primera línea es el rebase, que dice sobre qué commit se hizo: E. Debajo, `descuento@{1}` y `descuento@{2}` son D y C, los originales, con sus hashes de antes. Siguen en el repositorio, pero ninguna rama los marca: quedaron huérfanos ([[commit-huerfano]]).

### Paso 4. Con la rama al día, integrarla es un fast-forward

Como `descuento` ya parte de la punta de `main`, `main` es ancestro de `descuento`: integrarla no necesita un merge commit.

```bash
git switch main
```

```text
Switched to branch 'main'
```

```bash
git merge --ff-only descuento
```

```text
Updating f2e6e9b..e5421f3
Fast-forward
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

`--ff-only` acepta solo un fast-forward ([[merge]]): `main` avanza hasta D', y la historia queda en una sola línea, con todos los commits de la rama.

```text grafo
A---B---E---C'--D'  main ← HEAD
                    descuento
```

### Paso 5. La regla de oro: no hagas rebase de commits que otros ya tienen

Este paso parte de una copia del repositorio en otra situación. Antes del rebase habías subido `descuento` a `origin`, el repositorio compartido del equipo, y Diego ya tiene C y D; después hiciste el mismo rebase del paso 1. `origin/descuento` es la copia de tu rama que tiene el equipo; el repositorio compartido se explica en un tema posterior de la pista ([[remotos]]).

```text grafo
      C---D       origin/descuento
     /
A---B---E         main
         \
          C'--D'  descuento ← HEAD
```

El equipo tiene C y D, y tú, C' y D': el mismo cambio en commits distintos. Git no te deja subir tu rama así, porque reemplazaría C y D, y para subirla tendrías que forzar el push, que se explica en un tema posterior de la pista ([[force-with-lease]]). Y si Diego sigue trabajando sobre C y D y después junta su trabajo con el tuyo, la historia lleva las dos versiones del mismo cambio. Por eso el rebase es para los commits que solo tienes tú.

### Paso 6. Si te pasa: el rebase quedó a medias

Este paso parte de una copia del repositorio en la que Diego ya cambió en `main` la línea que suma, con el commit F, y tú cambiaste esa misma zona en `descuento`, con D. Estás en `descuento`.

```text grafo
      C---D       descuento ← HEAD
     /
A---B---E---F     main
```

```bash
git rebase main
```

```text
Auto-merging app/pedidos/service.py
CONFLICT (content): Merge conflict in app/pedidos/service.py
error: could not apply f671a8a... feat(pedidos): descuento desde 100000
hint: Resolve all conflicts manually, mark them as resolved with
hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
hint: You can instead skip this commit: run "git rebase --skip".
hint: To abort and get back to the state before "git rebase", run "git rebase --abort".
hint: Disable this message with "git config set advice.mergeConflict false"
Could not apply f671a8a... # feat(pedidos): descuento desde 100000
```

C se aplicó encima de F sin problema, pero D chocó: D y F cambiaron las mismas líneas de `calcular_total`. Es un **conflicto**, y Git se detiene a mitad del rebase para que decidas tú; cómo se resuelve se explica en un tema posterior de la pista ([[conflictos]]). Las sugerencias (`hint:`) dicen las tres salidas: `git rebase --continue` sigue después de resolver el conflicto, `--skip` se salta ese commit y `--abort` lo cancela todo. `git status` dice en qué punto va:

```bash
git status
```

```text
interactive rebase in progress; onto f386dee
Last commands done (2 commands done):
   pick c43326f # feat(pedidos): crear_descuento
   pick f671a8a # feat(pedidos): descuento desde 100000
No commands remaining.
You are currently rebasing branch 'descuento' on 'f386dee'.
  (fix conflicts and then run "git rebase --continue")
  (use "git rebase --skip" to skip this patch)
  (use "git rebase --abort" to check out the original branch)
[...]
```

La primera línea dice que hay un rebase en curso sobre `f386dee`, que es F; Git escribe *interactive rebase* también para un rebase normal como este. Debajo, los commits que ya intentó aplicar: el último, D, es el que chocó. La salida sigue con el archivo en conflicto. Si te perdiste, `--abort` devuelve todo exactamente a como estaba antes del rebase:

```bash
git rebase --abort
```

```text grafo
      C---D       descuento ← HEAD
     /
A---B---E---F     main
```

Si el rebase ya terminó y el resultado no te gusta, `git reset --hard ORIG_HEAD` devuelve tu rama a donde estaba: al empezar un rebase, Git guarda en `ORIG_HEAD` el último commit de tu rama. `git reset` y el reflog, que también sirve para esto, se explican en temas posteriores de la pista ([[git-reset]], [[reflog]]).

## bad

```bash
git rebase descuento   # estás en main, la rama de todo el equipo
```

```text
Successfully rebased and updated refs/heads/main.
```

```bash sin-ejecutar
git push --force       # para subirla, hay que forzar
```

Haces el rebase al revés: Git copia E, el commit de `main`, encima de D, y `main` pasa a tener E', un commit nuevo. Reescribiste la rama que tiene todo el equipo, y el push forzado reemplaza en el repositorio compartido la `main` de los demás, con lo que hayan subido encima.

## good

```bash
git switch descuento   # tu rama, que nadie más tiene
```

```text
Switched to branch 'descuento'
```

```bash
git rebase main
```

```text
Successfully rebased and updated refs/heads/descuento.
```

Haces rebase solo de tu rama, que nadie más tiene: `main` no cambia. Para traer a una rama que compartes los cambios de `main`, usa un merge, que no reescribe nada.

## interview

El rebase toma los commits de mi rama que no están en la rama base y los vuelve a aplicar uno por uno sobre su punta. Como cambia el padre, cada commit es nuevo y tiene otro hash, y por eso decimos que reescribe la historia. Lo uso para tener mi rama al día con historia lineal, de modo que integrarla sea un fast-forward, y los conflictos los resuelvo en mi rama. La regla es no hacer rebase de commits que otras personas ya tienen: ellos siguen con los originales, y al juntarlos aparecen duplicados o hay que forzar el push y se puede borrar trabajo ajeno. Si se queda a medias, `git rebase --abort` lo deshace.

## myths

- **"El rebase mueve tus commits."** Los copia: crea commits nuevos, con otros hashes (el paso 2). Los originales siguen en el repositorio, sin rama, y el reflog los muestra (el paso 3).
- **"El rebase evita los conflictos."** Los mismos conflictos aparecen, en el commit que los provoca (D, en el paso 6). Con varios commits, puede haber que resolver uno en cada uno, por turnos; un merge los resuelve todos de una vez.
- **"El rebase siempre es peligroso."** Solo lo es sobre commits que otras personas ya tienen (el paso 5). En tu rama, antes de compartirla, sirve para ordenarla y ponerla al día.

## team

- Una regla para todo el equipo: "rebase de tu rama cuanto quieras; nunca de `main` ni de una rama que comparten varias personas".
- Si tienes que subir una rama tuya después de un rebase, con `git push --force-with-lease`, que se niega si alguien subió algo que no tienes, y con `main` protegida contra el push forzado. Los dos se explican en temas posteriores de la pista ([[force-with-lease]], [[rama-protegida]]).
- Activar `rerere`, que recuerda cómo resolviste un conflicto y lo vuelve a aplicar si se repite, como pasa a veces al repetir un rebase; se explica en un tema posterior de la pista ([[rerere]]).

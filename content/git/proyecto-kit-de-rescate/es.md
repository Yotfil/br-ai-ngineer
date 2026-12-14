---
title: "Proyecto: kit de rescate"
summary: "Seis accidentes con Git en el repositorio de la tienda y cómo se sale de cada uno, sin perder trabajo."
---

## context

Seis accidentes que pasan en cualquier equipo, y cómo se sale de cada uno sin perder trabajo, en el repositorio de la tienda, `tienda-api/`. Cada parte empieza con el accidente ya hecho: el comentario de su primer bloque dice en qué rama estás y qué acaba de pasar, y la nota, qué no hacer y en qué tema se estudia. Las partes no siguen una de otra: cada una parte de nuevo del repositorio de la tienda. El séptimo accidente, subir un secreto, tiene su propio paso en [[gitignore-y-secretos]], porque lo primero no se hace con Git.

## walkthrough

### Parte 1. Hice commit en la rama equivocada

```bash
# en tienda-api/, en main, con un commit que iba en una rama
git log --oneline -2
```

```text
6745683 (HEAD -> main) feat(pedidos): registrar cada cálculo del total
f2e6e9b feat(core): decorador registrar
```

Confirmaste en `main` el decorador sobre `calcular_total`, que iba en una rama propia, y todavía no lo subiste. Lo llevas a su rama y devuelves `main` a E:

```bash
git branch feat/registrar   # una rama nueva en ese commit
git reset --keep HEAD~1     # main vuelve un commit atrás
git switch feat/registrar
```

```text
Switched to branch 'feat/registrar'
```

```bash
git log --oneline -1 main
```

```text
f2e6e9b (main) feat(core): decorador registrar
```

El commit está ahora en `feat/registrar`, y `main` volvió a E. `--keep` no mueve la rama si eso pisara cambios sin commit, a diferencia de `--hard` ([[deshacer-cambios]]). Si ya habías subido `main`, no uses `reset`: deshaz el commit en `main` con `git revert` y llévalo a tu rama con `git cherry-pick` ([[cherry-pick-y-stash]]).

### Parte 2. Perdí commits tras un reset --hard

```bash
# en tienda-api/, en descuento, después de git reset --hard HEAD~2
git reflog -3
```

```text
328b2d1 (HEAD -> descuento) HEAD@{0}: reset: moving to HEAD~2
f671a8a HEAD@{1}: checkout: moving from main to descuento
f2e6e9b (main) HEAD@{2}: commit: feat(core): decorador registrar
```

```bash
git branch rescate 'HEAD@{1}'
git log --oneline -2 rescate
```

```text
f671a8a (rescate) feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

El reflog guarda por dónde pasó HEAD: `HEAD@{1}` es donde estabas antes del `reset`, en D ([[reflog]]). La rama `rescate` vuelve a llegar a C y D, y desde ahí puedes devolver `descuento` con `git reset --hard rescate`. Lo que nunca se confirmó ni se añadió al staging no se recupera así: el reflog solo conoce commits.

### Parte 3. El rebase quedó a medias

```bash
# en tienda-api/, en descuento, con un git rebase main detenido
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

`git status` dice qué pasa: un rebase de `descuento` sobre `main` detenido, y qué puedes hacer (la salida sigue con el archivo en conflicto). Aunque diga `interactive`, es el `git rebase main` de siempre. Para volver a como estabas antes de empezar:

```bash
git rebase --abort
git log --oneline -1
```

```text
f671a8a (HEAD -> descuento) feat(pedidos): descuento desde 100000
```

`descuento` vuelve a D, como antes del rebase ([[rebase]]). La otra salida es terminarlo: resolver el conflicto, `git add` y `git rebase --continue` ([[conflictos]]). Lo que no hay que hacer a mitad de un rebase es confirmar otras cosas o cambiar de rama: confunden el estado.

### Parte 4. Hice un merge que no debía

```bash
# en tienda-api/, en main, justo después de git merge descuento
git log --oneline -1
```

```text
b5a81d8 (HEAD -> main) Merge branch 'descuento'
```

Si el merge aún no se subió, `ORIG_HEAD` guarda dónde estaba `main` antes de él ([[merge]]):

```bash
git reset --hard ORIG_HEAD
```

```text
HEAD is now at f2e6e9b feat(core): decorador registrar
```

Si ya se subió, la historia no se reescribe: `git revert -m 1` crea un commit que deshace el merge, y `-m 1` dice que el lado bueno es el primer padre, `main` ([[deshacer-cambios]]). Aquí, el mismo merge ya subido al remoto:

```bash
# en tienda-api/, en main, con el merge ya subido
git revert -m 1 --no-edit HEAD
```

```text
[main 1922832] Revert "Merge branch 'descuento'"
 Date: Sat Oct 10 10:02:00 2026 +0000
 1 file changed, 1 insertion(+), 12 deletions(-)
```

Después, `git push`. Si algún día quieres volver a integrar `descuento`, revierte antes este revert: si no, Git cree que esos commits ya están integrados y no los vuelve a traer.

### Parte 5. Borré una rama sin integrar

```bash
# en tienda-api/, en main
git branch -D descuento
```

```text
Deleted branch descuento (was f671a8a).
```

Con `-D`, Git borra la rama aunque no esté integrada. Pero los commits siguen ahí, y la salida dice dónde estaba la rama: `f671a8a`.

```bash
git branch descuento f671a8a
git log --oneline -1 descuento
```

```text
f671a8a (descuento) feat(pedidos): descuento desde 100000
```

La rama vuelve a apuntar a D ([[ramas-y-head]]). Si no copiaste el hash, lo encuentras en el reflog ([[reflog]]). Funciona mientras el reflog no lo haya olvidado: por defecto, 30 días para un commit al que ya no llega ninguna rama.

### Parte 6. Un push forzado borró commits de un compañero

```bash
# en tienda-api/, en descuento: hiciste git push --force
# y el commit H de Diego ya no está en el remoto
cd ../diego   # el rescate es desde la copia de Diego
git fetch origin
```

```text
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (5/5), done.
remote: Total 5 (delta 1), reused 0 (delta 0), pack-reused 0 (from 0)
Unpacking objects: 100% (5/5), 594 bytes | 594.00 KiB/s, done.
From ../tienda-api
 + 9c81b70...3867b83 descuento  -> origin/descuento  (forced update)
```

`forced update`: el remoto tiene otra `descuento`, la de tu push forzado, sin H. La `descuento` de Diego sigue teniéndolo, y la vuelve a subir:

```bash
git push --force-with-lease origin descuento
```

```text
Enumerating objects: 14, done.
Counting objects: 100% (14/14), done.
Delta compression using up to 14 threads
Compressing objects: 100% (10/10), done.
Writing objects: 100% (10/10), 1.04 KiB | 1.04 MiB/s, done.
Total 10 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 + 3867b83...9c81b70 descuento -> descuento (forced update)
```

El remoto vuelve a tener H ([[remotos]]); tu cambio de mensaje, el `--amend`, lo repites encima después de traer la rama. El servidor no tiene tu reflog: el rescate depende de que alguien conserve los commits en su copia. Para que no vuelva a pasar, la rama compartida se protege contra los push forzados, y si hay que forzar, `--force-with-lease`.

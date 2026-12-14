---
title: "Proyecto: un cambio de la tienda, de la rama al merge"
summary: "La regla del stock entra en main como trabaja el equipo de la tienda: una rama corta, dos commits, un pull request y un squash."
---

## context

Vamos a llevar a `main` la regla del stock: la excepción `StockInsuficiente` y la función `comprobar_stock`, que no deja pedir más unidades de las que quedan ([[errores-y-httpexception]]). Lo harás como trabaja el equipo de la tienda: una rama corta, dos commits pequeños, un pull request que revisa Diego y un squash al integrarlo. Todo ocurre en tu repositorio, `tienda-api/`, con su remoto `origin`, que en los ejemplos es una carpeta, y el único archivo que cambia es `app/pedidos/service.py`. El botón que integra un pull request es de GitHub, no de Git: la parte 5 hace a mano, con Git, lo mismo que ese botón.

## walkthrough

### Parte 1. Ponerte al día y crear la rama

```bash
# en tienda-api/, en la rama main
git switch main
```

```text
Already on 'main'
Your branch is up to date with 'origin/main'.
```

«Up to date» compara tu `main` con `origin/main`, tu copia de lo que trajiste la última vez, no con el remoto de ahora ([[remotos]]), y Diego ya subió F, la suma sin crear la lista. `--ff-only` deja que `git pull` solo avance tu `main`, sin crear ningún commit (la velocidad de `Unpacking objects` cambia en cada ejecución):

```bash
git pull --ff-only
```

```text
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (5/5), done.
remote: Total 5 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
Unpacking objects: 100% (5/5), 454 bytes | 227.00 KiB/s, done.
From ../tienda-api
   f2e6e9b..f386dee  main       -> origin/main
Updating f2e6e9b..f386dee
Fast-forward
 app/pedidos/service.py | 3 +--
 1 file changed, 1 insertion(+), 2 deletions(-)
```

`main` llegó a F, y la rama del cambio sale de ahí, con el tipo de cambio delante del nombre ([[ramas-y-head]]):

```bash
git switch -c feat/comprobar-stock
```

```text
Switched to a new branch 'feat/comprobar-stock'
```

### Parte 2. El cambio, en dos commits pequeños

```bash
# en tienda-api/, en feat/comprobar-stock,
# con StockInsuficiente al final de app/pedidos/service.py
git add app/pedidos/service.py
git diff --staged --stat   # lo que entrará en el commit
```

```text
 app/pedidos/service.py | 5 +++++
 1 file changed, 5 insertions(+)
```

Escribiste la excepción como la publica [[errores-y-httpexception]], sin sus comentarios, y el staging tiene solo esas cinco líneas ([[tres-areas]]). Haces el primer commit:

```bash
git commit -m "feat(pedidos): StockInsuficiente"
```

```text
[feat/comprobar-stock 837db1b] feat(pedidos): StockInsuficiente
 1 file changed, 5 insertions(+)
```

Después escribes `comprobar_stock` debajo, con el `import` de `Producto` arriba, y haces el segundo:

```bash
git add app/pedidos/service.py
git commit -m "feat(pedidos): comprobar_stock"
```

```text
[feat/comprobar-stock 8e63b68] feat(pedidos): comprobar_stock
 1 file changed, 5 insertions(+)
```

Un commit por idea, cada uno con un mensaje de [[conventional-commits]]: se revisan y se deshacen por separado.

### Parte 3. Subir la rama

```bash
# en tienda-api/, en feat/comprobar-stock, con los dos commits
git push -u origin feat/comprobar-stock
```

```text
Enumerating objects: 14, done.
Counting objects: 100% (14/14), done.
Delta compression using up to 14 threads
Compressing objects: 100% (10/10), done.
Writing objects: 100% (10/10), 1.07 KiB | 1.07 MiB/s, done.
Total 10 (delta 3), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 * [new branch]      feat/comprobar-stock -> feat/comprobar-stock
branch 'feat/comprobar-stock' set up to track 'origin/feat/comprobar-stock'.
```

`-u` enlaza tu rama con `origin/feat/comprobar-stock`, para que después `git push` y `git pull` sepan adónde ir ([[remotos]]). El número de hilos de `Delta compression` y la velocidad de `Writing objects` cambian en cada push.

### Parte 4. Lo que verá quien revise

```bash
# en tienda-api/, en feat/comprobar-stock, ya subida
git log --oneline main..feat/comprobar-stock
```

```text
8e63b68 (HEAD -> feat/comprobar-stock, origin/feat/comprobar-stock) feat(pedidos): comprobar_stock
837db1b feat(pedidos): StockInsuficiente
```

Son los commits de tu rama que `main` no tiene. Con tres puntos, el cambio se compara con la base común de las dos ramas, F, así que se ve solo lo que hizo tu rama:

```bash
git diff --stat main...feat/comprobar-stock
```

```text
 app/pedidos/service.py | 10 ++++++++++
 1 file changed, 10 insertions(+)
```

El pull request se abre en GitHub ([[pull-requests]]) y muestra estos dos commits y este cambio: ahí lo revisa Diego y lo comprueba la verificación automática.

### Parte 5. Integrar con squash, como el botón de GitHub

```bash
# en tienda-api/, en feat/comprobar-stock, con el pull request aprobado
git switch main
```

```text
Switched to branch 'main'
Your branch is up to date with 'origin/main'.
```

```bash
git merge --squash feat/comprobar-stock
```

```text
Updating f386dee..8e63b68
Fast-forward
Squash commit -- not updating HEAD
 app/pedidos/service.py | 10 ++++++++++
 1 file changed, 10 insertions(+)
```

Git ve que bastaría un fast-forward, pero con `--squash` no mueve `main`: deja el cambio entero en el staging, y el commit lo haces tú ([[merge-rebase-squash]]):

```bash
git commit -m "feat(pedidos): regla del stock"
```

```text
[main 7266d27] feat(pedidos): regla del stock
 1 file changed, 10 insertions(+)
```

```bash
git log --oneline --graph
```

```text
* 7266d27 (HEAD -> main) feat(pedidos): regla del stock
* f386dee (origin/main, origin/HEAD) refactor(pedidos): sumar sin crear la lista
* f2e6e9b feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

`main` tiene un solo commit nuevo, S, con los dos de la rama, y `origin/main` sigue en F. En la tienda no lo subes: `main` está protegida y no admite push directo, así que este commit lo crea en GitHub el botón *Squash and merge* del pull request, y tú lo traes con `git pull`.

### Parte 6. Borrar la rama, en el remoto y en tu repositorio

```bash
# en tienda-api/, en main, con el squash hecho
git push origin --delete feat/comprobar-stock
```

```text
To ../tienda-api.git
 - [deleted]         feat/comprobar-stock
```

La rama del remoto ya no hace falta: en GitHub la borra el botón *Delete branch* del pull request integrado, o GitHub sola si el repositorio lo tiene configurado.

```bash
git branch -d feat/comprobar-stock
```

```text
error: the branch 'feat/comprobar-stock' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feat/comprobar-stock'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

`-d` solo borra una rama cuyos commits ya están en su rama remota, mientras existe, o en la rama en la que estás ([[ramas-y-head]]). La remota ya no existe, y `main` no tiene los dos commits de la rama, sino S, un commit nuevo con el mismo cambio. Con `-D` la borra igual, sin perder nada: el cambio entero está en S.

```bash
git branch -D feat/comprobar-stock
```

```text
Deleted branch feat/comprobar-stock (was 8e63b68).
```

---
title: "Reescribir historia: commit --amend y rebase interactivo"
short: Reescribir historia
summary: "commit --amend reemplaza el último commit, y el rebase interactivo deja editar, juntar o quitar varios. Los dos crean commits nuevos."
concepts:
  amend:
    name: commit --amend
    aliases:
      - enmendar
  rebase-interactivo:
    name: rebase interactivo
    aliases:
      - interactive rebase
      - rebase -i
      - reword
      - drop
  fixup:
    name: fixup
    aliases:
      - --fixup
      - --autosquash
      - squash
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Tu último commit, que aún no subiste, tiene un error en el mensaje. ¿Qué haces?
        options:
          - "`git revert HEAD`"
          - "`git commit --amend`"
          - "`git commit --fixup=HEAD`"
          - "`git reset --hard HEAD~1`"
        answer: 1
        why: "`--amend` reemplaza el último commit por uno nuevo con el mensaje corregido, y como nadie más lo tiene, reescribirlo no molesta a nadie. `git revert` añadiría un commit que deshace el cambio, `--fixup` corrige el contenido y deja el mensaje como está, y `reset --hard` quitaría el commit y su cambio."
      - q: Quieres juntar en uno cuatro commits `wip` de tu rama antes de pedir revisión. ¿Qué haces?
        options:
          - "`git commit --amend` cuatro veces"
          - "`git rebase -i`, con `fixup` en tres de ellos"
          - "`git commit --fixup` para cada uno"
          - "`git reset --hard HEAD~4`"
        answer: 1
        why: "En la lista del rebase interactivo, `fixup` junta cada commit con el de arriba, y los cuatro quedan en uno. `--amend` solo reemplaza el último, `--fixup` crea commits nuevos en lugar de juntar los que hay, y `reset --hard` quitaría los cuatro con sus cambios."
      - q: ¿Cuál de estos comandos no reescribe la historia?
        options:
          - "`git commit --amend`"
          - "`git rebase -i`"
          - "`git revert`"
          - "`git reset --hard HEAD~1`"
        answer: 2
        why: "`git revert` solo añade un commit nuevo que deshace otro, y lo que había sigue igual. `--amend` y el rebase interactivo crean commits nuevos en lugar de los que tocan, y `reset --hard` quita commits de la rama."
---

## definition

Reescribir la historia es cambiar commits que ya hiciste, y Git lo hace de una sola forma: crea commits nuevos en su lugar.

- **`git commit --amend`** reemplaza el último commit por otro, con el mensaje o el contenido corregidos.
- **El rebase interactivo** (`git rebase -i`) abre una lista con varios commits de tu rama, y en ella decides qué hacer con cada uno: dejarlo, cambiar su mensaje, juntarlo con otro o quitarlo.

## analogy

Es corregir el borrador antes de entregarlo: juntar dos párrafos (dos commits en uno), corregir un título (el mensaje) o quitar uno que sobraba (un commit). Lo que ya imprimiste y repartiste (lo que tu equipo ya tiene) no se corrige así: se publica una fe de erratas, que en Git es un commit nuevo.

## problem

Una rama con commits como "wip" o "ahora sí" es difícil de revisar, porque no dice qué hace cada paso, y casi no sirve después a las herramientas que buscan en qué commit apareció un error, que se explican en un tema posterior de la pista ([[bisect-blame-y-log]]). Limpiarla antes de pedir revisión deja una historia que cuenta qué se hizo y por qué. El precio es que todo esto reescribe: cada commit que tocas cambia de hash, y con él todos los que vienen después ([[hash-de-git]]). Por eso se hace en tu rama y antes de que otros la tengan; lo que ya está en una rama compartida se corrige con un commit nuevo, como `git revert` ([[deshacer-cambios]]).

## code:example

### Paso 1. commit --amend: otro mensaje para el último commit

En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`. C y D, los que añaden el descuento de los pedidos grandes, están en `descuento`, que es la rama en la que estás.

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

Quieres que el mensaje de D diga para qué es el descuento, y no solo desde qué monto. `--amend` con `-m` reemplaza el último commit por uno con el mensaje nuevo:

```bash
git commit --amend -m "feat(pedidos): descuento para pedidos grandes"
```

```text
[descuento 836f6a9] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 1 deletion(-)
```

La salida da el hash del commit nuevo, que no es `f671a8a`, el de D: es otro commit, D', con el mismo cambio y otro mensaje. La línea `Date` es la fecha de D, que `--amend` conserva. D quedó sin rama:

```text grafo
      C---D'  descuento ← HEAD
     /
A---B---E     main
```

### Paso 2. Añadir al último commit algo que olvidaste

Te das cuenta de que querías dejar `calcular_total` sumando sin crear la lista, como en [[generadores]], y ya hiciste el cambio en el disco. Con `--no-edit`, `--amend` mete en el último commit lo que hay en el staging y conserva su mensaje:

```bash
git add app/pedidos/service.py
git commit --amend --no-edit
```

```text
[descuento fceddd3] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 2 deletions(-)
```

Otra vez un hash nuevo: el commit de la rama es ahora otro D', con el cambio que faltaba. El dibujo es el mismo, pero el D' del paso 1 también quedó sin rama.

### Paso 3. git rebase -i abre una lista de tus commits

Este paso parte de una copia del estado inicial, con dos commits más que hiciste deprisa: G, `wip`, que suma sin crear la lista, y H, que deja en `calcular_total` una línea `print(subtotal)` para depurar.

```text grafo
      C---D---G---H   descuento ← HEAD
     /
A---B---E             main
```

`git rebase -i` recibe el commit desde el que quieres cambiar las cosas. `HEAD~3` es el tercero antes de HEAD, C, así que la lista trae los tres de encima: D, G y H. Git la abre en tu editor:

```bash editor
git rebase -i HEAD~3
```

```text editor
pick f671a8a # feat(pedidos): descuento desde 100000
pick 9a5437f # wip
pick 561c6dd # print para depurar

# Rebase c43326f..561c6dd onto c43326f (3 commands)
#
# Commands:
# p, pick <commit> = use commit
# r, reword <commit> = use commit, but edit the commit message
# e, edit <commit> = use commit, but stop for amending
# s, squash <commit> = use commit, but meld into previous commit
[...]
```

Cada línea es una orden y el hash de un commit, del más antiguo al más reciente; detrás del `#` va su mensaje, solo para que lo leas, porque Git se guía por el hash. `pick` quiere decir "deja este commit". Debajo, Git explica cada orden en líneas que empiezan con `#`, que no cuentan, y la explicación sigue más abajo.

### Paso 4. Limpiar: reword, fixup y drop

En la lista cambias `pick` por lo que quieres hacer con cada commit, y guardas:

```text editado
reword f671a8a # feat(pedidos): descuento desde 100000
fixup 9a5437f # wip
drop 561c6dd # print para depurar
```

- `reword` deja el commit y te deja cambiar su mensaje.
- `fixup` junta el commit con el de la línea de arriba y descarta su mensaje: G entra en D.
- `drop` quita el commit: H desaparece, y con él el `print`.

Hay otras tres: `edit` detiene el rebase en ese commit, para que lo cambies; `squash` lo junta con el de arriba, como `fixup`, pero te deja combinar los dos mensajes; y cambiar el orden de las líneas cambia el orden de los commits.

Por el `reword`, Git abre el editor otra vez, ahora con el mensaje de D. Lo cambias por el nuevo y guardas:

```text editado
feat(pedidos): descuento para pedidos grandes
```

```text
[detached HEAD aec3d1d] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 1 deletion(-)
Successfully rebased and updated refs/heads/descuento.
```

La primera línea es el commit que deja el `reword`: D con el mensaje nuevo, todavía sin G. Dice `detached HEAD` porque durante el rebase HEAD no está en ninguna rama ([[detached-head]]). Después Git le junta G, y la última línea avisa de que `descuento` quedó actualizada. Donde había tres commits queda uno, D', con el cambio de D y el de G, y sin el `print`:

```text grafo
      C---D'  descuento ← HEAD
     /
A---B---E     main
```

```bash
git log --oneline -2
```

```text
3643d7e (HEAD -> descuento) feat(pedidos): descuento para pedidos grandes
c43326f feat(pedidos): crear_descuento
```

C no se tocó y conserva su hash. D' es un commit nuevo, y su hash no es el de la primera línea de la salida, porque después del `reword` Git le juntó G.

### Paso 5. Durante una revisión: commit --fixup y --autosquash

Otra copia del estado inicial. Ya pediste la revisión de `descuento`, y quien revisa te pide que `calcular_total` sume sin crear la lista; ya hiciste el cambio. Si ahora reescribieras D, quien revisa tendría que volver a leer todo. `git commit --fixup` deja el arreglo en un commit nuevo, I, cuyo mensaje dice a qué commit pertenece:

```bash
git add app/pedidos/service.py
git commit --fixup=f671a8a
```

```text
[descuento 4f42298] fixup! feat(pedidos): descuento desde 100000
 1 file changed, 1 insertion(+), 2 deletions(-)
```

```text grafo
      C---D---I   descuento ← HEAD
     /
A---B---E         main
```

Cuando aprueban el cambio, `--autosquash` prepara la lista sola: pone cada commit `fixup!` debajo del suyo, con la orden `fixup`. Solo tienes que guardarla sin tocar nada:

```bash editor
git rebase -i --autosquash HEAD~2
```

```text editor
pick f671a8a # feat(pedidos): descuento desde 100000
fixup 4f42298 # fixup! feat(pedidos): descuento desde 100000

# Rebase c43326f..4f42298 onto c43326f (2 commands)
[...]
```

```text
Successfully rebased and updated refs/heads/descuento.
```

```text grafo
      C---D'  descuento ← HEAD
     /
A---B---E     main
```

I entró en D, que conserva su mensaje y tiene un hash nuevo.

### Paso 6. Si te pasa: quité con drop algo que necesitaba

Este paso parte de la copia de los pasos 3 y 4, después de un rebase en el que pusiste `drop` también en la línea de G: el cambio de G, sumar sin crear la lista, se fue con él, y la rama quedó en D:

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

El reflog guarda dónde estaba HEAD antes del rebase ([[reflog]]):

```bash
git reflog -4
```

```text
f671a8a (HEAD -> descuento) HEAD@{0}: rebase (finish): returning to refs/heads/descuento
f671a8a (HEAD -> descuento) HEAD@{1}: rebase (start): checkout HEAD~3
561c6dd HEAD@{2}: commit: print para depurar
9a5437f HEAD@{3}: commit: wip
```

La línea de arriba es el final del rebase, y la de `rebase (start)`, su comienzo. Justo antes, en `HEAD@{2}`, está H: la rama como estaba antes del rebase. Vuelves ahí con `git reset --hard`, que lleva la rama a ese commit y deja el disco como él:

```bash
git reset --hard HEAD@{2}
```

```text
HEAD is now at 561c6dd print para depurar
```

```text grafo
      C---D---G---H   descuento ← HEAD
     /
A---B---E             main
```

G y H están otra vez en la rama, y puedes repetir el rebase, ahora con `fixup` en la línea de G.

## bad

```bash
git commit --amend -m "feat(pedidos): descuento para pedidos grandes"
```

```text
[descuento 836f6a9] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 1 deletion(-)
```

```bash sin-ejecutar
git push --force   # Diego ya había traído descuento
```

Reemplazas un commit que Diego ya trajo de `descuento` y obligas al repositorio compartido a tomar el nuevo. Su copia tiene D y la tuya D': las dos historias ya no coinciden, y lo que Diego haga encima de D choca con la tuya. El repositorio compartido y el push forzado se explican en un tema posterior de la pista ([[remotos]]).

## good

```bash sin-ejecutar
git push                      # durante la revisión: solo commits fixup nuevos, sin forzar nada
git push --force-with-lease   # al final, después de --autosquash, si nadie más usa la rama
```

Mientras dura la revisión, cada arreglo es un commit `fixup` nuevo que se sube con un push normal: nadie pierde nada y quien revisa ve solo lo nuevo. Al final, cuando ya nadie más trabaja en la rama, juntas los arreglos con `--autosquash` (el paso 5) y subes la rama con `--force-with-lease`, que se niega si alguien subió algo que no tienes y se explica en un tema posterior de la pista ([[force-with-lease]]).

## interview

Para el último commit uso `git commit --amend`, que lo reemplaza por uno nuevo con el mensaje o el contenido corregidos. Para varios uso el rebase interactivo, `git rebase -i`: en su lista puedo cambiar mensajes con `reword`, juntar commits con `squash` o `fixup`, quitarlos con `drop`, parar en uno con `edit` y cambiar el orden. Todo eso crea commits nuevos: cambian de hash los que toco y los que vienen después. Por eso lo hago en mi rama y antes de pedir revisión, nunca en una historia compartida. Durante una revisión prefiero `git commit --fixup` y, al final, `git rebase -i --autosquash`: así quien revisa solo ve los cambios nuevos.

## myths

- **"`--amend` edita el commit."** Crea uno nuevo con otro hash y deja el anterior sin rama: en el paso 1, D' no es `f671a8a`, y D sigue en el repositorio un tiempo, como cualquier commit huérfano.
- **"`squash` y `fixup` son lo mismo."** Los dos juntan un commit con el de arriba, pero `squash` te deja combinar los dos mensajes y `fixup` descarta el del commit que se junta.
- **"El rebase interactivo solo cambia los commits que marco."** También cambian de hash todos los que vienen después del primero que tocas, porque cada commit guarda el hash de su padre. En el paso 4, C conserva el suyo porque está antes de D, el primero que cambió.

## team

- "Limpia tu historia antes de pedir revisión", si el equipo integra los commits tal como están en la rama. La tienda integra cada [[pull-request]] con squash ([[merge-rebase-squash]]): a `main` solo llega un commit por cambio, y los de la rama se ven solo durante la revisión.
- Durante la revisión, solo commits `fixup` nuevos: quien revisa no tiene que volver a leer todo después de cada push forzado.

---
title: "Reflog: recuperar commits perdidos"
short: Reflog
summary: "El reflog apunta cada posición por la que pasaron HEAD y tus ramas. Con él recuperas commits tras un reset, un rebase o una rama borrada."
concepts:
  orig-head:
    name: ORIG_HEAD
    aliases: []
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Tras un `git reset --hard HEAD~2`, dos commits desaparecieron de `git log`. ¿Qué usas para encontrarlos?
        options:
          - "`git log --oneline --all`"
          - "`git reflog`"
          - "`git branch rescate`, en el commit en el que estás"
          - Nada, ya no hay forma de recuperarlos
        answer: 1
        why: "`git reflog` guarda cada posición por la que pasó HEAD, también la de antes del reset: ahí está el hash del último de los dos, y con él creas una rama o vuelves con `git reset --hard`. `git log --all` solo muestra los commits a los que llega alguna rama, y una rama en el commit en el que estás no llega a ellos. Los commits siguen en el repositorio."
      - q: ¿Qué afirmación sobre el reflog es correcta?
        options:
          - Se sube al repositorio compartido con cada `git push`
          - Es local y sus entradas caducan
          - Guarda también los cambios que nunca entraron en un commit
          - Solo registra commits
        answer: 1
        why: "Es de tu copia del repositorio: no viaja con `git push`, y Git borra sus entradas pasado un tiempo (90 días por defecto, y 30 las de commits a los que ya no llega la rama). No guarda lo que nunca entró en un commit, y registra mucho más que commits: resets, rebases, merges y cambios de rama."
---

## definition

El **reflog** es un registro local de cada posición por la que pasaron HEAD y cada una de tus ramas: cada commit, reset, rebase, merge o cambio de rama deja en él una línea con el hash del commit en el que quedaron. Un commit al que ya no llega ninguna rama sigue en el repositorio hasta que Git lo limpia, y el reflog guarda su hash: con él se recupera.

## analogy

El reflog es el historial del navegador: aunque cerraste la pestaña (moviste o borraste la rama), la página sigue en el historial (el reflog guarda dónde estuvo HEAD), y desde ahí la vuelves a abrir (le das una rama al commit). Como el historial, es de tu equipo y no del de nadie más (es local), y se borra solo pasado un tiempo (sus entradas caducan).

## problem

Casi nada de lo que llegó a un commit se pierde de verdad: un `reset --hard`, un rebase o una rama borrada dejan los commits sin rama, pero siguen ahí. Sin el reflog habría que saber su hash de memoria; con él, basta mirar dónde estaba HEAD antes del accidente. Y conviene conocer sus límites para no confiarse: es de tu máquina, caduca y no guarda lo que nunca entró en un commit.

## code:example

### Paso 1. El accidente: un commit que desaparece

En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`. C y D, los que añaden el descuento de los pedidos grandes, están en `descuento`, que es la rama en la que estás.

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

Un `git reset --hard HEAD~1` de más, como en [[deshacer-cambios]], lleva `descuento` a C:

```bash
git reset --hard HEAD~1
```

```text
HEAD is now at c43326f feat(pedidos): crear_descuento
```

```text grafo
      C       descuento ← HEAD
     /
A---B---E     main
```

D ya no sale en la historia: `git log --oneline --all`, que muestra los commits de todas las ramas, no lo encuentra.

```bash
git log --oneline --all
```

```text
f2e6e9b (main) feat(core): decorador registrar
c43326f (HEAD -> descuento) feat(pedidos): crear_descuento
328b2d1 feat(pedidos): calcular el total
bce4b0e chore: estructura inicial de la tienda
```

### Paso 2. Git apuntó cada movimiento de HEAD

`git reflog` muestra, de la más reciente a la más antigua, cada posición por la que pasó HEAD:

```bash
git reflog
```

```text
c43326f (HEAD -> descuento) HEAD@{0}: reset: moving to HEAD~1
f671a8a HEAD@{1}: checkout: moving from main to descuento
f2e6e9b (main) HEAD@{2}: commit: feat(core): decorador registrar
328b2d1 HEAD@{3}: checkout: moving from descuento to main
f671a8a HEAD@{4}: commit: feat(pedidos): descuento desde 100000
c43326f (HEAD -> descuento) HEAD@{5}: commit: feat(pedidos): crear_descuento
328b2d1 HEAD@{6}: checkout: moving from main to descuento
328b2d1 HEAD@{7}: commit: feat(pedidos): calcular el total
bce4b0e HEAD@{8}: commit (initial): chore: estructura inicial de la tienda
```

Cada línea tiene el hash del commit en el que quedó HEAD, un nombre para esa posición y qué la movió; entre paréntesis, las ramas que apuntan hoy a ese commit, que por eso salen también en una línea antigua con el mismo hash. `HEAD@{0}` es donde está ahora, `HEAD@{1}` donde estaba un movimiento antes, y así hacia atrás. Las más antiguas son los commits de la historia de ejemplo y los cambios de rama (`checkout: moving from main to descuento`); la primera, el reset del paso 1. `HEAD@{1}` es D, `f671a8a`: el commit que desapareció.

### Paso 3. Volver al commit perdido

`HEAD@{1}` sirve como nombre de un commit en cualquier comando. Con `git reset --hard HEAD@{1}`, `descuento` vuelve a donde estaba antes del accidente:

```bash
git reset --hard HEAD@{1}
```

```text
HEAD is now at f671a8a feat(pedidos): descuento desde 100000
```

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

D vuelve a estar en la rama. Si prefieres no mover nada, `git branch rescate f671a8a` crea una rama nueva en D y deja `descuento` donde está, como en el paso 6.

### Paso 4. El reflog de una rama, y ORIG_HEAD

Cada rama tiene además su propio reflog, con lo que le pasó a ella sola:

```bash
git reflog show descuento
```

```text
f671a8a (HEAD -> descuento) descuento@{0}: reset: moving to HEAD@{1}
c43326f descuento@{1}: reset: moving to HEAD~1
f671a8a (HEAD -> descuento) descuento@{2}: commit: feat(pedidos): descuento desde 100000
c43326f descuento@{3}: commit: feat(pedidos): crear_descuento
328b2d1 descuento@{4}: branch: Created from HEAD
```

Son las cinco veces que se movió `descuento`: cuando se creó, sus dos commits y los dos resets. Aquí no salen los cambios de rama, que mueven HEAD y no a `descuento`.

`ORIG_HEAD` es otro nombre que Git escribe solo: los comandos que mueven la rama de golpe (`reset`, `merge`, `rebase`) guardan en él dónde estaba antes. Después del reset del paso 3, apunta a C:

```bash
git rev-parse --short ORIG_HEAD
```

```text
c43326f
```

Por eso `git reset --hard ORIG_HEAD` deshace el último reset, merge o rebase, sin buscar nada en el reflog.

### Paso 5. Lo que el reflog no hace

El reflog tiene tres límites:

- **Es local.** No viaja con `git push` y no está en el repositorio compartido del equipo, que se explica en un tema posterior de la pista ([[remotos]]). Un clon nuevo empieza un reflog propio, con una sola entrada: la del clon.
- **Caduca.** Git borra por su cuenta las entradas de más de 90 días, y las de commits a los que ya no llega la rama, a los 30. Son los valores por defecto de `gc.reflogExpire` y `gc.reflogExpireUnreachable`. Cuando ya ninguna entrada apunta a un commit huérfano, Git lo borra al limpiar el repositorio.
- **No guarda lo que nunca entró en un commit.** Un cambio que solo estaba en el disco no pasó por HEAD. Si llegaste a hacer `git add`, el contenido del archivo sí está en el repositorio, y `git fsck --lost-found` lo encuentra: lo copia en `.git/lost-found/other/`.

### Paso 6. Si te pasa: borré una rama que no estaba integrada

Este paso parte de una copia del repositorio como estaba al empezar el tema, en `main`. Borras `descuento` con `-D`, sin haberla integrado:

```bash
git branch -D descuento
```

```text
Deleted branch descuento (was f671a8a).
```

```text grafo
A---B---E     main ← HEAD
```

La salida dice a qué commit apuntaba: `was f671a8a`, que es D. Con ese hash le vuelves a dar su rama, y C y D reaparecen:

```bash
git branch descuento f671a8a
```

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

Si la salida ya no está a la vista, el hash está en `git reflog`: HEAD pasó por D cuando hiciste ese commit. El reflog propio de `descuento`, en cambio, se borró con ella.

## interview

Con el reflog. Git registra en mi repositorio cada posición por la que pasa HEAD, y cada rama tiene la suya, también después de un `reset --hard`, un rebase o al borrar una rama. Ejecuto `git reflog`, busco la entrada de antes del accidente, por ejemplo `HEAD@{1}`, y creo una rama en ese hash o hago `git reset --hard` a ese punto; si fue el último reset, merge o rebase, `ORIG_HEAD` ya apunta ahí. Funciona porque el commit sigue en el repositorio hasta que caduca su entrada del reflog, 30 días por defecto para un commit sin rama. El límite es que el reflog es local y no salva cambios que nunca entraron en un commit.

## myths

- **"Si hice `reset --hard`, lo perdí todo."** Perdiste lo que no estaba en ningún commit. Los commits siguen ahí y el reflog tiene sus hashes: en el paso 3, D vuelve con `HEAD@{1}`.
- **"El reflog está en GitHub."** Es solo de tu copia del repositorio: no viaja con `git push`, y un clon nuevo empieza el suyo con una sola entrada. Si un commit solo lo tenía un compañero en su máquina, solo su reflog lo tiene.
- **"El reflog lo guarda todo."** Guarda posiciones de HEAD y de las ramas, es decir, commits. Un cambio que nunca entró en un commit no está en él; a lo sumo, si hiciste `git add`, `git fsck --lost-found` encuentra el contenido del archivo (el paso 5).

## team

- Un mensaje para quien llega: antes de entrar en pánico o de borrar el repositorio, `git reflog`.
- Antes de una operación arriesgada, como un rebase grande, una rama de respaldo en el commit en el que estás: `git branch respaldo/antes-del-rebase` cuesta un segundo, y no caduca.
- El reflog no está en GitHub: es de cada copia. Si se perdió un commit que solo tenía otra persona, el rescate lo hace ella, en su máquina.

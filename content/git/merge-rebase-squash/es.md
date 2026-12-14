---
title: "Merge, rebase o squash: cuándo usar cada uno"
short: Merge, rebase o squash
summary: "Merge, rebase y squash llevan el mismo código a main y dejan historias distintas. Qué queda con cada uno y cuál elige la tienda."
concepts:
  squash-merge:
    name: squash merge
    aliases:
      - merge --squash
      - squash and merge
exercises:
  - type: choice
    prompt: ¿Cómo queda el grafo?
    items:
      - q: En `main` ejecutas `git merge --squash descuento` y después haces el commit. ¿Cómo queda?
        code: |2
                C---D   descuento
               /
          A---B---E     main ← HEAD
        lang: text
        options:
          - A---B---E---M, y M tiene dos padres, E y D
          - A---B---E---S en main, y descuento sigue en D
          - A---B---E---C'--D', con main y descuento en D'
          - A---B---E---S en main, y descuento se borra sola
        answer: 1
        why: "El squash crea S, un commit normal, con un solo padre, que lleva todos los cambios de C y D. `descuento` no se mueve ni se borra, y Git no la da por integrada: para borrarla hace falta `-D`."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Integraste `descuento` en `main` con squash, sigues haciendo commits en `descuento` y la vuelves a integrar. ¿Qué pasa?
        options:
          - Nada raro, porque Git sabe que la rama ya se integró
          - Vuelve a traer los commits viejos, y puede haber conflictos con su propio código
          - La rama se pone al día sola con un rebase
          - Git se niega a integrar la misma rama dos veces
        answer: 1
        why: "C y D no son ancestros de `main`: Git no sabe que su cambio ya entró dentro de S. La integración nueva los vuelve a traer, y si el commit nuevo toca las mismas líneas, choca con la versión de S."
---

## definition

Hay tres formas de llevar a `main` el trabajo de una rama. Las tres dejan el mismo código, y cada una deja una historia distinta:

- **Merge commit**: conserva todos los commits de la rama y añade uno que une las dos, con dos padres. No reescribe nada, y la historia de `main` queda con bifurcaciones.
- **Rebase y fast-forward**: copia los commits de la rama encima de `main` y después mueve `main` hasta ellos. La historia queda en una sola línea, con todos los commits, a costa de reescribir la rama.
- **Squash**: junta todos los cambios de la rama en un solo commit nuevo encima de `main`. `main` queda con un commit por integración, pero pierde el detalle de cada commit, y la rama hay que borrarla.

## analogy

Son tres formas de archivar una reunión. El merge commit es el acta completa, con cada intervención y la hora en que se juntaron los grupos (todos los commits y el que los une). El rebase es la misma acta pasada en limpio y en orden (todos los commits, en una sola línea). El squash es solo el resumen: "se aprobó el descuento" (un commit con todo el cambio).

## problem

Cada forma cambia lo que puedes hacer después con la historia de `main`: cómo deshaces una integración entera, cuánto detalle queda para buscar el commit que metió un error, y si alguien tiene que forzar un push. Si cada persona integra a su manera, `main` mezcla las tres y nadie sabe qué esperar de su historia.

## code:example

### Paso 1. El mismo punto de partida

En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`. C y D, los que añaden el descuento de los pedidos grandes, están en `descuento`. Los pasos 2, 3 y 4 integran `descuento` en `main` de las tres formas, y cada uno parte de una copia del repositorio en este mismo punto:

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

### Paso 2. Merge commit: todos los commits y uno que los une

`--no-ff` pide el merge commit aunque bastara un fast-forward; aquí no bastaría, porque las ramas se separaron, pero es la opción que usa un equipo que quiere siempre el merge commit.

```bash
git merge --no-ff --no-edit descuento
```

```text
Merge made by the 'ort' strategy.
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

```text grafo
      C---D       descuento
     /     \
A---B---E---M     main ← HEAD
```

```bash
git log --oneline --graph   # la historia que queda en main
```

```text
*   b5a81d8 (HEAD -> main) Merge branch 'descuento'
|\
| * f671a8a (descuento) feat(pedidos): descuento desde 100000
| * c43326f feat(pedidos): crear_descuento
* | f2e6e9b feat(core): decorador registrar
|/
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

`main` tiene todos los commits, C y D incluidos, y M, que los une. Nada cambió de hash.

### Paso 3. Rebase y fast-forward: todos los commits, en una línea

`git rebase main descuento` es lo mismo que cambiar a `descuento` y hacer `git rebase main`: copia C y D encima de E ([[rebase]]).

```bash
git rebase main descuento
```

```text
Successfully rebased and updated refs/heads/descuento.
```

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

```text grafo
A---B---E---C'--D'  main ← HEAD
                    descuento
```

```bash
git log --oneline --graph   # la historia que queda en main
```

```text
* e5421f3 (HEAD -> main, descuento) feat(pedidos): descuento desde 100000
* 37f92a4 feat(pedidos): crear_descuento
* f2e6e9b feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

Una sola línea, con los dos commits de la rama, pero como copias, C' y D', con hashes nuevos: la rama se reescribió.

### Paso 4. Squash: un solo commit con todo el cambio

`git merge --squash` junta los cambios de C y D en tu working directory y en el staging, como si hiciera un merge, pero no hace el commit ni mueve `main`. Lo dice la salida:

```bash
git merge --squash descuento
```

```text
Squash commit -- not updating HEAD
Automatic merge went well; stopped before committing as requested
```

El commit lo haces tú, con un mensaje que describe el cambio entero:

```bash
git commit -m "feat(pedidos): descuento para pedidos grandes"
```

```text
[main 781081f] feat(pedidos): descuento para pedidos grandes
 1 file changed, 12 insertions(+), 1 deletion(-)
```

S es un commit normal, con un solo padre, E, y lleva todo lo que hicieron C y D. `descuento` no se movió.

```text grafo
      C---D       descuento
     /
A---B---E---S     main ← HEAD
```

```bash
git log --oneline --graph   # la historia que queda en main
```

```text
* 781081f (HEAD -> main) feat(pedidos): descuento para pedidos grandes
* f2e6e9b feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

Un commit por integración, y `main` no tiene ni C ni D.

### Paso 5. Después del squash, Git no ve la rama como integrada

Con la rama ya en `main`, lo normal es borrarla:

```bash
git branch -d descuento
```

```text
error: the branch 'descuento' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D descuento'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

Git se niega: C y D no son ancestros de `main`, porque S es un commit nuevo y Git no sabe que lleva su cambio. Hay que forzar el borrado con `-D`:

```bash
git branch -D descuento
```

```text
Deleted branch descuento (was f671a8a).
```

```text grafo
A---B---E---S     main ← HEAD
```

### Paso 6. Cuál elegir

Las tres dejan el mismo código en `main`. Lo que cambia:

- **Merge commit.** `main` queda con bifurcaciones y todos los commits. No reescribe nada. Una integración entera se deshace revirtiendo M con `git revert -m 1`, que dice cuál de sus dos padres es el de `main`. Las herramientas que buscan qué commit metió un error llegan hasta el commit exacto. Su riesgo es una historia con mucho ruido; va bien para ramas que viven mucho tiempo.
- **Rebase y fast-forward.** `main` queda en una línea con todos los commits. Reescribe la rama, así que su riesgo es el push forzado y los duplicados si la rama era compartida. Deshacer la integración entera es revertir commit a commit. La búsqueda de errores llega al commit exacto; va bien para equipos que cuidan cada commit.
- **Squash.** `main` queda en una línea con un commit por integración. No reescribe `main`, pero los commits de la rama no llegan a ella. Deshacer la integración es revertir un solo commit, S. La búsqueda de errores llega a S, no al commit exacto de dentro. Su riesgo es seguir usando la rama después; va bien para cambios pequeños.

Deshacer un commit con `git revert` y buscar el commit que metió un error se explican en temas posteriores de la pista ([[git-revert]], [[bisect-blame-y-log]]).

## bad

Después del squash del paso 4, seguiste en `descuento`, hiciste otro commit, G, que suma sin crear la lista, y volviste a `main` para integrarla otra vez. `main..descuento` lista los commits de `descuento` que `main` no tiene ([[merge]]).

```bash
git log --oneline main..descuento   # lo que traería la integración
```

```text
717f876 (descuento) refactor(pedidos): sumar sin crear la lista
f671a8a feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

```bash
git merge descuento
```

```text
Auto-merging app/pedidos/service.py
CONFLICT (content): Merge conflict in app/pedidos/service.py
Automatic merge failed; fix conflicts and then commit the result.
```

La integración nueva vuelve a traer C y D, que ya entraron dentro de S, y G cambia las mismas líneas que S: Git se detiene con un conflicto contra el código de la propia rama.

## good

Después del squash del paso 4 borraste `descuento`. El cambio siguiente parte de `main`, que ya tiene S:

```bash
git switch -c suma-sin-lista
```

```text
Switched to a new branch 'suma-sin-lista'
```

```bash
git add app/pedidos/service.py
git commit -m "refactor(pedidos): sumar sin crear la lista"
```

```text
[suma-sin-lista 23d5de2] refactor(pedidos): sumar sin crear la lista
 1 file changed, 1 insertion(+), 2 deletions(-)
```

```bash
git log --oneline main..suma-sin-lista   # lo que traería la integración
```

```text
23d5de2 (HEAD -> suma-sin-lista) refactor(pedidos): sumar sin crear la lista
```

La rama nueva parte de S, así que su integración trae solo el commit nuevo.

## interview

Las tres integran el mismo código y cambian la historia que queda. El merge conserva todos los commits y añade un merge commit: es seguro porque no reescribe nada, pero la historia queda ramificada. El rebase vuelve a aplicar mis commits sobre `main` y deja historia lineal, a costa de reescribir mi rama, así que solo lo uso en ramas que no comparto. El squash junta toda la rama en un commit: `main` queda muy limpio y deshacer una integración es revertir un solo commit, pero se pierde el detalle de cada commit, y la rama hay que borrarla después. Una política que se defiende bien: squash para integrar los cambios en `main`, rebase local para tener la rama al día y merge commit para ramas de larga vida.

## myths

- **"El rebase es la forma moderna y el merge, la antigua."** Sirven para cosas distintas: el merge conserva el contexto, cuándo se juntaron las ramas y qué traía cada una; el rebase ordena una historia que solo tienes tú.
- **"Con squash se pierde el trabajo de la rama."** Se pierde el detalle, no el trabajo: S lleva todos los cambios de C y D (el paso 4), pero en un solo commit, así que `main` ya no dice qué cambió cada uno. Quien busque el commit que metió un error llegará a S, no a C o a D.
- **"Una historia lineal es una historia correcta."** Lineal se lee más fácil. Correcta quiere decir que cada commit funciona y su mensaje describe bien su cambio, y eso no lo garantiza ninguna de las tres.

## team

- Elegir un método, configurar el repositorio para que solo permita ese y dejarlo escrito: lo que importa es que todo el equipo integre igual. GitHub deja elegir qué métodos permite cada repositorio.
- El equipo de la tienda integra con squash: un commit por cambio en `main`, con un mensaje de Conventional Commits, que se deshace con un solo revert.
- Rebase local para tener cada rama al día con `main` antes de integrarla, y merge commit solo para ramas de larga vida, donde importa conservar cuándo se juntaron.

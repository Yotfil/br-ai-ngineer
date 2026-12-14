---
title: "Tags y versionado semántico"
short: Tags y versiones
summary: "Un tag es un nombre fijo para un commit: marca una versión y no se mueve. El versionado semántico dice qué número sube con cada cambio."
concepts:
  tag:
    name: tag
    aliases:
      - etiqueta
      - tag anotado
      - annotated tag
      - tag ligero
  semver:
    name: versionado semántico
    aliases:
      - semantic versioning
      - SemVer
      - MAJOR.MINOR.PATCH
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: ¿Qué distingue un tag anotado de uno ligero?
        options:
          - Es un objeto propio, con autor, fecha y mensaje
          - Avanza con cada commit nuevo
          - Solo existe en el remoto
          - Se crea con `git branch`
        answer: 0
        why: "El ligero es solo un nombre que apunta a un commit; el anotado es un objeto de Git, de tipo `tag`, con quién lo creó, cuándo y un mensaje. Ninguno de los dos avanza, que es lo que hace una rama, y los dos se crean con `git tag` en tu repositorio."
      - q: La tienda está en `v1.1.0`, y corriges un error en el cálculo del total sin cambiar nada más. ¿Qué versión publicas?
        options:
          - "`v1.1.1`"
          - "`v1.2.0`"
          - "`v2.0.0`"
          - "`v1.1.0` otra vez, moviendo el tag al commit del arreglo"
        answer: 0
        why: "Una corrección compatible sube el parche, el tercer número. `v1.2.0` sería para una funcionalidad nueva y `v2.0.0` para un cambio incompatible. Y un tag publicado no se mueve: quien ya lo tiene se quedaría con otro commit bajo el mismo nombre."
---

## definition

Un **tag** (etiqueta) es un nombre fijo para un commit: a diferencia de una rama, no avanza cuando haces commits nuevos. Hay dos clases. El **ligero** es solo el nombre apuntando al commit. El **anotado** es un objeto propio de Git, con quién lo creó, cuándo y un mensaje, y es el que se usa para las versiones. El **versionado semántico** (*semantic versioning*, SemVer) numera las versiones `MAJOR.MINOR.PATCH`: el primer número sube con un cambio incompatible, el segundo con una funcionalidad nueva compatible y el tercero con una corrección.

## analogy

Un tag es una placa atornillada a una página del cuaderno: marca "aquí salió la versión 1.1" (un commit) y no se mueve aunque el cuaderno siga creciendo (aunque la rama avance). El anotado es la placa con una inscripción: quién la puso, cuándo y por qué.

## problem

Para desplegar, volver a una versión anterior o saber qué incluye cada versión, hace falta un nombre que siempre señale el mismo commit: una rama no sirve, porque avanza. Por eso cada versión lleva su tag. Y como otros confían en que ese nombre no cambie, un tag publicado no se mueve: quien ya lo tiene se quedaría con otro commit bajo el mismo nombre.

## code:example

### Paso 1. Un tag es un nombre fijo para un commit

En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`. C y D, los que añaden el descuento de los pedidos grandes, están en `descuento`.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
              origin/main
```

`git tag` con un nombre crea un tag ligero en el commit en el que estás:

```bash
git tag v1.0.0
git log --oneline -1
```

```text
f2e6e9b (HEAD -> main, tag: v1.0.0, origin/main) feat(core): decorador registrar
```

`tag: v1.0.0` aparece junto a E, al lado de las ramas. Es el mismo número que la tienda declara en `FastAPI(version="1.0.0")`.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
              origin/main, v1.0.0
```

Cuando `main` avance, `v1.0.0` seguirá en E.

### Paso 2. Ligero o anotado

Integraste `descuento` en `main` con squash, como hace la tienda ([[merge-rebase-squash]]): S es el commit con todo el descuento de los pedidos grandes, y `main` avanzó. `v1.0.0` se quedó en E:

```text grafo
      C---D   descuento
     /
A---B---E     origin/main, v1.0.0
         \
          S   main ← HEAD
```

Para la versión nueva creas un tag anotado: `-a` lo hace anotado y `-m` le da su mensaje.

```bash
git tag -a v1.1.0 -m "Versión 1.1.0: descuento para pedidos grandes"
```

```text grafo
      C---D   descuento
     /
A---B---E     origin/main, v1.0.0
         \
          S   main ← HEAD
              v1.1.0
```

`git cat-file -t` dice de qué tipo es el objeto al que lleva cada nombre ([[objetos-de-git]]):

```bash
git cat-file -t v1.0.0
```

```text
commit
```

```bash
git cat-file -t v1.1.0
```

```text
tag
```

El ligero lleva directamente al commit; el anotado es un objeto `tag`, que guarda quién lo creó, cuándo, el mensaje y el commit al que apunta.

### Paso 3. Los tags no viajan con git push

Subes `main` con un push normal (el número de hilos y la velocidad cambian en cada push, como en [[remotos]]):

```bash
git push
```

```text
Enumerating objects: 9, done.
Counting objects: 100% (9/9), done.
Delta compression using up to 14 threads
Compressing objects: 100% (5/5), done.
Writing objects: 100% (5/5), 698 bytes | 698.00 KiB/s, done.
Total 5 (delta 1), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
   f2e6e9b..781081f  main -> main
```

`main` del remoto ya tiene S, pero los tags no subieron: `git ls-remote --tags origin`, que le pregunta al remoto qué tags tiene, no imprime nada.

```bash
git ls-remote --tags origin
```

Un tag se sube por su nombre:

```bash
git push origin v1.1.0
```

```text
Enumerating objects: 1, done.
Counting objects: 100% (1/1), done.
Writing objects: 100% (1/1), 186 bytes | 186.00 KiB/s, done.
Total 1 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 * [new tag]         v1.1.0 -> v1.1.0
```

```bash
git ls-remote --tags origin
```

```text
a7bdfd9d9014076e79feb78891800778660f375c	refs/tags/v1.1.0
781081f3973214eb1025b730cfd0b455ba5614ad	refs/tags/v1.1.0^{}
```

El remoto tiene ahora `v1.1.0`. La primera línea es el objeto `tag`; la segunda, terminada en `^{}`, el commit al que apunta, S. `v1.0.0` no subió: solo lo tienes tú. Con `git push --follow-tags`, Git sube además los tags anotados que apuntan a commits que estás subiendo. Y para borrar un tag, `git tag -d` en tu repositorio y `git push origin --delete` con su nombre en el remoto.

```text grafo
      C---D   descuento
     /
A---B---E     v1.0.0
         \
          S   main ← HEAD
              origin/main, v1.1.0
```

### Paso 4. El versionado semántico

Una versión tiene tres números, `MAJOR.MINOR.PATCH`, y lo que cambió dice cuál sube. Desde `v1.1.0`:

- Corriges un error sin cambiar nada más: sube el parche, el tercero. `v1.1.1`.
- Añades una funcionalidad sin romper lo que ya funcionaba: sube el segundo, y el parche vuelve a cero. `v1.2.0`.
- Cambias algo de forma que lo de antes deja de funcionar igual, por ejemplo una respuesta de la API con otra forma: sube el primero, y los otros dos vuelven a cero. `v2.0.0`.

Es lo que dicen los tipos de Conventional Commits ([[conventional-commits]]): `fix` sube el parche, `feat` el segundo número y un `!` el primero. Y el versionado semántico pide lo mismo que Git: una versión publicada no cambia, y cualquier modificación sale como una versión nueva.

### Paso 5. git describe: a cuántos commits del último tag

Después de publicar `v1.1.0`, hiciste en `main` otro commit, G: le pusiste a `calcular_total` el decorador `registrar`, como en [[tres-areas]].

```text grafo
      C---D       descuento
     /
A---B---E         v1.0.0
         \
          S       origin/main, v1.1.0
           \
            G     main ← HEAD
```

`git describe --tags` dice dónde estás respecto al último tag:

```bash
git describe --tags
```

```text
v1.1.0-1-ga470d00
```

Son tres partes: el último tag al que llega HEAD, `v1.1.0`; cuántos commits hay encima, uno; y `g` seguido del hash abreviado del commit en el que estás, G. Sin `--tags`, `git describe` solo cuenta los tags anotados.

## bad

```bash sin-ejecutar
git tag -f v1.1.0                 # mueve v1.1.0 a otro commit
git push --force origin v1.1.0    # y obliga al remoto a aceptarlo
```

Mueves un tag que ya está publicado y fuerzas el push, porque Git rechaza cambiar un tag en el remoto sin `--force`. Quien ya tenía `v1.1.0` sigue con el de antes: Git no cambia un tag en una copia que ya lo tiene, así que hay dos "versión 1.1.0" con código distinto.

## good

```bash sin-ejecutar
git tag -a v1.1.1 -m "Versión 1.1.1: corrige el cálculo del total"   # una versión nueva
git push origin v1.1.1
```

Un error en una versión publicada se corrige con una versión nueva. `v1.1.0` sigue siendo lo que todos descargaron, y `v1.1.1` dice que hay un arreglo.

## interview

Un tag es un nombre fijo para un commit. El ligero es solo el nombre; el anotado es un objeto con autor, fecha y mensaje, y es el que uso para las versiones. `git push` no sube los tags: los subo por su nombre, o con `--follow-tags`. Con el versionado semántico, el primer número sube con un cambio incompatible, el segundo con una funcionalidad compatible y el tercero con una corrección. Y un tag publicado no se mueve: si una versión tiene un error, saco otra.

## myths

- **"`git push` sube los tags."** No: en el paso 3, después del push, el remoto no tenía ninguno. Se suben por su nombre o con `--follow-tags`.
- **"Un tag es una rama que no avanza."** El ligero se parece a eso, pero el anotado es además un objeto propio, de tipo `tag`, con autor, fecha y mensaje (el paso 2).
- **"Puedo corregir un tag publicado moviéndolo."** Quien ya lo descargó se queda con el de antes, porque Git no cambia un tag que ya tiene: habría dos versiones con el mismo nombre. Se publica una versión nueva.

## team

- Las versiones se marcan con tags anotados, mejor desde la verificación automática que a mano, para que no dependan de quién publica.
- Con los mensajes en Conventional Commits, hay herramientas, como semantic-release, que leen la historia, calculan la versión siguiente y escriben el registro de cambios.

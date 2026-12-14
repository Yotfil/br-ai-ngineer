---
title: "Depurar con Git: bisect, blame y log"
short: Bisect, blame y log
summary: "git log busca en la historia, git blame dice qué commit tocó cada línea y git bisect encuentra por mitades el commit que trajo un error."
concepts:
  bisect:
    name: git bisect
    aliases:
      - bisect
      - búsqueda binaria
      - bisect run
  blame:
    name: git blame
    aliases:
      - blame
  pickaxe:
    name: git log -S
    aliases:
      - pickaxe
      - log -G
      - log -L
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Algo se rompió entre la última versión que funcionaba y hoy, con 300 commits de por medio. ¿Qué usas?
        options:
          - "`git blame`"
          - "`git bisect`"
          - "`git log -S`"
          - "`git log --graph`"
        answer: 1
        why: "`git bisect` busca por mitades entre un commit bueno y uno malo: unos 9 pasos para 300 commits (2 multiplicado 9 veces da 512), o ninguno a mano con `git bisect run`. `blame` dice qué commit tocó cada línea, `-S` necesita saber qué texto buscar, y `--graph` solo dibuja la historia."
      - q: Quieres saber en qué commit apareció por primera vez la función `crear_descuento`. ¿Qué usas?
        options:
          - "`git log -S \"crear_descuento\"`"
          - "`git blame`"
          - "`git log --grep \"crear_descuento\"`"
          - "`git bisect`"
        answer: 0
        why: "`-S` lista los commits que cambiaron cuántas veces aparece ese texto: el más antiguo es el que la añadió. `blame` solo dice qué commit tocó por última vez cada línea, `--grep` busca en los mensajes de los commits, y `bisect` necesita un commit bueno y uno malo."
      - q: ¿Qué muestra `git log -S "MINIMO_PARA_DESCUENTO"`?
        options:
          - Los commits cuyo mensaje contiene MINIMO_PARA_DESCUENTO
          - Los commits que cambiaron cuántas veces aparece MINIMO_PARA_DESCUENTO en los archivos
          - Los archivos que contienen MINIMO_PARA_DESCUENTO
          - Las ramas con MINIMO_PARA_DESCUENTO en el nombre
        answer: 1
        why: "Es el pickaxe: busca en los cambios de cada commit, no en los mensajes, y solo cuenta los que añaden o quitan el texto. Para buscar en los mensajes está `--grep`."
      - q: ¿Cuántos pasos necesita `git bisect`, más o menos, para 1.000 commits?
        options:
          - "10"
          - "100"
          - "500"
          - "30"
        answer: 0
        why: "Cada paso parte en dos lo que queda por mirar, y 2 multiplicado 10 veces da 1.024: con unos 10 pasos, de 1.000 commits queda uno."
---

## definition

Tres herramientas para responder preguntas sobre la historia:

- **`git log`** busca en ella: con `-S` y un texto, lista los commits que añadieron o quitaron ese texto, llamado *pickaxe* (pico).
- **`git blame`** dice, para cada línea de un archivo, qué commit la tocó por última vez, quién y cuándo.
- **`git bisect`** busca el primer commit que trajo un error partiendo la historia por la mitad una y otra vez: tú le dices si cada commit que te enseña está bien o mal.

## analogy

`git bisect` es buscar una palabra en el diccionario abriéndolo por la mitad, y luego por la mitad de la mitad: cada vez que dices "más adelante" o "más atrás" (commit malo o bueno), descartas la mitad de las páginas que quedaban (de los commits). `git blame` es la nota de "última modificación" al margen de cada renglón de un contrato: dice quién cambió ese renglón y cuándo, y te deja ir a leer por qué.

## problem

Sin estas herramientas, encontrar cuándo entró un error es leer commits uno por uno. Con `git bisect`, el trabajo crece muy despacio con la historia: cada paso descarta la mitad, así que mil commits se resuelven en unos 10 pasos, y con `git bisect run` sin hacer nada a mano. Lo útil que resulte depende de la historia. Con commits pequeños que funcionan, el commit que encuentra señala una causa concreta. Con un squash de 2.000 líneas, como el que deja integrar una rama larga de una vez ([[squash-merge]]), solo dice "fue esta integración".

## code:example

### Paso 1. git log responde preguntas sobre la historia

`main` tiene más historia que en los demás temas: el descuento de los pedidos grandes ya entró con squash, y después hay cinco commits pequeños. Uno de ellos tiene un error: un pedido de 63000 pesos, como el del café y la taza ([[proyecto-total-del-pedido]]), ya recibe el descuento. `git log --oneline --graph` la muestra entera, del más nuevo al más antiguo:

```bash
git log --oneline --graph
```

```text
* e613655 (HEAD -> main) docs(core): comentar registrar
* c18d820 chore: ignorar __pycache__
* d7b95f9 docs(pedidos): comentar el descuento
* a0d4eb2 feat(pedidos): registrar cada cálculo del total
* dd19c8d refactor(pedidos): el descuento sin crear la lista
* 6241fb5 feat(pedidos): descuento para pedidos grandes
* f2e6e9b feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

El descuento está en `app/pedidos/service.py`: un pedido de `MINIMO_PARA_DESCUENTO` pesos o más paga un 10 % menos. `git log -S` con un texto lista los commits que cambiaron cuántas veces aparece en los archivos, es decir, los que lo añadieron o lo quitaron:

```bash
git log -S "MINIMO_PARA_DESCUENTO" --oneline
```

```text
6241fb5 feat(pedidos): descuento para pedidos grandes
```

Solo sale el commit que lo creó. Si un commit cambia el valor y no el nombre, `MINIMO_PARA_DESCUENTO` sigue apareciendo las mismas veces, y `-S` no lo encuentra. Para eso está `-G`, que busca el texto en las líneas que cada commit añadió o quitó. Hay dos más que conviene conocer: `--grep` busca en los mensajes de los commits, no en su contenido; y `-L` sigue la historia de un tramo de un archivo o de una función, como `git log -L :calcular_total:app/pedidos/service.py`.

### Paso 2. git blame dice qué commit tocó cada línea

Quieres saber desde cuándo `calcular_total` lleva el decorador `registrar`. `git blame` escribe delante de cada línea el commit que la tocó por última vez, su autor y su fecha; `-L` elige un tramo, aquí las líneas 12 y 13, y `--date=short` acorta la fecha:

```bash
git blame -L 12,13 --date=short app/pedidos/service.py
```

```text
a0d4eb2d (Carla 2026-10-07 12) @registrar
328b2d19 (Carla 2026-10-02 13) def calcular_total(lineas: list[LineaPedido]) -> int:
```

La línea del decorador es de `a0d4eb2`, y la del `def` sigue siendo la del commit que creó `calcular_total`, `328b2d1`. Con el hash, `git show a0d4eb2` enseña ese commit entero: su mensaje y lo que cambió. Para eso sirve `blame`: para encontrar contexto, el commit y su mensaje explican por qué existe una línea, no para buscar a quién culpar. Dos opciones ayudan a que no se quede en cambios que no importan: `-w` no cuenta los cambios de espacios, y `-C` reconoce las líneas que se movieron o copiaron desde otro archivo en el mismo commit.

### Paso 3. git bisect busca por mitades

Sabes que el descuento funcionaba cuando entró, en `6241fb5`, y que hoy falla. `git bisect start` empieza la búsqueda:

```bash
git bisect start
```

```text
status: waiting for both good and bad commits
```

`git bisect bad` marca como malo el commit en el que estás, el último de `main`:

```bash
git bisect bad
```

```text
status: waiting for good commit(s), bad commit known
```

Y `git bisect good` con el hash del commit que funcionaba lo marca como bueno:

```bash
git bisect good 6241fb5
```

```text
Bisecting: 2 revisions left to test after this (roughly 1 step)
[a0d4eb2da494375dce10a5c0f6c8f348763d48f0] feat(pedidos): registrar cada cálculo del total
```

Entre el bueno y el malo hay cuatro commits. Git te deja en uno del medio, `a0d4eb2`, como un HEAD separado ([[detached-head]]), y dice cuántos quedarán por probar después de este. Tu directorio tiene ahora el código de ese commit, y te toca decir si está bien o mal.

### Paso 4. Marcar cada commit hasta llegar al primero malo

Aquí basta con mirar el valor del mínimo. `grep -o` imprime solo el trozo de la línea que coincide:

```bash
grep -o "MINIMO_PARA_DESCUENTO = [0-9]*" app/pedidos/service.py
```

```text
MINIMO_PARA_DESCUENTO = 100000
```

100000 es el valor correcto, así que este commit está bien:

```bash
git bisect good
```

```text
Bisecting: 0 revisions left to test after this (roughly 1 step)
[c18d820969808c0557862f094a05c4a6be32e028] chore: ignorar __pycache__
```

Git descartó la mitad de antes y te lleva a otro commit. Miras otra vez:

```bash
grep -o "MINIMO_PARA_DESCUENTO = [0-9]*" app/pedidos/service.py
```

```text
MINIMO_PARA_DESCUENTO = 10000
```

Aquí el mínimo ya es 10000, con un cero de menos: está mal.

```bash
git bisect bad
```

```text
Bisecting: 0 revisions left to test after this (roughly 0 steps)
[d7b95f955775c0a144713129683a19016874e8a0] docs(pedidos): comentar el descuento
```

```bash
grep -o "MINIMO_PARA_DESCUENTO = [0-9]*" app/pedidos/service.py
```

```text
MINIMO_PARA_DESCUENTO = 10000
```

También está mal, y es el último que quedaba:

```bash
git bisect bad
```

```text
d7b95f955775c0a144713129683a19016874e8a0 is the first bad commit
commit d7b95f955775c0a144713129683a19016874e8a0 (HEAD)
Author: Carla <carla@example.com>
Date:   Thu Oct 8 04:00:00 2026 +0000

    docs(pedidos): comentar el descuento

 app/pedidos/service.py | 6 +++---
 1 file changed, 3 insertions(+), 3 deletions(-)
```

`is the first bad commit`: el error entró en `docs(pedidos): comentar el descuento`. Al añadir los comentarios del descuento, el valor perdió un cero. Cambió tres líneas de `service.py`, como dicen las dos últimas líneas de la salida, y `git show` con ese hash las enseña. `git bisect reset` termina la búsqueda y te devuelve a la rama en la que estabas:

```bash
git bisect reset
```

```text
Previous HEAD position was d7b95f9 docs(pedidos): comentar el descuento
Switched to branch 'main'
```

### Paso 5. git bisect run lo hace solo

Si una orden puede decir si un commit está bien, `git bisect run` la ejecuta en cada commit y marca por ti: si la orden sale con 0, el commit está bien, y si sale con un número del 1 al 127 (salvo el 125, que significa "no se puede probar"), está mal. `grep -q` no imprime nada y sale con 0 si encuentra el texto, y con 1 si no. `git bisect start` admite el commit malo y el bueno, en ese orden:

```bash
git bisect start HEAD 6241fb5
```

```text
Bisecting: 2 revisions left to test after this (roughly 1 step)
[a0d4eb2da494375dce10a5c0f6c8f348763d48f0] feat(pedidos): registrar cada cálculo del total
```

```bash
git bisect run grep -q "MINIMO_PARA_DESCUENTO = 100000" app/pedidos/service.py
```

```text
running 'grep' '-q' 'MINIMO_PARA_DESCUENTO = 100000' 'app/pedidos/service.py'
Bisecting: 0 revisions left to test after this (roughly 1 step)
[c18d820969808c0557862f094a05c4a6be32e028] chore: ignorar __pycache__
running 'grep' '-q' 'MINIMO_PARA_DESCUENTO = 100000' 'app/pedidos/service.py'
Bisecting: 0 revisions left to test after this (roughly 0 steps)
[d7b95f955775c0a144713129683a19016874e8a0] docs(pedidos): comentar el descuento
running 'grep' '-q' 'MINIMO_PARA_DESCUENTO = 100000' 'app/pedidos/service.py'
d7b95f955775c0a144713129683a19016874e8a0 is the first bad commit
commit d7b95f955775c0a144713129683a19016874e8a0
Author: Carla <carla@example.com>
Date:   Thu Oct 8 04:00:00 2026 +0000

    docs(pedidos): comentar el descuento
[...]
```

Llega al mismo commit sin que marques nada. La salida sigue con los archivos que cambió y termina con `bisect found first bad commit`. En un proyecto, la orden suele ser la de las pruebas: en la tienda, `uv run pytest` ([[pytest-y-testclient]]). Al terminar, `git bisect reset`, como en el paso 4.

## interview

Si sé que una versión funcionaba y la actual no, uso `git bisect`: marco un commit bueno y uno malo, y Git busca por mitades, así que mil commits se resuelven en unos 10 pasos; con `git bisect run` y una prueba lo automatizo. Para entender por qué existe una línea uso `git blame`, con `-w` y `-C` si hace falta, y después leo el commit y su mensaje: es contexto, no un culpable. Para saber cuándo apareció o desapareció un texto uso `git log -S`; `-G` si lo que cambió es la línea donde está, `--grep` para los mensajes y `-L` para seguir la historia de una función.

## myths

- **"`git blame` sirve para encontrar culpables."** Sirve para encontrar contexto: el commit, su mensaje y su revisión explican por qué existe esa línea, y lo que busca quien lo usa es entender el cambio.
- **"`git bisect` solo sirve si sé más o menos dónde está el error."** Solo necesita un commit bueno y uno malo; la búsqueda por mitades hace el resto, aunque haya cientos de commits entre ellos.
- **"`git log -S` busca en los mensajes."** Busca en los cambios de cada commit: en el paso 1, `-S "MINIMO_PARA_DESCUENTO"` encontró el commit que creó la constante, cuyo mensaje no la nombra. Para los mensajes está `--grep`.

## team

- Commits pequeños que funcionan y pasan las pruebas: es lo que hace útil a `git bisect`, porque el commit que encuentra señala una causa concreta.
- Un archivo con los hashes de los commits que solo cambian el formato de muchos archivos a la vez (por ejemplo, al pasar un formateador por todo el proyecto), para que `git blame` los salte: `--ignore-revs-file` con ese archivo, o la configuración `blame.ignoreRevsFile` para que valga siempre.

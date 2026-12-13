Este prompt es para **Opus 5.5**. Te toca el **grupo 3 de `pista-git`** (Deshacer y reescribir, y Remotos y equipo): siete temas y una entrada de proyecto, en español e inglés. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto:

- `reglas-fable-specs-opus-implementa.md`. Implementas tú las tareas `[opus]` y delegas las `[sonnet]` al subagente `repetidor`; revisas su diff y ejecutas tú la verificación. Las decisiones no críticas se anotan en `decisiones.md` y sigues; la regla de grupos grandes y margen `[por ratificar]` vale para este cambio (todo cambio visible que la ficha no cubre lleva la marca). Una sesión, un grupo: el 3. Es el grupo más largo (ocho piezas): si el contexto se llena antes de acabar, haz `/relevo` y otra sesión de Opus sigue con el mismo grupo, sin pasar por Fable.
- `plan-de-cambios.md`: el punto 5 y las entradas de "How to apply" que valen para Git, sobre todo las dos últimas, "Lo aprendido por Opus el 2026-12-12 en el grupo 1" y "… en el grupo 2 de `pista-git`".
- `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md`, `verificar-en-el-navegador.md` y `aprender-tecleando-guiado-por-opus.md`.

Lee también `openspec/git-workflow.md` y, del cambio `pista-git`: `design.md`, `content-map.md` (secciones 2, 3, 4 con las fichas de los siete temas del grupo, 5 con la de `proyecto-un-cambio-de-la-rama-al-merge`, y 6), `tasks.md` y `decisiones.md` (1.2, cómo funciona el comprobador, y el grupo 2 entero: es el patrón de cinco temas más y tiene la tabla de enlaces pendientes en 2.7). Y `openspec/guia-de-contenido.md` ("Temas de Git" y "Entradas de proyecto") y `openspec/proyecto-tienda.md` ("El repositorio de la tienda en la pista Git", con "Ejemplos fuera de la tienda en la pista Git").

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-git`. Si no, detente y avisa.
- `git status --short` debe mostrar, y nada más:
  - modificados: `content/git/merge/` y `content/git/tres-areas/` (`es.md`, `en.md` y `meta.yaml`: los enlaces del piloto), `openspec/changes/pista-git/decisiones.md`, `tasks.md` y `openspec/handoff-prompt.md`;
  - sin seguimiento: `content/git/objetos-de-git/`, `ramas-y-head/`, `rebase/`, `merge-rebase-squash/`, `conflictos/`, sus cinco declaraciones en `scripts/check/git/piezas/`, y `openspec/aprendizaje-mcp-playwright.md`, que es del usuario y no se toca ni entra en ningún commit.
- La rama local va un commit por delante de `origin` (`3042a4c`, `docs`, sin push).
- `npm test` en verde (424 pruebas) y `npx tsx scripts/check/git/verificar.ts` en verde (siete piezas, dos idiomas).
- **Lo primero, pregúntale al usuario** si quiere el commit del grupo 2 (recomendación: un commit `feat` con el contenido, las declaraciones, la bitácora y las tareas) y si quiere subir la rama. Solo lo haces si lo pide.

## Estado (2026-12-12)

- **Grupos 1 y 2 hechos y verificados (18 de 40).** Grupo 1: commits `de09f14` y `4e7029e`, ya en GitHub. Grupo 2: todo sin commit, y el `docs` `3042a4c` sin push.
- Del grupo 2 se escribieron `objetos-de-git`, `ramas-y-head`, `rebase`, `merge-rebase-squash` y `conflictos`, en español e inglés. Se añadieron los enlaces del piloto que ya tenían destino y los enlaces entre los temas nuevos.
- Verificado: el comprobador sobre las siete piezas en los dos idiomas, typecheck, 424 pruebas, lint (0 errores, los 15 avisos de siempre), build y el navegador a 1280 y 390 px (todos los grafos caben; el bloque más ancho, 497 px, por debajo del máximo de la pista Python). Sin verificar: la vista previa de Cloudflare del grupo 2, que no se ha subido.
- El comprobador no cambió en el grupo 2.

## Lo que tienes que saber antes de empezar

- **Cómo se escribe una pieza:** como las del grupo 2. Declara `scripts/check/git/piezas/<id>.ts` con su estado, su preparación (`preparar`, `antes` por paso o por bloque: `paso-4`, `paso-4.2`, `bad`, `good`) y las letras de sus commits.
- **Cómo se pegan las salidas sin copiarlas a mano:** escribe los bloques `text` de salida con solo `TODO` y ejecuta `npx tsx scripts/check/git/verificar.ts <id> --salida > salida.txt`. Después, un script corto (en el scratchpad) sustituye cada `TODO` por la salida del bloque `bash` de justo antes, buscándola por el número de línea de su valla. Así se conservan los TAB. El script del grupo 2 se borró con el scratchpad: escríbelo de nuevo.
- **Los hashes de los commits que crea un tema** dependen de cuántos bloques `bash` hay antes en su sección. Cada sección (`code:example`, `bad`, `good`) vuelve a empezar el reloj.
- **Los nombres de un grafo se pegan a la última letra de su línea.** Cada commit con nombre tiene que terminar una línea. Un HEAD separado se dibuja `main, HEAD` o `HEAD` detrás de la letra, sin flecha (patrón de `ramas-y-head`).
- **Un grafo de lo que tiene otra persona puede ser real.** Con el estado `remoto` y la rama subida antes de reescribirla, `origin/<rama>` conserva los originales (paso 5 de `rebase`). Sirve para `remotos` y `reescribir-historia`.
- **Un comando que abre un editor** falla a la vista en el comprobador (`GIT_EDITOR=false`). `reescribir-historia` (tarea 3.3) fija cómo se muestra y se ejecuta: hace falta una marca para un editor preparado (`design.md`, decisión 4, punto 4). Añádela en `scripts/check/git/` y en `content/README.md`, y anótala.
- **Para `remotos` (3.4), sin resolver:** en la pseudoterminal, `git push` muestra `Delta compression using up to 14 threads` (los núcleos de la máquina) y la velocidad (`1.10 MiB/s`), que cambian de una ejecución a otra. Decide allí cómo se muestran y se comparan, y anótalo. Un push rechazado no trae esas líneas (visto en el grupo 2).
- **`estrategias-de-ramas`** (3.5) estrena el paso aparte con ` {fuera}` en la pista. La tabla "Ejemplos fuera de la tienda en la pista Git" dice cuáles van marcados.
- **Enlaces pendientes:** la tabla de `decisiones.md`, 2.7. En este grupo tienen destino `reflog`, `remotos`, `force-with-lease`, `git-reset`, `git-revert`, `git-restore`, `reescribir-historia`, `tags-y-versiones`/`tag`, `conventional-commits`, `rama-protegida`, `github-flow`, `pull-request` y `rebase-interactivo`. Ponlos al terminar cada tema, en los dos idiomas, cambiando solo el enlace (guía, regla 2), y verifica con `git diff --word-diff`.
- **Antes de escribir un tema, cuenta los pasos de su ficha** contra el máximo de cinco antes del rescate y del paso avanzado. La de `conflictos` pedía seis.
- **`scripts/check/exercises.ts`** busca la frase literal. El nombre de una categoría y cada nombre del enunciado tienen que estar en la prosa; lo que solo sale en una salida de Git no cuenta. Pásalo con un `en.md` provisional (copia del `es.md`) si la traducción aún no existe, y bórralo después.
- **`npm run content` falla mientras una pieza solo tiene `es.md`.** Para revisar una traducción, aparta un momento la carpeta de la pieza que esté a medias.

## Qué hacer, en orden (grupo 3 de `tasks.md`)

1. **3.1** `deshacer-cambios` [opus].
2. **3.2** `reflog` [opus].
3. **3.3** `reescribir-historia` [opus]; fija cómo se muestra y se ejecuta un comando que abre un editor.
4. **3.4** `remotos` [opus]; fija cómo se cuenta que el remoto es una carpeta y lo que hace Diego entre paso y paso.
5. **3.5** `estrategias-de-ramas` [opus]; fija el patrón del paso aparte "En otro equipo: …".
6. **3.6** `pull-requests` [opus].
7. **3.7** `tags-y-versiones` [opus].
8. **3.8** [opus] La entrada `proyecto-un-cambio-de-la-rama-al-merge` en español (`content-map.md`, sección 5), con el código publicado de la regla del stock (`errores-y-httpexception`); verificar con `npx tsx scripts/check/project-entry.ts`.
9. **3.9** [sonnet: como 1.6] Las ocho traducciones: un subagente `repetidor` por pieza, lanzado al terminar su español, con el encargo del grupo 2 como patrón (reglas, conceptos dictados exactamente, verificación propia sin el comprobador). Los ejecutas tú al revisar.
10. **3.10** [opus] Verificación del grupo (la definición está en `tasks.md`), con el escenario "Ejemplo fuera de la tienda" sobre `estrategias-de-ramas` y la etiqueta "No está en la tienda" en el navegador.

Al terminar: resumen de cierre y `/relevo`. El grupo 4 es de Opus.

## Preguntas abiertas para Fable

Ninguna que bloquee. Pendiente de Fable, sin bloquear:

- Añadir `tres-areas` a la tabla de temas modelo de `openspec/guia-de-contenido.md`: el piloto ya está leído y aprobado.
- Revisar con el usuario la bitácora de los grupos 1 y 2, junto con la del grupo 3 o cuando el usuario quiera. Si el usuario prefiere hacerlo antes de este grupo, abre Fable en lugar de esta sesión.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Todas las de los grupos 1 y 2. Las `[por ratificar]`:

- **1.6 `tres-areas` (6) y 1.7 `merge` (5):** la lista está en esas dos entradas.
- **2.1 `objetos-de-git` (6):**
  1. Los pasos 2 y 3 siguen los punteros por su hash, en lugar de `'HEAD^{tree}'`.
  2. El paso 1 dibuja el grafo de partida.
  3. Son tres `__init__.py`, no dos.
  4. Usa `git ls-tree -r --abbrev` y la forma `<commit>:<ruta>`.
  5. `definition` es una lista de cuatro puntos.
  6. Tres nombres se presentan en prosa por los ejercicios.
- **2.2 `ramas-y-head` (6):**
  1. El detached HEAD se dibuja `main, HEAD`, sin flecha.
  2. El paso 4 termina con `git switch main`.
  3. El paso 5 renombra a `feat/registro-en-total` y comprueba con `git cat-file -t` que G sigue ahí.
  4. El paso 1 nombra `.git/packed-refs`.
  5. El rescate parte de una copia con H ya hecho.
  6. `bad` se queda en el commit hecho en detached HEAD.
- **2.3 `rebase` (4):**
  1. El grafo del paso 5 es real: estado `remoto` y `origin/descuento`.
  2. Usa el reflog de la rama con `--no-decorate`.
  3. Una frase dice que la salida pone *interactive rebase* aunque no lo sea.
  4. La nota de `good` añade que en una rama compartida se integra con merge.
- **2.4 `merge-rebase-squash` (4):**
  1. Usa `git rebase main descuento`.
  2. Los pasos 2 a 4 terminan con `git log --oneline --graph`.
  3. El commit del squash se hace con `-m`, con el mensaje `feat(pedidos): descuento para pedidos grandes`.
  4. `good` parte de la rama ya borrada.
- **2.5 `conflictos` (6):**
  1. Cinco pasos y no seis.
  2. Usa `tail -n 13`.
  3. La resolución se muestra como un bloque `python`.
  4. El paso 4 ejecuta `--ours`.
  5. "Cómo reducirlos" va en `team`.
  6. Una frase nueva en `definition`.

## Restos de la integración

- Las ramas `feature/pista-poo` y `feature/pista-sql` siguen en local, y en GitHub siguen esas dos y otras seis ya fusionadas; el usuario puede borrarlas.

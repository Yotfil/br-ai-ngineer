Este prompt es para **Opus 5.5**. Cambio de OpenSpec en curso: **`pista-git`** (la pista Git: 19 temas y 2 entradas de proyecto). Te toca el **grupo 4 de `tasks.md`, "Herramientas, enlaces y cierre"** (tareas 4.1 a 4.12), el último del cambio. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto:

- `reglas-fable-specs-opus-implementa.md`. Implementas tú las tareas `[opus]` y delegas las `[sonnet]` al subagente `repetidor`; revisas su diff y ejecutas tú la verificación (el informe del subagente no es prueba). Las decisiones no críticas se anotan en `openspec/changes/pista-git/decisiones.md` y sigues. Vale la regla de grupos grandes y margen `[por ratificar]`: todo cambio visible que la ficha no cubre lleva la marca, aunque sea pequeño; solo te detienes en los casos (a) a (e) de `tasks.md`, "Cuándo sigue Opus y cuándo se detiene". Una sesión, un grupo. El grupo 4 tiene doce tareas: si no cabe en esta sesión, lo termina otra sesión de Opus, sin pasar por Fable, con su propio relevo.
- `plan-de-cambios.md`: el punto 5 y las entradas de "How to apply" que valen para Git, sobre todo las cuatro últimas ("Lo aprendido por Opus el 2026-12-12 en el grupo 1", "… en el grupo 2", "… en el grupo 3 de `pista-git`" y "… el 2026-12-13 al cerrar el grupo 3").
- `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md`, `verificar-en-el-navegador.md` y `aprender-tecleando-guiado-por-opus.md`.

Lee también `openspec/git-workflow.md` y, del cambio `pista-git`: `design.md` (decisiones 2 a 5, 8, 10, 13 y 14), `content-map.md` (secciones 1 a 6: las fichas de los cinco temas del grupo, la de `proyecto-kit-de-rescate`, "Lo que Fable ejecutó" y "Fuentes de lo que no se ejecuta"), `tasks.md` (las definiciones de "Escribir un tema", "Traducir un tema" y "Verificación del grupo") y `decisiones.md` (1.2, cómo funciona el comprobador; 3.3 y 3.4, las marcas del editor y lo que varía en `push`/`fetch`; 3.8, la entrada de proyecto anterior, que es el patrón de la 4.6; y la sección "Destino en el grupo 4", al final de "Enlaces pendientes"). Y `openspec/guia-de-contenido.md` ("Temas de Git" y "Entradas de proyecto") y `openspec/proyecto-tienda.md` ("El repositorio de la tienda en la pista Git", con la tabla "Ejemplos fuera de la tienda en la pista Git", que fija los pasos ` {fuera}` de `cherry-pick-y-stash`, `hooks-y-ci` y `repos-grandes`).

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-git`. Si no, detente y avisa.
- `git status --short` debe mostrar, y nada más:
  - modificados: los `es.md`, `en.md` y `meta.yaml` de trece piezas de `content/git/` (los enlaces puestos: `tres-areas`, `merge`, `objetos-de-git`, `ramas-y-head`, `rebase`, `merge-rebase-squash`, `conflictos`, `deshacer-cambios`, `reflog`, `reescribir-historia`, `remotos`, `estrategias-de-ramas` y `pull-requests`; algunas solo el `meta.yaml`), `openspec/changes/pista-git/decisiones.md`, `tasks.md`, `openspec/handoff-prompt.md`, `scripts/content/contenido-claro.test.ts` y `src/graph/graph.test.ts`;
  - sin seguimiento: `content/git/proyecto-un-cambio-de-la-rama-al-merge/`, `scripts/check/git/piezas/proyecto-un-cambio-de-la-rama-al-merge.ts` y `openspec/aprendizaje-mcp-playwright.md`, que es del usuario y no se toca ni entra en ningún commit.
- La rama local está igual que `origin` (`4a53c67`).
- `npm test` en verde (424 pruebas) y `npx tsx scripts/check/git/verificar.ts` en verde (quince piezas, dos idiomas, "Todo coincide").
- **Lo primero, pregúntale al usuario** si quiere el commit de lo pendiente del grupo 3 antes de seguir (recomendación: un commit `feat` con la entrada de proyecto y su declaración, los enlaces, las dos pruebas, la bitácora, las tareas y este relevo) y si quiere subir la rama. Solo lo haces si lo pide.

## Estado (2026-12-13)

- **Grupos 1, 2 y 3 hechos: 28 de 40 tareas.** En GitHub: `4e7029e` (grupo 1), `9e5efd2` (grupo 2) y `4a53c67` (los siete temas del grupo 3).
- **Sin commit**, de la segunda sesión del grupo 3: la entrada `proyecto-un-cambio-de-la-rama-al-merge` en ES/EN (el inglés, de un subagente `repetidor`, revisado), los 32 enlaces pendientes con destino en el grupo 3 (en los dos idiomas, solo enlaces: comprobado con `git diff --word-diff=porcelain`) y dos pruebas que cuentan las entradas de proyecto, que ahora son diez.
- **Verificado** en esa sesión: el comprobador de Git sobre las quince piezas en los dos idiomas, `npm run content` (103 temas, 342 nodos, 922 enlaces), typecheck, 424 pruebas, lint (sin errores; cinco avisos ya existentes en `src/shell/`), build, y el navegador a 390 y 1280 px (ningún grafo se desplaza; ningún bloque pasa de 505 px; la etiqueta "No está en la tienda" en los pasos 3 y 4 de `estrategias-de-ramas`). **Sin verificar:** la vista previa de Cloudflare de lo que aún no tiene commit.
- **Cómo se pegan las salidas** (decisiones 3.0): el tema se escribe con bloques `text` que dicen solo `TODO`, y un script pega en ellos la salida de `npx tsx scripts/check/git/verificar.ts <id> --salida`, por número de línea de la valla `bash`. El script vive en el scratchpad de cada sesión: vuelve a escribirlo.

## Qué hacer, en orden (grupo 4 de `tasks.md`)

1. **4.1 a 4.5** [opus]: escribir `cherry-pick-y-stash`, `bisect-blame-y-log` (con su estado propio `largo`, que describes en `decisiones.md` al crearlo: solo código publicado), `gitignore-y-secretos`, `hooks-y-ci` y `repos-grandes`, cada uno con su ficha de `content-map.md` (sección 4) y sus ejercicios (sección 6), su declaración en `scripts/check/git/piezas/` y su entrada en `decisiones.md` (fuentes, materia de entrevista, enlaces pendientes y ejercicios). Los pasos de la tabla "Ejemplos fuera de la tienda" llevan ` {fuera}`, todos los pasos seguidos de un mismo ejemplo. Lo que necesita una herramienta que no está instalada (`git filter-repo`, `git lfs`) va en ` ```bash sin-ejecutar `, confirmado en su documentación.
2. **4.6** [opus]: la entrada `proyecto-kit-de-rescate` en español (`content-map.md`, sección 5), con `decisiones.md` 3.8 como patrón: una parte puede llevar varios bloques, uno por comando que imprime. Cada parte parte de `base` o de `remoto` con el accidente ya hecho por la preparación, y su comentario inicial lo dice; si dos partes necesitan estados distintos, decide cómo montarlos (en `walkthrough` el comprobador monta el estado una sola vez; `r.montar(...)` en `antes` sirve para volver a empezar, como en `merge-rebase-squash`) y anótalo. Compruébala con la compilación y con `npx tsx scripts/check/project-entry.ts proyecto-kit-de-rescate`, y adapta las dos pruebas que cuentan las entradas de proyecto (`scripts/content/contenido-claro.test.ts` y `src/graph/graph.test.ts`: once).
3. **4.7** [sonnet: como 1.6]: las seis traducciones, un subagente `repetidor` por pieza, lanzado al terminar su español. El encargo de la 3.9 sirve de patrón: la regla de no inventar, la definición de "Traducir un tema", los textos ya fijados (título, rótulos de los pasos, comentarios de los bloques), el vocabulario de la pista ("automated checks", "staging area"), que los comandos, los mensajes de commit, los nombres y los bloques `text` no se traducen, el `summary` de 140 caracteres como máximo, y su verificación sin el comprobador (`npm run content`, la comparación de bloques y enlaces). Revisas tú cada una con el comprobador, `npm run content` y la lectura entera. Dos traducciones a la vez no compilan si otra pieza aún no tiene `en.md`.
4. **4.8** [opus]: los enlaces desde la pista Python (`design.md`, decisión 10) y los pendientes de la sección "Destino en el grupo 4" de `decisiones.md`, en los dos idiomas, cambiando solo el enlace: entre paréntesis al final de la frase que dice "se explica en un tema posterior", como en 3.10. Comprueba que la lista de pendientes queda vacía y los escenarios que nombra la tarea.
5. **4.9 a 4.12** [opus]: la pista entera contra las specs y su prueba propia (como `scripts/content/pista-poo-completa.test.ts`); el recorrido en el navegador en los dos idiomas y a 390 px; los README y `version` a `0.5.0`; y la verificación final. En el relevo de cierre, para Fable 5.2, la lista completa de entradas `[por ratificar]` que el usuario aún no ha ratificado.

Al terminar el grupo (o la sesión, si el grupo no cabe): resumen de cierre y `/relevo`. Con las 40 tareas hechas, sigue **Fable 5.2** para revisar `decisiones.md` antes de archivar.

## Preguntas abiertas para Fable

Ninguna que bloquee. Pendiente de Fable, sin bloquear:

- Añadir `tres-areas` a la tabla de temas modelo de `openspec/guia-de-contenido.md` (sección "Temas modelo"): el piloto ya está leído y aprobado.
- Revisar con el usuario la bitácora de los grupos 1 a 3 (`decisiones.md`) cuando quiera: antes del grupo 4 (en ese caso, abre Fable en lugar de esta sesión) o junto con la del grupo 4, antes de archivar.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Todas las de los grupos 1, 2 y 3. Las `[por ratificar]`:

- **Grupos 1 y 2:** las listas de 1.6, 1.7 y 2.1 a 2.5 (37 entradas).
- **Grupo 3**, una lista por pieza en su entrada:
  - **3.1 `deshacer-cambios` (7):** pasos 3 a 5 desde copias; `git cat-file -t` en el paso 4; orden de las tres órdenes del paso 1; el rescate sin `git switch`; `git merge` tras revertir el merge; `bad` y `good` sobre E con los dos push sin ejecutar; la frase sobre la salida de `git revert`.
  - **3.2 `reflog` (6):** un clon nuevo tiene una entrada; `HEAD@{1}` sin comillas; `git rev-parse ORIG_HEAD`; la frase de los paréntesis; el reflog de la rama se borra con ella; dónde deja `fsck` lo que encuentra.
  - **3.3 `reescribir-historia` (9):** las marcas del editor; los pasos 1 y 2 sin G ni H; las letras G, H e I; el mismo cambio en tres formas; un solo `git rebase -i` en dos pasos; el `reword` como `text editado` de una línea; frases sobre lo que se ve; el rescate con `git reflog -4`; `bad` y `good`.
  - **3.4 `remotos` (9):** el push rechazado en el paso 2; el commit G de Carla; el `git pull` sin opción; frases sobre la salida (incluida `origin/HEAD`); el `--amend` del paso 5; el rescate sin ejecutar; `bad` y `good` ejecutados; sin el alias "origin"; el alias `pushf`.
  - **3.5 `estrategias-de-ramas` (5):** `git branch -a` en el paso 1; la rama `feat/registro`; el recorrido de Git Flow como lista; la frase de DORA; `bad` y `good` como listas de ramas.
  - **3.6 `pull-requests` (6):** la rama corta es `descuento`; tres puntos antes que dos; la frase de la `main` protegida de la tienda; `bad` y `good` como listas de pull requests; un tercer malentendido; el resumen acortado.
  - **3.7 `tags-y-versiones` (5):** `v1.0.0` ligero en E y `v1.1.0` anotado en S; el orden del paso 3; el commit G del paso 5; `bad` y `good` sin ejecutar; solo semantic-release en `team`.
  - **3.8 `proyecto-un-cambio-de-la-rama-al-merge` (6):** varios bloques por parte y notas de hasta cuatro frases; Diego ya subió F al empezar; la parte 6 borra primero la rama del remoto (sin eso, `git branch -d` la borraba); los mensajes de commit; dónde va el código en `service.py`; la nota de la parte 5 sobre la `main` protegida.
- **3.10:** la forma de los enlaces puestos (entre paréntesis al final de la frase; tres en lugar de la palabra) no lleva marca, pero el usuario puede revisarla.

## Restos de la integración

- Las ramas `feature/pista-poo` y `feature/pista-sql` siguen en local, y en GitHub siguen esas dos y otras seis ya fusionadas; el usuario puede borrarlas.

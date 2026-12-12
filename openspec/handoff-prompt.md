Este prompt es para **Opus 5.5**. Te toca el **grupo 2 de `pista-git`** (Modelo interno e Integrar cambios): cinco temas en español e inglés y los enlaces pendientes del piloto. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto:

- `reglas-fable-specs-opus-implementa.md`. Implementas tú las tareas `[opus]` y delegas las `[sonnet]` al subagente `repetidor`; revisas su diff y ejecutas tú la verificación. Las decisiones no críticas se anotan en `decisiones.md` y sigues; la regla de grupos grandes y margen `[por ratificar]` vale para este cambio (todo cambio visible que la ficha no cubre lleva la marca). Una sesión, un grupo: el 2. No sigas con el 3 aunque te sobre contexto.
- `plan-de-cambios.md`: el punto 5 y las entradas de "How to apply" que dicen que valen para Git, sobre todo la última, "Lo aprendido por Opus el 2026-12-12 en el grupo 1 de `pista-git`".
- `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md`, `verificar-en-el-navegador.md` y `aprender-tecleando-guiado-por-opus.md`.

Lee también `openspec/git-workflow.md` y, del cambio `pista-git`: `design.md`, `content-map.md` (secciones 2, 3, 4 con las fichas de los cinco temas, y 6), `tasks.md` y `decisiones.md` (el grupo 1 entero: cómo funciona el comprobador y las decisiones de forma de los dos temas del piloto). Y `openspec/guia-de-contenido.md` ("Temas de Git") y `openspec/proyecto-tienda.md` ("El repositorio de la tienda en la pista Git").

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-git`. Si no, detente y avisa.
- `git status --short` debe mostrar solo: `openspec/changes/pista-git/decisiones.md` y `tasks.md` modificados (las respuestas del piloto y la marca de la tarea 1.10, sin commit), `openspec/handoff-prompt.md` modificado (este relevo) y `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca ni entra en ningún commit.
- `npm test` en verde (424 pruebas) y `npx tsx scripts/check/git/verificar.ts` en verde (las dos piezas del piloto, en los dos idiomas).
- **Lo primero, pregúntale al usuario** si quiere un commit `docs` con lo pendiente (las respuestas del piloto y este relevo). Solo lo haces si lo pide.

## Estado (2026-12-12)

- **Grupo 1 hecho y verificado (10 de 40).** Commits `de09f14` (`docs`, la definición de Fable) y `4e7029e` (`feat`, el grupo), rama subida a GitHub y al día con `origin`, sin pull request. La vista previa de Cloudflare compiló en verde y sirve `4e7029e` (`feature-pista-git-br-ai-ngineer.jefryeguevarav.workers.dev`).
- Hecho: el comprobador de Git (`scripts/check/git/`: `historia.ts` con el repositorio de ejemplo, `grafo.ts`, `terminal.py`, `verificar.ts` y `piezas/<id>.ts`, uno por pieza); la sección `team`; los cinco grupos en `content/tracks.yaml`; las pruebas de "Próximamente" pasadas a una pista vacía de prueba; `tres-areas` y `merge` en ES/EN; `content/README.md`, sección "Temas de Git".
- **Piloto leído por el usuario: siete de siete favorables.** Por eso el grupo 2 empieza sin pasar por Fable. El formato de `tres-areas` y `merge` es el patrón.
- Sin verificar: nada pendiente del grupo 1.

## Lo que tienes que saber antes de empezar

- **Cómo se escribe una pieza:** como `content/git/tres-areas/` y `content/git/merge/`, con su declaración en `scripts/check/git/piezas/`. Escribe los bloques `bash`, ejecuta `npx tsx scripts/check/git/verificar.ts <id> --salida` y pega las salidas reales; `--grafos` muestra en cada grafo `git log --graph` con la letra de cada commit. Cada sección (`code:example`, `bad`, `good`) empieza desde el estado de la pieza; una preparación en mitad de un paso va en `antes` (`paso-4`, `paso-2.2`).
- **Los hashes de los commits que crea un tema dependen de cuántos bloques `bash` hay antes en su sección:** si añades o quitas uno, vuelve a pegar los hashes que cambien.
- **Letras:** las de la historia (A a F) se reconocen solas; un merge commit es `M`; una copia de rebase, `C'`; un revert, `R`; cualquier otro commit que cree el tema (G, H, el `S` de un squash) se declara en `letras` de la pieza, por su mensaje. El comprobador falla si un commit alcanzable no tiene letra.
- **Dos ramas en la misma punta:** el segundo nombre va en la línea de abajo, solo, para no pasar de 38 caracteres (como en el paso 4 de `merge`).
- **Un comando que abre un editor** falla a la vista en el comprobador (`GIT_EDITOR=false`): `git merge` sin `--no-edit` y `git commit` sin `-m`. `merge-rebase-squash` tiene `git merge --squash` y `git commit`: escribe el `commit` con `-m`, o añade al comprobador una marca para un editor preparado (`design.md`, decisión 4, punto 4) y anótala.
- **`ramas-y-head`** fija el patrón del paso de rescate "Si te pasa: …" y del detached HEAD en el grafo: el comprobador lee `HEAD` sin flecha a la derecha de un commit como HEAD separado; si necesitas otra notación, cámbialo en `scripts/check/git/grafo.ts` y anótalo. Su rama del paso 3 se llama `registro-en-total`, como la del paso 4 de `merge`.
- **`conflictos`** parte del estado `conflicto` (F en `main`); la resolución tiene que dejar `calcular_total` como el publicado en `proyecto-total-del-pedido`, sin la línea `@registrar` (tarea 2.5).
- **`git rebase` en la pseudoterminal** muestra solo `Successfully rebased and updated refs/heads/descuento.`: el comprobador ya reduce los avisos de progreso a lo que queda en la pantalla.

## Qué hacer, en orden (grupo 2 de `tasks.md`)

1. **2.1** `objetos-de-git` [opus].
2. **2.2** `ramas-y-head` [opus].
3. **2.3** `rebase` [opus].
4. **2.4** `merge-rebase-squash` [opus], después de `rebase`.
5. **2.5** `conflictos` [opus].
6. **2.6** [sonnet: como 1.6] Las cinco traducciones: un subagente `repetidor` por pieza, lanzado al terminar su español, con `tres-areas` y `merge` (ES y EN) como patrón. Los subagentes no ejecutan el comprobador: lo ejecutas tú al revisar.
7. **2.7** [opus] Los enlaces pendientes del piloto que ya tengan destino: la tabla está al final de la entrada 1.7 de `decisiones.md`. En este grupo tienen destino `ramas-y-head`, `hash-de-git`, `conflictos`, `rebase`, `merge-rebase-squash` y `tree`, y los `related` de `merge` (`rama`, `rebase`, `conflictos`, `squash-merge`) y el `tree` de `tres-areas`. Las frases de `merge` que hoy dicen "se explica en un tema posterior" de un tema que ya exista conservan esa frase y ganan el enlace (guía, regla 2). Verifica con `git diff` que no cambió ninguna otra palabra.
8. **2.8** [opus] Verificación del grupo (la definición está en `tasks.md`), con el escenario "Mismos comandos en los dos idiomas" sobre las siete piezas.

Al terminar: resumen de cierre y `/relevo`. El grupo 3 es de Opus; si el usuario quiere, Fable puede revisar antes la bitácora de los grupos 1 y 2.

## Preguntas abiertas para Fable

Ninguna que bloquee. Pendiente de Fable, sin bloquear:

- Añadir `tres-areas` a la tabla de temas modelo de `openspec/guia-de-contenido.md` (el piloto ya está leído y aprobado).
- Revisar con el usuario la bitácora del grupo 1, junto con la del grupo 2 o cuando el usuario quiera.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Todas las del grupo 1 (de 1.0 a 1.10). Las once `[por ratificar]`:

- **1.6 `tres-areas`:** (1) grafos antes y después del commit del paso 4, con la frase de las letras, la rama `descuento` y HEAD; (2) la segunda edición del paso 5 es un comentario en `.gitignore`; (3) el rescate usa `.gitignore` y avisa de `git restore` sin `--staged`; (4) una frase sobre Conventional Commits en el paso 4; (5) los alias "index de Git" / "Git index" en lugar de "index", y "atomic commit"; (6) `git ls-files` en el segundo malentendido.
- **1.7 `merge`:** (1) la rama y G del paso 4 los prepara el comprobador y el texto lo cuenta; (2) el paso 5 parte de una copia del estado inicial y explica las sugerencias de `--ff-only`; (3) la frase que explica el hash en el paso 1; (4) las frases de `--no-edit` y `ort` en el paso 2; (5) la frase de `git merge --abort` en el paso 2.

## Para el grupo 3, sin resolver

En la pseudoterminal, la salida de `git push` trae `Delta compression using up to 14 threads` (los núcleos de la máquina) y la velocidad (`1.10 MiB/s`), que cambian de una ejecución a otra: `remotos` tendrá que decidir cómo mostrarla y compararla.

## Restos de la integración

- Las ramas `feature/pista-poo` y `feature/pista-sql` siguen en local, y en GitHub siguen esas dos y otras seis ya fusionadas; el usuario puede borrarlas.

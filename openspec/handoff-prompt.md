Este prompt es para **Opus 5.5**. Hay dos cambios en curso y esta sesión hace, en este orden: **(1) el cambio `version-visible` entero**, hasta verlo en producción, y **(2) el grupo "1B. Correcciones del piloto" de `pista-sql`**. El usuario lo decidió así el 2026-12-07 para no ir y venir entre modelos. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` (incluido el párrafo "En prueba en el cambio `pista-sql`"), `plan-de-cambios.md`, `explicaciones-sin-numeros-de-tarea.md`, `aprender-tecleando-guiado-por-opus.md` y `verificar-en-el-navegador.md`; y `openspec/git-workflow.md`. Commits, ramas, push, pull requests y tags solo cuando el usuario te los pida en la sesión; los merges los hace él en GitHub. Al hablarle, di qué se hizo, qué tiene que revisar y qué sigue, sin números de tarea.

## Qué comprobar antes de escribir nada

- La rama es `feature/pista-sql` (`git branch --show-current`).
- `git status --short` debe mostrar, modificados y sin commit: en `openspec/changes/pista-sql/`, `content-map.md`, `decisiones.md`, `design.md`, `tasks.md`, `specs/app-shell/spec.md` y `specs/content-model/spec.md`; y `openspec/guia-de-contenido.md`, `openspec/handoff-prompt.md` y `openspec/proyecto-tienda.md`. Sin seguimiento: `openspec/changes/version-visible/` (el cambio nuevo) y `openspec/aprendizaje-mcp-playwright.md`, que es del usuario y no se toca. Si ves otra cosa, detente y dímelo.
- `openspec validate pista-sql --strict` y `openspec validate version-visible --strict` daban válido el 2026-12-07.
- `develop` local está atrasado (`f57a5b5`); en GitHub está en `4481652`.

## Qué decidió el usuario con Fable el 2026-12-07 ("Todo como recomiendas")

1. **Menciones a temas posteriores.** Una cláusula que se enseña en un tema posterior solo se nombra con una frase que diga qué hace y su enlace; sus detalles y excepciones van en su tema, con ejemplo. Guía, regla 2 y punto 15 de la lista de comprobación; `pista-sql`, `design.md`, decisión 16; ficha de `select-y-orden-de-ejecucion` ("Paso 4, corregido tras el piloto"), de `group-by-y-having` y de `ctes-y-union`.
2. **Marca del ejemplo fuera de la tienda.** El título del paso termina en ` {fuera}`; la app muestra la etiqueta "Fuera de la tienda" / "Not the store" y un borde lateral de otro color. También en once momentos publicados de HTTP y REST (tabla en `design.md`, decisión 17). Requisitos en `specs/content-model` y `specs/app-shell` de `pista-sql`.
3. **Ratificadas** las cuatro entradas `[por ratificar]` del grupo 1; ninguna decisión sin marca debió escalarse (`design.md`, decisión 18, y la sección "Revisión de Fable 5.2 del grupo 1" de `decisiones.md`).
4. **Versión visible en la app**, como cambio aparte que llega ya a producción: `openspec/changes/version-visible/` (proposal, design, dos deltas de spec y 10 tareas).
5. **Orden:** primero `version-visible`, después el grupo 1B, y una segunda lectura corta del usuario. Si es favorable, el grupo 2 de `pista-sql` empieza en la sesión siguiente de Opus sin pasar por Fable.

## Parte 1: `version-visible` (grupo 1 de su `tasks.md`, 10 tareas, todas `[opus]`)

- **Lo primero, con el usuario:** el commit `docs` en `feature/pista-sql` de todo lo que dejó Fable, **sin** la carpeta `openspec/changes/version-visible/`. Sin ese commit no se puede cambiar de rama: `handoff-prompt.md` y `git-workflow.md` difieren entre `feature/pista-sql` y `develop`. Después, actualizar `develop` y crear `feature/version-visible` desde ahí; la carpeta del cambio viaja sin seguimiento y se confirma en la rama nueva.
- Antes de escribir código, confirma en la documentación de Cloudflare los nombres `WORKERS_CI_COMMIT_SHA` y `WORKERS_CI_BRANCH` y que llegan también a las vistas previas. Fable solo vio que la página "Workers Builds: Configuration" los lista.
- `openspec/git-workflow.md` lo editas tú en la rama nueva, con el texto de la tarea que lo pide; Fable no lo tocó a propósito.
- El cambio se archiva antes del pull request a `develop` (squash); después, `develop` a `main` (merge commit) y tag `v0.2.4`. Son dos merges del usuario: avísale en cada uno y espera.
- Termina comprobando la línea en producción (`https://br-ai-ngineer.jefryeguevarav.workers.dev`) y enseñándosela al usuario.
- **Traer `develop` a `feature/pista-sql`** no está cubierto por el flujo de Git: pregúntale al usuario antes (propuesta: merge, sin rebase). Si dice que no, el grupo 1B se hace igual; la vista previa de SQL no mostrará la línea de versión.
- Las decisiones no críticas de esta parte van en `openspec/changes/version-visible/decisiones.md`, que no existe todavía.

## Parte 2: grupo 1B de `pista-sql` (7 tareas, todas `[opus]`)

- De vuelta en `feature/pista-sql`. La marca ` {fuera}` es formato nuevo (compilación, lector, rótulos, pruebas) y después contenido: los dos pasos de `claves-y-constraints`, los once momentos de HTTP y REST y el paso 4 de `select-y-orden-de-ejecucion`, en los dos idiomas.
- En `content/rest/` solo cambian 22 líneas de título. Busca en `src/test/` las pruebas que lean títulos de esos temas.
- El bloque de servidor de `rate-limiting` y el de `rest-vs-alternativas` son ejemplos aparte dentro de una sección: se marcan solo si tienen título de paso; si no, quedan como están y lo anotas para Fable. No añadas un título de paso a una sección publicada.
- Ninguna tarea es `[sonnet]`: no hay patrón previo de la marca. Puedes delegar al subagente `repetidor` las copias de la marca en los temas de HTTP y REST una vez hecho el primero, si lo ves limpio.
- Cierra con la segunda lectura: dos preguntas al usuario, con sus respuestas literales en `decisiones.md`.
- El contenedor de PostgreSQL (`docker compose -f scripts/check/sql/compose.yaml up -d`, puerto 5433) hace falta para `verificar.ts`. Los contenedores del usuario (`my-database` en el 5432 y `pgadmin4`) no se tocan.

## Al terminar

Resumen de cierre y `/relevo`. Si la segunda lectura es favorable, el relevo es para **Opus**, con el grupo 2 de `pista-sql`; si no lo es, o si quedó una pregunta, para **Fable**. El pull request de la tanda del grupo 1 de `pista-sql` (con el 1B) sigue pendiente de que el usuario lo pida.

## Recordatorios heredados

- **Enlaces pendientes:** la tabla al final de `decisiones.md` de `pista-sql`. El paso 4 de `select-y-orden-de-ejecucion` sigue enlazando `[[group-by-y-having]]` y `[[cte]]`, pendientes hasta la sesión 2.
- Pendiente de Fable para la tanda siguiente: añadir los dos temas de SQL a la tabla de temas modelo de la guía, cuando la segunda lectura sea favorable.
- Anotado para después, sin tarea: `app/core/correo.py` no aparece en el árbol abreviado de `estructura-del-proyecto`; algunos bloques obligan a desplazar en horizontal; `exercises.ts` da dos avisos permanentes (`async-y-event-loop` y `context-managers`); 404 frente a 410 no entró en `codigos-de-estado`; en el teléfono, la raya de la pestaña activa se queda bajo "Entender" al cambiar de pestaña desde un script.
- La rama `feature/contenido-claro` sigue en GitHub y en local; el usuario puede borrarla.

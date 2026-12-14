Este prompt es para **Opus 5.5**. Cambio de OpenSpec en curso: **`pista-git`** (la pista Git: 19 temas y 2 entradas de proyecto), con **las 40 tareas hechas** y la bitácora revisada por Fable con el usuario el 2026-12-13. Te toca **el cierre**: archivar y, cuando el usuario lo pida, los pull requests y el tag `v0.5.0`. Es una sesión corta. Respóndeme en español.

## Reglas que te aplican

Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` y `plan-de-cambios.md` (el punto 5), y `explicaciones-sin-numeros-de-tarea.md`. Lee también `openspec/git-workflow.md`. En resumen:

- Haces commits, push y pull requests solo cuando el usuario lo pide en esta sesión. Nunca haces push a `main` ni a `develop`; los merges los hace el usuario en GitHub.
- No hay contenido que escribir ni corregir: la revisión de Fable no dejó correcciones. Si al archivar aparece algo que cambie lo que el usuario ve, o una spec que no valida y cuyo arreglo no sea evidente, es una pregunta para Fable: detente y dilo.
- Al usuario le hablas sin números de tarea, y al cerrar le das una lista corta de qué revisar, con la ruta de cada archivo.

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-git`. Si no, detente y avisa.
- La rama en GitHub está en `01ea3aa` (`feat: herramientas, kit de rescate y cierre de la pista Git`). `git status --short` debe mostrar, sin commit, lo que dejó Fable:
  - modificados: `openspec/changes/pista-git/decisiones.md` (sección final, "Revisión de Fable antes de archivar"), `openspec/changes/pista-git/design.md` (decisión 15), `openspec/guia-de-contenido.md` ("Temas de Git" y la tabla de temas modelo), `openspec/proyecto-tienda.md` (hashes definitivos, estado `largo`, excepciones) y este archivo;
  - sin seguimiento: `openspec/aprendizaje-mcp-playwright.md`, que es del usuario y no se toca ni entra en ningún commit.
- Comprueba que todo sigue en verde antes de archivar: `npm run typecheck`, `npm test` (437 pruebas), `npx tsx scripts/check/git/verificar.ts` ("Todo coincide", 42 ✓), `npm run lint`, `npm run build` y `openspec validate pista-git --strict`.

## Qué hacer, en orden (cada paso que cambia el repositorio, con el sí del usuario)

1. **Commit `docs`** de la revisión de Fable (los cinco archivos de arriba).
2. **Archivar:** `openspec archive pista-git`. Después, `openspec validate --specs --strict` (deben validar todas las specs principales) y `npm test` otra vez. Como en `pista-poo`: specs `app-shell`, `concept-graph` y `content-model` actualizadas. Commit del archivado.
3. **Memoria `plan-de-cambios.md`:** anota el cierre en el punto 5. En la tabla de compromisos no hay filas de Git que marcar como hechas (los laboratorios y el simulacro siguen pendientes para los puntos 6 y 7).
4. **Comprobar la vista previa de Cloudflare** de la rama (no se verificó para el último grupo): compilación en verde y la línea de versión con `v0.5.0 · feature/pista-git` y el commit. Dirección y forma de comprobarlo, en la memoria `verificar-en-el-navegador.md`.
5. **Pull request a `develop`**, con merge commit (cambio por tandas; pero ojo: esta pista no abrió ningún pull request intermedio, así que es uno solo con toda la rama; va igualmente con merge commit, como `pista-sql`). Recuérdale al usuario el botón correcto justo antes.
6. Cuando el usuario lo haya fusionado: **pull request de `develop` a `main`**, con merge commit.
7. Cuando lo haya fusionado: **tag anotado `v0.5.0`** ("v0.5.0: pista-git") sobre el merge de `main`, subido; comprobar producción (la línea de versión); y añadir la fila a la tabla de versiones de `openspec/git-workflow.md` en el primer commit de la rama del cambio siguiente, como se hizo con las pistas anteriores.
8. **Relevo para Fable:** el punto siguiente del plan es el 6, Demos y Casos (`plan-de-cambios.md`). Pregunta al usuario el nombre del cambio y si creas ya la rama desde `develop`.

## Qué decidió el usuario en la revisión (2026-12-13, "Todo como recomiendas")

Detalle en `openspec/changes/pista-git/design.md`, decisión 15. En corto: todas las entradas `[por ratificar]` ratificadas; ninguna debió escalarse; sin correcciones; cuatro entradas pequeñas sin marca debieron llevarla y quedan aceptadas; el orden del rescate del secreto vale como lo escribiste (Fable leyó la fuente); `notas.txt` es una excepción aceptada y escrita en la ficha de la tienda; las marcas del editor y la forma de las entradas de proyecto de Git están ya en la guía.

## Preguntas abiertas para Fable

Ninguna.

## Restos de la integración

- Las ramas `feature/pista-poo` y `feature/pista-sql` siguen en local, y en GitHub siguen esas dos y otras seis ya fusionadas; el usuario puede borrarlas.

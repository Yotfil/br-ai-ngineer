Este prompt es para **Opus 5.5**, en una sesión corta de Git; después sigue **Fable 5.2**, que define la pista POO. El cambio `pista-sql` está **terminado y archivado** (`openspec/changes/archive/2026-12-09-pista-sql/`) y no hay ningún cambio en curso. Respóndeme en español.

## Reglas que te aplican

Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md`, `plan-de-cambios.md` (puntos 3 y 4 y la tabla de compromisos) y `explicaciones-sin-numeros-de-tarea.md`, y en el repositorio `openspec/git-workflow.md` (pasos 6 y 7 del ciclo y la tabla de versiones). En resumen:

- Pull requests, tags, ramas y commits, solo cuando el usuario los pida en esta sesión. Nunca push a `main` ni a `develop`. Los merges los hace el usuario en GitHub.
- No defines ningún cambio: eso es de Fable.
- Al hablarle, sin números de tarea: qué se hizo, qué revisar y qué sigue, con palabras.

## Qué comprobar antes de escribir nada

- `git branch --show-current` da `feature/pista-sql`. Sus cuatro últimos commits son los del cierre, ya subidos: `d8faff0` (`feat`, grupo de SQL en la aplicación), `1fcfbaf` (`fix`, correcciones de las dos revisiones), `c203ed3` (`docs`, bitácora y regla) y el del archivado (`docs: archivar pista-sql…`).
- `git status --short` muestra solo `openspec/aprendizaje-mcp-playwright.md`, sin seguimiento: es del usuario y no se toca ni entra en ningún commit. Si ves otra cosa, detente y díselo al usuario.
- `openspec list --json` no da ningún cambio en curso, y `openspec validate --specs --strict` da 6 de 6.
- El pull request de `feature/pista-sql` a `develop`: `gh pr list --head feature/pista-sql --state all`. **Si sigue abierto, el usuario aún no lo ha fusionado:** no hagas nada de lo de abajo y recuérdale el botón "Create a merge commit", no "Squash and merge".

## Estado

- **`pista-sql`, 62 de 62 tareas, archivado el 2026-12-09** por Opus con `openspec archive`. Las specs principales recibieron sus deltas: `app-shell` (1 requisito nuevo y 1 modificado), `concept-graph` (1 modificado) y `content-model` (3 nuevos y 2 modificados).
- **Verificación final** (2026-12-09, antes y después de archivar): `npm run typecheck` y `npm run build` en verde; `npm run lint` sin errores y 14 avisos; `npm test`, 401 pruebas en 23 archivos. `verificar.ts`: "Todo coincide" en las 18 piezas el 2026-12-08 y en `subconsultas` el 2026-12-09. El commit `feat` se probó también solo, en un `git worktree`: 401 pruebas.
- **Un solo pull request a `develop`**, con merge commit, con las tres tandas del cambio (grupos 1 a 6), abierto el 2026-12-09. `version` ya está en `0.3.0`.
- **Tabla de compromisos:** las filas del N+1 y de la inyección SQL quedan marcadas como hechas en la memoria `plan-de-cambios.md`.
- En el commit del archivado, `openspec/guia-de-contenido.md` cambió solo la ruta del diseño de `pista-sql` a la del archivo, como ya hacía con `contenido-claro`.

## Qué hacer, en orden, cuando el usuario lo pida

1. **Tras el merge a `develop`:** pull request de `develop` a `main` con merge commit, con título como los anteriores ("pista-sql a main (v0.3.0)"). Recuérdale el botón justo antes: "Create a merge commit".
2. **Tras el merge a `main`:** tag anotado `v0.3.0` ("pista-sql") sobre ese merge commit, y push del tag.
3. **Rama del cambio siguiente**, como se hizo con `d8addf1` en `pista-sql`: pregunta al usuario el nombre del cambio de POO (por analogía, `pista-poo`), crea `feature/<nombre>` desde `develop` actualizado y haz un primer commit `docs` con el merge de `main` en la fila `v0.3.0` de la tabla de versiones de `openspec/git-workflow.md` y el relevo para Fable. Sube la rama solo si el usuario lo pide.

## Preguntas abiertas para Fable

Ninguna.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Ninguna: el grupo 6 no dejó decisiones ni entradas `[por ratificar]`.

## Lo que sigue después

Fable define la pista POO (punto 4 del plan). Recordatorios para ese relevo:

- El violeta de la marca ` {fuera}` es el color de la pista POO: se decide con el usuario al definirla.
- Compromisos de la tabla que le tocan a POO: inyección de dependencias, inmutabilidad como decisión de diseño y dataclasses.
- La regla de grupos grandes y margen `[por ratificar]` ya vale para todos los cambios (memoria de reglas).
- Al fijar cada ficha: contar sus elementos contra los mínimos del formato y buscar en lo publicado el código que pide mostrar (metodología, práctica 18).
- La rama `feature/version-visible` sigue en GitHub; el usuario puede borrarla.

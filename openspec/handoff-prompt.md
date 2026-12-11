Este prompt es para **Opus 5.5**, en una sesión corta de Git; después sigue **Fable 5.2**, que define la pista Git. El cambio `pista-poo` está **terminado y archivado** (`openspec/changes/archive/2026-12-11-pista-poo/`) y no hay ningún cambio en curso. Respóndeme en español.

## Reglas que te aplican

Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md`, `plan-de-cambios.md` (puntos 4 y 5 y la tabla de compromisos) y `explicaciones-sin-numeros-de-tarea.md`, y en el repositorio `openspec/git-workflow.md` (pasos 6 y 7 del ciclo y la tabla de versiones). En resumen:

- Pull requests, tags, ramas y commits, solo cuando el usuario los pida en esta sesión. Nunca push a `main` ni a `develop`. Los merges los hace el usuario en GitHub.
- No defines ningún cambio: eso es de Fable.
- Al hablarle, sin números de tarea: qué se hizo, qué revisar y qué sigue, con palabras.

## Qué comprobar antes de escribir nada

- `git branch --show-current` da `feature/pista-poo`. Sus últimos commits son los del cierre, ya subidos: `7c436a6` (`feat`, grupo de patrones y cierre), `79655ac` (`docs`, revisión de Fable del grupo 4), `449d78b` (`docs: archivar pista-poo`) y el de este relevo (`docs: relevo tras el cierre de pista-poo`).
- `git status --short` muestra solo `openspec/aprendizaje-mcp-playwright.md`, sin seguimiento: es del usuario y no se toca ni entra en ningún commit. Si ves otra cosa, detente y díselo al usuario.
- `openspec list --json` no da ningún cambio en curso, y `openspec validate --specs --strict` da 6 de 6.
- El pull request #27 (https://github.com/Yotfil/br-ai-ngineer/pull/27), de `feature/pista-poo` a `develop`: `gh pr view 27 --json state,mergeCommit`. **Si sigue abierto, el usuario aún no lo ha fusionado:** no hagas nada de lo de abajo y recuérdale el botón "Create a merge commit", no "Squash and merge".

## Estado

- **`pista-poo`, 39 de 39 tareas, archivado el 2026-12-11** por Opus con `openspec archive`. Las specs principales recibieron sus deltas: `app-shell` (1 requisito modificado), `concept-graph` (1 modificado) y `content-model` (1 nuevo y 1 modificado).
- **Verificación final** (2026-12-11, antes y después de archivar): `npm run typecheck` y `npm run build` en verde; `npm run lint` sin errores y 14 avisos; `npm test`, 416 pruebas en 24 archivos; `openspec validate --specs --strict`, 6 de 6. `python-blocks.py` sobre las 32 piezas de la pista (304 bloques) y el recorrido en el navegador a 1280 y 390 px, el mismo día, al cerrar el grupo 4.
- **Vista previa de Cloudflare de la rama, comprobada el 2026-12-11** tras subir el archivado: "Workers Builds: br-ai-ngineer" en verde para `449d78b`; en `feature-pista-poo-br-ai-ngineer.jefryeguevarav.workers.dev`, la línea de versión dice `v0.4.0 · feature/pista-poo · 449d78b`, y cargan con su contenido `observer-y-singleton`, `encapsulamiento-y-abstraccion` en inglés (con "Not in the store" en el paso 6), `proyecto-la-regla-del-stock` e `inyeccion-de-dependencias`.
- **El pull request #27 a `develop`**, para fusionar con merge commit, trae los grupos 2, 3 y 4, las revisiones de Fable y el archivado. La definición y el piloto ya entraron con el #26 (merge `320c04f`). `version` ya está en `0.4.0`.
- **Tabla de compromisos:** las filas de inyección de dependencias, inmutabilidad, dataclasses y color de la marca quedan marcadas como hechas en la memoria `plan-de-cambios.md`.
- En el commit del archivado, `openspec/guia-de-contenido.md` cambió solo la ruta del diseño de `pista-poo` a la del archivo, como ya hacía con `pista-sql`.

## Qué hacer, en orden, cuando el usuario lo pida

1. **Tras el merge a `develop`:** pull request de `develop` a `main` con merge commit, con título como los anteriores ("pista-poo a main (v0.4.0)"). Recuérdale el botón justo antes: "Create a merge commit".
2. **Tras el merge a `main`:** tag anotado `v0.4.0` ("v0.4.0: pista-poo") sobre ese merge commit, y push del tag.
3. **Rama del cambio siguiente**, como se hizo con `c925331` en `pista-poo`: pregunta al usuario el nombre del cambio de Git (por analogía, `pista-git`), crea `feature/<nombre>` desde `develop` actualizado y haz un primer commit `docs` con la fila `v0.4.0` (el merge de `main`) en la tabla de versiones de `openspec/git-workflow.md` y el relevo para Fable. Sube la rama solo si el usuario lo pide.

## Preguntas abiertas para Fable

Ninguna.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Ninguna: Fable ratificó con el usuario las del grupo 4 el 2026-12-11, y el cierre no dejó decisiones nuevas.

## Lo que sigue después

Fable define la pista Git (punto 5 del plan). Recordatorios para ese relevo:

- Ninguna fila de la tabla de compromisos le toca a Git, pero se revisa igual al definirla. Las demos y el simulacro de POO siguen en la tabla, para los puntos 6 y 7.
- La memoria `plan-de-cambios.md` reúne, en "How to apply", lo aprendido en SQL y POO que vale para Git: entre otras cosas, qué crea `uv init` con uv 0.13.9 (con `.git` y `.gitignore`), dónde va un enlace en la frase (ya en la guía, regla 2) y que la ficha diga la forma de `bad` y `good` cuando el tema enseña dos.
- La regla de grupos grandes y margen `[por ratificar]` vale para todos los cambios (memoria de reglas).

Este prompt es para **Opus 5.5**. El cambio en curso es **`pista-poo`** (pista POO, punto 4 del plan, tag previsto `v0.4.0`): **39 de 39 tareas**, y Fable 5.2 revisó la bitácora del grupo 4 con el usuario el 2026-12-11 ("Todo como recomiendas"). No hay correcciones ni grupo nuevo: te toca el **cierre**. Respóndeme en español.

**Reglas que te aplican (Opus).** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` y `plan-de-cambios.md` (punto 4), y además `explicaciones-sin-numeros-de-tarea.md`. Lee también `openspec/git-workflow.md`. Commits, push, archivado y pull requests, solo cuando el usuario los pida en tu sesión; los merges los hace el usuario en GitHub.

## Antes de nada

- `git branch --show-current` debe ser `feature/pista-poo`, con el último commit `7c436a6` ("feat: grupo de patrones, enlaces y cierre de la pista POO…"), sin subir: `origin/feature/pista-poo` sigue en `23a877b`.
- `git status --short` debe mostrar, sin commit, solo lo que dejó Fable: `openspec/changes/pista-poo/decisiones.md`, `openspec/changes/pista-poo/design.md`, `openspec/guia-de-contenido.md` y este archivo; y sin seguimiento, `openspec/aprendizaje-mcp-playwright.md`, que es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.

## Qué dejó la revisión de Fable

- Ratificadas las seis entradas `[por ratificar]` del grupo 4; una entrada sin marca debió llevarla y queda aceptada (`Config` como clase normal en `bad` y `good` de `observer-y-singleton`). Detalle en `design.md`, decisión 19, y en `decisiones.md`, "Revisión de Fable 5.2 del grupo 4".
- Regla nueva en `openspec/guia-de-contenido.md` (regla 2 y tabla de decisiones): dónde va un enlace en la frase.
- Ningún cambio en `content/` ni en el código. `openspec validate pista-poo --strict` sigue válido; no se repitieron pruebas, build ni navegador porque nada de eso cambió.

## Qué hacer, cuando el usuario lo pida

1. Commit `docs` de la revisión de Fable (los cuatro archivos de arriba).
2. Archivado: `openspec archive pista-poo`, con typecheck, pruebas y build en verde, y `openspec validate --specs --strict`. Commit del archivado.
3. En la memoria `plan-de-cambios.md`, marcar como hechas las filas de inyección de dependencias, inmutabilidad, dataclasses y color de la marca.
4. Subir la rama y abrir **un solo pull request a `develop`**, con la tanda de los grupos 2, 3 y 4 y el archivado, para fusionar con **merge commit**. Al subir, comprobar la vista previa de Cloudflare de la rama, que quedó sin verificar.
5. Cuando el usuario lo haya fusionado: pull request de `develop` a `main` con merge commit; tras su merge, tag anotado `v0.4.0` sobre ese merge y su fila en la tabla de versiones de `openspec/git-workflow.md`.

Después sigue **Fable**: definir la pista Git (punto 5 del plan), en una rama `feature/pista-git` desde `develop` que el usuario puede pedirte crear.

## Preguntas abiertas para Fable

Ninguna.

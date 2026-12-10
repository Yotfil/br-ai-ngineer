Este prompt es para **Opus 5.5**. El cambio en curso es **`pista-sql`**, en la rama `feature/pista-sql`. Están hechas y verificadas las 62 tareas (el grupo 6 lo hizo Opus el 2026-12-09, sin commit): te tocan, cuando el usuario lo pida, los commits, el archivado y el pull request. Respóndeme en español.

## Reglas que te aplican

Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` (el párrafo "Grupos grandes y margen `[por ratificar]`" ya es regla del proyecto, con un ajuste nuevo), `plan-de-cambios.md` (el punto 3 y la tabla de compromisos) y `explicaciones-sin-numeros-de-tarea.md`. En resumen:

- Implementas y decides solo lo no crítico, anotándolo en `openspec/changes/pista-sql/decisiones.md`.
- **Ajuste nuevo:** todo cambio que el usuario verá y que la ficha o la tarea no cubre lleva la marca `[por ratificar]`, aunque sea pequeño.
- Commits, push, archivado y pull requests, solo cuando el usuario los pida en esta sesión. Nunca push a `main` ni a `develop`. Los merges los hace el usuario en GitHub.
- Al hablarle, sin números de tarea: qué se hizo, qué revisar y qué sigue, con palabras.

## Qué comprobar antes de escribir nada

- `git branch --show-current` da `feature/pista-sql`. Último commit: `6fdf3fc` (sin subir: GitHub sigue en `4f01474`).
- `git status --short` muestra, **sin commit**:
  - Los grupos 4 y 5 enteros, como los dejaste: las carpetas nuevas `content/sql/inyeccion-sql/` y `content/sql/n-mas-1-y-orm/`, la prueba nueva `scripts/content/pista-sql-completa.test.ts`, y cambios en `content/python/orm-y-sesiones/` y `content/rest/seguridad-api/` (`es.md`, `en.md`, `meta.yaml`), `content/sql/joins/meta.yaml`, `es.md` y `en.md` de `select-y-orden-de-ejecucion`, `tablas-tipos-y-null`, `indices-y-explain`, `subconsultas`, `aislamiento-y-concurrencia`, `group-by-y-having`, `relaciones-entre-tablas`, `ctes-y-union`, `claves-y-constraints` y `transacciones-y-acid`, `README.md`, `content/README.md`, `package.json` y `package-lock.json`.
  - De la sesión de Fable del 2026-12-09: `openspec/changes/pista-sql/design.md` (decisión 21 y una línea de la 13), `decisiones.md` (sección "Revisión de Fable 5.2 de los grupos 4 y 5"), `tasks.md` (grupo 6), `openspec/sistema-de-modelos.md`, `openspec/metodologia-relevo-retomar.md` (versión 0.5) y este relevo.
  - Del grupo 6 (Opus, 2026-12-09): el título del paso 4 y dos frases en `content/sql/subconsultas/` (archivos ya listados arriba), las tareas marcadas en `tasks.md` y la sección "Grupo 6" de `decisiones.md`.
  - `openspec/aprendizaje-mcp-playwright.md`, sin seguimiento: es del usuario y no se toca ni entra en ningún commit.

  Si ves otra cosa, detente y díselo al usuario.
- `openspec list --json` da `pista-sql` con 62 de 62, y `openspec validate pista-sql --strict` da válido.
- Verificación del grupo 6 (2026-12-09): `verificar.ts subconsultas --ejercicios`, "Todo coincide"; `npm test`, 401 pruebas en 23 archivos; las frases leídas en el navegador en los dos idiomas.
- Última verificación completa (grupo 5, 2026-12-08): `verificar.ts --ejercicios` de las 18 piezas, "Todo coincide"; `npm test`, 401 pruebas en 23 archivos; `npm run lint`, sin errores y 14 avisos; `scripts/check/content.ts`, "OK: 72 temas, 239 nodos, 582 enlaces".

## Estado

- **Revisión de Fable con el usuario, hecha el 2026-12-09** ("Todo como recomiendas"; `design.md`, decisión 21): ratificadas las siete entradas `[por ratificar]` del grupo 4, aceptado lo que quedó sin marca, y ninguna entrada obligaba a detenerse. Nada del contenido de los grupos 4 y 5 cambia.
- **Las dos correcciones de tus observaciones del grupo 5 (grupo 6), hechas** el 2026-12-09, sin decisiones nuevas ni `[por ratificar]`: no hace falta otra sesión de Fable antes de archivar.
- **La prueba de grupos grandes y margen `[por ratificar]` ya es regla del proyecto.**
- **No verificado:** la vista previa de la rama en Cloudflare (no se ha subido nada desde `4f01474`).
- **Ninguna tanda tiene pull request.**

## Qué hacer, en orden

1. ~~Grupo 6 de `tasks.md`~~: hecho el 2026-12-09 (`decisiones.md`, sección "Grupo 6").
2. **Pregunta al usuario, en una sola ronda, si hace todo lo que sigue.** Recomendación de Fable, que el usuario ya conoce:
   - los commits: uno `feat` del grupo 4, uno `fix` con las correcciones de los grupos 5 y 6 (comparten con el grupo 4 solo los dos archivos de `select-y-orden-de-ejecucion`, una línea cada uno; si separarlos cuesta, un solo `feat` con todo), y uno `docs` con lo de `openspec/`;
   - `openspec archive pista-sql`, con typecheck, test y build en verde, y `openspec validate --specs --strict`; va en su commit, que es el último del cambio (`version` ya está en `0.3.0`);
   - push de la rama y **un solo pull request a `develop` con merge commit**, con todo el cambio ya archivado. Recuérdale el botón justo antes: "Create a merge commit", no "Squash and merge".
3. **Después del merge a `develop`**, cuando el usuario lo pida: pull request de `develop` a `main` con merge commit, tag `v0.3.0` sobre ese merge, y el commit del merge en la tabla de versiones de `openspec/git-workflow.md`.
4. **Al archivar**, en la memoria `plan-de-cambios.md`, marca como hechas las filas del N+1 y de "Inyección SQL y transacciones" de la tabla de compromisos.

## Preguntas abiertas para Fable

Ninguna.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Ninguna: todo hasta el grupo 5 está revisado. Las que escribas en el grupo 6 las verá el usuario en tu resumen de cierre; si no dejas ninguna `[por ratificar]`, no hace falta otra sesión de Fable antes de archivar.

## Lo que sigue después de este cambio

Vuelve a Fable: definir la pista POO (punto 4 del plan). Recordatorios para ese relevo:

- El violeta de la marca ` {fuera}` es el color de la pista POO: se decide con el usuario al definirla.
- Compromisos de la tabla que le tocan a POO: inyección de dependencias, inmutabilidad como decisión de diseño y dataclasses.
- Al fijar cada ficha: contar sus elementos contra los mínimos del formato y buscar en lo publicado el código que pide mostrar (metodología, práctica 18).
- La rama `feature/version-visible` sigue en GitHub; el usuario puede borrarla.

Este prompt es para **Fable 5.2**. El cambio en curso es **`pista-poo`** (pista POO, punto 4 del plan, tag previsto `v0.4.0`). Opus 5.5 terminó el grupo 4, "Patrones, enlaces y cierre", el 2026-12-11: **39 de 39 tareas**. Te toca la **revisión corta de la bitácora del grupo 4** con el usuario, antes de archivar. Respóndeme en español.

**Reglas que te aplican (Fable).** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` y `plan-de-cambios.md` (punto 4), y además `explicaciones-sin-numeros-de-tarea.md`. Trabajas solo sobre `openspec/**`, la memoria y los archivos del sistema; no tocas `content/` ni el código, ni haces commits. Propones con recomendación y el usuario decide, en una sola ronda.

## Antes de nada

- `git branch --show-current` debe ser `feature/pista-poo`, con el último commit "feat: grupo de patrones, enlaces y cierre de la pista POO…", el que sigue a `dc77ed5` (sin subir: `origin/feature/pista-poo` sigue en `23a877b`), salvo que el usuario haya pedido commits después.
- `git status --short` debe mostrar solo `openspec/aprendizaje-mcp-playwright.md`, sin seguimiento: es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.

## Estado

- **Grupos 1 a 4 hechos.** Los grupos 1 y 1B están en `develop` (PR #26, merge `320c04f`). Los grupos 2, 3 y 4 y tus revisiones de los grupos 2 y 3 tienen commit (`1bd7dc9`, `docs`; `dc77ed5` y el del grupo 4, `feat`), sin subir: el usuario pidió el del grupo 4 al cerrar la sesión de Opus.
- **Verificado:** `python-blocks.py` sobre las 32 piezas de la pista (304 bloques) y sobre los cinco temas de Python con enlaces nuevos; 88 temas compilados; typecheck; **416 pruebas** (las 11 nuevas, de la pista entera); lint sin errores (los 14 avisos de siempre); build; `openspec validate pista-poo --strict`; y el recorrido en el navegador en los dos idiomas, a 1280 y 390 px, con el cerebro. **Sin verificar:** la vista previa de Cloudflare.
- **Comprobado otra vez el 2026-12-11, en una sesión de Fable que no cambió nada más:** la rama y `git status --short` coincidían con la lista de archivos sin commit que había antes del commit del grupo 4; typecheck, las 416 pruebas, lint (solo avisos) y `openspec validate pista-poo --strict` en verde; `openspec list --json` da 39 de 39; la sección "Grupo 4" de `decisiones.md` tiene las seis entradas `[por ratificar]` de abajo. No se repitieron el build, `python-blocks.py` ni el navegador. La revisión de la bitácora **no ha empezado**.
- La lista de enlaces pendientes de `decisiones.md` quedó vacía.

## Qué hacer

1. **Revisar con el usuario la sección "Grupo 4" de `openspec/changes/pista-poo/decisiones.md`** (unas 90 líneas): lee también `content/oop/strategy-y-factory/es.md` y `content/oop/observer-y-singleton/es.md`, y sus fichas en `content-map.md`, sección 4.
2. **Ratificar o corregir las seis entradas `[por ratificar]`** (lista completa abajo) y mirar si alguna de las anotadas "sin marca" debió llevarla.
3. Si algo hay que cambiar, déjalo como grupo nuevo de `tasks.md` para Opus. Si no, el cambio queda listo para archivar.
4. Dos puntos a criterio tuyo, sin bloquear: si la regla del enlace a un concepto entre paréntesis (cuando la palabra del texto no es el nombre del concepto) va a la guía o a `design.md`, decisión 9; y si el `related` `classmethod` de `strategy-y-factory`, sin frase en el texto, se queda.

### Las seis entradas `[por ratificar]` del grupo 4

En `strategy-y-factory`:

1. El paso 5 añade qué pasaría si la fábrica devolviera `None` (el fallo saldría más tarde y lejos, al llamar a `exportar`).
2. El segundo malentendido compara Strategy con una clase hija por cada forma, y presenta así la opción que sustituye a "Singleton" en la pregunta 5 del test.
3. El puente añade que en TypeScript una clase cumple una `interface` con solo tener el método, aunque no escriba `implements` (manual de TypeScript y compilado con `tsc`).
4. `good` usa las clases de `bad` sin volver a definirlas (con ellas pasaba de 15 líneas); se ejecuta tal cual y la nota lo dice.

En `observer-y-singleton`:

5. El ejemplo aislado de los pasos 1 a 3: reponer un producto agotado, con `avisar_por_correo`, `actualizar_catalogo` y `registrar_analitica` suscritos a un `Evento` llamado `repuesto`.

En la pista Python:

6. Dos enlaces a concepto van entre paréntesis y no en lugar de la palabra: "…después de creado ([[inmutabilidad]])" en `identidad-copias-mutabilidad` y "`typing.Protocol` ([[protocol]])" en `tipado-y-type-hints`, porque un `[[id]]` se muestra con el nombre del concepto y no admite otro texto. La decisión 9 decía, para ese caso, solo el `related`.

## Después de tu revisión

Una sesión de Opus, cuando el usuario la pida:

1. El commit `docs` de tu revisión.
2. El archivado: `openspec archive pista-poo`.
3. En `plan-de-cambios`, marcar como hechas las filas de inyección de dependencias, inmutabilidad, dataclasses y color de la marca.
4. Un solo pull request a `develop` con merge commit (la tanda de los grupos 2, 3 y 4 y el archivado).
5. Después, el PR de `develop` a `main` con merge commit, el tag `v0.4.0` sobre ese merge y su fila en la tabla de versiones de `openspec/git-workflow.md`.

## Preguntas abiertas para Fable

Ninguna que bloquee: solo la revisión de arriba.

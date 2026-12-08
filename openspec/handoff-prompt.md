Este prompt es para **Opus 5.5**. El cambio en curso es **`pista-sql`**, en la rama `feature/pista-sql`. Fable 5.2 resolvió con el usuario la segunda lectura del piloto; te toca el grupo **1C** de `tasks.md` (correcciones de la segunda lectura), una sesión corta. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` (incluido el párrafo "En prueba en el cambio `pista-sql`"), `plan-de-cambios.md`, `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md` y `verificar-en-el-navegador.md`. En resumen:

- Una sesión, un grupo: el 1C. No sigues con el grupo 2 aunque el 1C sea corto.
- Decisiones no críticas: las anotas en `openspec/changes/pista-sql/decisiones.md` y sigues. Decisiones críticas: te detienes en esa tarea y lo dejas aquí como pregunta para Fable.
- Commits, push y pull requests, solo cuando el usuario los pida en esta sesión.
- La regla "no se inventa información" de `tasks.md` vale también para las dos frases nuevas.

## Qué comprobar antes de escribir nada

- `git branch --show-current` da `feature/pista-sql`.
- `git status --short` muestra, sin commit, solo archivos de `openspec/`: `changes/pista-sql/` (`content-map.md`, `decisiones.md`, `design.md`, `specs/app-shell/spec.md`, `tasks.md`), `guia-de-contenido.md`, `proyecto-tienda.md` y `handoff-prompt.md`; y sin seguimiento `openspec/aprendizaje-mcp-playwright.md`, que es del usuario y no se toca. Si ves otra cosa, detente y díselo.
- La rama en GitHub está en `738b5cd`. `openspec validate pista-sql --strict` y `openspec validate --specs --strict` dan válido. `npm test` daba 387 pruebas en verde (22 archivos).

## Lo primero: el commit `docs`

Pregúntale al usuario si hace el commit `docs` de lo que hay sin commit en `openspec/` (las respuestas de la segunda lectura, lo que decidió con Fable y este relevo), sin `openspec/aprendizaje-mcp-playwright.md`.

## Qué decidió el usuario (`design.md`, decisión 19)

1. **La etiqueta pasa a "No está en la tienda" / "Not in the store".** Solo cambia el texto: la marca ` {fuera}`, el borde, el color, los títulos y el contenido de los pasos siguen igual. La spec del cambio (`specs/app-shell/spec.md`), la guía y la convención 9 de `proyecto-tienda.md` ya dicen el texto nuevo.
2. **Lo que un paso nombra de un tema posterior sin mostrarlo en un bloque dice que se explica más adelante** (guía, regla 2 y punto 15 de la lista de comprobación). En el paso 4 de `select-y-orden-de-ejecucion` son dos menciones: `GROUP BY` y `HAVING` (una frase para las dos) y la CTE. Lo fija su ficha de `content-map.md`, "Añadido tras la segunda lectura", puntos (e), (f) y (g). No se añade ningún ejemplo ni bloque. `claves-y-constraints` no cambia: `BEGIN`, `ROLLBACK` y `UPDATE` se ven en el bloque del propio paso.
3. **Los dos bloques de servidor sin título de paso** (`rate-limiting` y `rest-vs-alternativas`) se quedan sin etiqueta ni borde. No hay nada que hacer.

La regla nueva de la guía vale también para los temas del grupo 2 en adelante.

## Qué hacer

El grupo 1C de `openspec/changes/pista-sql/tasks.md`, cuatro tareas, todas tuyas (`[opus]`; no hay nada para el subagente `repetidor`):

- el texto de la etiqueta en `src/locales/es.json` y `en.json` (`reader.notStore`), `src/test/marca-fuera.test.tsx`, `content/README.md` ("Paso fuera de la tienda") y el comentario de `scripts/content/markdown.ts` que cita el texto;
- las dos frases del paso 4, en `es.md` y `en.md`, y la tabla de enlaces pendientes de `decisiones.md` (los enlaces `[[group-by-y-having]]` y `[[cte]]` irán en las frases nuevas);
- la verificación del grupo, con el navegador a 1280 y 390 px en los dos idiomas;
- la tercera lectura del usuario, con la rama publicada y sus dos preguntas. Antes de pedírsela hace falta commit y push: pídeselos.

Al terminar, resumen de cierre y `/relevo`:

- **Si la tercera lectura es favorable:** el relevo es para Opus, con el grupo 2 (Consultas). Anota en él que los dos temas del piloto ya pueden entrar en la tabla de temas modelo de `openspec/guia-de-contenido.md`: lo hace Fable al revisar la bitácora de la tanda siguiente.
- **Si no lo es:** el relevo es para Fable 5.2, con las palabras literales del usuario.

No hay pull request de la tanda del grupo 1 (con el 1B y el 1C). Lo abres cuando el usuario lo pida; recuérdale entonces qué botón de merge toca según `openspec/git-workflow.md` (cambio largo, por tandas: merge commit).

## Pendiente, no de esta sesión

- El violeta de la marca es el color de la pista POO: se decide al definir esa pista (tabla de compromisos de `plan-de-cambios.md`).
- La rama `feature/version-visible` sigue en GitHub; el usuario puede borrarla.

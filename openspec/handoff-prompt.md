Este prompt es para **Opus 5.5**. El cambio en curso es **`pista-poo`** (pista POO, punto 4 del plan, tag previsto `v0.4.0`). Te toca el **grupo 4 de `tasks.md`, "Patrones, enlaces y cierre"**, y solo ese grupo. Respóndeme en español.

Fable 5.2 ya revisó con el usuario la bitácora del grupo 3 el 2026-12-10 (`design.md`, decisión 18): las diez entradas `[por ratificar]` están ratificadas y hay una tarea nueva al principio de tu grupo, la 4.0.

**Reglas que te aplican (Opus).** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` y `plan-de-cambios.md` (punto 4 y lo aprendido el 2026-12-10 en los grupos 2 y 3), y además `explicaciones-sin-numeros-de-tarea.md`, `contenido-nivel-junior.md` y `verificar-en-el-navegador.md`. En resumen:

- Haces tú las tareas `[opus]` y delegas las `[sonnet]` al subagente `repetidor` (una traducción por pieza, lanzada al terminar su español). Solo tú ejecutas `python-blocks.py` y compilas.
- Decisiones no críticas: se anotan en `openspec/changes/pista-poo/decisiones.md` y sigues. Margen `[por ratificar]` y cuándo detenerte: `tasks.md`, "Cuándo sigue Opus y cuándo se detiene"; qué lleva la marca: `design.md`, decisión 17, punto 5.
- Commits, push y pull request, solo cuando el usuario los pida en esta sesión.
- Al hablarle al usuario: dónde vamos, qué se hizo, qué revisar y qué sigue, sin números de tarea.

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-poo`, con el último commit `23a877b` (igual que `origin/feature/pista-poo`), salvo que el usuario haya pedido commits después.
- `git status --short` debe mostrar, sin commit: los grupos 2 y 3 (doce carpetas nuevas en `content/oop/`; cambios en `content/oop/clases-y-objetos/` y `content/oop/solid/`; tres pruebas: `scripts/content/contenido-claro.test.ts`, `src/graph/graph.test.ts`, `src/search/searchIndex.test.ts`); las revisiones de Fable de los grupos 2 y 3 y la bitácora en `openspec/` (`changes/pista-poo/design.md`, `content-map.md`, `decisiones.md`, `tasks.md`; `guia-de-contenido.md`; `proyecto-tienda.md`, una nota de la revisión del grupo 3; este relevo); y `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.
- **Pregunta al usuario si quiere los commits antes de empezar.** En el `/retomar` anterior no respondió a esa pregunta y la sesión no hizo ninguno. Recomendación: tres, sin mezclar: un `docs` con las revisiones de Fable de los grupos 2 y 3 (`design.md`, `content-map.md`, `guia-de-contenido.md`, `proyecto-tienda.md` y su parte de `decisiones.md` y `tasks.md`), un `feat` con el grupo 2 y un `feat` con el grupo 3 (y el relevo). Si separar `decisiones.md` y `tasks.md` por tramos cuesta, que vayan enteros en el último. Lo aprendido en `pista-sql` sobre separar dos grupos que tocaron los mismos archivos está en la memoria (`git worktree`, `update-ref`).
- `openspec validate pista-poo --strict` pasa (30 de 39 tareas). `npm test` daba **405 pruebas** en verde al cerrar el grupo 3.

## Estado

- **Grupos 1, 1B, 2 y 3 hechos.** Los grupos 1 y 1B están en `develop` (PR #26, merge `320c04f`). Los grupos 2 y 3 y las revisiones de Fable de los grupos 2 y 3, **sin commit**.
- **Grupo 3, verificado:** `python-blocks.py` sobre las 28 piezas de la pista (todo bien, 258 bloques), `npm run content` (86 temas), typecheck, 405 pruebas (dos adaptadas: cuentan nueve entradas de proyecto), lint (14 avisos de siempre), build, `exercises.ts` sobre los cinco temas, `project-entry.ts` sobre la entrada, los escenarios "Concepto compartido con Python" y "Argumento por defecto mutable", y el navegador a 1280 y 390 px. **Sin verificar:** la vista previa de Cloudflare (la rama no se subió desde `23a877b`).
- Detalle de cada pieza, fuentes y decisiones: `decisiones.md`, secciones 3.0a a 3.9.

## Qué hacer (grupo 4)

En orden, según `tasks.md`:

0. **4.0** Dos retoques del grupo 3, en los dos idiomas (`design.md`, decisión 18, punto 4): media frase en el paso 2 de `acoplamiento-y-cohesion` (el `Carrito` es el del paso anterior, reducido a su lista de precios) y alinear los comentarios de `Resumen` en `bad` y `good` de `clases-abstractas-y-protocolos`.
1. **4.1** Escribir `strategy-y-factory` (ficha en `content-map.md`, sección 4; ejercicios en la sección 6; la pregunta 5 del test sin la opción "Singleton").
2. **4.2** Escribir `observer-y-singleton` (la pregunta 9 del test con `addEventListener` y sin "Factory" ni "Strategy"; el paso marcado del evento "pedido pagado"; el paso de proyecto con `settings = Settings()`: mira el aviso de la ficha sobre el `.env`). El ejemplo de varios archivos va con un bloque `bash` (`decisiones.md`, 1.4).
3. **4.3** Traducir las dos piezas: un `repetidor` por pieza.
4. **4.4** Enlazar desde la pista Python los cinco temas de `design.md`, decisión 9, y **poner los enlaces pendientes**: `singleton` en `related` de `atributos-y-metodos-de-clase`, y `strategy` en `related` de `polimorfismo` y de `inyeccion-de-dependencias`. Después, comprobar que la lista de pendientes de `decisiones.md` quedó vacía.
5. **4.5** Comprobar la pista entera contra specs/content-model y añadir la prueba de la pista (como `scripts/content/pista-sql-completa.test.ts`).
6. **4.6** Recorrido en el navegador, en los dos idiomas y a 390 px; cerebro; reanudar las animaciones.
7. **4.7** `README.md` y `content/README.md` con la pista POO, y `version` 0.4.0 en `package.json`.
8. **4.8** Verificación del grupo, y dejar en el relevo, para Fable, la lista completa de entradas `[por ratificar]` sin ratificar (las que añada el grupo 4; las del grupo 3 ya están ratificadas).

Reglas nuevas de la revisión del grupo 3 (`content-map.md`, sección 4): el paso de proyecto puede añadir a una línea publicada un comentario que señale la idea del tema, sin marca; y si un paso redefine con otro cuerpo una clase aislada que el tema ya mostró, la frase que presenta el bloque lo dice. Las fichas del grupo 4 ya están comprobadas contra `content/`: lo que dan por publicado lo está.

Lo aprendido en el grupo 3 que te sirve aquí (también en la memoria): una categoría con dos puntos va entre comillas en el YAML; un "¿Qué imprime?" cuyo código termina en error no lo acepta `exercises.ts` (se atrapa con `try`); un `summary` en inglés pasa fácil de 140 caracteres; un mensaje de error largo puede pasar de la línea más larga de la pista Python (143 en `code:example`, 109 en `bad`/`good`).

## Preguntas abiertas para Fable

Ninguna.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Ninguna. Las del grupo 2 se ratificaron en la decisión 17 y las diez del grupo 3, en la decisión 18.

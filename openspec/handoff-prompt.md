Este prompt es para **Opus 5.5**. El cambio en curso es **`pista-poo`** (pista POO, punto 4 del plan, tag previsto `v0.4.0`). Te toca una sesión corta: el **grupo 1B** de `tasks.md`, la corrección de `solid` que salió del piloto, con una lectura corta del usuario al final. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` y `plan-de-cambios.md` (punto 4), y además `contenido-nivel-junior.md` (sección "Piloto de POO"), `explicaciones-sin-numeros-de-tarea.md` y `verificar-en-el-navegador.md`. En resumen: una sesión, un grupo; decides lo no crítico y lo anotas en `decisiones.md`; todo cambio que el usuario verá y que la ficha no cubre lleva la marca `[por ratificar]`; commits, push y pull requests, solo cuando el usuario los pida; y al hablarle al usuario no citas números de tarea.

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-poo`, al día con `origin/feature/pista-poo`.
- `git status --short` debe mostrar solo, sin commit: modificados `openspec/changes/pista-poo/content-map.md`, `decisiones.md`, `design.md` y `tasks.md`, `openspec/guia-de-contenido.md` y este relevo; y `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.
- `openspec validate pista-poo --strict` pasa (9 de 37 tareas).
- **Pregunta al usuario si quiere el commit `docs`** de lo que dejó Fable (y de las respuestas del piloto, que ya estaban en `decisiones.md`) antes de empezar. Sin `openspec/aprendizaje-mcp-playwright.md`.

## Qué decidió el usuario con Fable (2026-12-10)

Todo en una ronda ("Sí, todo como recomiendas"). Está en `design.md`, decisiones 15 y 16, y resumido al final de `decisiones.md`.

- **`solid`: una lista de cinco puntos en `definition`**, uno por letra, con una frase que dice qué pide el principio y qué evita. En español, cada punto lleva además el nombre en inglés entre paréntesis y en cursiva ("**S**, responsabilidad única (*Single Responsibility*)"): lo pidió el usuario para que se vea de dónde sale la letra. En inglés, sin paréntesis. Qué dice cada frase está en la ficha de `solid` (`content-map.md`, "Entender, corregido tras el piloto"); la redacción final es tuya. Nada más del tema cambia.
- **Cuidado con las palabras:** la lista va antes que los pasos. "Heredar", "clase hija" y "contrato" se definen en los pasos 3 y 4, así que la frase de la L y la de la I no pueden usarlas sin decir ahí mismo qué son (decisión 15, punto 5).
- **La regla vale para la pista** (guía, "Temas de POO"; fichas de `cuatro-pilares`, `strategy-y-factory` y `observer-y-singleton`). Eso es de los grupos 2 y 4, no de esta sesión.
- **Las cinco entradas `[por ratificar]` del grupo 1, ratificadas.** Una entrada debió llevar la marca y no la llevaba: la analogía de `solid`, que cubre cuatro de las cinco letras. Para lo que falta: un hueco visible en una sección lleva la marca aunque el motivo sea de forma.
- **`clases-y-objetos` ya es el tema modelo de POO** en la guía.

## Qué hacer, en orden

El grupo 1B de `tasks.md`, tres tareas, todas tuyas:

1. Reescribir `definition` de `solid` en los dos idiomas. Antes, busca `solid` en `src/test/` y `scripts/content/` por si una prueba lee texto de la definición.
2. Mirar la lista en el navegador, en español e inglés, a 1280 y a 390 px (el preset `mobile` del panel es de 375: dale ancho y alto). Es la primera lista dentro de una `definition` en toda la app. Si la pestaña Entender no le da estilo de lista, la decisión 15, punto 6, te deja darle el mismo que tiene una lista en el texto de un paso, sin tocar nada más, anotado `[por ratificar]`. Después, la verificación completa.
3. La lectura corta del usuario, con las dos preguntas de la decisión 15, punto 7. Necesita la vista previa: pídele el sí para el commit y para subir la rama. Si las dos respuestas son favorables, el grupo 2 puede empezar en otra sesión tuya, sin pasar por Fable. Si alguna no lo es, anota el detalle, déjalo aquí como pregunta para Fable 5.2 y no empieces el grupo 2.

## Enlaces pendientes

Siguen como estaban (`decisiones.md`, 1.6): esperan a los temas de los grupos 2 y 3. Esta sesión no añade ni quita ninguno.

## Después de ti

- Si la lectura es favorable: una sesión de Opus para el grupo 2 (Clases y pilares). `cuatro-pilares` lleva ya en su ficha la lista de cuatro puntos en Entender.
- Fable vuelve para revisar la bitácora por tandas (la del 1B y el grupo 2 juntas), o antes si la lectura no es favorable.
- Pull request a `develop`: ninguna tanda lo tiene aún. `design.md`, decisión 14, permite uno por sesión o uno al final, con merge commit, cuando el usuario lo pida.

Este prompt es para **Opus 5.5**. El cambio en curso es **`pista-poo`** (pista POO, punto 4 del plan, tag previsto `v0.4.0`). Te toca el **grupo 2 de `tasks.md`, "Clases y pilares"**: cinco temas y una entrada de proyecto, en español y en inglés. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` y `plan-de-cambios.md` (punto 4), y además `contenido-nivel-junior.md` (sección "Piloto de POO"), `explicaciones-sin-numeros-de-tarea.md` y `verificar-en-el-navegador.md`. En resumen:

- Una sesión, un grupo: este, y no sigues con el 3 aunque te sobre tiempo.
- Haces tú las tareas `[opus]` y delegas la traducción (`[sonnet: como 1.5]`) al subagente `repetidor`, uno por pieza, lanzado al terminar el español de esa pieza. Revisas su diff y solo tú ejecutas `python-blocks.py` sobre lo que devuelve.
- Decides lo no crítico y lo anotas en `decisiones.md`. Todo cambio que el usuario verá y que la ficha no cubre lleva la marca `[por ratificar]`, aunque sea pequeño. Un hueco visible en una sección también la lleva, aunque el motivo sea de forma (por ejemplo, una analogía que no cubre una de las ideas del tema).
- Te detienes en una tarea solo en los casos de `tasks.md`, "Cuándo sigue Opus y cuándo se detiene", y sigues con las demás.
- No se inventa información: cada bloque se ejecuta y lleva su salida real, y lo que no se ejecuta se confirma en su fuente (`tasks.md`, "Regla sin excepciones").
- Commits, push y pull requests, solo cuando el usuario los pida.
- Al hablarle al usuario no citas números de tarea.

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-poo`, al día con `origin/feature/pista-poo`. El último commit es el `docs` que trae este relevo, encima de `44f7085`.
- `git status --short` debe mostrar solo `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.
- `openspec validate pista-poo --strict` pasa (12 de 37 tareas).
- `npm run typecheck`, `npm test` (405 pruebas en 24 archivos), `npm run lint` (sin errores, 14 avisos de siempre) y `npm run build` en verde.
- Mira en qué está el pull request de la tanda del piloto (`gh pr list --head feature/pista-poo --state all`). Si el usuario ya lo fusionó en `develop`, no hace falta traer `develop` a la rama: la rama sigue viva entre tandas y el pull request siguiente solo añade commits encima.

## Estado

- **Grupo 1 (marca, entorno y piloto):** hecho y revisado por Fable con el usuario (`design.md`, decisiones 15 y 16). `clases-y-objetos` es el tema modelo de POO, y la marca gris discontinua está aprobada.
- **Grupo 1B (corrección del piloto), hecho el 2026-12-10.** La pestaña Entender de `solid` lleva una lista de cinco puntos, una frase por letra; en español, con el nombre en inglés entre paréntesis. La lista toma el estilo de las listas del lector, así que no hubo que añadir CSS.
  - Commits `14971b6` (`docs`, la revisión de Fable) y `44f7085` (`fix`, la lista), subidos. La vista previa (`feature-pista-poo-br-ai-ngineer.jefryeguevarav.workers.dev`) sirve `44f7085`.
  - **Lectura corta: las dos respuestas favorables**, así que el grupo 2 empieza sin pasar por Fable.
  - Verificado: `python-blocks.py` sobre `solid` (ES/EN), typecheck, 405 pruebas, lint, build, y el navegador a 1280 y 390 px en los dos idiomas.
- **Pull request de la tanda del piloto abierto a `develop`** a petición del usuario (2026-12-10). Lleva la definición de Fable, el grupo 1, su revisión, el grupo 1B, la lectura corta y este relevo. Se fusiona con **merge commit, no squash** (`openspec/git-workflow.md`, cambio por tandas); la rama sigue viva. El pull request del grupo 2 se abre cuando el usuario lo pida (`design.md`, decisión 14).

## Qué hacer, en orden: grupo 2 de `tasks.md`

Documentos vinculantes:

- `openspec/changes/pista-poo/design.md`, decisiones 2, 9, 10 y 15.
- `openspec/changes/pista-poo/content-map.md`: sección 1 (orden y grupos), 2 (conceptos y `related`), 3 (la familia de clases aisladas), las fichas de la sección 4 (`atributos-y-metodos-de-clase`, `encapsulamiento-y-abstraccion`, `herencia`, `polimorfismo`, `cuatro-pilares`), la sección 5 (`proyecto-las-clases-de-la-tienda`) y la 6 (ejercicios).
- `openspec/proyecto-tienda.md`, "La tienda en la pista POO".
- `openspec/guia-de-contenido.md`, "Temas de POO".
- El tema modelo `content/oop/clases-y-objetos/`.

Las tareas:

1. **2.1** `[opus]` Escribir `atributos-y-metodos-de-clase`.
2. **2.2** `[opus]` Escribir `encapsulamiento-y-abstraccion`. Fija el patrón del paso "Si la tienda lo hiciera" (con ` {fuera}`) en la pista.
3. **2.3** `[opus]` Escribir `herencia`. Fable añadió por su cuenta un paso avanzado de herencia múltiple y `__mro__`: está en la ficha.
4. **2.4** `[opus]` Escribir `polimorfismo`.
5. **2.5** `[opus]` Escribir `cuatro-pilares`, después de los tres anteriores y enlazándolos. **Aplica la regla nueva de la decisión 15:** en `definition`, una lista de cuatro puntos, uno por pilar, con una frase que dice qué es o qué pide y qué evita. Sin subpuntos, sin el nombre en inglés entre paréntesis (eso es solo de `solid`) y sin usar una palabra que el tema define más abajo sin decir ahí qué es. Mira el resultado en el navegador como se hizo con `solid`.
6. **2.6** `[opus]` Escribir la entrada `proyecto-las-clases-de-la-tienda` en español, copiando el código publicado que nombra la ficha; verificar el escenario "Entradas de proyecto de la pista" de specs/content-model.
7. **2.7** `[sonnet: como 1.5]` Traducir las seis piezas, un `repetidor` por pieza, con el encargo de `tasks.md` ("Traducir un tema") y la regla de no inventar.
8. **2.8** `[opus]` Verificación del grupo (`tasks.md`, "Verificación del grupo"), más los escenarios "Tema de herencia" y "Clases del proyecto de ejemplo" de specs/content-model, y "Paso marcado en un tema de POO" de specs/app-shell sobre `encapsulamiento-y-abstraccion`.

**Enlaces pendientes** (`decisiones.md`, 1.6):

- En la verificación, pon los que este grupo ya permite en `clases-y-objetos`: `atributo-de-clase` y `encapsulamiento` en `related`, y `[[herencia]]` en la última frase del paso de proyecto ("se explica con su ejemplo en un tema posterior de la pista"). Los dos idiomas, sin cambiar ninguna otra palabra.
- Los de `solid` los reúne la tarea 3.8, en el grupo 3.

Al terminar: el resumen de cierre (tareas, quién las hizo, lo que devolvió Sonnet, decisiones nuevas y pruebas, con la lista de entradas `[por ratificar]` de la sesión) y `/relevo`.

## Preguntas abiertas para Fable

Ninguna.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

- Sección "Grupo 1B (2026-12-10)": 1B.0 (el commit `docs`), 1.10 (la redacción de las cinco frases de `solid`, con sus recortes), 1.11 (la lista sin estilo nuevo y la verificación) y 1.12 (las respuestas de la lectura).
- Ninguna lleva `[por ratificar]`. Fable las revisa con las del grupo 2, por tandas.

## Después de ti

- Fable revisa la bitácora del 1B y del grupo 2 con el usuario, en una sesión corta.
- Después, Opus con el grupo 3 (Diseño de clases).

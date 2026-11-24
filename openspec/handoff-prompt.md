Este prompt es para **Opus 5.5**. El cambio de OpenSpec en curso es `contenido-claro`, en la rama `feature/contenido-claro`. Te toca **el grupo 8** de `openspec/changes/contenido-claro/tasks.md` ("FastAPI: rutas, modelos y errores"), y solo ese grupo. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md`, `plan-de-cambios.md`, `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md` y `aprender-tecleando-guiado-por-opus.md`. En resumen: haces las tareas `[opus]` y delegas las `[sonnet]` al subagente `repetidor`. Anotas en `decisiones.md` cada decisión no crítica. Ante una crítica te detienes en esa tarea, la dejas aquí como pregunta para Fable y sigues con lo que no dependa de ella. Un solo grupo por sesión. Commits, solo si el usuario los pide. La regla "no se inventa información" de `tasks.md` va copiada en cada encargo a Sonnet. Al hablar con el usuario, nombra las tareas por lo que hacen, no por su número.

**Antes de nada.** `git branch --show-current` debe dar `feature/contenido-claro`, con último commit el de los grupos 6 y 7 ("feat: errores, módulos, entornos, concurrencia y segundo proyecto de Python…", hecho el 2026-11-23 encima de `432da4c`; el usuario puede haberlo subido o integrado en `develop` después), y `git status --short` debe salir vacío. Cualquier otra cosa: detente y díselo al usuario. Después ejecuta `npm run typecheck`, `npm test`, `npm run lint` y `npm run build`. La última vez (Opus, 2026-11-23) dieron: `typecheck` en verde, 327 pruebas en 16 archivos, `lint` con 0 errores y 14 avisos, y `build` con 49 temas, 164 nodos y 284 enlaces.

**Estado.**

- Grupos 1 a 7 terminados y verificados (45 de 94 tareas), todos con commit. Los grupos 6 y 7 van en un solo commit, hecho a petición del usuario el 2026-11-23, sin push.
- El grupo 7 se verificó entero el 2026-11-23, también en el navegador: lista, pasos, Practicar y entrada de proyecto en los dos idiomas, sin errores en la consola.
- Nada sin verificar de lo hecho.

## Qué hacer, en orden (grupo 8)

1. **8.1** `rutas-y-parametros` (tú).
2. **8.2** `modelos-y-response-model` (tú). Lee antes el aviso de abajo sobre `EmailStr`.
3. **8.3** `errores-y-httpexception` (tú).
4. **8.4** `endpoints-async-vs-sync` (tú).
5. **8.5** (repetidor): traducir las cuatro piezas, un subagente por pieza, en paralelo, en cuanto esté el español de cada una. El encargo, como el de la 7.5: está descrito en `decisiones.md`, secciones 6.3 y "7.5 Traducciones de Sonnet (las dos piezas que faltaban)".
6. **8.6** (tú): verificación del grupo, como 4.8, y comprobar que `proyecto-crear-pedido` sigue coherente con los cuatro temas (mismos nombres y mismas rutas).
7. Resumen de cierre y `/relevo`.

**Herramientas.** Los scripts de `scripts/check/` y cómo se usan están en `decisiones.md` (4.10 y siguientes). Los bloques que importan Pydantic o httpx se ejecutan solo dentro del entorno de uv: `uv run --project scripts/check/entorno python scripts/check/python-blocks.py <archivos>`. FastAPI, SQLModel y `app.` siguen sin ejecutarse: se confirman en su documentación oficial.

**Servidor de desarrollo.** Si el puerto 5173 responde, es el servidor del usuario: navega a `http://localhost:5173` con el navegador de la app y no uses `preview_start` con `name`, que abre un segundo servidor (lección repetida el 2026-11-23).

**Aviso para la 8.2 (posible pregunta para Fable).** El `modelos-y-response-model` antiguo usa `EmailStr`, que pide la librería `email-validator`. Ni la tienda (`proyecto-tienda.md`) ni el entorno de verificación la tienen. Con el entorno de uv, el bloque antiguo da `ImportError: email-validator is not installed` (`decisiones.md`, "7.2 `python-blocks.py`…"). Si la reescritura necesita `EmailStr`, añadir esa dependencia a la tienda o al entorno es decisión crítica: detente en la 8.2, deja aquí la pregunta para Fable ("¿`modelos-y-response-model` conserva `EmailStr`, con `email-validator` como dependencia de la tienda y del entorno de verificación, o el email de `Cliente` se declara como `str`?") y sigue con las demás tareas. Si el tema se explica bien sin `EmailStr`, decidirlo así ya cambia lo que estudia el usuario: también es pregunta para Fable. No lo resuelvas por tu cuenta.

## Preguntas abiertas para Fable

Ninguna que bloquee. La del aviso de arriba aparece solo si la 8.2 la necesita.

## Entradas de `decisiones.md` que Fable aún no ha revisado

Son para antes de archivar, no para esta sesión; el relevo siguiente conserva la lista.

- Confirmaciones del grupo 1 y grupo 1: 1.2 a 1.4.
- Grupo 2: 2.1 a 2.4. Tres marcadas para Fable: `kind`/`covers` en el nodo del grafo; una entrada aparece en los relacionados de sus temas; el tamaño del nodo sin frecuencia.
- Grupo 3: 3.1.
- Grupo 4: 4.1 a 4.9, salvo lo resuelto el 2026-11-14, y 4.10 a 4.16. La 4.11 está marcada para Fable: el email repetido como ejemplo del 409.
- Grupo 5: 5.1, 5.3, 5.4 ("cómo se escribió" y sus fuentes, salvo las dos marcas resueltas el 2026-11-17), 5.5 y 5.6.
- Grupo 6: el cambio de `python-blocks.py`, las dos particiones, cómo se escribió cada tema (también la frase sobre `async with` de `context-managers`), las fuentes, las traducciones (6.3) y la verificación (6.4).
- Grupo 7, primera sesión (2026-11-22): 7.0 (el entorno); 7.1 (el cambio de `python-blocks.py` para las direcciones de memoria, la partición, cómo se escribió cada mitad y la pregunta 14); 7.3; las fuentes de 7.1 y 7.3; 7.5 y 7.6 parciales. Cuatro marcas "para que Fable lo revise": el paso de proyecto de `async-y-event-loop` (`descargar_catalogo`, sin mostrar `URL_CATALOGO`), el de `hilos-procesos-y-gil` (el endpoint `def` de `GET /v1/productos` y el threadpool de FastAPI, aunque `content-map.md` deja este tema fuera de las entradas de proyecto), el de `identidad-copias-mutabilidad` (`validar_filas` con diccionarios) y las salidas de `hilos-procesos-y-gil` que dependen de la máquina.
- Grupo 7, segunda sesión (2026-11-23), sección "Grupo 7, segunda sesión de Opus": `python-blocks.py` con el entorno de uv (y su efecto en `modelos-y-response-model`); cómo se escribió `dataclasses-y-pydantic` (la corrección y el paso de proyecto en un mismo paso, `@classmethod`, lo que no se conserva y el enunciado reescrito del ejercicio 2); cómo se escribió `proyecto-importar-catalogo` (`validar_filas` sin `**fila`); las fuentes; las traducciones (7.5); y la verificación (7.6). Dos marcas "para que Fable lo revise": el comando `uv run python scripts/importar_catalogo.py` de la parte 6 de la entrada, en lugar del `python3 …` fijado el 2026-11-17 para las versiones sin librerías; y que el paso de proyecto de `dataclasses-y-pydantic` enlaza `[[proyecto-importar-catalogo]]`.
- Las secciones "Resoluciones de Fable 5.2 con el usuario" no necesitan revisión: las escribió Fable.

**Recordatorios.**

- Al terminar todo el cambio, la tabla de versiones de `openspec/git-workflow.md` debe apuntar `v0.2.3`.
- Después de archivar `contenido-claro`, Fable define la pista SQL (punto 3 del plan); sus compromisos están en la memoria `plan-de-cambios`.

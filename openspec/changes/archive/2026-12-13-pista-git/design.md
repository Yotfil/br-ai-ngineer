# Design

## Context

- La pista `git` existe en `content/tracks.yaml` sin temas ni grupos, con el color `#fb7a4a`, entre SQL y POO. La fuente es `legacy/Git a fondo.html`: una lista `TOPICS` de 19 temas, todos con los campos `def`, `analogy`, `cmds`, `diagrams`, `problem`, `lead`, `myths` y `answer`; 14 traen además el par `risky` y `safe`, 7 un `rescue` y 4 un laboratorio (`lab`). Aparte lleva un simulador (`lab-sim`), un kit de siete rescates (`RESCUES`), práctica (`EX_CMD`, 12 preguntas de qué comando usar; `EX_GRAPH`, 6 de cómo queda el grafo) y un simulacro (`OPEN_Q`, 13 preguntas abiertas; `MC`, test de 16).
- El original usa un repositorio `tienda-online` en TypeScript (`carrito.ts`, `pago.ts`, IVA, cupones) y herramientas de frontend (Husky, lint-staged, commitlint, Prettier, Nx, Angular). La tienda del proyecto es la API en Python de `openspec/proyecto-tienda.md`, que no tiene nada de eso.
- Ningún tema publicado explica Git. `entornos-y-dependencias` dice que `uv init` crea un `.gitignore` y un repositorio en `.git`, y que `.venv` no se sube; `estructura-del-proyecto` dice que el `.env` nunca va al repositorio. Nada publicado fija una historia de commits, ramas ni un flujo de trabajo de la tienda.
- La función `calcular_total` de `app/pedidos/service.py` está publicada en cinco versiones sucesivas: con un bucle (`estructuras-de-datos`), con una comprehension (`comprehensions`), sin crear la lista (`generadores`), con el decorador `registrar` (`decoradores`) y con el descuento (`proyecto-total-del-pedido`). Es una historia de commits ya escrita, y la pista la usa.
- El modelo de contenido ya admite bloques `bash` y `text`, marcas tras el lenguaje de la valla que el lector no ve (`sql sin-ejecutar`, de `pista-sql`), pasos con título, la marca ` {fuera}`, entradas de proyecto y los tres tipos de ejercicio. `bridge:typescript`, `bad` y `good` son opcionales. No tiene dónde poner las prácticas de equipo del original.
- En `scripts/check/` hay comprobadores para Python y para SQL; para Git no.
- Fable 5.2 comprobó el 2026-12-11, con Git 2.54.0, que con autor, fecha, mensaje y contenido fijos un commit recibe el mismo hash en cada ejecución, y ejecutó sobre la historia de ejemplo los comportamientos que las fichas fijan (`content-map.md`, "Lo que Fable ejecutó").
- Decisiones del usuario del 2026-12-11 ("Todo como recomiendas"), sobre ocho propuestas de Fable 5.2: son las decisiones 2 a 9 de abajo.

## Reglas de implementación

- Documentos vinculantes: este `design.md`, `content-map.md` de este cambio, `openspec/proyecto-tienda.md` (sobre todo su sección "El repositorio de la tienda en la pista Git") y `openspec/guia-de-contenido.md` (sobre todo "Temas de Git").
- La regla de no inventar información está al inicio de `tasks.md` y vale para toda tarea de contenido.
- Vale la regla del proyecto de grupos grandes y margen `[por ratificar]`: cuándo sigue Opus y cuándo se detiene está al inicio de `tasks.md`.
- Lo que este cambio no menciona no se toca: ningún tema de las pistas publicadas cambia, salvo los enlaces de la decisión 10.

## Goals / Non-Goals

**Goals**

- Que alguien que usa `add`, `commit` y `push` de memoria pueda estudiar la pista de arriba abajo, entender el modelo que hay debajo y responder las preguntas de entrevista del original.
- Que cada comando publicado esté ejecutado y su salida sea la real.
- Dejar la aplicación sin ninguna pista "Próximamente".

**Non-Goals**

- Laboratorios y demos interactivas (punto 6 del plan) y simulacro final (punto 7).
- Cambiar la tienda publicada: ni archivos, ni rutas, ni reglas de negocio.
- Enseñar GitHub como producto: lo que es de la plataforma (pull requests, ramas protegidas) se cuenta en prosa, confirmado en su documentación, sin capturas ni recorridos por su interfaz.
- Enseñar a instalar o configurar Git.

## Decisions

### 1. Cuatro sesiones de Opus

`tasks.md` tiene cuatro grupos, y cada uno es una sesión: (1) entorno, sección nueva y piloto; (2) Modelo interno e Integrar cambios; (3) Deshacer y reescribir, y Remotos y equipo; (4) Herramientas, enlaces y cierre. Si el contexto de una sesión se llena antes de acabar el grupo, Opus hace `/relevo` y otra sesión de Opus sigue con el mismo grupo, sin pasar por Fable. El grupo 3 es el más largo (ocho piezas, como el grupo 2 de `pista-sql`).

### 2. El repositorio de la tienda; cómo aparece en un tema de Git

Decidido por el usuario el 2026-12-11. Los ejemplos de la pista ocurren en el repositorio de `tienda-api`, no en el `tienda-online` del original.

- **Una copia reducida, con una historia fija.** El repositorio de ejemplo tiene pocos archivos y cinco commits de partida, hechos con código ya publicado de la tienda. Su forma exacta está en `openspec/proyecto-tienda.md`, "El repositorio de la tienda en la pista Git": los archivos, los commits con sus letras, los estados con nombre (`base`, `conflicto`, `remoto`, `vacio`) y las personas.
- **Dos personas:** Carla, que es quien teclea (el lector), y Diego, su compañero. Ana, Luis, Marta y Pedro son clientes de la tienda y no aparecen como autores.
- **El proyecto está en todos los pasos,** como en la pista SQL. Un tema de Git no lleva paso "En el proyecto:".
- **La tienda publicada no cambia.** La historia de ejemplo es una foto propia de la pista, como las filas de ejemplo de la pista SQL: ningún tema de otra pista la da por hecha.
- **Cómo trabaja el equipo de la tienda:** GitHub Flow. Una sola rama permanente, `main`, protegida; ramas cortas; pull requests que se integran con squash; mensajes con Conventional Commits. Es lo que la pista afirma de la tienda cuando un tema necesita decir "en la tienda se hace así".
- **Lo que la tienda no tiene va como ejemplo aparte,** con la convención 9 de la ficha y la marca ` {fuera}`. Los casos están en la tabla "Ejemplos fuera de la tienda en la pista Git"; otro del mismo tipo lo decide Opus como `[por ratificar]`. Todo lo que un tema hace dentro del repositorio de ejemplo con Git puro (una rama, un tag, un stash, un merge, un accidente que después se deshace) es la tienda y no lleva marca.
- **Los mensajes de commit, los nombres de rama y los nombres de archivo no se traducen** (decisión de Fable, que el usuario ve al cerrar la sesión de definición): son parte del repositorio, como los nombres del código (convención 1 de la ficha). Así los hashes y las salidas son idénticos en los dos idiomas. En inglés se traducen los comentarios `#` de los bloques y el texto.

### 3. El grafo dibujado

Decidido por el usuario el 2026-12-11. Un paso que cambia la historia la muestra con el grafo de letras del original, antes y después del comando, además de la salida real.

- **Formato.** Un bloque `text` con la marca `grafo` tras el lenguaje (` ```text grafo `). El lector no ve la marca: muestra el bloque como cualquier bloque de texto. El comprobador no lo trata como salida de un comando.
- **Letras fijas.** Cada commit de la historia de ejemplo tiene siempre la misma letra (`content-map.md`, sección 3). `M` es un merge commit; `C'` y `D'`, las copias de un rebase; `S`, un squash; `R`, un revert.
- **Notación.** La del original: commits unidos por `---`, las ramas en diagonal con `/` y `\`, el nombre de la rama a la derecha de su punta y `← HEAD` junto a la rama en la que estás.
- **Ancho.** 38 caracteres como máximo, para que se lea en el teléfono sin desplazarse.
- **Tiene que ser verdad.** El dibujo corresponde a lo que `git log --oneline --graph --all` muestra en ese punto. Opus lo comprueba al escribir cada paso; si el comprobador puede hacerlo solo (decisión 4), mejor.
- **Una vez por tema** se dice qué commit es cada letra que el tema usa, en la frase del primer paso que dibuja.

### 4. El comprobador de Git

Decidido por el usuario el 2026-12-11. Vive en `scripts/check/git/` y se ejecuta como los otros dos, sobre el `es.md` y el `en.md` de una pieza.

Qué tiene que cumplir (cómo lo hace por dentro lo decide Opus y lo anota):

1. **Monta el estado de partida** que la pieza declara (`base`, `conflicto`, `remoto`, `vacio`, o uno propio de la pieza) en una carpeta temporal, fuera del repositorio del proyecto, y la borra al terminar.
2. **Reproducible.** Fija el nombre y el correo del autor, las fechas de cada commit, la rama inicial (`main`), el idioma de Git (`LC_ALL=C`: las salidas quedan en inglés), la zona horaria (UTC) y el largo de los hashes abreviados; no lee la configuración de Git de la máquina (`GIT_CONFIG_GLOBAL`, `GIT_CONFIG_NOSYSTEM`); y no usa paginador. Dos ejecuciones seguidas dan las mismas salidas, hash por hash.
3. **Ejecuta los bloques `bash` de la pieza, en orden,** en esa carpeta, y compara la salida con el bloque `text` que sigue inmediatamente a cada uno. Un bloque `bash` sin `text` detrás se ejecuta y no se compara. Normaliza los avisos de progreso separados por retornos de carro (`Rebasing (1/2)`).
4. **Marcas** tras el lenguaje de la valla, que el lector no ve: `bash sin-ejecutar`, para lo que necesita la red de verdad, una herramienta que no está instalada o una cuenta de GitHub (`gh pr create`, `git filter-repo`, `git lfs`); `text grafo`, para un dibujo (decisión 3); y las que Opus necesite para un paso que abre un editor (`git rebase -i`, `git commit` sin `-m`), que se ejecutan con un editor preparado.
5. **Preparación que el lector no teclea.** Un tema puede necesitar algo antes de un paso: dos archivos editados, un commit de Diego en el remoto, un estado copiado para un segundo intento. Esa preparación vive en `scripts/check/git/`, junto a la pieza a la que sirve, y el texto del paso la cuenta en una frase.
6. **El remoto es una carpeta.** `origin` es un repositorio sin directorio de trabajo creado junto al de ejemplo (`../tienda-api.git`, con `git init --bare -b main`), y Diego trabaja en un clon suyo. Las salidas de `push` y `fetch` muestran esa ruta. Nada sale a la red.
7. **Los dos idiomas.** Como los mensajes de commit no se traducen (decisión 2), el `en.md` da las mismas salidas que el `es.md`. El comprobador avisa si un bloque `text` difiere entre los dos idiomas.
8. **No toca nada fuera de su carpeta temporal:** ni el repositorio del proyecto, ni la configuración de Git del usuario.
9. Deja escrito en `content/README.md` cómo se ejecuta, y en `decisiones.md` la versión de Git con la que se obtuvieron las salidas.

La historia de ejemplo se define una sola vez, en un archivo del comprobador; las fichas y la ficha de la tienda dicen qué contiene. Los hashes que Fable anotó son orientativos: los fija la ejecución de Opus.

### 5. Cómo se escribe un tema de Git

Se aplica la guía de contenido entera, con su sección "Temas de Git". Lo específico:

- **Modelo de referencia.** El Modelo 3 de la guía (Caché HTTP: una secuencia partida en momentos, cada uno con una frase que dice qué ocurre) hasta que el piloto esté leído; después, `tres-areas`.
- **Secciones.** `definition`, `analogy`, `problem`, `code:example`, `bad` y `good` (donde la ficha los pide), `interview`, `myths` y `team`. No se usan `code:wire`, `code:server`, `engines` ni `bridge:typescript`.
- **Un paso.** Un título que dice qué se aprende; una o dos frases; si el paso cambia la historia, el grafo de antes y el de después; un bloque `bash` con los comandos; y un bloque `text` con la salida real, tal como la dio Git, en inglés en los dos idiomas. La frase dice qué significa la salida.
- **Un bloque `bash`.** Como mucho un comando cuya salida se muestra, y es el último del bloque: así el lector sabe qué comando imprimió qué. Los anteriores son comandos que no imprimen nada o cuya salida no importa; si imprimen, Opus parte el bloque. Los comentarios `#` siguen la regla 4 de la guía (dicen el porqué) y se traducen.
- **La salida no se retoca.** Si es larga, se acorta con una opción del propio comando (`git status -s`, `--oneline`, `--stat`), no borrando líneas. Si aun así pasa de 15 líneas, se puede cortar por el final: la última línea del bloque es `[...]`, el comprobador compara solo lo anterior y la frase dice que la salida sigue.
- **Ancho.** Las salidas de Git y el código de la tienda pasan de 38 caracteres; van tal cual, con el desplazamiento lateral que ya tienen los bloques de la pista Python. Los grafos dibujados no pasan de 38.
- **`bad` y `good`.** Secuencias de comandos, con su nota. Se ejecutan salvo que la ficha diga que van sin ejecutar (un push forzado a una rama compartida, una herramienta externa).
- **El término en inglés.** Git se dice en inglés en el trabajo y en una entrevista (commit, merge, staging, stash, rebase): el texto español usa esos términos y los explica en palabras llanas la primera vez. Cuando usa una palabra española ("rama", "remoto", "etiqueta"), pone la inglesa entre paréntesis la primera vez, porque es la del comando. Sigue lo que el usuario pidió el 2026-12-10 para SOLID.
- **Temas que reúnen varias ideas.** La regla de la guía vale aquí: con tres ideas o más con nombre propio, `definition` lleva una lista de un punto por idea; con dos, dos frases seguidas. Las fichas lo dicen.
- **Las tablas del original** (merge frente a rebase frente a squash; qué toca cada modo de `reset`; las tres estrategias) no se pueden mostrar como tabla: van como lista o en la prosa de los pasos.
- **Rescates.** El rescate de un tema es su último paso numerado, "Si te pasa: …".
- **Fuentes.** `content-map.md`, "Fuentes de lo que no se ejecuta".
- **Ejercicios.** Se escriben después del tema y contra su texto. `content-map.md`, sección 6.

### 6. Sección nueva: "En el equipo"

Decidido por el usuario el 2026-12-11. El original trae en los 19 temas un bloque con lo que acordaría un equipo ("enfoque de líder"): es materia de entrevista para quien tiene que defender un flujo de trabajo.

- **Clave de sección:** `team`. Opcional en cualquier tema. Va en la pestaña En la entrevista, después de los malentendidos, bajo el rótulo "En el equipo" ("On a team").
- **Contenido:** una lista de 2 a 4 puntos, de una o dos frases cada uno.
- **Paridad:** si un idioma del tema la tiene, el otro también, como `engines`.
- Se implementa como se implementó `engines` en `pista-sql`: el modelo, la compilación, el lector y el rótulo en `src/locales/`. Un tema no lleva a la vez `engines` y `team`; si algún día uno los lleva, `team` va después.

### 7. Lo que no entra, y la práctica

Decidido por el usuario el 2026-12-11.

- **Laboratorios.** Los cinco del original (las tres áreas, comparar merge, rebase y squash, el conflicto, `bisect` y el simulador) no se migran: van al cambio de demos (punto 6).
- **Simulacro.** Las trece preguntas abiertas y el test de dieciséis van a los modos Repasar y Simulacro (punto 7). El test no se pierde entre tanto: cada pregunta suya está repartida como ejercicio en el tema que la explica.
- **Práctica.** Las doce preguntas de "qué comando usarías" y las seis de "cómo queda el grafo" pasan a ejercicios de su tema (`content-map.md`, sección 6).
- **Kit de rescate.** Seis de los siete rescates forman la entrada `proyecto-kit-de-rescate`; el séptimo vive en `gitignore-y-secretos`.

`plan-de-cambios` anota los laboratorios y el simulacro en la tabla de compromisos.

### 8. Dos entradas de proyecto

- `proyecto-un-cambio-de-la-rama-al-merge`, al final del grupo Remotos y equipo: la regla del stock entra en `main` con el flujo de la tienda.
- `proyecto-kit-de-rescate`, al final de la pista: seis accidentes y su salida.

**Cómo es una parte en una entrada de proyecto de Git.** La guía pide que cada parte sea un bloque que empieza con la ruta de un archivo de la tienda, y admite una sola parte "que el lector ejecuta a mano". En esta pista todas las partes son sesiones de terminal sobre el repositorio de la tienda: cada bloque empieza con un comentario que dice dónde se ejecuta y en qué estado (`# en tienda-api/, en la rama main`), y lleva debajo su salida real. La guía lo recoge en "Temas de Git". Su alcance, sus partes y sus `covers` están en `content-map.md`, sección 5.

### 9. Piloto de dos temas

Antes de escribir el resto, el usuario lee dos temas completos en la vista previa: `tres-areas` (fija el patrón: comandos, salida real, la sección "En el equipo", ejercicios) y `merge` (estrena los grafos dibujados).

`merge` se escribe antes que `ramas-y-head`, que va delante en la pista: lo que necesite de él lo nombra con una frase que dice qué es (regla 2 de la guía); el enlace queda pendiente y se añade cuando ese tema exista. Opus lleva la lista de enlaces pendientes en `decisiones.md`.

Guion de la parada, que Opus lee al usuario pregunta a pregunta y registra en `decisiones.md`:

1. ¿Entendiste cada paso leyendo de arriba abajo, sin teclear nada?
2. ¿Los grafos con letras te ayudan a ver qué cambió, y se leen bien también en el teléfono?
3. ¿Se entiende qué es lo que tecleas y qué es lo que Git responde?
4. ¿Que la salida de Git esté en inglés te estorba, o la frase que la explica basta?
5. ¿Queda claro que el repositorio es el de la tienda y quiénes son Carla y Diego?
6. ¿La sección "En el equipo" te sirve tal como está?
7. ¿Algún ejercicio preguntó algo que el tema no explicó?

Si todas las respuestas son favorables, la sesión 2 empieza sin pasar por Fable. Si alguna no lo es, Opus anota el detalle y lo deja en el relevo como pregunta para Fable 5.2.

### 10. Enlaces desde la pista Python

Son los únicos cambios fuera de `content/git/`, en los dos idiomas. Cada tema gana un `related` y un enlace en el texto, en la frase que ya nombra la idea, siguiendo la regla 2 de la guía sobre dónde va un enlace. Si el tema no tiene una frase donde el enlace quepa sin cambiar más que eso, Opus añade el `related`, no toca el texto y lo anota `[por ratificar]`.

| Tema de Python | Enlaza a | Dónde |
|---|---|---|
| `entornos-y-dependencias` | `gitignore` (concepto) | En el paso 3, donde nombra el `.gitignore` que crea `uv init` |
| `estructura-del-proyecto` | `gitignore-y-secretos` (tema) | En el paso de proyecto, donde dice que el `.env` nunca se sube al repositorio |

Si alguna prueba cuenta los enlaces o los relacionados de esos temas, se adapta.

### 11. Conceptos y choques con otras pistas

- Ningún concepto de las pistas publicadas se vuelve a declarar. Los que la pista Git necesita de ellas se enlazan: `settings`, `pytest`, `versionado-de-api`, `docker`.
- Palabras que significan otra cosa en otra pista, y cómo se distinguen: el **commit** de Git y el `COMMIT` de una transacción (`commit-y-rollback`, SQL); el **index** o staging y el índice de una tabla (`indice`, SQL); el **hash** de un objeto y el hash de una contraseña (`hashing-de-contrasenas`). Los conceptos de Git llevan ids y nombres propios (`commit`, `staging`, `hash-de-git`), y sus alias no repiten un nombre o un alias ya publicado: Opus lo comprueba al declararlos y, si el buscador devuelve los dos sin que se distingan, lo anota `[por ratificar]` con lo que propone.
- Cuando el nombre natural de un concepto coincide con el id de su tema, no se declara aparte: merge, rebase, reflog y conflictos.
- La lista completa, con nombres y alias en los dos idiomas, está en `content-map.md`, sección 2.

### 12. Guía de contenido y ficha de la tienda

Opus no modifica `openspec/guia-de-contenido.md` ni `openspec/proyecto-tienda.md`. Fable añade en este cambio la sección "Temas de Git" de la guía y la sección "El repositorio de la tienda en la pista Git" de la ficha, y añade `tres-areas` a la tabla de temas modelo cuando el piloto esté leído.

### 13. Ya no queda ninguna pista vacía

Git era la última pista sin temas. La aplicación sigue sabiendo mostrar una pista "Próximamente" (los requisitos "Pistas declaradas sin contenido", "Pistas próximamente" y el nodo atenuado del cerebro no cambian), pero el contenido real ya no tiene ninguna.

- Las pruebas que hoy esperan que `git` sea la única pista vacía (`scripts/content/pista-python.test.ts`, `pista-sql-completa.test.ts`, `pista-poo-completa.test.ts`) pasan a esperar que no haya ninguna.
- Las pruebas de `src/test/app.test.tsx` que comprueban el comportamiento de una pista "Próximamente" usando la pista Git real (el clic en el nodo, el botón atenuado del sidebar, el carrusel del teléfono si lo hay, y `/es/git/rebase` como tema que no existe, que ahora sí existe) se reescriben para comprobar lo mismo sobre una pista vacía de prueba, sin tocar el comportamiento. Si no se puede sin cambiar código de la aplicación, es una pregunta para Fable 5.2.
- `scripts/content/content.test.ts` ya usa un `tracks.yaml` de prueba: no cambia.

Es un cambio de las pruebas, no del comportamiento.

### 14. Integración y versión

- Rama `feature/pista-git`. Cambio largo, por tandas: un pull request con merge commit por sesión de Opus o uno solo al final, cuando el usuario lo pida.
- Tag `v0.5.0` al final, sobre el merge de `develop` en `main`. El último commit del cambio sube `version` en `package.json` a `0.5.0`.
- Los commits de lo que Fable escribe en `openspec/` los hace Opus al empezar su sesión, con tipo `docs`, si el usuario lo pide.
- El orden de `tracks.yaml` no cambia: Git sigue entre SQL y POO.

### 15. Revisión de la bitácora antes de archivar

Hecha por Fable 5.2 con el usuario el 2026-12-13, sobre los cuatro grupos de `decisiones.md`. El usuario respondió "Todo como recomiendas".

- **Ratificadas todas las entradas `[por ratificar]`** de los cuatro grupos (unas 110). Ninguna decisión obligaba a detenerse: no se quitó materia de entrevista de ninguna ficha, no se tocó la tienda publicada ni otra pista más allá de los enlaces de la decisión 10, y el formato de la app no cambió más allá de las decisiones 3, 4 y 6.
- **Sin correcciones de contenido y sin grupo nuevo de tareas.**
- **Cuatro entradas sin marca debieron llevarla** y quedan aceptadas: los comandos de más que cierran un paso (`git log --oneline --all` en `reflog`, `git log --oneline -3` en `deshacer-cambios`, `git log --oneline -2` en `reescribir-historia`), el grafo de partida del paso 1 de `remotos`, y el comentario del hook de `hooks-y-ci` que pasó a la frase del paso.
- **`gitignore-y-secretos`, el orden del rescate.** Vale la versión de la fuente, que corrige la ficha de `content-map.md`: primero se cambia la clave; la historia solo se limpia si lo filtrado no se puede cambiar. Fable leyó la página de GitHub "Removing sensitive data from a repository" el 2026-12-13: "Once the secret has been revoked or rotated and can no longer be used for access, you generally don't need to rewrite repository history" y "we only recommend rewriting repository history for data that can't be revoked or rotated, such as personal data or intellectual property".
- **`reflog`.** Un clon nuevo tiene una entrada en su reflog, la del clon; la ficha decía que empezaba vacío.
- **`cherry-pick-y-stash`, `notas.txt`.** Aceptado como excepción a "ningún archivo nuevo en el árbol de la tienda"; la excepción queda escrita en `openspec/proyecto-tienda.md`, junto con la línea `print(subtotal)` de `reescribir-historia` y el `.env` confirmado con `git add -f`.
- **`hooks-y-ci`.** El texto del `echo` del hook va en español en los dos idiomas, como un mensaje de commit; la regla general (el contenido de un archivo creado en un bloque no se traduce) pasa a la guía.
- **Entradas de proyecto de Git.** Varios bloques por parte, notas de hasta cuatro frases cortas y, en la de rescate, un estado propio por parte: pasa a la guía ("Temas de Git").
- **Marcas del editor** (`bash editor`, `text editor`, `text editado`): pasan a la guía.
- **`repos-grandes`, "un archivo pesado que ya está en la historia sigue en ella".** Opus lo dedujo; Fable lo contrastó el 2026-12-13 con la página de GitHub "Moving a file in your repository to Git Large File Storage", que para ese caso pide quitar el archivo de la historia con `filter-repo` o usar `git lfs migrate`. La frase se queda.
- **Herramientas que el original nombra y la pista no:** Changesets, Nx y Turborepo. No eran materia de ninguna ficha; se queda así.
- **Guía y ficha de la tienda actualizadas el mismo día:** `tres-areas` es el tema modelo de Git; los hashes definitivos de A a F, el estado `largo` y las excepciones están en `openspec/proyecto-tienda.md`, que no se archiva.

## Risks / Trade-offs

- **Las salidas dependen de la versión de Git.** Los textos de ayuda (`hint: …`) cambian entre versiones. Mitigación: el comprobador se ejecuta con el Git de la máquina del usuario y `decisiones.md` anota la versión; un tema no afirma en prosa el texto exacto de una ayuda, solo lo muestra.
- **Dos historias en la cabeza del lector: la tienda publicada y su repositorio de ejemplo.** Mitigación: la historia de ejemplo se hace con código publicado y `tres-areas` dice en una frase que es una copia reducida; pregunta 5 del piloto.
- **Las salidas en inglés dentro de un texto en español.** Mitigación: es lo que el lector verá en su terminal; la frase de cada paso dice qué significa; pregunta 4 del piloto.
- **El remoto es una carpeta y no GitHub.** Mitigación: `remotos` lo dice en su primer paso; lo que es de GitHub va en prosa, confirmado.
- **Comandos que abren un editor o preguntan.** Mitigación: el comprobador los ejecuta con respuestas preparadas; donde no se pueda, el bloque va sin ejecutar y la frase lo dice.
- **El grupo 3 tiene ocho piezas.** Mitigación: la regla de grupos grandes permite que otra sesión de Opus lo siga.
- **Las estrategias de ramas y parte de las prácticas de equipo no tienen documentación oficial.** Mitigación: lo que se afirma se limita a la materia de la ficha; las citas (el autor de Git Flow, los informes DORA) solo entran si Opus las lee en su fuente.

## Temas que se retoman en cambios posteriores

| Tema | Cambio |
|---|---|
| Los cinco laboratorios del original de Git | Demos (punto 6) |
| El simulacro final del original de Git (trece preguntas abiertas y test de dieciséis) | Modos Repasar y Simulacro (punto 7) |

## Migration Plan

No hay migración de datos. El orden es el de `tasks.md`: comprobador y sección nueva, piloto, parada del usuario, resto del contenido por grupos, enlaces desde la pista Python, cierre y archivado.

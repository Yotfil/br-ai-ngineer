# Decisiones de implementación de `pista-git`

Bitácora de Opus 5.5 (reglas en la memoria `reglas-fable-specs-opus-implementa`). Una entrada por decisión: tarea, qué se decidió, por qué y cómo deshacerlo. Las entradas `[por ratificar]` son las del margen de `tasks.md` ("Cuándo sigue Opus y cuándo se detiene"): la ejecución o la fuente contradijeron un detalle de una ficha, o la ficha tenía un hueco de forma, o es un cambio que el usuario verá y que la ficha no cubre; se escribió la versión fiel y el usuario las ratifica una vez por pull request o tanda.

## Grupo 1 (2026-12-12)

### 1.0 Commit de la definición

- El usuario pidió el commit `docs` de lo que dejó Fable: `de09f14` ("docs: definición de pista-git"). No incluye `openspec/aprendizaje-mcp-playwright.md`, que es del usuario. Sin push.

### 1.1 Punto de partida

- Rama `feature/pista-git`. `npm run typecheck`, `npm test`, `npm run lint` y `npm run build` en verde antes de tocar nada: **416 pruebas en 24 archivos**; lint sin errores, con los avisos de siempre (`Shell.tsx`, `Reader.tsx` y los demás); el build, con el aviso de tamaño de siempre.
- **Git de la máquina: `git version 2.54.0 (Apple Git-157)`**, en `/usr/bin/git`, el único en el PATH. Es la versión con la que se obtienen todas las salidas de la pista. Node v24.17.0.

### 1.2 El comprobador de Git

Vive en `scripts/check/git/`:

- `historia.ts`: el repositorio de ejemplo, definido una sola vez. Los archivos de cada commit (copiados del código publicado sin los comentarios de la lección), los seis commits con su autor, su mensaje y su fecha, los cuatro estados (`vacio`, `base`, `conflicto`, `remoto`) y la clase `Repo`, que monta un estado en una carpeta temporal y ejecuta los comandos.
- `grafo.ts`: comprueba un grafo dibujado contra el repositorio en ese punto.
- `terminal.py`: ejecuta un bloque dentro de una pseudoterminal (solo biblioteca estándar de Python).
- `verificar.ts`: el comando. `npx tsx scripts/check/git/verificar.ts [<id>…] [--salida] [--grafos]`.
- `piezas/<id>.ts`: lo que cada pieza declara (estado de partida, preparación, letras de sus commits). Una pieza sin declaración es un error.

**Cómo funciona por dentro** (los nueve puntos de `design.md`, decisión 4):

1. **Estado de partida.** Cada pieza declara `estado` en `piezas/<id>.ts`, no en su `meta.yaml`: el modelo de contenido no cambia. La carpeta temporal (`os.tmpdir()`, `pista-git-XXXX`) tiene `tienda-api/`, y en `remoto` también `tienda-api.git/` y `diego/`; se borra al terminar, también si algo falla. **Cada sección del texto que tiene bloques (`code:example`, `bad`, `good`, `walkthrough`) empieza en un montaje nuevo del estado más la preparación**; dentro de una sección, los bloques se ejecutan seguidos, como los teclearía el lector. Así `bad` y `good` parten los dos de lo mismo, como pide la ficha de `tres-areas`.
2. **Reproducible.** El entorno de cada comando se arma de cero: solo se hereda `PATH`. `HOME` y `XDG_CONFIG_HOME` apuntan a una carpeta de la temporal (así Git tampoco lee `~/.config/git/ignore`), `GIT_CONFIG_GLOBAL=/dev/null`, `GIT_CONFIG_NOSYSTEM=1`, `LC_ALL=C`, `TZ=UTC`, `TERM=dumb`, `GIT_PAGER=cat`, y `core.abbrev=7` e `init.defaultBranch=main` por `GIT_CONFIG_COUNT`, que no escribe nada en el repositorio. Autor y committer, por `GIT_AUTHOR_*` y `GIT_COMMITTER_*`. Fechas: A el 2026-10-01 a las 10:00 UTC y un día más cada commit, hasta F; lo que se hace dentro de un tema empieza el 2026-10-10 a las 10:00 UTC y avanza un minuto por bloque `bash` y por cada commit de una preparación.
3. **Ejecución y comparación.** Cada bloque `bash` se ejecuta con `/bin/bash --noprofile --norc` **dentro de una pseudoterminal de 80 columnas**. Es una decisión de cómo por dentro, con una consecuencia visible: Git escribe distinto cuando su salida es una terminal, y el contenido muestra lo que ve el lector en la suya. Sin terminal, `git log --oneline` no muestra las etiquetas `(HEAD -> main, origin/main)` ni `git push` sus avisos de progreso (comprobado). La salida se reduce a lo que queda a la vista: sin secuencias de escape, y cada retorno de carro vuelve al principio de la línea y escribe encima, así que de `Rebasing (1/2)\rRebasing (2/2)\r…\rSuccessfully rebased…` queda la última línea (comprobado con `git rebase`). La carpeta en la que termina un bloque es en la que empieza el siguiente (un `cd` se conserva). Se compara con el bloque `text` que sigue; un bloque sin `text` detrás no debe imprimir nada ni fallar (regla 3 de la guía); una salida escrita que termina en `[...]` se compara solo hasta ahí.
4. **Marcas.** `bash sin-ejecutar` (no se ejecuta y no admite salida detrás) y `text grafo`. Las de un comando que abre un editor se añadirán cuando un tema las necesite (grupo 3). Mientras, `GIT_EDITOR=false`: un comando que abriría un editor falla a la vista. En la pseudoterminal, `git merge` sin `--no-edit` abre el editor, igual que en la terminal del lector.
5. **Preparación.** `preparar` (al empezar cada sección) y `antes` (antes de un paso o de un bloque concreto de un paso: `paso-4`, `paso-2.2`), en `piezas/<id>.ts`.
6. **El remoto es una carpeta:** `tienda-api.git`, creada con `git init --bare -b main`; `origin` es `../tienda-api.git`, `main` subida con `-u`, y Diego clona en `diego/`. `git remote -v` muestra `origin	../tienda-api.git`.
7. **Los dos idiomas.** Cada idioma se ejecuta aparte, desde cero, y además se comparan: las mismas secciones, pasos y marcas, los mismos comandos sin sus comentarios y las mismas salidas y grafos.
8. **No toca nada fuera de su carpeta temporal.**
9. **Grafos.** El comprobador comprueba cada `text grafo` (`design.md`, decisión 3, "si el comprobador puede hacerlo solo, mejor"): ancho de 38 caracteres; las mismas letras que commits alcanzables desde ramas, ramas remotas, tags y HEAD (sin el stash); cada `X---Y` es un padre y su hijo; cada nombre está a la derecha de la letra a la que apunta; están todas las ramas locales; y dónde está HEAD. Letras: las de la historia por su hash; un commit con dos padres, `M`; uno con el mensaje de una letra y otro hash, esa letra con `'`; `Revert "…"`, `R`; los demás los declara la pieza (`letras`, por mensaje). Las diagonales no se comprueban: `--grafos` muestra en cada grafo `git log --oneline --graph --all` con la letra de cada commit, para compararlas a ojo. Varios nombres en la misma punta van separados por comas o en la línea de abajo, solos (para que quepan en 38 caracteres).

**Hashes de la historia** (Git 2.54.0, iguales en cada montaje y en cada ejecución):

| Letra | Hash | Mensaje |
|---|---|---|
| A | `bce4b0e` | `chore: estructura inicial de la tienda` |
| B | `328b2d1` | `feat(pedidos): calcular el total` |
| C | `c43326f` | `feat(pedidos): crear_descuento` |
| D | `f671a8a` | `feat(pedidos): descuento desde 100000` |
| E | `f2e6e9b` | `feat(core): decorador registrar` |
| F | `f386dee` | `refactor(pedidos): sumar sin crear la lista` |

A coincide con el de Fable; B y los siguientes no (Fable anotó `b3c6970` para B): algún byte de `service.py` difiere de su script de prueba, que no está en el repositorio. El código de `historia.ts` es el publicado, línea por línea (`comprehensions`, `closures-y-lambdas`, `proyecto-total-del-pedido`, `generadores`), con una línea en blanco entre bloques, como en los temas.

**Verificado** con una pieza de prueba (`content/git/prueba-comprobador/` y su declaración, borradas después): dos ejecuciones seguidas dan la misma salida, hash por hash (`diff` vacío); falla donde debe (un hash escrito a mano, un grafo de 42 caracteres, una rama dibujada en otro commit, un comando distinto en el inglés, un bloque que imprime sin salida escrita) y pasa cuando la pieza es correcta (un rebase con avisos de progreso, una preparación a mitad de paso, `[...]`, `bash sin-ejecutar`, `bad` desde cero). Antes y después: `git status --short` del proyecto igual (solo lo nuevo de `scripts/check/git/`); `git config --global --list` igual y la misma huella de `~/.gitconfig` (`cbd22cd…`); ninguna carpeta `pista-git-*` en la carpeta temporal.

**Para el grupo 3 (`remotos`), sin resolver aquí:** en la pseudoterminal, `git push` muestra `Delta compression using up to 14 threads` (los núcleos de la máquina) y `1.10 KiB | 1.10 MiB/s` (la velocidad), que cambian de una máquina o una ejecución a otra. Habrá que decidir allí cómo se muestran y se comparan.

Deshacer: borrar `scripts/check/git/`.

### 1.3 Sección `team`, "En el equipo"

- Como `engines` en `pista-sql`: `team` entra en `SECTION_KEYS` de `src/content/model.ts`, detrás de `engines` (si un tema llevara las dos, `team` va después, como pide la decisión 6), con su pestaña (`interview`) en `SECTION_TAB`; el lector la pinta detrás de `engines`, con el mismo estilo de lista y `data-section="team"` (`src/shell/Reader.tsx`); rótulo "En el equipo" / "On a team" en `src/locales/*.json`. La compilación y la paridad entre idiomas no necesitaron nada: tratan igual cualquier clave de `SECTION_KEYS`.
- **Pruebas:** `scripts/content/pista-git.test.ts` ("Tema con prácticas de equipo": tres elementos en orden en un tema de Git; "Tema sin la sección": un tema de HTTP y REST compila y no la lleva; "Sección en un solo idioma": falla y nombra el tema y la sección) y `src/test/pista-git.test.tsx` (los tres escenarios nuevos de "Pestaña de entrevista en cada tema": el rótulo y la lista después de los malentendidos en un tema de Git, nada en uno de SQL, y "On a team" en inglés), con una pista de prueba de Git y otra de SQL, como `src/test/pista-sql.test.tsx`.
- Deshacer: quitar `team` de `model.ts`, el bloque del lector, los dos rótulos y los dos archivos de prueba.

### 1.4 Grafo dibujado y bloque sin ejecutar

- **La compilación y el lector no necesitaron cambios.** `scanSection` (`scripts/content/sections.ts`) y `codeLanguage` (`scripts/content/markdown.ts`) solo miran la primera palabra de la valla, así que ```` ```text grafo ```` es `text` y ```` ```bash sin-ejecutar ```` es `bash`, y la marca no llega al HTML.
- **Pruebas** en `scripts/content/pista-git.test.ts`: un tema con un grafo, un comando, su salida y un bloque sin ejecutar compila en los dos idiomas; el texto visible de cada bloque es el escrito, con los espacios del grafo; y ni "grafo" ni "sin-ejecutar" aparecen en el HTML. Otra prueba deja escrito que la paridad de la compilación no distingue un `text grafo` de un `text` (los dos son texto): esa diferencia la detecta `scripts/check/git/verificar.ts`, que compara las marcas entre idiomas.

### 1.5 Grupos de la pista y pruebas que la daban por vacía

- `content/tracks.yaml` declara los cinco grupos de `content-map.md`, sección 1. Con solo los grupos, todo siguió en verde (424 pruebas).
- **Pruebas de una pista "Próximamente" que usaban Git** (`design.md`, decisión 13), reescritas sin tocar la app: `renderApp` (`src/test/renderApp.tsx`) admite ahora el contenido como argumento, y `withEmptyTrack()` devuelve el contenido generado con una pista vacía más al final, "Pista de prueba" (`prueba`). Con ella: en `src/test/app.test.tsx`, el clic en el nodo de una pista "Próximamente" no abre nada, el botón atenuado con la etiqueta no se despliega, y `/es/prueba/rebase` no existe (antes `/es/git/rebase`, que ahora existirá); en `src/shell/carousel.test.tsx`, la pista vacía centrada en el carrusel del teléfono abre la hoja "Próximamente" (es la sexta pista con la de prueba).
- Al existir el primer tema fallaron las cuatro previstas: `pista-python.test.ts`, `pista-sql-completa.test.ts` y `pista-poo-completa.test.ts` pasan de esperar `['git']` como pistas vacías a `[]` (la de POO cambia además su nombre, que decía "y Git sí"); y `src/search/searchIndex.test.ts`, que buscaba "Git" y esperaba cero resultados, que la decisión 13 no nombraba. Esa ahora comprueba lo que de verdad mide, que el nombre de una pista no es un resultado: en los dos idiomas, buscar "Git" da resultados, todos temas o conceptos, y ninguno es la pista `git`.
- Los requisitos siguen cubiertos: "Pistas próximamente" (app-shell), por las tres pruebas de `app.test.tsx` y la del carrusel con la pista de prueba; "Pistas declaradas sin contenido" (content-model), por `scripts/content/content.test.ts`, que usa su propio `tracks.yaml` y no cambia.
- Deshacer: devolver las pruebas a la pista Git y quitar `withEmptyTrack` y el argumento de `renderApp`.

### 1.6 `tres-areas`

- **Estado y preparación** (`scripts/check/git/piezas/tres-areas.ts`): `base`, en `main`. Antes de cada sección, `service.py` gana el import de `registrar` y la línea `@registrar` (como en el paso de proyecto de `decoradores`) y `.gitignore` gana `__pycache__/`. Antes del segundo bloque del paso 5, un comentario encima de esa línea. El commit nuevo del paso 4 es G.
- **Fuentes** (consultadas el 2026-12-12; para lo que el texto afirma y no se ve ejecutado):
  - `https://git-scm.com/docs/git-add`: el index "(also known as the "staging area") is what you use to prepare the contents of the next commit"; "It only adds the content of the specified file(s) at the time the add command is run; if you want subsequent changes included in the next commit, then you must run git add again"; `-p`, "Interactively choose hunks of patch between the index and the work tree", con `y - stage this hunk` y `n - do not stage this hunk`; y que un directorio (el `.` de `git add .`) actualiza el index con todo lo que cambió en él.
  - `https://git-scm.com/docs/git-status`: en el formato corto, "X shows the status of the index and Y shows the status of the working tree"; `M` es *modified*.
  - `https://git-scm.com/docs/git-diff`: sin argumentos, "the changes you made relative to the index (staging area for the next commit)"; `--staged` es sinónimo de `--cached`, "the changes you staged for the next commit relative to the named <commit>", que por defecto es HEAD; `--stat`, "Generate a diffstat".
  - `https://git-scm.com/docs/git-restore`: "By default, if --staged is given, the contents are restored from HEAD, otherwise from the index" (ejecutado además: sin `--staged`, lo editado después del `add` desaparece del disco y el archivo sigue en el staging).
  - `https://git-scm.com/docs/git-commit`: "Create a new commit containing the current contents of the index … the branch is updated to point to it".
  - `https://git-scm.com/docs/git-ls-files`: "Show information about files in the index and the working tree" (ejecutado: con un solo archivo añadido, lista los seis).
  - `https://docs.python.org/3/tutorial/modules.html`: "Python caches the compiled version of each module in the __pycache__ directory".
  - `https://www.conventionalcommits.org/en/v1.0.0/`: `<type>[optional scope]: <description>`; "feat: a commit of the type feat introduces a new feature"; el ámbito va entre paréntesis.
- **Materia de entrevista de la ficha, dónde quedó:** las tres áreas y qué hace cada comando: `definition`, pasos 1, 2 y 4, `interview`; commits atómicos y para qué existe el staging: `problem`, `interview`, primer punto de `team`, `bad` y `good`; `git add` copia el contenido de ese momento: paso 5, primer malentendido; `git diff` frente a `git diff --staged`: paso 3; el staging es una foto completa y no una lista: segundo malentendido; `git restore --staged`: paso 6; `git add -p`: paso avanzado, `interview`, `team`.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **Los grafos del paso 4.** La ficha no los pide, pero el paso hace un commit, y la decisión 3 y la guía piden dibujar antes y después todo paso que cambia la historia. Por eso el paso dice, una vez, qué es cada letra (A a E y G), que `descuento` es otra rama y que `← HEAD` marca la rama en la que estás, con el aviso de que las ramas y HEAD se explican en un tema posterior.
  2. **La segunda edición del paso 5 es un comentario** (`# caché de Python`) encima de `__pycache__/`. La ficha dice "se vuelve a editar" sin decir qué; un comentario no añade ninguna regla al `.gitignore`. El texto dice "le añades un comentario encima de la línea nueva", y el contenido del comentario no se ve en ninguna salida.
  3. **El rescate del paso 6 usa `.gitignore`**, el archivo que quedó en el staging en el paso 5, en lugar de un archivo nuevo, y termina avisando de qué hace `git restore` sin `--staged`: el primer ejercicio lo pregunta, y su opción incorrecta tiene que estar presentada (guía, "Los ejercicios", punto 2).
  4. **Una frase sobre el mensaje del commit** en el paso 4: sigue Conventional Commits, el tipo (`feat`, una funcionalidad nueva) y la parte de la tienda entre paréntesis, con el aviso de que se explica en un tema posterior.
  5. **Alias del staging:** "index de Git" y "Git index", no "index" a secas, que es el nombre en inglés del concepto `indice` de SQL (y alias del suyo en español): el buscador los habría devuelto juntos sin distinguirlos (`design.md`, decisión 11). Al concepto `commit` se le añade el alias "atomic commit" / "commit atómico" en los dos idiomas.
  6. **El segundo malentendido usa `git ls-files`**, con una frase que dice qué lista, para que se vea que el staging tiene los seis archivos.
- **De forma, sin marca:** el paso 3 y el paso 4 parten sus comandos en dos bloques cada uno, porque cada comando muestra salida (decisión 5); el paso 5, también. El ejemplo riesgoso es el de la ficha, sin la mención del original a "quizá un `.env` no ignorado": en la tienda el `.env` está en `.gitignore`.
- **Enlaces.** `[[decoradores]]` en el paso 1. Sin `related` todavía: los cuatro de la ficha son de temas que aún no existen.
- **Ejercicios.**
  - `EX_CMD` 1, sacar un archivo del staging: el mismo caso con `app/pedidos/service.py` en lugar de `config.local.json`. Dos opciones incorrectas cambian porque nombran comandos con tema propio que este no presenta: `git reset --hard` pasa a `git diff --staged app/pedidos/service.py` y `git rm config.local.json` a `git add -p app/pedidos/service.py`; la respuesta, `git restore --staged`, sigue en la posición 1. El `why` del original decía que `git restore` sin `--staged` "descartaría los cambios del disco"; el nuevo dice lo que pasa ejecutado: no saca nada del staging y se pierde lo editado después del `add`. Explicado en: el paso 6 (las dos formas de `restore`), el paso 3 (`git diff --staged`) y el paso avanzado (`git add -p`).
  - `MC` 14, qué compara `git diff --staged`: opciones con los nombres del tema (working directory, staging, último commit); "Tu rama vs. origin" pasa a "La rama `main` con la rama `descuento`", porque el remoto tiene su propio tema. Explicado en el paso 3.
  - `scripts/check/exercises.ts`: ningún nombre "solo dentro del código"; las marcas "es nuevo" y "los conceptos cambian" son las de todo tema nuevo.
- **Comprobado:** el comprobador de Git en verde en los dos idiomas (13 bloques ejecutados y comparados, 1 sin ejecutar, 2 grafos); `npm run content` en verde; `summary` de 127 caracteres en español y 137 en inglés.
- **Traducción** (la hizo Opus; fija el patrón): mismos pasos y bloques; los comentarios `#` traducidos; comandos, mensajes de commit, nombres de rama y de archivo y salidas, sin tocar; "staging" es "staging area" en el texto inglés; las glosas inglesas entre paréntesis del español ("una rama (*branch*)") desaparecen, porque en inglés ya es la palabra; los alias en inglés llevan el nombre español, como en las pistas anteriores.
- **Cambio en el comprobador al escribir este tema:** el reloj vuelve a empezar en cada sección, para que los hashes de `bad` y `good` no cambien cuando se añade o se quita un bloque en los pasos.

### 1.7 `merge`

- **Estado y preparación** (`scripts/check/git/piezas/merge.ts`): `base`, en `main`. Antes del paso 4, Carla crea desde `main` (en M) la rama `registro-en-total`, hace en ella G (el decorador sobre `calcular_total`) y vuelve a `main`. Antes del paso 5, el estado `base` otra vez.
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-merge`: "Incorporates changes from the named commits (since the time their histories diverged from the current branch) into the current branch"; en un fast-forward, "a new commit is not needed to store the combined history; instead, the HEAD (along with the index) is updated to point at the named commit"; en un merge de verdad, "a merge commit that has both of them as its parents"; `--no-edit` "can be used to accept the auto-generated message", y sin él Git abre un editor; `--no-ff`, "create a merge commit in all cases, even when the merge could instead be resolved as a fast-forward"; `--ff-only`, "When not possible, refuse to merge"; `--abort`, "try to reconstruct the pre-merge state".
  - `https://git-scm.com/docs/merge-strategies`: "ort This is the default merge strategy when pulling or merging one branch".
  - `https://git-scm.com/docs/git-merge-base`: "finds the best common ancestor(s) between two commits to use in a three-way merge".
  - `https://git-scm.com/docs/git-log`: `--first-parent`, "follow only the first parent commit upon seeing a merge commit" (ejecutado: el primer padre de M es E).
  - `https://git-scm.com/docs/gitrevisions` y `https://git-scm.com/docs/git-diff`: `r1..r2` son los commits alcanzables desde r2 que no lo son desde r1; `git diff A...B` "is equivalent to git diff $(git merge-base A B) B" (la nota de `good` no entra en la diferencia, como pide la ficha).
- **Materia de entrevista de la ficha, dónde quedó:** fast-forward cuando la rama es ancestro: `definition`, paso 4, `interview`; merge de tres vías, base común, dos puntas y merge commit con dos padres: `definition`, pasos 1 a 3; por qué tres versiones y cuándo hay conflicto: `problem`, paso 2, segundo malentendido; el merge no reescribe nada y su costo: `problem`, `interview`; `--no-ff`, `--ff-only`: paso 5, `interview`; `git merge --abort`: paso 2; `git log --first-parent`: paso 3; el merge commit no es un commit vacío: primer malentendido; el fast-forward no pierde commits: tercer malentendido.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **El paso 4 no muestra cómo se crean la rama y G:** los hizo Carla antes del paso, y el texto lo cuenta en una frase (preparación de la decisión 4, punto 5). Así el paso enseña solo el fast-forward, con un bloque, y no cuatro comandos con salida (crear la rama, el commit, volver a `main`, el merge). La rama se llama `registro-en-total`, como la que la ficha de `ramas-y-head` usa en su paso 3, y G pone el decorador `registrar` sobre el `calcular_total` que dejó el merge (código publicado de `decoradores`).
  2. **El paso 5 parte de una copia del estado inicial** (la ficha dejaba elegir entre eso y volver atrás con un comando): el texto lo dice. La salida real de `--ff-only` trae nueve líneas de sugerencias antes del error; el texto dice qué son, nombra el rebase con una frase y el aviso de que se explica después, y dice que la penúltima línea explica cómo dejar de verlas.
  3. **El paso 1 explica qué es el hash** en una frase ("su identificador, aquí abreviado a siete caracteres"), porque la salida de `git log` lo muestra; su tema, `objetos-de-git`, va antes en la pista pero se escribe después.
  4. **El paso 2 explica `--no-edit`** (la ficha lo usa en el comando) y `ort`, que sale en la salida.
  5. **Una frase sobre `git merge --abort`** en el paso 2, detrás de la de conflicto: es materia de la ficha y el tema no tiene un conflicto que cancelar.
- **De forma, sin marca:** el paso 3 parte en dos bloques (`--graph` y `--first-parent`), cada uno con su salida; los grafos de cada paso con dos ramas en la misma punta ponen el segundo nombre en la línea de abajo, para no pasar de 38 caracteres (lo admite el comprobador).
- **Lo que el tema nombra de temas que aún no existen** (decisión 9): rama y HEAD, con una frase en el paso 1 (su tema, `ramas-y-head`, va antes en la pista, así que la frase no dice "más adelante"); conflicto, rebase y squash, con una frase y el aviso de que se explican en un tema posterior.
- **Ejercicios.**
  - `EX_GRAPH` 1, merge de ramas separadas: el grafo de partida en `code` (`lang: text`), con `descuento` en lugar de `feature`, y opciones de una línea. Dos opciones incorrectas cambian porque usan letras de temas que este no presenta: `A---B---E---C'---D'` (un rebase) pasa a "A---B---E, porque Git se niega a integrar ramas separadas" y `A---B---E---S` (un squash) a "A---B---E---M, y M tiene un solo padre, E". La correcta sigue la primera. Explicado en los pasos 2 y 5.
  - `EX_GRAPH` 3, fast-forward: el mismo caso; dos opciones incorrectas cambian: `A---B---S` (squash) pasa a "Git se niega, porque las ramas se separaron", y "Already up to date", una salida que el tema no presenta, a "Nada cambia, porque main ya tiene esos commits". La correcta sigue en la posición 1. Explicado en el paso 4.
  - `MC` 5: el mismo, con "rama en la que estás" y "las dos ramas". Explicado en el paso 4 ("ancestro") y el paso 5 (`--no-ff`).
  - El campo `code` del primer ejercicio necesita `|2` en el YAML: su primera línea empieza con más espacios que las demás.
- **Enlaces pendientes** (se añaden cuando exista su destino; tarea 2.7 y siguientes):

| Pieza | Dónde | Enlace | Destino (grupo) |
|---|---|---|---|
| `tres-areas` | paso 1, la frase de `.gitignore` | `[[gitignore]]` | `gitignore-y-secretos` (4) |
| `tres-areas` | paso 4, la frase de las ramas y HEAD | `([[ramas-y-head]])` | 2 |
| `tres-areas` | paso 4, la frase de Conventional Commits | `[[conventional-commits]]` | `pull-requests` (3) |
| `tres-areas` | `team`, la frase del hook | `[[hook]]` | `hooks-y-ci` (4) |
| `tres-areas` | `related` | `git-restore`, `gitignore`, `tree`, `conventional-commits` | 3, 4, 2, 3 |
| `merge` | paso 1, la frase de rama y HEAD | `([[ramas-y-head]])` | 2 |
| `merge` | paso 1, la frase del hash | `([[hash-de-git]])` | `objetos-de-git` (2) |
| `merge` | paso 2, la frase del conflicto | `([[conflictos]])` | 2 |
| `merge` | paso 5, la frase del rebase | `([[rebase]])` | 2 |
| `merge` | `team`, primer punto | `([[merge-rebase-squash]])` | 2 |
| `merge` | `team`, segundo punto | `([[remotos]])` | 3 |
| `merge` | `related` | `rama`, `rebase`, `conflictos`, `squash-merge` | 2 |

- **Traducción** de `merge`: un subagente `repetidor`, con `tres-areas` como patrón; no devolvió nada. Revisada por Opus entera: mismos bloques, salidas, grafos y campos `code` (los dos TAB de la salida de `--ff-only` incluidos); solo cambian los comentarios `#` y el texto; las glosas inglesas del español ("rama (*branch*)", "base común (*merge base*)", "avance rápido") desaparecen, como en el patrón. `summary` de 137 caracteres (su primera versión tenía 149 y la compilación la rechazó). El comprobador, en verde en los dos idiomas.
- **Comprobado:** el comprobador de Git en verde en los dos idiomas (11 bloques ejecutados y comparados, 5 grafos); `npm run content` en verde.

### 1.8 `content/README.md`

- Fila de `team` en la tabla de secciones; la línea de las marcas de la valla nombra ` ```bash sin-ejecutar ` y ` ```text grafo `; y una sección "Temas de Git": el repositorio de ejemplo y dónde está definido, el formato de un paso, lo que no se traduce, las dos marcas con la notación del grafo, las secciones, y el comprobador (qué hace, cómo se declara una pieza, sus tres formas de uso y la versión de Git de las salidas). Comprobado contra lo que hay: los nombres de archivo, las opciones `--salida` y `--grafos`, los estados y los campos de `piezas/<id>.ts` existen y hacen lo que dice.

### 1.9 Verificación del grupo

- **Comprobador de Git:** las dos piezas en los dos idiomas, en verde: `tres-areas`, 13 bloques ejecutados y comparados, 1 sin ejecutar y 2 grafos por idioma; `merge`, 11 y 5; y los dos idiomas iguales en comandos, salidas y grafos.
- **`npm run typecheck`** en verde (al principio falló: `historia.ts` usaba una propiedad en el parámetro del constructor, que la opción `erasableSyntaxOnly` del proyecto no admite; corregido). **`npm test`: 424 pruebas en 26 archivos**, en verde (416 al empezar, más las 8 de `pista-git.test.ts` y `pista-git.test.tsx`). **`npm run lint`** sin errores, con 15 avisos: los 14 de siempre más uno nuevo del mismo tipo en `src/test/renderApp.tsx` (`only-export-components`, por exportar `withEmptyTrack` junto al componente de prueba, como ya exportaba `mockMedia` y `setMedia`); los dos que daba el comprobador (un escape de más y un carácter de control en una expresión regular) se corrigieron. **`npm run build`** en verde, con el aviso de tamaño de siempre.
- **Navegador** (servidor de desarrollo): a 1280 px, la pista Git aparece en el sidebar con "Modelo interno" e "Integrar cambios" y sus dos temas; los siete grafos de las dos piezas no se desplazan; en `merge` ningún bloque de ancho completo se desplaza, y en `tres-areas` solo lo hacía la línea de `git add -p` (9 px, por su comentario), que se acortó; `bad` y `good` van en dos columnas de 303 px y se desplazan, como en las demás pistas. A 390 px, los siete grafos caben enteros (0 px de más); lo que más se desplaza es la salida de `--ff-only` (235 px de más) y la línea de `git add -p` (205 px), menos que los bloques de la pista Python (467 px en `proyecto-total-del-pedido`, 505 en `decoradores`). La pestaña En la entrevista muestra "En el equipo" después de los malentendidos. Consola sin errores.
- **"La pista deja de estar pendiente"** (content-model): ninguna pista vacía, por las tres pruebas de `scripts/content/` que ahora esperan `[]`. **"La pista Git ya tiene contenido"** (concept-graph): en el cerebro, el nodo `git` tiene `empty: false` y ocho nodos de su color (dos temas y seis conceptos), y ninguna pista tiene `empty: true`. Las animaciones no se detuvieron.
- **Enlaces pendientes:** ninguno se puede poner todavía; la lista está en 1.7.
- **Entradas `[por ratificar]` de la sesión:** seis en `tres-areas` (1.6) y cinco en `merge` (1.7).

### 1.10 Parada del piloto

- Con el sí del usuario ("Sí, commit y push"): commit `4e7029e` (`feat`, el grupo 1) y la rama subida por primera vez, sin pull request. Compilación de Cloudflare en verde ("Workers Builds: br-ai-ngineer", `success`); la vista previa (`feature-pista-git-br-ai-ngineer.jefryeguevarav.workers.dev`) sirve `v0.4.0 · feature/pista-git · 4e7029e · 12 dic 2026`.
- Respuestas del usuario, pregunta a pregunta (`design.md`, decisión 9):
  1. ¿Entendiste cada paso leyendo de arriba abajo, sin teclear nada? **"Sí".** Favorable.
  2. ¿Los grafos con letras te ayudan a ver qué cambió, y se leen bien también en el teléfono? **"Sí, las dos cosas".** Favorable.
  3. ¿Se entiende qué es lo que tecleas y qué es lo que Git responde? **"Sí".** Favorable.
  4. ¿Que la salida de Git esté en inglés te estorba, o la frase que la explica basta? **"Basta la frase".** Favorable.
  5. ¿Queda claro que el repositorio es el de la tienda y quiénes son Carla y Diego? **"Sí".** Favorable.
  6. ¿La sección "En el equipo" te sirve tal como está? **"Sí".** Favorable.
  7. ¿Algún ejercicio preguntó algo que el tema no explicó? **"Ninguno".** Favorable.
- **Las siete, favorables.** Por la decisión 9, el grupo 2 empieza sin pasar por Fable. Pendiente de Fable, sin bloquear: añadir `tres-areas` a la tabla de temas modelo de la guía, y revisar la bitácora de este grupo (once entradas `[por ratificar]`, en 1.6 y 1.7) junto con la del grupo 2 o cuando el usuario quiera.
- Las respuestas quedan sin commit.

## Grupo 2 (2026-12-12)

### 2.0 Punto de partida y commit de lo pendiente

- Con el sí del usuario ("Sí, commit y empieza"): commit `3042a4c` (`docs`, las respuestas del piloto y el relevo). Sin push. Antes de tocar nada: 424 pruebas en verde y el comprobador de Git en verde sobre las dos piezas del piloto.
- **Cómo se escribió cada tema:** los bloques `bash` con un `text` de salida vacío, el comprobador con `--salida` y un script del scratchpad que pega cada salida real en su bloque (con los TAB intactos). Así ninguna salida se copió a mano.
- **Lo que el comprobador no necesitó:** ningún cambio en `scripts/check/git/historia.ts`, `grafo.ts`, `terminal.py` ni `verificar.ts`. Cada pieza tiene su declaración en `scripts/check/git/piezas/<id>.ts`, con su preparación comentada.

### 2.1 `objetos-de-git`

- **Estado y preparación:** `base`, en `main`; solo lee objetos, sin preparación.
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-cat-file`: `-t` "show the object type"; `-p` "Pretty-print the contents of <object> based on its type".
  - `https://git-scm.com/docs/git-hash-object`: "Computes the object ID value for an object with specified type with the contents of the named file".
  - `https://git-scm.com/docs/git-ls-tree`: `-r` "Recurse into sub-trees"; `--abbrev` "show the shortest prefix that is at least <n> hexdigits long".
  - `https://git-scm.com/docs/gitrevisions`: un hash es "The full SHA-1 object name (40-byte hexadecimal string), or a leading substring that is unique within the repository"; `<rev>:<path>` "names the blob or tree at the given path in the tree-ish object".
  - `https://git-scm.com/docs/gitglossary`: "object type: One of the identifiers "commit", "tree", "tag" or "blob""; el nombre de un objeto "is usually represented by a 40 character hexadecimal string".
  - `https://git-scm.com/docs/git-init`: `--object-format`, "The valid values are sha1 and (if enabled) sha256. sha1 is the default", y "At present, there is no interoperability between SHA-256 repositories and SHA-1 repositories".
  - `https://git-scm.com/docs/git-commit` (DATE FORMATS): el formato interno es `<unix-timestamp> <time-zone-offset>`, "the number of seconds since the UNIX epoch".
  - Pro Git, `https://git-scm.com/book/en/v2/Git-Internals-Git-Objects`: "Git is a content-addressable filesystem"; un tree "contains one or more entries, each of which is the SHA-1 hash of a blob or subtree with its associated mode, type, and filename".
  - Pro Git, `…/Git-Internals-Packfiles`: los objetos sueltos se empaquetan en un *packfile* "in order to save space", guardando uno "only as the delta between it and the first".
  - Pro Git, `…/Getting-Started-What-is-Git%3F`: "Everything in Git is checksummed before it is stored"; "a stream of snapshots"; "if files have not changed, Git doesn't store the file again".
  - Pro Git, `…/Git-Basics-Viewing-the-Commit-History`: "The author is the person who originally wrote the work, whereas the committer is the person who last applied the work".
  - Pro Git, `…/Git-Basics-Recording-Changes-to-the-Repository`: "Git doesn't explicitly track file movement" (ejecutado además en el scratchpad: tras `git mv`, el tree nuevo tiene otro nombre con el mismo blob, y `git diff` lo muestra como `x.txt => y.txt`).
  - Pro Git, `…/Git-Basics-Getting-a-Git-Repository`: "Every version of every file for the history of the project is pulled down by default when you run git clone".
  - `https://git-lfs.com`: Git LFS "replaces large files … with text pointers inside Git, while storing the file contents on a remote server".
- **Materia de entrevista, dónde quedó:** almacén direccionado por contenido y los cuatro tipos: `definition` (lista), `interview`; un commit es una foto, no un diff: pasos 1 y 5, primer malentendido; lo que no cambia no se duplica: pasos 4 y 5; el hash del commit incluye el del padre y eso es reescribir historia: `problem`, paso 1, `interview`, `analogy`; integridad: `problem`, `interview`; packfiles: primer malentendido; el commit no sabe de ramas: segundo malentendido; los renombres no se guardan: tercer malentendido; SHA-1 y SHA-256: paso 4.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **Los pasos 2 y 3 siguen los punteros por su hash** (`git cat-file -p bde3b19`, el tree que dio el paso 1, y `git cat-file -p 055b8c0`, el blob que dio el paso 2) en lugar de `'HEAD^{tree}'`: enseña que cada objeto se pide por su nombre, y evita una sintaxis más. La frase del paso 2 dice que bastan los primeros caracteres.
  2. **El paso 1 dibuja el grafo de partida** aunque no cambia la historia, para decir qué es cada letra (B y E).
  3. **Tres `__init__.py`, no dos:** en E hay tres archivos vacíos (`app/`, `app/core/`, `app/pedidos/`), y el paso 4 dice tres.
  4. **Dos formas que la ficha no nombra:** `git ls-tree -r --abbrev HEAD` en el paso 4, para ver que los tres `__init__.py` comparten blob, y `<commit>:<ruta>` en el paso 5 (`328b2d1:app`, `HEAD:app`), para comparar la carpeta `app` de B y de E. Cada una lleva su frase.
  5. **`definition` es una lista de cuatro puntos** (blob, tree, commit, tag anotado), por la regla de la guía para un tema que reúne tres ideas o más; la ficha de este tema no la pedía.
  6. **Tres nombres presentados en prosa por los ejercicios:** el mensaje `feat(core): decorador registrar` (paso 1) y `.venv/` y `.env` (paso 3), que solo estaban en las salidas.
- **De forma, sin marca:** sin `bad` ni `good`, como dice la ficha.
- **Enlaces:** `[[ramas-y-head]]` (paso 1 y segundo malentendido) y `[[rebase]]` (primer punto de `team`). Pendientes: `reescribir-historia` (`problem`), `tag` o `tags-y-versiones` (`definition`, el tag anotado), `force-with-lease` (`team`, el push forzado) y `git-lfs` (`team`); `related`: `reescribir-historia`, `git-lfs`.
- **Ejercicios.**
  - `MC` 2, qué guarda un tree: opciones con los nombres del tema ("nombres y permisos" pasa a "los nombres de sus archivos y subcarpetas, cada uno con el hash de su blob o de su tree"; "el diff" a "la diferencia con el commit anterior"). Explicado en el paso 2 y el primer malentendido.
  - Nuevo, clasificación blob, tree o commit: el contenido de `.gitignore` (paso 3), la carpeta `app` (pasos 2 y 5), el mensaje con su autor y su padre (paso 1) y el nombre `.gitignore` junto a su hash (paso 2). El último decía `service.py`, que el tema no presenta en prosa: pasa a `.gitignore`.
- **Comprobado:** el comprobador en los dos idiomas (8 bloques, 1 grafo); `npm run content` y `scripts/check/exercises.ts` (ningún nombre sin presentar, salvo las categorías con mayúscula). Traducción: un subagente `repetidor`, revisada por Opus; no devolvió nada.

### 2.2 `ramas-y-head`

- **Estado y preparación** (`scripts/check/git/piezas/ramas-y-head.ts`): `base`, en `main`. Paso 3, entre `git switch -c` y el commit: el decorador `registrar` sobre `calcular_total` (como en `tres-areas`); el commit es G (`394cf07`). Paso 6: una copia del estado de partida con HEAD separado en B (`git switch --detach HEAD~1`), la suma sin crear la lista (el paso de proyecto de `generadores`, `SERVICE_F`) y el commit H (`6d80a86`). `bad` y `good`: HEAD separado en B con ese cambio sin confirmar.
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-switch`: `-c` "Create a new branch named <new-branch> starting at <start-point> before switching to the branch"; `--detach`.
  - `https://raw.githubusercontent.com/git/git/master/Documentation/RelNotes/2.23.0.adoc`: "Two new commands "git switch" and "git restore" are introduced".
  - `https://git-scm.com/docs/git-checkout`: `git checkout -b <new-branch>` "Create a new branch … and check out the new branch".
  - `https://git-scm.com/docs/git-branch`: `-d` "The branch must be fully merged in its upstream branch, or in HEAD if no upstream was set"; `-D` "Shortcut for --delete --force"; `-m` "Move/rename a branch".
  - `https://git-scm.com/docs/gitrevisions`: `~` "the first parent"; `^<n>` "the <n>th parent".
  - `https://git-scm.com/docs/git-pack-refs`: "Traditionally, tips of branches and tags … were stored one file per ref in a (sub)directory under $GIT_DIR/refs directory" y el archivo `packed-refs`.
  - `https://git-scm.com/docs/git-gc`: borra "unreachable objects"; `--prune` "default is 2 weeks ago" (el tema dice "un tiempo", sin el plazo).
  - `https://git-scm.com/docs/git-fetch`: "set fetch.prune globally … to prune references as part of your normal workflow".
- **Materia de entrevista, dónde quedó:** puntero móvil y crear es instantáneo: `definition`, pasos 1 y 3, `problem`, primer malentendido; HEAD apunta a una rama y por eso avanza: paso 2, paso 3; `HEAD~1` y `HEAD^2`: paso 4; detached HEAD es normal para mirar y el riesgo es hacer commits e irse: paso 4, paso 6, tercer malentendido, `bad`; borrar una rama borra el puntero y los commits quedan huérfanos y se recuperan un tiempo: paso 5, segundo malentendido; `git switch -c` equivale a `git checkout -b`: paso 3.
- **`[por ratificar]` Cambios visibles que la ficha no cubre (este tema fija el patrón del detached HEAD en el grafo y del paso "Si te pasa"):**
  1. **El detached HEAD se dibuja con `HEAD` sin flecha, detrás de una coma** (`main, HEAD` en el paso 4, y `HEAD` solo en el paso 6): es lo que el comprobador ya leía como HEAD separado, sin cambiar `grafo.ts`. La frase del paso 4 explica la diferencia con `← HEAD`.
  2. **El paso 4 termina con `git switch main`**, para mostrar cómo se sale.
  3. **El paso 5 renombra a `feat/registro-en-total`** (la convención del equipo, que nombra `team`) **y añade `git cat-file -t 394cf07`**, para que se vea que G sigue en el repositorio después de `-D`.
  4. **El paso 1 nombra `.git/packed-refs`**, para decir por qué lo seguro es `git rev-parse`.
  5. **El rescate (paso 6) parte de una copia del estado de partida** en la que la preparación ya hizo el detached HEAD en B y el commit H; el lector ve el aviso real de `git switch main` y `git branch rescate 6d80a86`, con tres grafos (antes, sin H, con `rescate`).
  6. **`bad` se queda en el commit en detached HEAD** (la salida dice `[detached HEAD 6d80a86]`) y no muestra el aviso al cambiar de rama, que es el paso 6: así no repite un paso. `good` añade `git switch -c suma-sin-lista`.
- **De forma, sin marca:** dos ramas en la misma punta, el segundo nombre en la línea de abajo; en los grafos con `registro-en-total ← HEAD`, los nombres a dos espacios de la letra, para no pasar de 38 caracteres.
- **Enlaces:** `[[tres-areas]]` (paso 3), `[[merge-commit]]` (paso 4), `[[generadores]]` (paso 6). Pendientes: `reflog` (pasos 5 y 6), `remotos` (`team`, el repositorio compartido y `fetch.prune`); `related`: `reflog`, `tag`, `github-flow`.
- **Ejercicios** (nuevos, como pide la sección 6): qué pasa con los commits al borrar una rama con `-D` (paso 5, segundo malentendido; la opción "Git se niega" es la de `-d`, también del paso 5); y un veredicto de cuatro afirmaciones sobre el detached HEAD (pasos 4 y 6, tercer malentendido; la cuarta, `main` en el mismo commit, la explica el paso 4).
- **Comprobado:** el comprobador en los dos idiomas (16 bloques, 15 comparados, 8 grafos); `exercises.ts` sin nombres sin presentar. Traducción: un subagente `repetidor`, revisada por Opus; no devolvió nada.

### 2.3 `rebase`

- **Estado y preparación** (`piezas/rebase.ts`): `base`, en `descuento`. Paso 5: una copia del estado `remoto` en la que Carla ya había subido `descuento` a `origin` y después hizo el mismo rebase. Paso 6: una copia del estado `conflicto`, en `descuento`. `bad` y `good`: en `main`.
- **Ejecutado además en el scratchpad** (para las frases del paso 5 y de `team`, que no se muestran): tras el rebase, `git push origin descuento` da `! [rejected] descuento -> descuento (non-fast-forward)`; con `--force` entra; Diego, con C y D, hace `git pull --no-rebase` y su historia lleva C, D, C' y D' a la vez; y `git reset --hard ORIG_HEAD` devuelve la rama a D después de un rebase terminado.
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-rebase`: `--continue` "Restart the rebasing process after having resolved a merge conflict", `--skip` "skipping the current patch", `--abort` "Abort the rebase operation and reset HEAD to the original branch"; "When starting the rebase, ORIG_HEAD is set to point to the commit at the tip of the to-be-rebased branch"; los commits se reaplican "one by one, in order".
  - `https://git-scm.com/docs/git-push`: `--force-with-lease` "will protect all remote refs that are going to be updated by requiring their current value to be the same as the remote-tracking branch we have for them".
  - `https://git-scm.com/docs/git-rerere`: "Reuse recorded resolution of conflicted merges"; hay que activar `rerere.enabled`.
- **Materia de entrevista, dónde quedó:** reaplica y cada commit es nuevo con otro hash: `definition`, pasos 1 y 2; historia lineal y conflictos en tu rama: `problem`, paso 4; el precio (duplicados, push forzado): `problem`, paso 5, `bad`; no mueve, copia: paso 3, primer malentendido; no evita conflictos: segundo malentendido, paso 6; no es peligroso siempre: tercer malentendido; `--continue`, `--skip`, `--abort`: paso 6; `git reset --hard ORIG_HEAD` y el reflog: final del paso 6.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **El paso 5 tiene un grafo real de lo que tiene el equipo:** parte de una copia del estado `remoto` en la que `descuento` estaba subida antes del rebase, así que el grafo muestra `origin/descuento` en D (los originales) y `descuento` en D' (las copias), y el comprobador lo compara con el repositorio. La frase dice qué es `origin` y que se explica después.
  2. **El paso 3 usa el reflog de la rama**, `git reflog --no-decorate descuento`, en lugar del de HEAD: son cuatro líneas, y `descuento@{1}` y `descuento@{2}` son D y C con sus hashes de antes. `--no-decorate` (quita los nombres de rama) dejaba la primera línea en 497 px de desplazamiento a 390 px; sin él eran 647, más que el máximo de la pista Python (505).
  3. **Una frase sobre la salida de `git status`:** Git escribe *interactive rebase in progress* también para un rebase normal. Es lo que se ve ejecutado; la causa no se dice, porque la documentación no la explica con esas palabras.
  4. **La nota de `good`** añade, del original, que para traer los cambios de `main` a una rama compartida se usa un merge.
- **De forma, sin marca:** la salida de `git status` del paso 6 se corta tras 9 líneas con `[...]`, y la frase dice que sigue.
- **Enlaces:** `[[fast-forward]]` (`problem`), `[[hash-de-git]]` (paso 2), `[[commit-huerfano]]` (paso 3), `[[merge]]` (paso 4), `[[conflictos]]` (paso 6), `[[rerere]]` (`team`). Pendientes: `reflog` (pasos 3 y 6), `remotos` (paso 5), `force-with-lease` (paso 5 y `team`), `git-reset` (paso 6), `rama-protegida` (`team`); `related`: `force-with-lease`, `rebase-interactivo`.
- **Ejercicios.**
  - `EX_GRAPH` 2: el mismo caso, con `descuento ← HEAD`; opciones de una línea ("A---B---E---M, con un merge commit nuevo en main"; la correcta, `A---B---E---C'--D'`, sigue en la posición 1). Explicado en el paso 1.
  - Nuevo, veredicto sobre hacer rebase de una rama que Diego ya tiene: pasos 2 y 5 (la tercera afirmación, el push rechazado, la dice el paso 5).
  - El grafo del ejercicio necesita `code: |2`.
- **Comprobado:** el comprobador en los dos idiomas (11 bloques, 10 comparados, 1 sin ejecutar, 6 grafos); `exercises.ts` sin nombres sin presentar. Traducción: un subagente `repetidor`, revisada por Opus; no devolvió nada.

### 2.4 `merge-rebase-squash`

- **Estado y preparación** (`piezas/merge-rebase-squash.ts`): `base`, en `main`; los pasos 3 y 4 empiezan cada uno desde otra copia del estado de partida, y el 5 sigue al 4. `bad`: tras el squash, Carla siguió en `descuento` e hizo G (la suma sin crear la lista sobre el código de D: el `calcular_total` final de `proyecto-total-del-pedido`, sin el decorador). `good`: tras el squash, `descuento` ya borrada; el mismo cambio se escribe entre `git switch -c` y el commit.
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-merge`: `--squash` "Produce the working tree and index state as if a real merge happened …, but do not actually make a commit, move the HEAD".
  - `https://git-scm.com/docs/git-rebase`: "git rebase master topic is a shortcut for git checkout topic && git rebase master".
  - `https://git-scm.com/docs/git-revert`: `-m parent-number` "specifies the parent number (starting from 1) of the mainline and allows revert to reverse the change relative to the specified parent".
  - `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github`: "You can allow contributors … to merge their pull requests with different merge options or enforce a specific merge method".
- **Materia de entrevista, dónde quedó:** las tres integran el mismo código con historias distintas: `definition` (lista de tres puntos, como pide la ficha), pasos 2 a 4, `interview`; merge sin reescribir: paso 2; rebase y fast-forward lineal reescribiendo: paso 3; squash, un commit, revert simple, se pierde detalle y hay que borrar la rama: pasos 4 a 6, segundo malentendido; `git revert -m 1`: paso 6; lineal no es correcta: tercer malentendido; la política defendible: `interview` y tercer punto de `team`.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **El paso 3 usa `git rebase main descuento`**, que equivale a cambiar a `descuento` y hacer `git rebase main` (la frase lo dice), en lugar de los dos comandos.
  2. **Los pasos 2, 3 y 4 terminan con `git log --oneline --graph`**, la historia que queda en `main` con cada forma; la ficha lo pedía solo en el paso 2.
  3. **El commit del squash se hace con `-m`**, sin añadir al comprobador una marca para un editor (el relevo dejaba elegir), y su mensaje es `feat(pedidos): descuento para pedidos grandes`.
  4. **`good` parte de la rama ya borrada** (la preparación la borra, para no repetir el paso 5): una rama nueva desde `main`, el commit y `git log --oneline main..suma-sin-lista`, que muestra solo el commit nuevo; `bad` muestra, con el mismo `git log`, que vuelven C, D y G, y el conflicto real del merge.
- **De forma, sin marca:** el paso 6 es una lista en prosa, sin bloques (la tabla del original). `bad` se ejecutó y el choque se reproduce (`CONFLICT (content)`), así que va ejecutado.
- **Enlaces:** `[[rebase]]` (paso 3), `[[merge]]` (`bad`). Pendientes: `git-revert` y `bisect` (paso 6); `related`: `pull-request`, `bisect`.
- **Ejercicios.**
  - `EX_GRAPH` 5: el mismo caso, con opciones de una línea; el enunciado dice "y después haces el commit" (sin `git commit -m "…"`, que el tema no presenta así). La correcta sigue en la posición 1. Explicado en los pasos 4 y 5.
  - `MC` 7: "abres otro PR" pasa a "la vuelves a integrar"; "Git rechaza el push" (el push no está presentado) pasa a "Git se niega a integrar la misma rama dos veces". La correcta sigue en la posición 1. Explicado en `bad`.
- **Comprobado:** el comprobador en los dos idiomas (16 bloques, 5 grafos); `exercises.ts` sin nombres sin presentar (`git merge --squash descuento` lo marca porque busca la frase entera; el comando está presentado en el paso 4). Traducción: un subagente `repetidor`, revisada por Opus; no devolvió nada.

### 2.5 `conflictos`

- **Estado y preparación** (`piezas/conflictos.ts`): `conflicto`, en `main`; el paso 1 pone `merge.conflictStyle zdiff3` en el mismo bloque que el merge. Paso 3: entre el conflicto y el commit, el archivo combinado (el `calcular_total` de `proyecto-total-del-pedido` sin el decorador). Paso 4: una copia con el merge detenido y, antes de su segundo bloque, otra en `descuento` para el rebase. `bad` y `good`: el merge detenido; en `good`, ya combinado.
- **La resolución del paso 3** deja `calcular_total` igual, línea por línea, que el publicado en `proyecto-total-del-pedido`, sin la línea `@registrar` (comprobado contra el tema publicado).
- **Ejecutado además en el scratchpad:** borrar un archivo en una rama y modificarlo en la otra da `CONFLICT (modify/delete)`; y cambiar el nombre de `crear_descuento` en una rama mientras otra añade, en otro archivo, una llamada con el nombre viejo se integra sin conflicto (`Merge made by the 'ort' strategy.`) y el programa falla al importar (`ImportError: cannot import name 'crear_descuento'`).
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-merge` (HOW CONFLICTS ARE PRESENTED): `merge.conflictStyle` puede ser `diff3` o `zdiff3`, que muestran también la versión del ancestro común.
  - `https://git-scm.com/docs/git-status`: en un conflicto, "X and Y show the state introduced by each head of the merge"; `U U` "unmerged, both modified".
  - `https://git-scm.com/docs/git-checkout`: `--ours`/`--theirs` "check out stage #2 (ours) or #3 (theirs) for unmerged paths", y "during git rebase … ours and theirs may appear swapped; --ours gives the version from the branch the changes are rebased onto".
  - `https://git-scm.com/docs/git-rebase`: "the side reported as ours is the so-far rebased series, starting with <upstream>, and theirs is the working branch. In other words, the sides are swapped".
  - `https://git-scm.com/docs/git-rerere`: "Reuse recorded resolution of conflicted merges"; `rerere.enabled`.
  - `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners`: "Code owners are automatically requested for review when someone opens a pull request that modifies code that they own".
- **Materia de entrevista, dónde quedó:** cuándo hay conflicto (misma zona, o borrado frente a modificación): `definition`, paso 1; Git no adivina, se detiene y marca: `definition`, paso 1; los marcadores y `zdiff3`: pasos 1 y 2; `--ours` y `--theirs` y su inversión en un rebase: paso 4, tercer malentendido; `git merge --abort`: paso 2; los conflictos semánticos: `problem`, paso 5, segundo malentendido; cómo reducirlos y `rerere`: primeros dos puntos de `team`.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **Cinco pasos y no seis:** la ficha daba seis, y el máximo es cinco. Se fundieron el 4 y el 5 de la ficha (un lado entero, y la inversión de los lados en un rebase) en el paso 4, que trata los dos de *ours* y *theirs*.
  2. **El paso 2 muestra el trozo con `tail -n 13`** (las 13 últimas líneas, donde está `calcular_total`), porque el archivo con los marcadores tiene 23 líneas; el paso 4 lo repite para el rebase.
  3. **El paso 3 muestra la resolución como un bloque `python`** con la ruta (`# app/pedidos/service.py (sigue)`) y sin comentarios: es exactamente lo que queda en el archivo, así que el hash del merge commit es el que tendría el lector.
  4. **El paso 4 ejecuta `--ours`** (el archivo queda como en `main`, sin el descuento); `--theirs` va en `bad`.
  5. **"Cómo reducirlos" va en `team`**, su primer punto, y `rerere` se explica en el segundo; la ficha no decía dónde. `team` queda con cuatro puntos.
  6. **Una frase nueva en `definition`:** si cada rama cambió una zona o un archivo distinto, Git integra sin avisar. Presenta la segunda categoría del ejercicio de clasificación.
- **Enlaces:** `[[generadores]]` (paso 1), `[[merge]]` (paso 2), `[[proyecto-total-del-pedido]]` (paso 3), `[[rebase]]` (paso 4), `[[pytest]]` (paso 5). Pendientes: ninguno en el texto; `related`: `integracion-continua`, `pull-request`.
- **Ejercicios.**
  - `MC` 3: "Al remoto" (no presentado) pasa a "La que tenías sin confirmar en el disco"; "tu commit que se está reaplicando" y "la rama base" con las palabras del tema. La correcta sigue en la posición 1. Explicado en el paso 4.
  - Nuevo, clasificación "Git se detiene" o "Git integra sin avisar": misma línea (paso 1), archivos distintos (`definition`; el enunciado decía `registro.py`, que el tema no presenta, y pasa a "un archivo nuevo"), conflicto semántico (paso 5) y borrado frente a modificación (`definition`, ejecutado).
- **Comprobado:** el comprobador en los dos idiomas (10 bloques, 1 sin ejecutar, 2 grafos); `exercises.ts` sin nombres sin presentar. Traducción: un subagente `repetidor`, revisada por Opus; no devolvió nada.

### 2.6 Traducciones

- Cinco subagentes `repetidor`, uno por pieza, lanzados al terminar su español; ninguno devolvió nada. Opus revisó cada una: el comprobador en los dos idiomas (que compara cada comando, salida y grafo), `npm run content`, `exercises.ts` sobre el inglés y la lectura del texto entero. Los enlaces del grupo se añadieron después en los dos idiomas (2.7).

### 2.7 Enlaces del piloto y entre los temas del grupo

- **Del piloto, con destino en este grupo** (tabla de 1.7): `tres-areas`, paso 4 → `([[ramas-y-head]])`; `merge`, paso 1 → `([[ramas-y-head]])` y `([[hash-de-git]]: …)` dentro del paréntesis del hash, que la frase ya tenía; paso 2 → `([[conflictos]])`; paso 5 → `([[rebase]])`; `team`, primer punto → `([[merge-rebase-squash]])`. `related`: `tres-areas` gana `tree`; `merge`, `rama`, `rebase`, `conflictos` y `squash-merge`. Las frases que decían "se explica en un tema posterior" la conservan y ganan el enlace (guía, regla 2). Verificado con `git diff --word-diff`: solo se añaden los enlaces.
- **Entre los temas nuevos:** `objetos-de-git` enlaza `ramas-y-head` (dos veces) y `rebase`, y gana `rama` en `related`; `rebase` enlaza `conflictos` y `rerere`.
- **Enlaces pendientes que quedan** (para los grupos 3 y 4):

| Pieza | Dónde | Enlace | Destino (grupo) |
|---|---|---|---|
| `tres-areas` | paso 1, la frase de `.gitignore` | `[[gitignore]]` | 4 |
| `tres-areas` | paso 4, la frase de Conventional Commits | `[[conventional-commits]]` | 3 |
| `tres-areas` | `team`, la frase del hook | `[[hook]]` | 4 |
| `tres-areas` | `related` | `git-restore`, `gitignore`, `conventional-commits` | 3, 4, 3 |
| `merge` | `team`, segundo punto | `([[remotos]])` | 3 |
| `objetos-de-git` | `definition`, el tag anotado | `([[tags-y-versiones]])` | 3 |
| `objetos-de-git` | `problem`, reescribir la historia | `([[reescribir-historia]])` | 3 |
| `objetos-de-git` | `team`, el push forzado | `[[force-with-lease]]` | 3 |
| `objetos-de-git` | `team`, Git LFS | `[[git-lfs]]` | 4 |
| `objetos-de-git` | `related` | `reescribir-historia`, `git-lfs` | 3, 4 |
| `ramas-y-head` | pasos 5 y 6, el reflog | `([[reflog]])` | 3 |
| `ramas-y-head` | `team`, el repositorio compartido | `([[remotos]])` | 3 |
| `ramas-y-head` | `related` | `reflog`, `tag`, `github-flow` | 3 |
| `rebase` | pasos 3 y 6, el reflog | `([[reflog]])` | 3 |
| `rebase` | paso 5, el repositorio compartido y el push forzado | `([[remotos]])`, `[[force-with-lease]]` | 3 |
| `rebase` | paso 6, `git reset` | `[[git-reset]]` | 3 |
| `rebase` | `team`, push forzado y rama protegida | `[[force-with-lease]]`, `[[rama-protegida]]` | 3 |
| `rebase` | `related` | `force-with-lease`, `rebase-interactivo` | 3 |
| `merge-rebase-squash` | paso 6, revert y búsqueda de errores | `[[git-revert]]`, `([[bisect-blame-y-log]])` | 3, 4 |
| `merge-rebase-squash` | `related` | `pull-request`, `bisect` | 3, 4 |
| `conflictos` | `related` | `integracion-continua`, `pull-request` | 4, 3 |

### 2.8 Verificación del grupo

- **Comprobador de Git:** las siete piezas en los dos idiomas, en verde, y los dos idiomas iguales en comandos, salidas y grafos (escenario "Mismos comandos en los dos idiomas", que el comprobador compara bloque a bloque): `tres-areas` 13 bloques y 2 grafos; `objetos-de-git` 8 y 1; `ramas-y-head` 16 y 8; `merge` 11 y 5; `rebase` 11 y 6; `merge-rebase-squash` 16 y 5; `conflictos` 10 y 2.
- **`npm run typecheck`** en verde. **`npm test`: 424 pruebas en 26 archivos**, en verde (ninguna prueba nueva ni adaptada en este grupo). **`npm run lint`**: 0 errores y los 15 avisos de siempre. **`npm run build`** en verde, con el aviso de tamaño de siempre. **`npm run content`**: 95 temas, 313 nodos, 818 enlaces.
- **Navegador** (servidor de desarrollo): a 1280 px, los ocho grafos de `ramas-y-head` caben (0 px de desplazamiento) y solo se desplaza la salida de error de `-d` (51 px), además de `bad` y `good`, en dos columnas, como en las demás pistas. A 390 px, los 22 grafos de las cinco piezas caben enteros (0 px); el bloque que más se desplaza es la primera línea del reflog de `rebase`, 497 px después de añadir `--no-decorate` (antes, 647), por debajo del máximo de la pista Python (505 px, en `decoradores`); los demás, 355 px como mucho. En inglés, los enlaces nuevos de `merge` se muestran con el título del tema o el nombre del concepto. Consola sin errores.
- **Entradas `[por ratificar]` de la sesión:** seis en `objetos-de-git` (2.1), seis en `ramas-y-head` (2.2), cuatro en `rebase` (2.3), cuatro en `merge-rebase-squash` (2.4) y seis en `conflictos` (2.5).

## Grupo 3 (2026-12-12)

### 3.0 Punto de partida y commit de lo pendiente

- Antes de tocar nada: 424 pruebas en verde y el comprobador de Git en verde sobre las siete piezas en los dos idiomas. Con el sí del usuario ("Commit, push y empieza"): commit `9e5efd2` (`feat`, el grupo 2: el contenido, las declaraciones del comprobador, la bitácora, las tareas y el relevo) y la rama subida. `openspec/aprendizaje-mcp-playwright.md`, del usuario, queda fuera.
- **Cómo se pegan las salidas:** el script del grupo 2 se escribió de nuevo en el scratchpad (`pegar.py`): busca cada bloque `text` que dice solo `TODO` y le pone la salida del bloque `bash` de justo antes, por el número de línea de su valla, tal como la imprime `verificar.ts <id> --salida`. Ninguna salida se copió a mano.
- **La documentación de Git** se leyó con `curl` de `git-scm.com/docs/<comando>`, quitando las etiquetas y buscando la frase en el texto (todas las citas de este grupo, consultadas el 2026-12-12).

### 3.1 `deshacer-cambios`

- **Estado y preparación** (`scripts/check/git/piezas/deshacer-cambios.ts`): `base`. Antes del paso 1, Carla cambió a `descuento` y dejó sin commit `calcular_total` sumando sin crear la lista (la versión final de `proyecto-total-del-pedido`, sin el decorador). Pasos 3 y 5: una copia del estado de partida en `descuento`, sin el cambio; paso 4: otra, con el cambio. Paso 6: una copia en `main` con el commit G hecho por error (el decorador `registrar` sobre `calcular_total`, como en `tres-areas`). Avanzado: una copia con `descuento` integrada en `main` con un merge (M). `bad` y `good`: en `main`, sin preparación.
- **Ejecutado además en el scratchpad:** `git checkout .` responde `Updated 2 paths from the index` y deja los archivos como en el staging (lo que estaba en el staging y los archivos nuevos se quedan); `git reset --keep HEAD~1` sin cambios locales no imprime nada; la línea ` Date:` de la salida de `git revert` sale también en una terminal normal, sin fechas fijas, con la fecha del momento (es salida real, no del comprobador).
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-reset`: "Set the current branch head (HEAD) to point at <commit>. Depending on <mode>, also update the working directory and/or index"; "default --mixed"; `--mixed` "Leave your working directory unchanged. Update the index to match the new HEAD"; `--soft` "Leave your working tree files and the index unchanged", con el ejemplo `git reset --soft HEAD~5; git commit` "to combine the last 5 commits into 1 commit"; `--hard` "Overwrite all files and directories with the version from <commit>"; `--keep` "Resets index entries and updates files in the working tree that are different between <commit> and HEAD. If a file that is different between <commit> and HEAD has local changes, reset is aborted"; "Before the operation, ORIG_HEAD is set to the tip of the current branch".
  - `https://git-scm.com/docs/git-revert`: "revert the changes that the related patches introduce, and record some new commits that record them"; `--edit` "This is the default if you run the command from a terminal"; `--no-edit` "will not start the commit message editor"; `-m parent-number` "specifies the parent number (starting from 1) of the mainline", y "Reverting a merge commit declares that you will never want the tree changes brought in by the merge. As a result, later merges will only bring in tree changes introduced by commits that are not ancestors of the previously reverted merge" (ejecutado: `git merge descuento` después del revert da `Already up to date.`).
  - `https://git-scm.com/docs/git` ("Reset, restore and revert"): revert "is about making a new commit that reverts the changes made by other commits"; restore "is about restoring files in the working tree from either the index or another commit. This command does not update your branch"; reset "is about updating your branch … This operation changes the commit history".
  - `https://git-scm.com/docs/git-checkout`: `git checkout [--] <pathspec>` "Replace the specified files and/or directories with the version from the index … will discard any unstaged changes".
  - `https://raw.githubusercontent.com/git/git/master/Documentation/RelNotes/2.23.0.adoc`: "Two new commands "git switch" and "git restore" are introduced to split "checking out a branch …" and "checking out paths out of the index and/or a tree-ish …" out of the single "git checkout" command".
  - Las de `git restore` son las de 1.6.
- **Materia de entrevista, dónde quedó:** la regla (¿compartido? `revert`; ¿local? `reset` o `amend`): `problem`, paso 5, `interview`, segundo punto de `team`; los tres modos de `reset` y qué toca cada uno: pasos 2 a 4, la lista del final del paso 4, `interview`; `revert` añade un commit y el original sigue: `definition`, paso 5, segundo malentendido; lo único que no se recupera es lo que nunca entró en un commit ni en el staging: `problem`, pasos 1 y 4, primer malentendido; `reset --hard` deja los commits huérfanos y el reflog los guarda un tiempo: paso 4, primer malentendido; `checkout` repartido en `switch` y `restore` desde Git 2.23: final del paso 1; `git checkout .` descarta sin preguntar: tercer malentendido; `reset --keep` se niega a pisar cambios sin commit: paso 6, tercer punto de `team`; la comparación del original, como lista: `definition` y el final del paso 4.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **Los pasos 3, 4 y 5 parten cada uno de una copia del estado de partida** (`descuento` en D), y la frase de cada uno lo dice; el 2 sigue al 1. El 4 vuelve a tener el cambio sin commit de `calcular_total`, para que se vea qué destruye `--hard` además de dejar D sin rama.
  2. **El paso 4 añade `git cat-file -t f671a8a`**, que responde `commit`: D sigue en el repositorio (como el paso 5 de `ramas-y-head`).
  3. **El paso 1 hace `git add`, `git restore --staged` y después `git restore`**, y termina con `git status` en formato largo (`nothing to commit, working tree clean`), porque el corto no imprime nada.
  4. **El rescate (paso 6) no ejecuta `git switch`** a la rama nueva: la frase lo nombra. La rama se llama `feat/registro-en-total` y G es el decorador sobre `calcular_total` en `main`; con el `git switch` en el bloque, el grafo con `← HEAD` en esa rama pasaba de 38 caracteres.
  5. **El paso avanzado añade `git merge descuento`** después del revert, con su salida (`Already up to date.`), para mostrar lo que la documentación advierte: revertir un merge dice que no quieres esos cambios.
  6. **`bad` y `good` deshacen E en `main`** (el último commit, de Diego) y **los dos `push` van sin ejecutar** (`bash sin-ejecutar`); la ficha lo decía solo del de `bad`. El estado no tiene remoto, y el remoto y el push forzado se explican en `remotos`: las notas lo dicen.
  7. **Una frase sobre la salida de `git revert`** (paso 5): da el hash de R, su mensaje (`Revert` y el del commit que deshace), su fecha y qué cambió.
- **De forma, sin marca:** el paso 1 parte sus comandos en dos bloques, y el 4 también (`reset` y `cat-file`); el 5 muestra además `git log --oneline -3`.
- **Enlaces:** `[[generadores]]` y `[[tres-areas]]` (paso 1), `[[ramas-y-head]]` (paso 2), `[[commit-huerfano]]` (paso 4), `[[merge]]` (paso 5 y avanzado), `[[tres-areas]]` (paso 6). Pendientes: `reflog` (paso 4, `interview` y primer malentendido), `amend` o `reescribir-historia` (`problem`), `remotos` y `force-with-lease` (`bad`), `rama-protegida` (`team`); `related`: `reflog`, `amend`, `rama-protegida`.
- **Ejercicios.**
  - `EX_CMD` 2: el mismo caso en `main`. "`git revert <hash>`" pasa a "`git revert` con el hash de ese commit" y "`git restore .`" a "`git restore app/pedidos/service.py`", la forma que el tema muestra. La correcta sigue en la posición 1. Explicado en `problem`, el paso 5, `bad` y `good` (`git push --force` se nombra en la nota de `bad`).
  - `MC` 1: el mismo, con los nombres del tema (staging, disco). Explicado en los pasos 2 a 4 y su lista.
  - `EX_GRAPH` 4 y 6: el grafo de partida del original (`A---B---E---D` en `main`) no existe en la tienda: pasa a `descuento` en D sobre el estado `base`, con opciones de una línea. Las correctas siguen en las posiciones 0 y 1. Explicados en los pasos 2 y 5.
  - `scripts/check/exercises.ts` (con un `en.md` provisional, borrado después): marca como "no presentado" `git reset --hard HEAD~1`, `git reset --soft HEAD~1`, `git reset --mixed HEAD~1` y `git revert --no-edit HEAD` porque busca la frase entera; cada opción está presentada en la prosa de su paso (`--hard`, `--soft`, `--mixed`, `--no-edit`). Las marcas "es nuevo" son las de todo tema nuevo.
- **Comprobado:** el comprobador en los dos idiomas (13 bloques ejecutados, 12 comparados, 2 sin ejecutar, 9 grafos); `npm run content` en verde. Traducción: un subagente `repetidor`, revisada por Opus; no devolvió nada. Opus cambió después, en los dos idiomas, el enlace del commit huérfano del paso 4, que repetía el nombre entre paréntesis ("Es un commit huérfano (commit huérfano)"): va en lugar de la palabra (guía, regla 2).

### 3.2 `reflog`

- **Estado y preparación** (`piezas/reflog.ts`): `base`; antes del paso 1, en `descuento`. Paso 6: una copia del estado de partida, en `main`. Sin `bad` ni `good`, como dice la ficha.
- **Ejecutado además en el scratchpad:** `git fsck --lost-found` encuentra el contenido de un archivo que llegó al staging y se descartó (`dangling blob …`, y lo copia en `.git/lost-found/other/`); un clon nuevo tiene una sola entrada en su reflog (`HEAD@{0}: clone: from …`); tras un push, el remoto sin directorio de trabajo no tiene carpeta `logs` (no guarda reflog); `echo HEAD@{1}` imprime lo mismo en zsh y en bash (las llaves no se expanden). También: `git fsck --lost-found` lista como `dangling commit` un commit al que solo llega el reflog.
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-reflog`: "Reference logs, or "reflogs", record when the tips of branches and other references were updated in the local repository"; "HEAD@{2} means "where HEAD used to be two moves ago""; "the HEAD reflog records branch switching"; `--expire`, "the configuration setting gc.reflogExpire, which in turn defaults to 90 days"; `--expire-unreachable`, "gc.reflogExpireUnreachable, which in turn defaults to 30 days".
  - `https://git-scm.com/docs/git-gc`: `gc.reflogExpire` "defaults to 90 days"; `gc.reflogExpireUnreachable`, entradas "not reachable from the current tip; defaults to 30 days".
  - `https://git-scm.com/docs/gitrevisions`: `<refname>@{<n>}` "specifies the n-th prior value of that ref"; `ORIG_HEAD` "is created by commands that move your HEAD in a drastic way (git am, git merge, git rebase, git reset), to record the position of the HEAD before their operation".
  - `https://git-scm.com/docs/git-branch`: "If the branch currently has a reflog then the reflog will also be deleted".
  - `https://git-scm.com/docs/git-fsck`: `--lost-found` "Write dangling objects into .git/lost-found/commit/ or .git/lost-found/other/ … If the object is a blob, the contents are written into the file".
  - `https://git-scm.com/docs/git-config`: `core.logAllRefUpdates` "Enable the reflog", y es falso por defecto en un repositorio sin directorio de trabajo.
- **Materia de entrevista, dónde quedó:** registro local de cada posición de HEAD y de cada rama: `definition`, pasos 2 y 4, `interview`; el commit sigue en el almacén hasta que Git limpia: `definition`, `problem`, paso 5; los plazos (90 y 30 días, confirmados): paso 5, `interview`, segundo ejercicio; no se sube al remoto y un clon nuevo empieza el suyo: paso 5, segundo malentendido, tercer punto de `team`; no guarda cambios sin commit, y `git fsck --lost-found`: paso 5, tercer malentendido; "antes de entrar en pánico o borrar el repositorio, `git reflog`": primer punto de `team`; `ORIG_HEAD`: paso 4, `interview`.
- **`[por ratificar]` Cambios visibles que la ficha no cubre o que la ejecución corrige:**
  1. **Un clon nuevo no empieza con el reflog vacío,** como decía la ficha: tiene una sola entrada, la del clon (ejecutado). Así lo dicen el paso 5 y el segundo malentendido.
  2. **El paso 3 escribe `git reset --hard HEAD@{1}` sin comillas** (la tabla de Fable las ponía): en zsh y en bash las llaves no se expanden, y así se ejecutó. La alternativa `git branch rescate f671a8a` va en la frase, como dice la ficha con "o", y se ejecuta en el paso 6.
  3. **El paso 4 añade `git rev-parse --short ORIG_HEAD`**, que da C después del reset del paso 3, para que se vea a qué apunta.
  4. **Una frase sobre los paréntesis de la salida de `git reflog`** (paso 2): son las ramas que apuntan hoy a ese commit, y por eso salen también en una línea antigua con el mismo hash.
  5. **El rescate (paso 6) añade que el reflog propio de la rama se borra con ella** (documentación de `git branch`) y que el hash sigue en el de HEAD.
  6. **El paso 5 dice dónde deja `git fsck --lost-found` lo que encuentra** (`.git/lost-found/other/`).
- **De forma, sin marca:** el paso 1 muestra además `git log --oneline --all` para que se vea que D desapareció; el paso 5 es una lista de tres puntos en prosa.
- **Enlaces:** `[[deshacer-cambios]]` (paso 1). Pendientes: `remotos` (paso 5, el repositorio compartido); `related`: los cuatro de la ficha ya existen.
- **Ejercicios.**
  - `EX_CMD` 11: el mismo caso, con `git reset --hard HEAD~2`. "`git revert`" (su tema no es este) pasa a "`git log --oneline --all`", que el paso 1 muestra sin el commit, y "`git fsck --full`" a "`git branch rescate`, en el commit en el que estás": `git fsck --lost-found`, que el tema sí presenta, también encuentra el commit (no cuenta el reflog), así que no servía de opción incorrecta. La correcta sigue en la posición 1. Explicado en los pasos 1 a 3.
  - `MC` 8: "Se sincroniza con el remoto" pasa a "Se sube al repositorio compartido con cada `git push`"; el resto, con los nombres del tema. La correcta sigue en la posición 1. Explicado en los pasos 2, 4 y 5.
  - `exercises.ts`: marcaba `git log --oneline --all`, que solo estaba en el código: el paso 1 lo nombra ahora en la prosa.
- **Comprobado:** el comprobador sobre el español (8 bloques ejecutados, 7 comparados, 5 grafos).

### 3.3 `reescribir-historia`, y cómo se ejecuta un comando que abre un editor

- **Las marcas del editor** (`design.md`, decisión 4, punto 4; la tarea fija cómo se muestra y se ejecuta):
  - **Cómo se escribe.** El comando va en un bloque ` ```bash editor `. Lo siguen, antes de su salida, un bloque por cada vez que Git abre el editor: ` ```text editor `, lo que el editor muestra al abrirse, y ` ```text editado `, lo que el lector deja escrito al guardar. Un `editado` detrás de un `editor` es la misma vez; uno solo es una vez cuyo contenido al abrirse no se muestra (el mensaje del `reword`); una vez sin `editado` es guardar y cerrar sin tocar nada (la lista de `--autosquash`). Entre los bloques puede haber prosa, y la salida puede ir en el paso siguiente (el `git rebase -i` de los pasos 3 y 4 es un solo comando).
  - **Cómo se ejecuta.** El comprobador pone como editor `scripts/check/git/editor.py` (biblioteca estándar): cada vez que Git lo abre, copia lo que recibe y, si hay un `text editado` para esa vez, lo escribe en el archivo. Después compara cada `text editor` con lo que Git le pasó (admite `[...]`) y cuenta las veces: si el editor se abrió más o menos veces que las que el texto describe, falla. Un `text editor` o `text editado` sin su `bash editor` delante es un error, y un bloque no puede ser a la vez `sin-ejecutar` y `editor`. Las preparaciones de una pieza usan lo mismo: `r.git([...], { editor: [...] })` (el rescate de este tema hace así su rebase).
  - **El aviso "hint: Waiting for your editor to close the file..."** no sale en el comprobador (`advice.waitingForEditor=false`, solo en esos bloques): en una terminal normal Git lo borra en cuanto el editor se cierra (ejecutado en una pseudoterminal: con `TERM=xterm-256color`, Git escribe el aviso y después `\r` y la secuencia que borra la línea; con `TERM=dumb`, el aviso se queda en su línea). Así la salida es la pantalla final del lector.
  - **Dónde quedó escrito:** `scripts/check/git/verificar.ts` (comentario de cabecera), `historia.ts` (`Guardados`, `Opciones`, `env` con `editorDir`), `editor.py` y `content/README.md` (las marcas de la valla y la sección "Temas de Git"). Las siete piezas anteriores siguen en verde.
- **Estado y preparación** (`piezas/reescribir-historia.ts`): `base`, en `descuento`. Antes del paso 2, Carla ya cambió `calcular_total` para sumar sin crear la lista (la versión final de `proyecto-total-del-pedido`, sin el decorador), sin confirmarlo. Pasos 3 y 4: una copia en `descuento` con G (`wip`, la suma sin crear la lista) y H (`print para depurar`: una línea `print(subtotal)` debajo de la suma, que no es código publicado; la ficha la pide para tener qué quitar). Paso 5: una copia con la suma sin crear la lista sin confirmar. Paso 6: la copia de los pasos 3 y 4 después de un `git rebase -i` con `pick` en D y `drop` en G y en H.
- **Ejecutado y visto:** con Git 2.54.0 la lista del rebase interactivo pone un `#` entre el hash y el mensaje (`pick f671a8a # feat(pedidos): …`); el `reword` abre el editor una segunda vez, después de la lista y antes de juntar el `fixup`, así que la salida da primero el commit del `reword` (`[detached HEAD aec3d1d]`, sin G) y la rama queda en otro hash (`3643d7e`); `--amend` conserva la fecha de autor del commit (la línea ` Date: Sun Oct 4 …` es la de D); `pick` de un commit cuyo padre no cambia lo deja con su hash (C sigue en `c43326f`, y en el rescate D sigue en `f671a8a`).
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-commit`: `--amend` "Replace the tip of the current branch by creating a new commit"; `--no-edit` "For example, git commit --amend --no-edit amends a commit without changing its commit message"; `--fixup=<commit>` "Create a new commit which "fixes up" <commit> when applied with git rebase --autosquash … changes the content of <commit> but leaves its log message untouched", con un título "composed of "fixup!" followed by the title of <commit>".
  - `https://git-scm.com/docs/git-rebase` (INTERACTIVE MODE): "The oneline descriptions are purely for your pleasure; git rebase will not look at them but at the commit names"; `edit` "stop after applying that commit"; `reword` "edit the commit message"; `drop` "or just delete the matching line"; `squash` y `fixup`: "The suggested commit message for the folded commit is the concatenation of the first commit's message with those identified by "squash" commands, omitting the messages of commits identified by "fixup" commands"; reordenar: "You can reorder the commits in this list"; `--autosquash`: "the actions of squash, fixup and amend commits are changed from pick to squash, fixup or fixup -C, respectively, and they are moved right after the commit they modify".
  - `https://git-scm.com/docs/git-config`: `advice.waitingForEditor` "Shown when Git is waiting for editor input".
- **Materia de entrevista, dónde quedó:** `amend` crea otro commit y deja huérfano el anterior: pasos 1 y 2, primer malentendido; las órdenes `pick`, `reword`, `edit`, `squash`, `fixup`, `drop` y reordenar: pasos 3 y 4, `interview`; `squash` combina los mensajes y `fixup` descarta el suyo: paso 4, segundo malentendido; todo reescribe y cambian de hash el tocado y los posteriores, en tu rama y antes de la revisión: `definition`, `problem`, paso 4, tercer malentendido, `interview`, `bad`; por qué ("wip" difícil de revisar e inútil para buscar errores): `problem`; `--fixup` y `--autosquash`: paso 5, `good`, segundo punto de `team`; la tienda integra con squash: primer punto de `team`.
- **`[por ratificar]` Cambios visibles que la ficha no cubre o que la ejecución corrige:**
  1. **Las marcas `bash editor`, `text editor` y `text editado`** y lo que se muestra con ellas (arriba). Lo que el editor muestra se corta con `[...]` tras las primeras órdenes de la ayuda.
  2. **Los pasos 1 y 2 parten del estado `base`, sin G ni H** (la ficha daba los dos commits más desde el principio): `--amend` toca el último commit, y en la ficha sería el `print`. G y H aparecen en una copia desde el paso 3, y la frase lo dice.
  3. **Letras:** G (`wip`) y H (el `print`), las siguientes libres, y no W y X del original; I es el commit `fixup!` del paso 5; D' es el commit que sale de D, también con el mensaje nuevo.
  4. **El mismo cambio en tres formas:** lo que se olvidó en el paso 2, el `wip` de los pasos 3 y 4 y el arreglo del paso 5 son la suma sin crear la lista, código publicado (la ficha no decía qué cambiaban).
  5. **Los pasos 3 y 4 son un solo `git rebase -i HEAD~3`**: la lista se muestra en el 3 y se edita en el 4, con la salida al final del 4. `HEAD~3` (y `HEAD~2` en el paso 5) en lugar de `main`, que movería además la rama encima de E.
  6. **El mensaje del `reword` se muestra como un `text editado` con solo la línea nueva:** las líneas con `#` que Git añade no cuentan, así que el commit es el mismo.
  7. **Frases sobre lo que se ve en la ejecución:** el `#` de la lista y que Git se guía por el hash (documentación); que la línea `Date` es la de D; y que la salida del paso 4 da primero el commit del `reword`, en `detached HEAD`, con otro hash que el final.
  8. **El rescate (paso 6)** parte de un rebase que quitó G y H y dejó la rama en D (dibujado), y vuelve con `git reflog -4` y `git reset --hard HEAD@{2}`, en lugar del `feature@{1}` del original.
  9. **`bad` ejecuta el `--amend`** y deja sin ejecutar el push forzado; **`good` es solo un bloque sin ejecutar** con los dos push (el normal durante la revisión y `--force-with-lease` al final), y su nota envía al paso 5 para no repetirlo.
- **De forma, sin marca:** el paso 4 termina con `git log --oneline -2`; el tercer malentendido sale del `problem` del original (cambian de hash el tocado y los posteriores).
- **Enlaces:** `[[hash-de-git]]` y `[[deshacer-cambios]]` (`problem`), `[[generadores]]` (paso 2), `[[detached-head]]` (paso 4), `[[reflog]]` (paso 6), `[[merge-rebase-squash]]` (`team`). Pendientes: `bisect-blame-y-log` (`problem`, las herramientas que buscan errores), `remotos` y `force-with-lease` (`bad`, `good`), `pull-request` (`team`); `related`: `force-with-lease`, `pull-request`.
- **Ejercicios.**
  - `EX_CMD` 3: el mismo caso. "`git rebase main`" (ningún paso lo usa aquí) pasa a "`git commit --fixup=HEAD`", que el paso 5 presenta y no cambia el mensaje. La correcta sigue en la posición 1. Explicado en el paso 1, `problem` (`git revert`) y el paso 6 (`git reset --hard`).
  - `EX_CMD` 12: el mismo caso. "`git merge --squash`" y "`git cherry-pick`", que el tema no presenta, pasan a "`git commit --fixup` para cada uno" y "`git reset --hard HEAD~4`"; "`git commit --amend` cuatro veces" se queda. La correcta, "`git rebase -i`, con `fixup` en tres de ellos", sigue en la posición 1. Explicado en los pasos 1, 4, 5 y 6.
  - `MC` 4: el mismo. Explicado en `definition`, `problem` (`git revert`) y el paso 6.
  - `exercises.ts`: marcaba `git reset`, que solo estaba en el código: la frase del paso 6 lo nombra ahora.
- **Comprobado:** el comprobador sobre el español (9 bloques ejecutados, 11 comparados, 2 sin ejecutar, 8 grafos), y las siete piezas anteriores en verde después del cambio del comprobador.

### 3.4 `remotos`, y cómo se cuenta el remoto y lo que hace Diego

- **El remoto y Diego** (la tarea lo fija): el paso 1 dice que aquí el remoto es una carpeta al lado de la tuya (`../tienda-api.git`, la salida de `git remote -v`) y que en un equipo sería una dirección de GitHub, con los mismos comandos; y que Diego trabaja en otra copia del mismo remoto, y lo que hace entre un paso y otro lo cuenta una frase ("Mientras tanto, Diego subió…"), como en el trabajo, donde no ves su máquina. Lo que hace Diego es preparación de la pieza, en su clon (`diego/`), con su autor.
- **Las líneas de `git push` y `git fetch` que cambian en cada ejecución** (pendiente desde 1.2): se muestran tal como salieron en esta máquina (`Delta compression using up to 14 threads`, `… | 511.00 KiB/s`), la frase del paso 4 dice que el número de hilos y la velocidad dependen de la máquina y cambian en cada push (y la del paso 3, la velocidad de `Unpacking objects`), y el comprobador no cuenta esos dos datos al comparar (`VARIABLES` en `verificar.ts`; escrito en `content/README.md`). Todo lo demás de la salida (objetos, tamaños, hashes, ramas) se compara entero. Ejecutado dos veces seguidas: en verde las dos.
- **Letra de una copia de un commit del tema:** `grafo.ts` admite en `letras` un hash abreviado además del mensaje, para G', la copia de G que deja `git pull --rebase` (mismo mensaje, otro hash). Escrito en `historia.ts`.
- **Estado y preparación** (`piezas/remotos.ts`): `remoto`, en `main`. Antes del paso 2, Carla hizo en `main` el commit G (el decorador `registrar` sobre `calcular_total`, como en `tres-areas`) sin subirlo, y Diego aplicó F en su clon y lo subió. Antes del último bloque del paso 5, Diego trajo `descuento`, hizo H (la suma sin crear la lista sobre el código de D, `refactor(pedidos): el descuento sin crear la lista`) y lo subió. `bad` y `good`: Carla ya subió `descuento` con `-u`, Diego subió H y Carla, sin traerlo, cambió con `--amend` el mensaje de D.
- **Ejecutado además en el scratchpad:** el rescate del paso 6 (tras un push forzado que deja fuera el commit de Diego, `git fetch origin` y `git push --force-with-lease origin <rama>` desde su copia vuelven a dejar su commit en el remoto: `(forced update)`).
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/gitglossary`: `origin` "The default upstream repository … By default origin is used for that purpose"; "remote-tracking branch: A ref that is used to follow changes from another repository"; "upstream branch: The default branch that is merged into the branch in question (or the branch in question is rebased onto)".
  - `https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/configuring-a-remote-repository-for-a-fork`: "Set up a remote pointing to the upstream repository in Git to sync changes between your fork and the original repository".
  - `https://git-scm.com/docs/git-push`: `--force-with-lease` "will protect all remote refs that are going to be updated by requiring their current value to be the same as the remote-tracking branch we have for them"; `--force` "It can cause the remote repository to lose commits"; `--force-if-includes` "Force an update only if the tip of the remote-tracking ref has been integrated locally", y la nota de que `--force-with-lease` sin valor "interacts very badly with anything that implicitly runs git fetch on the remote to be pushed to in the background".
  - `https://git-scm.com/docs/git-config`: `pull.rebase` "When true, rebase branches on top of the fetched branch, instead of merging"; `pull.ff` "When set to only, only such fast-forward merges are allowed"; `fetch.prune` "fetch will automatically behave as if the --prune option was given"; `push.autoSetupRemote` "assume --set-upstream on default push when no upstream tracking exists for the current branch"; `fetch.followRemoteHEAD`, por defecto `create`: "Create remotes/<name>/HEAD if a ref exists on the remote, but not locally"; `alias.*` "Command aliases for the git command wrapper".
  - `https://git-scm.com/docs/git-remote`: `set-head` "Set or delete the default branch (i.e. the target of the symbolic-ref refs/remotes/<name>/HEAD)".
  - `https://git-scm.com/docs/git-branch`: `-a` "List both remote-tracking branches and local branches". `https://git-scm.com/docs/git-ls-remote`: "Displays references available in a remote repository".
- **Materia de entrevista, dónde quedó:** `fetch` actualiza las ramas de seguimiento sin tocar tu trabajo; `pull` es fetch más merge o rebase: `definition`, pasos 3 y 4, `interview`; `origin/main` no es el remoto en vivo: paso 1, primer malentendido, tercer ejercicio; `git branch -a` frente a `git ls-remote`: tercer malentendido, `interview`; `origin` y `upstream` (forks y rama que sigue tu rama): paso 1, `interview`; `ahead` y `behind`: paso 3; el merge commit sin valor y `pull.rebase true` o `pull.ff only` (confirmados): paso 4, segundo malentendido; `--force` frente a `--force-with-lease`: paso 5, `bad`, `good`, `interview`; primero fetch y mirar: `problem`, paso 5, segundo malentendido; `--force-if-includes` (confirmado): `good`, segundo punto de `team`; `fetch.prune` y `push.autoSetupRemote` (confirmados): tercer punto de `team`.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **El push rechazado va en el paso 2, antes del fetch** (la ficha lo daba en el 4): para que Git rechace un push porque el remoto tiene algo que tú no, ese algo tiene que no haberse traído aún. El paso 4 termina con el push que sí entra y con `git push -u origin descuento`.
  2. **Carla tiene un commit propio en `main`, G**, sin subir, para que se vean `ahead 1, behind 1` y para que el rebase de `git pull --rebase` tenga qué copiar (G').
  3. **El paso 4 empieza con un `git pull` sin opción**, que en Git 2.54 se niega con las ramas separadas y sugiere `pull.rebase false`, `pull.rebase true` y `pull.ff only`: es la salida real que nombra la configuración de la ficha.
  4. **Frases sobre lo que se ve en la ejecución:** `origin/HEAD` en la salida de `git log` (lo crea el `git fetch`); las sugerencias del push rechazado; `non-fast-forward` y `stale info`.
  5. **El paso 5 cambia el mensaje de D con `--amend`** (como en `reescribir-historia`) para tener un commit reescrito ya subido, y Diego sube H a `descuento` antes del `--force-with-lease`.
  6. **El rescate (paso 6)** va en prosa y con un bloque sin ejecutar desde la copia de Diego: `git fetch origin` y `git push --force-with-lease origin descuento` (el original empujaba `<hash-bueno>:feature`; aquí la rama de Diego ya apunta a H). Se ejecutó entero en el scratchpad.
  7. **`bad` y `good` se ejecutan**, sobre el mismo estado: `bad`, `git push --force`, que entra (`forced update`) y deja fuera a H; `good`, `git push --force-with-lease --force-if-includes`, que se niega (`stale info`) como en el paso 5, y su nota explica lo que añade `--force-if-includes`.
  8. **El concepto `remoto` no lleva el alias "origin":** es el nombre en inglés del concepto `origen` de CORS (y su alias en español), y el buscador los devolvería juntos sin distinguirlos (`design.md`, decisión 11). Lleva `remote`, `git remote`, `upstream` y `fork`.
  9. **El alias del equipo** del original (`alias.pushf`) en el segundo punto de `team`, con `git pushf`.
- **De forma, sin marca:** el paso 1 dibuja el grafo de partida (dice qué es cada letra); los nombres de una rama atrasada se dibujan con la rama adelantada en diagonal, como en el original, para que cada nombre quede detrás de su letra.
- **Enlaces:** `[[tres-areas]]` (paso 2), `[[merge]]` (paso 3), `[[rebase]]` (paso 4), `[[reescribir-historia]]` (paso 5), `[[reflog]]` (paso 6). Pendientes: `rama-protegida` (primer punto de `team`); `related`: `rama-protegida`.
- **Ejercicios.**
  - `EX_CMD` 4: "`git merge origin/main`" (no se presenta así) pasa a "`git pull --rebase`", que el paso 4 presenta; las demás, con los nombres del tema. La correcta sigue en la posición 1. Explicado en los pasos 3 y 4.
  - `EX_CMD` 5: el mismo caso y las mismas opciones. La correcta sigue en la posición 1. Explicado en el paso 5, `bad` y `good`.
  - `MC` 6: "Un alias de main" pasa a "Otro nombre de tu rama `main`" y "La rama upstream del fork" a "La rama del repositorio original, cuando trabajas con un fork". La correcta sigue en la posición 1. Explicado en el paso 1 y el primer malentendido.
  - `exercises.ts`: marcaba `git log --oneline main..origin/main` y `git pull --rebase`, que solo estaban en el código: los pasos 3 y 4 los nombran ahora en la prosa.
- **Comprobado:** el comprobador sobre el español (16 bloques ejecutados y comparados, 1 sin ejecutar, 5 grafos), dos veces seguidas.

### 3.5 `estrategias-de-ramas`, y el paso aparte "En otro equipo: …"

- **El patrón del paso aparte** (la tarea lo fija): título "En otro equipo: …" con la marca ` {fuera}` al final (pasos 3 y 4, seguidos y los dos marcados, como pide la guía); la primera frase dice qué hace la tienda en su lugar ("La tienda no trabaja así: tiene una sola rama permanente, `main`, y ramas cortas"); el ejemplo no usa el repositorio de ejemplo, así que no lleva grafo comprobado ni bloques que se ejecuten. Lo que se dibuja de otro equipo va en un bloque `text` normal, solo con nombres de rama y de versión, para que sea igual en los dos idiomas (el comprobador compara los bloques `text` entre idiomas).
- **Estado y preparación** (`piezas/estrategias-de-ramas.ts`): `remoto`, en `main`. En el paso 2, antes del commit, Carla pone a `calcular_total` el decorador `registrar` (como en `tres-areas`); el commit es G.
- **Fuentes** (consultadas el 2026-12-12):
  - Vincent Driessen, `https://nvie.com/posts/a-successful-git-branching-model/`, "Note of reflection · March 5, 2020": "If your team is doing continuous delivery of software, I would suggest to adopt a much simpler workflow (like GitHub flow) instead of trying to shoehorn git-flow into your team. If, however, you are building software that is explicitly versioned, or if you need to support multiple versions of your software in the wild, then git-flow may still be as good of a fit". También: "people have started treating it like a standard of sorts — but unfortunately also as a dogma or panacea".
  - `https://trunkbaseddevelopment.com/`: "developers collaborate on code in a single branch called 'trunk'"; "all team members commit to trunk at least once every 24 hours"; "short-lived feature branches are used for code-review and build checking (CI) … before commits land in the trunk"; los feature flags, entre las técnicas.
  - DORA, `https://dora.dev/capabilities/trunk-based-development/`: "teams achieve higher levels of software delivery and operational performance (delivery speed, stability, and availability) if they follow these practices: Have three or fewer active branches in the application's code repository. Merge branches to trunk at least once a day".
  - Pete Hodgson, `https://martinfowler.com/articles/feature-toggles.html`: "Release Toggles allow incomplete and un-tested codepaths to be shipped to production as latent code … These are feature flags used to enable trunk-based development"; "separating [feature] release from [code] deployment".
  - Las de `git branch -a` y `--ff-only` son las de 3.4 y 1.7.
- **Materia de entrevista, dónde quedó:** las tres estrategias y para qué sirve cada una: `definition` (lista de tres puntos, como pide la ficha), pasos 2 a 4, `interview`, el ejercicio de clasificación; la comparación del original (ritmo de publicación, vida de las ramas, requisitos, dolor típico) como lista: `definition`, paso 5, `problem`, `bad`; la nota de 2020 del autor de Git Flow (leída): paso 3, primer malentendido; lo que dicen los informes DORA (leído): paso 4; trunk-based no es integrar sin revisión: paso 4, segundo malentendido; los feature flags separan desplegar de publicar: paso 4, tercer malentendido; Git Flow no es "el estándar profesional": primer malentendido, `bad`.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **El paso 1 muestra `git branch -a`:** en el remoto de la tienda solo hay `main`. La ficha daba el paso en prosa.
  2. **La rama del paso 2 se llama `feat/registro`** y su commit es G, el decorador sobre `calcular_total`; con un nombre más largo, el grafo pasaba de 38 caracteres. El paso termina con el grafo después del push y una frase con lo que pasa en GitHub (pull request, revisión, squash, borrar la rama).
  3. **El recorrido de Git Flow (paso 3)** es una lista de líneas `origen --> destino`, con las versiones `v1.2.0` y `v1.2.1`, en un bloque `text` sin texto en español, para que sea igual en los dos idiomas.
  4. **La frase de DORA (paso 4)** con lo que dice su página: tres ramas activas o menos e integrar en el tronco al menos una vez al día.
  5. **`bad` y `good` son listas de ramas** en bloques `text` (las de Git Flow y las de GitHub Flow), con su nota: la ficha decía bloques `text`, sin decir qué llevaban, y los del original tenían comentarios en español.
- **De forma, sin marca:** el paso 5 es una lista de tres preguntas, como pide la ficha.
- **Enlaces:** `[[remotos]]` (pasos 1 y 2), `[[ramas-y-head]]` y `[[tres-areas]]` (paso 2). Pendientes: `pull-requests` (paso 2, en este mismo grupo) y `tags-y-versiones` (paso 3, el tag); `related`: `pull-request`, `tag`, `integracion-continua`, `cherry-pick`.
- **Ejercicios.**
  - `MC` 11: "Ramas de release por cada sprint" (el sprint no se presenta) pasa a "Una rama `release/…` por cada versión", y "Merge commits obligatorios" (su tema no es este) a "Ramas que viven varias semanas". La correcta sigue en la posición 1. Explicado en `definition` y los pasos 3 y 4.
  - Nuevo, clasificación en GitHub Flow, Git Flow o Trunk-based, con los dos casos de `OPEN_Q` 7 (el equipo de seis que despliega a diario; la aplicación móvil mensual) y dos más (un equipo con integración varias veces al día y feature flags; un programa instalado con tres versiones). Explicado en `definition`, los pasos 2 a 5 y el primer malentendido.
  - `exercises.ts`: ningún nombre sin presentar.
- **Comprobado:** el comprobador sobre el español (5 bloques ejecutados y comparados, 1 grafo).

### 3.6 `pull-requests`

- **Estado y preparación** (`piezas/pull-requests.ts`): `remoto`; en cada sección, Carla está en `descuento` y ya la subió con `-u`. `bad` y `good` son bloques `text`.
- **Fuentes** (consultadas el 2026-12-12):
  - `https://cli.github.com/manual/gh_pr_create`: "Create a pull request on GitHub"; "use --fill to autofill these values from git commits".
  - `https://www.conventionalcommits.org/en/v1.0.0/`: "fix: a commit of the type fix patches a bug in your codebase (this correlates with PATCH in Semantic Versioning)"; "feat … (this correlates with MINOR …)"; "a commit that has a footer BREAKING CHANGE:, or appends a ! after the type/scope, introduces a breaking API change (correlating with MAJOR …)"; "types other than fix: and feat: are allowed, for example @commitlint/config-conventional … recommends build:, chore:, ci:, docs:, style:, refactor:, perf:, test:".
  - `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`: "Require pull request reviews before merging", "a specific number of approving reviews", "approving reviews from … a designated code owner", "Dismiss stale pull request approvals when new commits are pushed", "Require status checks before merging", "Require merge queue", "Allow force pushes", "Allow deletions".
  - `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue`: "A merge queue helps increase velocity by automating pull request merges into a busy branch and ensuring the branch is never broken by incompatible changes"; "will ensure the pull request's changes pass all required status checks when applied to the latest version of the target branch and any pull requests already in the queue".
  - `https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository`: "When you add a pull request template to your repository, project contributors will automatically see the template's contents in the pull request body".
  - CODEOWNERS: la fuente de 2.5. Los dos puntos y los tres puntos: las de 1.7.
- **Materia de entrevista, dónde quedó:** un buen pull request es pequeño, con un propósito, con pruebas y verificación en verde: `problem`, `bad`, `good`, `interview`; Conventional Commits y la versión (`fix` parche, `feat` menor, `!` mayor): `definition`, paso 3, `interview`, el ejercicio de clasificación; ramas protegidas (solo por pull request, aprobaciones, verificación obligatoria, sin push forzado ni borrado, descartar aprobaciones con commits nuevos, `CODEOWNERS`, cola de merge, confirmados): paso 4, `interview`; más aprobaciones no es más calidad: primer malentendido; el pull request comparte contexto: segundo malentendido, cuarto punto de `team`; es de la plataforma: `definition`, paso 1, tercer malentendido.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **La rama corta es `descuento`, con C y D**, que ya están en la historia y la preparación solo sube; la ficha decía dos commits que añade la preparación. Son dos commits pequeños con un solo propósito, y sus mensajes ya siguen Conventional Commits.
  2. **El paso 2 muestra primero los tres puntos y después los dos**, y explica por qué con dos puntos los archivos de `app/core` salen como borrados.
  3. **El paso 4 cierra con una frase:** la `main` de la tienda está protegida así (sin push directo ni push forzado, solo por pull request), como dice la ficha de la tienda.
  4. **`bad` y `good` son listas de pull requests** (los números 57 a 59 del original), con títulos que son mensajes de la historia de ejemplo (D, E, F) y archivos del repositorio de ejemplo, sin número de líneas, que serían inventados.
  5. **Un tercer malentendido**, "El pull request es de Git", de la materia del paso 1.
  6. **El resumen en español** se acortó tras la traducción: pasaba de 140 caracteres (141) y la compilación lo habría rechazado.
- **De forma, sin marca:** el paso 3 da los tipos como lista, como pide la ficha.
- **Enlaces:** `[[remotos]]` y `[[merge-rebase-squash]]` (paso 1), `[[merge]]` y `[[merge-base]]` (paso 2), `[[semver]]` (paso 3, del tema siguiente, que también es de este grupo). Pendientes: `hook` (tercer punto de `team`, grupo 4); `related`: `semver`, `hook`.
- **Ejercicios** (nuevos, como pide la sección 6): clasificación de cuatro cambios en `feat`, `fix` o `refactor` (explicado en el paso 3); y cuál de los dos rangos muestra lo que hizo la rama (explicado en el paso 2; `--staged` es de `tres-areas`). `exercises.ts`: ningún nombre sin presentar.
- **Comprobado:** el comprobador en los dos idiomas (4 bloques ejecutados y comparados, 1 sin ejecutar). Traducción: un subagente `repetidor`, revisada por Opus; Opus tradujo después en el inglés el mensaje de ejemplo "cambios", que había quedado en español, y acortó el resumen de los dos idiomas.

### 3.7 `tags-y-versiones`

- **Estado y preparación** (`piezas/tags-y-versiones.ts`): `remoto`, en `main`. Antes del paso 2, Carla integró `descuento` en `main` con squash, como la tienda: el commit S (`feat(pedidos): descuento para pedidos grandes`). Antes del paso 5, después de publicar `v1.1.0`, hizo en `main` el commit G (el decorador sobre `calcular_total`). `bad` y `good`, solo bloques sin ejecutar.
- **Fuentes** (consultadas el 2026-12-12):
  - `https://git-scm.com/docs/git-tag`: `-f` "Replace an existing tag with the given name (instead of failing)"; `-d` "Delete existing tags with the given names"; "On Re-tagging": "Git does not (and it should not) change tags behind users back. So if somebody already got the old tag, doing a git pull on your tree shouldn't just make them overwrite the old one", y "The sane thing … use a different name".
  - `https://git-scm.com/docs/git-push`: `--follow-tags` "also push annotated tags in refs/tags that are missing from the remote but are pointing at commit-ish that are reachable from the refs being pushed"; "If the push destination is a tag (refs/tags/*): all updates will be rejected" (sin `--force`); `-d`, `--delete` "All listed refs are deleted from the remote repository".
  - `https://git-scm.com/docs/git-describe`: "finds the most recent tag that is reachable from a commit … suffixes the tag name with the number of additional commits on top of the tagged object and the abbreviated object name of the most recent commit"; "By default (without --all or --tags) git describe only shows annotated tags".
  - `https://semver.org/`: "Given a version number MAJOR.MINOR.PATCH, increment the: MAJOR version when you make incompatible API changes, MINOR version when you add functionality in a backward compatible manner, PATCH version when you make backward compatible bug fixes"; "Once a versioned package has been released, the contents of that version MUST NOT be modified. Any modifications MUST be released as a new version".
  - `https://semantic-release.gitbook.io/semantic-release`: "automates the whole package release workflow including: determining the next version number, generating the release notes, and publishing the package"; "By default, semantic-release uses Angular Commit Message Conventions". Changesets, que nombra el original, no se nombra: no se confirmó.
  - `git ls-remote`: la de 3.4. La versión `1.0.0` de la tienda: `content/python/estructura-del-proyecto/es.md` (`FastAPI(title="API de la tienda", version="1.0.0")`).
- **Materia de entrevista, dónde quedó:** tag ligero y anotado, y el anotado para versiones: `definition`, paso 2, `interview`, segundo malentendido, primer ejercicio; SemVer: `definition`, paso 4, `interview`, segundo ejercicio; `git push` no sube los tags, `--follow-tags`: paso 3, primer malentendido; un tag publicado no se mueve: `problem`, paso 4, `bad`, `good`, tercer malentendido; borrar un tag local y remoto: final del paso 3 (en prosa, confirmado).
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **`v1.0.0` es ligero, en E, y `v1.1.0` anotado, en S**, el squash del descuento (una funcionalidad nueva sube el segundo número); el paso 1 dice que `v1.0.0` es el número que la tienda declara en `FastAPI(version="1.0.0")`, como permite la ficha.
  2. **El paso 3 sube primero `main` con un push normal** y muestra que `git ls-remote --tags origin` no imprime nada; después sube el tag por su nombre y vuelve a preguntar. Una frase explica la línea `^{}` de la salida, y otra, en prosa, `--follow-tags` y cómo borrar un tag.
  3. **El paso 5 parte de un commit G** después del tag, para que `git describe --tags` dé `v1.1.0-1-g…`; la frase explica las tres partes.
  4. **`bad` y `good` van los dos sin ejecutar** (la ficha lo decía de `bad`): `good` necesitaría un commit de corrección que la tienda no tiene.
  5. **El segundo punto de `team` nombra solo semantic-release**, confirmado en su documentación; Changesets, que nombra el original, no.
- **Enlaces:** `[[merge-rebase-squash]]` y `[[objetos-de-git]]` (paso 2), `[[remotos]]` (paso 3), `[[conventional-commits]]` (paso 4), `[[tres-areas]]` (paso 5); `versionado-de-api` solo en `related`, como dice la ficha.
- **Ejercicios.** `MC` 10: el mismo, con "Se mueve con los commits" como "Avanza con cada commit nuevo"; la correcta sigue en la posición 0; explicado en `definition` y el paso 2 (`git branch` es vocabulario de `ramas-y-head`, que la pista da por sabido). Nuevo: qué versión se publica tras una corrección; explicado en el paso 4 y en `good`.
- **Comprobado:** el comprobador sobre el español (9 bloques ejecutados, 7 comparados, 2 sin ejecutar, 6 grafos).

### 3.8 `proyecto-un-cambio-de-la-rama-al-merge` (2026-12-13, segunda sesión de Opus del grupo)

- **Estado y preparación** (`piezas/proyecto-un-cambio-de-la-rama-al-merge.ts`): `remoto`, en `main`. Las seis partes son una sola sección, `walkthrough`, así que el comprobador monta el estado una vez y ejecuta los 16 bloques seguidos, como una sola sesión de terminal. Al empezar, Diego ya subió F desde su clon. En la parte 2, antes del primer bloque, Carla escribió `StockInsuficiente` al final de `app/pedidos/service.py`; antes del tercero, `comprobar_stock` debajo y el `import` de `Producto` junto al de `LineaPedido`. El código es el de `content/python/errores-y-httpexception/es.md`, sin los comentarios de la lección, con una línea en blanco entre bloques, como en `historia.ts`. Hashes: `837db1b` (`feat(pedidos): StockInsuficiente`), `8e63b68` (`feat(pedidos): comprobar_stock`) y `7266d27` (S, `feat(pedidos): regla del stock`).
- **Fuentes** (consultadas el 2026-12-13):
  - `https://git-scm.com/docs/git-branch`: `-d`, `--delete` "Delete a branch. The branch must be fully merged in its upstream branch, or in HEAD if no upstream was set with --track or --set-upstream-to". Ejecutado además, con Git 2.54.0, en una carpeta aparte: con la rama subida con `-u` y su rama remota aún en el remoto, `git branch -d` la borra después del squash, con el aviso `warning: deleting branch 'feat/x' that has been merged to 'refs/remotes/origin/feat/x', but not yet merged to HEAD`; con la rama remota ya borrada (y su `branch.<rama>.merge` aún escrito en la configuración), compara con HEAD y se niega (`not fully merged`).
  - GitHub, "About pull request merges" (`docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges`): "When you select the **Squash and merge** option on a pull request, the pull request's commits are squashed into a single commit".
  - GitHub, "Deleting and restoring branches in a pull request": "Near the bottom of the pull request, click **Delete branch**".
  - GitHub, "Managing the automatic deletion of branches": "You can have head branches automatically deleted after pull requests are merged in your repository".
  - `git push --delete`: la de 3.7. La `main` protegida de la tienda: `openspec/proyecto-tienda.md`, "Cómo trabaja el equipo", y `pull-requests`, paso 4.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **Una parte lleva varios bloques `bash`**, uno por cada comando que imprime, como en un tema de Git (`design.md`, decisión 5): 3, 3, 1, 2, 4 y 3 bloques. Solo el primero de cada parte empieza con el comentario de dónde y en qué estado; entre bloque y bloque va una frase corta donde hace falta, y las notas de las partes 2 y 6 llegan a cuatro frases cortas (la guía pide de 1 a 3 por parte). La compilación y `project-entry.ts` lo aceptan.
  2. **Diego ya subió F al empezar**, para que `git pull --ff-only` traiga algo: así la parte 1 muestra que el «up to date» de `git switch main` compara con `origin/main` y no con el remoto. Con el estado `remoto` tal cual, `git pull` diría `Already up to date.`, como en `estrategias-de-ramas`. Por eso el cambio se escribe sobre el `service.py` de F.
  3. **La parte 6 borra primero la rama del remoto**, con `git push origin --delete feat/comprobar-stock`, y su nota dice que en GitHub lo hace el botón *Delete branch* o la opción de borrado automático. Sin ese paso, `git branch -d` borraba la rama (con un aviso), porque la rama remota aún tenía sus commits: la ficha pedía mostrar por qué no basta `-d`, y eso solo pasa cuando la rama remota ya no está. La nota explica los dos casos en una frase.
  4. **Los mensajes de commit:** `feat(pedidos): StockInsuficiente` y `feat(pedidos): comprobar_stock`, como C (`feat(pedidos): crear_descuento`); el del squash, `feat(pedidos): regla del stock`.
  5. **Dónde va el código en el archivo:** la excepción al final, después de `calcular_total`, y `comprobar_stock` debajo; el `import` de `Producto` entra en el segundo commit, con la función que lo usa. Ningún tema publicado muestra `service.py` entero.
  6. **La nota de la parte 5** añade que en la tienda ese commit no se sube a mano (`main` protegida): lo crea en GitHub el botón *Squash and merge* y se trae con `git pull`.
- **No mostrado, como en la ficha:** el código de la regla no aparece en la entrada; la parte 2 enseña `git diff --staged --stat` y dice dónde está publicado ([[errores-y-httpexception]], sin sus comentarios).
- **Enlaces:** `[[errores-y-httpexception]]` (`context` y parte 2), `[[remotos]]` (partes 1 y 3), `[[ramas-y-head]]` (partes 1 y 6), `[[tres-areas]]` y `[[conventional-commits]]` (parte 2), `[[pull-requests]]` (parte 4) y `[[merge-rebase-squash]]` (parte 5): los cinco temas de `covers` quedan enlazados en `walkthrough`.
- **Comprobado:** el comprobador sobre el español (16 bloques ejecutados, 16 comparados).

### 3.9 Traducciones

- **La octava (2026-12-13):** `proyecto-un-cambio-de-la-rama-al-merge`, de un subagente `repetidor` con el mismo encargo que las siete anteriores, más los comentarios de los bloques ya traducidos en el encargo; no devolvió nada. Opus la revisó: el comprobador en los dos idiomas (16 bloques ejecutados y 16 comparados en cada uno, y los dos iguales), `project-entry.ts` (`TODO OK`: `kind: project`, sin frecuencia ni ejercicios, los cinco temas de `covers` en orden y conectados, la última del grupo `equipo`, tras `tags-y-versiones`) y la lectura entera; sin correcciones.

Lo que sigue es de la primera sesión (2026-12-12):

- Siete subagentes `repetidor`, uno por tema, lanzados al terminar su español; ninguno devolvió nada. Opus revisó cada una: el comprobador en los dos idiomas (que compara cada comando, salida, grafo y bloque del editor), `npm run content` y la lectura del texto entero. Correcciones de Opus después de la revisión: en `deshacer-cambios`, el enlace del commit huérfano en los dos idiomas (3.1); en `reescribir-historia/en.md`, "ahora sí" pasa a "now it works" y "forced push" a "force push"; en `pull-requests/en.md`, "cambios" pasa a "changes", y el resumen de los dos idiomas se acortó (3.6).
- Vocabulario que fijaron los subagentes y Opus aceptó: "verificación automática" es "automated checks"; "papelera" es "trash can" y "fe de erratas", "errata note".
- **Falta la octava:** la entrada `proyecto-un-cambio-de-la-rama-al-merge`, que aún no está escrita (3.8).
- **Estado al cerrar la sesión:** las catorce piezas (siete del grupo 3 y las siete anteriores) en verde en el comprobador, en los dos idiomas; `npm run content` en verde (102 temas, 341 nodos, 890 enlaces); `npm run typecheck` en verde; `npm test`, 424 pruebas en verde. Sin ejecutar todavía: `npm run lint`, `npm run build`, el navegador y la vista previa de Cloudflare.

### Enlaces pendientes al cerrar la primera sesión (para 3.10 y 4.8)

Destino en el grupo 3: **puestos el 2026-12-13** (3.10, abajo).

| Pieza | Dónde | Enlace |
|---|---|---|
| `tres-areas` | paso 4, la frase de Conventional Commits | `[[conventional-commits]]` |
| `tres-areas` | `related` | `git-restore`, `conventional-commits` |
| `merge` | `team`, segundo punto | `([[remotos]])` |
| `objetos-de-git` | `definition`, el tag anotado | `([[tags-y-versiones]])` |
| `objetos-de-git` | `problem`, reescribir la historia | `([[reescribir-historia]])` |
| `objetos-de-git` | `team`, el push forzado | `[[force-with-lease]]` |
| `objetos-de-git` | `related` | `reescribir-historia` |
| `ramas-y-head` | pasos 5 y 6, el reflog | `([[reflog]])` |
| `ramas-y-head` | `team`, el repositorio compartido | `([[remotos]])` |
| `ramas-y-head` | `related` | `reflog`, `tag`, `github-flow` |
| `rebase` | pasos 3 y 6, el reflog | `([[reflog]])` |
| `rebase` | paso 5, el repositorio compartido y el push forzado | `([[remotos]])`, `[[force-with-lease]]` |
| `rebase` | paso 6, `git reset` | `[[git-reset]]` |
| `rebase` | `team`, push forzado y rama protegida | `[[force-with-lease]]`, `[[rama-protegida]]` |
| `rebase` | `related` | `force-with-lease`, `rebase-interactivo` |
| `merge-rebase-squash` | paso 6, el revert | `[[git-revert]]` |
| `merge-rebase-squash` | `related` | `pull-request` |
| `conflictos` | `related` | `pull-request` |
| `deshacer-cambios` | paso 4, `interview` y primer malentendido, el reflog | `([[reflog]])` |
| `deshacer-cambios` | `problem`, `git commit --amend` | `([[reescribir-historia]])` o `[[amend]]` |
| `deshacer-cambios` | `bad`, el repositorio compartido y `git push --force` | `([[remotos]])` |
| `deshacer-cambios` | `team`, las ramas protegidas | `([[rama-protegida]])` |
| `deshacer-cambios` | `related` | `reflog`, `amend`, `rama-protegida` |
| `reflog` | paso 5, el repositorio compartido | `([[remotos]])` |
| `reescribir-historia` | `bad` y `good`, el repositorio compartido, el push forzado y `--force-with-lease` | `([[remotos]])`, `[[force-with-lease]]` |
| `reescribir-historia` | `team`, el pull request | `[[pull-request]]` |
| `reescribir-historia` | `related` | `force-with-lease`, `pull-request` |
| `remotos` | `team`, las ramas protegidas | `([[rama-protegida]])` |
| `remotos` | `related` | `rama-protegida` |
| `estrategias-de-ramas` | paso 3, el tag | `([[tags-y-versiones]])` |
| `estrategias-de-ramas` | `related` | `pull-request`, `tag` |
| `pull-requests` | `related` | `semver` |

Destino en el grupo 4 (4.8): `tres-areas` (`[[gitignore]]` en el paso 1, `[[hook]]` en `team`, `gitignore` en `related`); `objetos-de-git` (`[[git-lfs]]` en `team` y en `related`); `merge-rebase-squash` (`([[bisect-blame-y-log]])` en el paso 6, `bisect` en `related`); `conflictos` (`integracion-continua` en `related`); `reescribir-historia` (`([[bisect-blame-y-log]])` en `problem`); `estrategias-de-ramas` (`integracion-continua` y `cherry-pick` en `related`); `pull-requests` (`[[hook]]` en `team`, `hook` en `related`).

### 3.10 Verificación del grupo (2026-12-13)

- **Enlaces del grupo 3, puestos:** los 32 de la tabla de arriba, en los dos idiomas: 63 reemplazos en 33 archivos (`.md` y `meta.yaml` de trece piezas), con un script que exige una sola coincidencia por reemplazo. Forma: el enlace se añade entre paréntesis al final de la frase que ya decía "se explica en un tema posterior" (o "en el tema siguiente"), que se conserva (guía, regla 2), como en 2.7; la única forma que ya había en la pista para un enlace a un concepto era esa, `([[semver]])`. Si la frase nombra dos destinos, los dos van en el mismo paréntesis (`([[git-reset]], [[reflog]])`, `([[force-with-lease]], [[rama-protegida]])`); en `estrategias-de-ramas`, dentro del paréntesis que la frase ya tenía (`(que se explica en un tema posterior de la pista, [[tags-y-versiones]])`). Tres van en lugar de la palabra, porque la frase usa el nombre exacto del concepto: `[[conventional-commits]]` en `tres-areas` (paso 4) y `[[pull-request]]` en `reescribir-historia` (`team`), en los dos idiomas. En `deshacer-cambios`, el reflog del paso 4 (que dice "el tema siguiente"), de `interview` y del primer malentendido. `related`: los de la tabla. `git diff --word-diff=porcelain` sobre `content/git`: solo se añaden enlaces y líneas de `related`; ninguna otra palabra cambia.
- **Pruebas adaptadas:** `scripts/content/contenido-claro.test.ts` (la lista de entradas de proyecto del contenido real) y `src/graph/graph.test.ts` (diez entradas de proyecto en el cerebro, no nueve) ganan `proyecto-un-cambio-de-la-rama-al-merge`.
- **Resultados:** el comprobador de Git, las quince piezas en los dos idiomas en verde (30 ✓, "Todo coincide"); `npm run content` (103 temas, 342 nodos, 922 enlaces); `npm run typecheck`; `npm test`, 424 pruebas; `npm run lint`, sin errores (cinco avisos ya existentes en `src/shell/`); `npm run build`.
- **Navegador** (servidor de desarrollo): a 390 × 844, ningún grafo de los siete temas del grupo se desplaza de lado; el bloque que más se desplaza fuera de `bad` y `good` es el de `gh pr create` en `pull-requests` (467 px), por debajo del máximo de la pista Python (505 px); `reflog` y `reescribir-historia` llegan a 362 px (líneas del reflog), `remotos` a 295, y la entrada de proyecto a 437 (el `git log` de la parte 4, con los dos nombres de rama). A 1280 × 800, los grafos de `reescribir-historia` sin desplazamiento y la entrada en inglés con sus seis partes, sus enlaces y 133 px como máximo. Escenario "Ejemplo fuera de la tienda": en `estrategias-de-ramas`, los pasos 3 y 4 (y solo ellos) muestran la etiqueta "No está en la tienda", sin la marca `{fuera}` en el título. Consola sin errores.
- **Sin verificar:** la vista previa de Cloudflare de lo hecho en esta sesión (sin commit).

## Grupo 4 (2026-12-13)

### 4.0 Punto de partida y commit de lo pendiente

- Antes de tocar nada: 424 pruebas en verde y el comprobador de Git en verde sobre las quince piezas en los dos idiomas. Con el sí del usuario ("Commit y push"): commit `40c2413` (`feat`, lo pendiente del grupo 3: la entrada de proyecto y su declaración, los enlaces, las dos pruebas, la bitácora, las tareas y el relevo) y la rama subida. `openspec/aprendizaje-mcp-playwright.md`, del usuario, queda fuera.
- **Cómo se pegan las salidas:** `pegar.py` se escribió de nuevo en el scratchpad, igual que en 3.0. Además, `comparar.py` (también en el scratchpad) compara el `es.md` y el `en.md` de una pieza sin el comprobador (secciones, pasos, vallas, bloques `text`, comandos sin comentarios, enlaces y el largo del `summary`): es la verificación que se da a los subagentes de traducción.
- **La documentación de Git** se leyó como en 3.0: `curl` de `git-scm.com/docs/<comando>`, sin etiquetas, buscando la frase en el texto.

### 4.1 `cherry-pick-y-stash`

- **Estado y preparación** (`piezas/cherry-pick-y-stash.ts`): `base`, en `descuento`, con dos cambios sin commit en cada sección: `calcular_total` ya suma sin crear la lista (la versión final de `proyecto-total-del-pedido` sin el decorador, como H en `remotos`) y un archivo nuevo, `notas.txt`, con una línea de lo que Carla quiere probar. Antes del paso 4, Carla confirmó el cambio de `service.py`: G, `refactor(pedidos): el descuento sin crear la lista` (`notas.txt` sigue sin rastrear y el texto no lo vuelve a nombrar).
- **Fuentes** (consultadas el 2026-12-13):
  - `https://git-scm.com/docs/git-stash`: "Use git stash when you want to record the current state of the working directory and the index, but want to go back to a clean working directory"; "A stash is by default listed as "WIP on <branchname> …", but you can give a more descriptive message"; "The latest stash you created is stored in refs/stash; older stashes are found in the reflog of this reference" (una sola pila para el repositorio); `pop` "Remove a single stashed state from the stash list and apply it"; "Applying the state can fail with conflicts; in this case, it is not removed from the stash list … call git stash drop manually afterwards"; `apply` "Like pop, but do not remove the state from the stash list"; `branch` "Creates and checks out a new branch named <branchname> starting from the commit at which the <stash> was originally created, applies the changes recorded in <stash>"; `-u` "all untracked files are also stashed and then cleaned up with git clean".
  - `https://git-scm.com/docs/git-cherry-pick`: "Given one or more existing commits, apply the change each one introduces, recording a new commit for each. This requires your working tree to be clean"; `-x` "append a line that says "(cherry picked from commit …)" … This is done only for cherry picks without conflicts … backporting a fix to a maintenance branch for an older release"; `--continue` "Can be used to continue after resolving conflicts in a failed cherry-pick"; `--abort` "Cancel the operation and return to the pre-sequence state"; en un conflicto, "The working tree files will include a description of the conflict bracketed by the usual conflict markers".
  - Ejecutado en el scratchpad, con Git 2.54.0: después de un `git stash`, ni `git push` ni `git push --all` suben `refs/stash` (`git ls-remote origin` solo lista `HEAD` y `refs/heads/main`): "es local".
- **Materia de entrevista, dónde quedó:** `cherry-pick` copia, no mueve, y la copia tiene otro hash: `definition`, paso 4, primer malentendido, `interview`; llevar un arreglo a una rama de versión sin traer lo demás (backport): `problem`, paso 5, primer ejercicio, primer punto de `team`; el riesgo de duplicar el cambio con dos hashes, la excepción y `-x`: `problem`, pasos 4 y 5, `interview`; `stash` para interrupciones cortas: `problem`, paso 1, segundo punto de `team`; una sola pila para el repositorio y cada entrada recuerda su rama: pasos 1 y 3, segundo malentendido; `git stash branch`: paso 3.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **Los cambios sin commit de la preparación:** la suma sin crear la lista en `service.py` (código publicado) y `notas.txt`, un archivo nuevo de notas de Carla (una línea con los dos pedidos que quiere probar, 100000 y 99999), para que `-u` tenga un archivo nuevo que guardar. No hay en la tienda publicada un archivo nuevo de código que encaje sin traer más cosas.
  2. **El paso 4 parte de un commit G** en `descuento` (el cambio del paso 1, ya terminado): cherry-pick pide un directorio limpio según su documentación, y G deja `service.py` confirmado. Así el grafo es `C---D---G---E'`.
  3. **El paso 4 copia E por su hash** (`f2e6e9b`), que el bloque anterior saca con `git log --oneline -1 main`, en lugar de `git cherry-pick main`.
  4. **El paso 5 es un bloque sin ejecutar con `<hash>`**: la tienda no tiene ningún arreglo publicado que llevar a una rama de versión, y ejecutarlo obligaría a inventar uno. La frase presenta `git merge main` y `git rebase main` como lo que no se hace, para el primer ejercicio.
  5. **`bad` ejecuta `git stash` sin nombre y sin `-u`** y muestra con `git status -s` que `notas.txt` se quedó fuera (el tercer malentendido lo cita); **`good` ejecuta** `git switch -c`, `git add -A` y el commit `wip: suma sin crear la lista`, y deja sin ejecutar el push, como dice la ficha.
  6. **`team` dice "en un equipo con ramas de versión"** en el primer punto, porque la tienda no las tiene.
- **Enlaces:** `[[conflictos]]` (paso 4). `related`: los de la ficha. Pendiente, de otras piezas: `estrategias-de-ramas` gana `cherry-pick` en `related` (4.8).
- **Ejercicios.**
  - `EX_CMD` 6: la rama del original (`release/1.4`) pasa a `release/1.0`, la del paso 5; "`git reset --hard main`" (no se presenta aquí) pasa a "`git switch main`" (vocabulario de `ramas-y-head`). La correcta sigue en la posición 2. Explicado en los pasos 4 y 5.
  - `EX_CMD` 7: el mismo caso, con "entre ellos un archivo nuevo" en el enunciado para que `-u` cuente. "`git reset --hard`", "`git restore .`" y "`git commit --amend`", que el tema no presenta, pasan a "`git stash apply`", "`git stash drop`" y "`git cherry-pick -x`". La correcta sigue en la posición 0. Explicado en los pasos 1 a 4.
  - `exercises.ts`: marca `git switch main`, `cherry` y `wip` como no presentados: `switch` es vocabulario de `ramas-y-head`, cherry-pick sale en prosa con su guion, y `"wip"` es solo el texto del `-m` de la opción.
- **Traducción:** un subagente `repetidor` con el encargo del scratchpad (`encargo-traduccion.md`: la regla de no inventar, "Traducir un tema", el vocabulario de la pista y la verificación con `comparar.py` y `npm run content`), más los textos ya fijados de la pieza (título, rótulos de los pasos, comentarios, conceptos). No devolvió nada. Opus lo revisó con el comprobador y la lectura entera; corrigió el orden de una frase del primer ejercicio.
- **Comprobado:** el comprobador en los dos idiomas (13 bloques ejecutados, 11 comparados, 2 sin ejecutar, 2 grafos en cada uno).

### 4.2 `bisect-blame-y-log`, y el estado propio `largo`

- **El estado `largo`** (la tarea pide describirlo aquí; vive en `piezas/bisect-blame-y-log.ts`, como preparación sobre `base`: no hace falta tocar `historia.ts` porque ninguna otra pieza lo usa). Parte de `base`, en `main`, y añade seis commits, todos en `main`, cada seis horas desde el 2026-10-07 a las 10:00 UTC (después de F y antes del reloj del tema):
  1. **S**, `feat(pedidos): descuento para pedidos grandes` (Carla): `git merge --squash descuento` y commit, como integra la tienda; después `git branch -D descuento`, como tras un pull request.
  2. **G**, `refactor(pedidos): el descuento sin crear la lista` (Diego): la suma sin crear la lista sobre el código de D, como H en `remotos`.
  3. **H**, `feat(pedidos): registrar cada cálculo del total` (Carla): el decorador `registrar` sobre `calcular_total`. Desde aquí, `service.py` es la versión final de `proyecto-total-del-pedido` sin sus comentarios.
  4. **I**, `docs(pedidos): comentar el descuento` (Carla): los comentarios de `proyecto-total-del-pedido`, parte 2, en `crear_descuento`, `MINIMO_PARA_DESCUENTO` y `diez_por_ciento`, y **el error**: `MINIMO_PARA_DESCUENTO = 10000`, con un cero de menos.
  5. **J**, `chore: ignorar __pycache__` (Diego): la línea `__pycache__/` en `.gitignore`, la de `tres-areas`.
  6. **K**, `docs(core): comentar registrar` (Diego): los comentarios de `proyecto-total-del-pedido`, parte 1, en `registro.py`.
  El estado termina con el error dentro, sin arreglo. Hashes: S `6241fb5`, G `dd19c8d`, H `a0d4eb2`, I `d7b95f9`, J `c18d820`, K `e613655`.
- **Fuentes** (consultadas el 2026-12-13):
  - `https://git-scm.com/docs/git-log`: `-S<string>` "Look for differences that change the number of occurrences of the specified <string> (i.e. addition/deletion) in a file"; `-G<regex>` "Look for differences whose patch text contains added/removed lines that match <regex>"; `-L` "Trace the evolution of the line range given by <start>,<end>, or by the function name regex <funcname>, within the <file>"; `--grep` "Limit the commits output to ones with a log message that matches the <pattern>". Ejecutado además: `git log -G "MINIMO_PARA_DESCUENTO ="` da I y S, y `-S` solo S; `git log -L :calcular_total:… -s` da G, S y B.
  - `https://git-scm.com/docs/git-blame`: `-w` "Ignore whitespace when comparing the parent's version and the child's to find where the lines came from"; `-C` "detect lines moved or copied from other files that were modified in the same commit"; `--date <format>`; `--ignore-rev` "Ignore changes made by the revision when assigning blame, as if the change never happened"; `--ignore-revs-file <file>` "Ignore revisions listed in <file>"; `blame.ignoreRevsFile` "Ignore revisions listed in the file, one unabbreviated object name per line".
  - `https://git-scm.com/docs/git-bisect`: "uses a binary search algorithm to find which commit in your project's history introduced a bug"; `git bisect start … [<bad> [<good>…]]`; "git bisect reset … will return your tree to the commit that was checked out before git bisect start"; `bisect run`: "should exit with code 0 if the current source code is good/old, and exit with a code between 1 and 127 (inclusive), except 125, if the current source code is bad/new"; "The special exit code 125 should be used when the current source code cannot be tested".
- **Materia de entrevista, dónde quedó:** búsqueda binaria, unos 10 pasos para 1.000 commits: `definition`, `analogy`, `problem`, cuarto ejercicio, `interview`; depende de la historia (commits pequeños frente a un squash de 2.000 líneas): `problem`, primer punto de `team`; `blame` para contexto, no culpables: paso 2, primer malentendido, `interview`; `-w` y `-C`: paso 2 (confirmados); `git log -S` frente a `--grep`: paso 1, tercer malentendido, ejercicios segundo y tercero; `-G` y `-L` en una frase: paso 1 (confirmados); `.git-blame-ignore-revs`: segundo punto de `team`, con `--ignore-revs-file` y `blame.ignoreRevsFile` (confirmados).
- **`[por ratificar]` Cambios visibles que la ficha no cubre o que la ejecución corrige:**
  1. **El estado `largo` tal como queda arriba:** seis commits (el squash y cinco más), con el error en un commit de comentarios (el valor pierde un cero al comentar), y el descuento integrado con squash y la rama borrada.
  2. **El error se ve en un síntoma concreto:** el pedido del café y la taza de `proyecto-total-del-pedido` (63000 pesos) ya recibe el descuento (paso 1, con su enlace).
  3. **`-G` va en prosa y no se ejecuta en el tema** (sí se ejecutó para confirmarlo): ejecutado, ya señala el commit del error antes de `bisect`. La frase dice por qué `-S` no encuentra un cambio de valor.
  4. **El paso 2 mira las líneas 12 y 13 (el decorador y el `def`)**, con `--date=short`: las líneas de la suma pasan de 100 caracteres y obligarían a desplazarse más que la pista Python. Las líneas del mínimo llevarían directamente al error.
  5. **En los pasos 3 y 4, cada commit se prueba con `grep -o`** sobre el valor del mínimo, y se marca a mano: `good` en H, `bad` en J y `bad` en I. El paso 4 termina con `git bisect reset`.
  6. **El paso 5 empieza con `git bisect start HEAD 6241fb5`**, el malo y el bueno en una sola orden, y corta la salida de `git bisect run` con `[...]` tras el mensaje del commit; la frase dice cómo sigue.
  7. **Sin `bad` ni `good`**, como dice la ficha.
- **Enlaces:** `[[squash-merge]]` (`problem`), `[[proyecto-total-del-pedido]]` (paso 1), `[[detached-head]]` (paso 3), `[[pytest-y-testclient]]` (paso 5). `related`: los de la ficha. Pendientes, de otras piezas: `merge-rebase-squash` y `reescribir-historia` ganan `([[bisect-blame-y-log]])` (4.8).
- **Ejercicios.**
  - `EX_CMD` 8: "entre v1.1.0 y hoy" pasa a "entre la última versión que funcionaba y hoy" (el estado no tiene tags), y "`git reflog`", que el tema no presenta, a "`git log -S`". La correcta sigue en la posición 1. Explicado en `problem` y los pasos 3 a 5.
  - `EX_CMD` 9: `aplicarCupon` pasa a `crear_descuento`; "`git show aplicarCupon`" y "`git grep aplicarCupon`", que no se presentan, pasan a "`git log --grep "crear_descuento"`" y "`git bisect`". La correcta sigue en la posición 0. Explicado en los pasos 1 y 2.
  - `MC` 12: con `MINIMO_PARA_DESCUENTO` en lugar de `IVA`. La correcta sigue en la posición 1. Explicado en el paso 1 y el tercer malentendido.
  - `MC` 15: el mismo. Explicado en `problem` y en el `why` (2 multiplicado 10 veces da 1.024).

### 4.3 `gitignore-y-secretos`

- **Estado y preparación** (`piezas/gitignore-y-secretos.ts`): `remoto`, en `main`, con el `.env` de la tienda en `tienda-api/` (el de `estructura-del-proyecto`, con sus valores de ejemplo, que se ven falsos). Antes del paso 2, Carla lo añadió con `git add -f`, lo confirmó (G, `chore: configuración local`) y lo subió, y después cambió la contraseña de la base de datos en su `.env` (`clave-de-ejemplo` pasa a `otra-clave-de-ejemplo`), sin confirmar. H es `chore: dejar de versionar .env`, del paso 3.
- **Fuentes** (consultadas el 2026-12-13):
  - `https://git-scm.com/docs/gitignore`: "A gitignore file specifies intentionally untracked files that Git should ignore. Files already tracked by Git are not affected".
  - `https://git-scm.com/docs/git-check-ignore`: `-v` "for each path that matches an exclude pattern, print the exclude pattern together with the path".
  - `https://git-scm.com/docs/git-rm`: `--cached` "Use this option to unstage and remove paths only from the index. Working tree files, whether modified or not, will be left alone".
  - `https://git-scm.com/docs/git-add`: `-f` "Allow adding otherwise ignored files".
  - GitHub, "Removing sensitive data from a repository" (`docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository`): "If the sensitive data is a secret, such as a password, token, or credential, first revoke or rotate the secret. Once the secret has been revoked or rotated and can no longer be used for access, you generally don't need to rewrite repository history"; "we only recommend rewriting repository history for data that can't be revoked or rotated, such as personal data or intellectual property"; "If a fellow developer has a clone from before your rewrite, and after your rewrite simply runs git pull followed by git push, the sensitive data will return. They need to either discard their clone and re-clone"; los comandos `git-filter-repo --sensitive-data-removal --invert-paths --path …` (versión 2.47 o posterior) y `git push --force --mirror origin`; "commits are still reachable to users who know the commit SHA"; "Through any pull requests that reference them"; "GitHub Support … will only assist in the removal of sensitive data in cases where we determine that the risk can't be mitigated by rotating affected credentials"; en "Avoiding accidental commits in the future": `.gitignore`, "use a well-known tool in a pre-commit hook like git-secrets or gitleaks" y "Enable push protection".
  - GitHub, "About push protection" (`docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection`): "push protection blocks pushes that contain secrets before they reach your repository".
- **Materia de entrevista, dónde quedó:** `.gitignore` solo evita rastrear archivos nuevos: `definition`, pasos 1 y 2, primer malentendido, ejercicios primero y segundo; `git rm --cached`: paso 3, `good`, `interview`; un secreto publicado se da por comprometido, primero se rota: `definition`, `problem`, paso 5, `good`, tercer ejercicio; borrar en un commit nuevo no basta (historia, clones, servidor): `problem`, paso 4, `bad`, segundo malentendido; un repositorio privado no lo arregla: tercer malentendido, tercer ejercicio; la prevención (`.env.example`, `.env` en `.gitignore` desde el primer commit, escáner de secretos en un hook, protección de push): `interview`, primer punto de `team`; la guía escrita: segundo punto de `team`.
- **`[por ratificar]` Cambios visibles que la ficha no cubre o que la fuente corrige:**
  1. **El orden del rescate (paso 5) sigue a la documentación de GitHub, que corrige la ficha:** primero se cambia la clave; con eso, en general, no hace falta reescribir la historia, y GitHub solo lo recomienda para lo que no se puede cambiar (datos personales). La ficha daba la limpieza como paso obligatorio después de rotar. El paso dice cuándo limpiar, cómo (`git filter-repo` en un clon nuevo, push forzado de todo, el equipo vuelve a clonar) y qué queda en GitHub (el soporte solo lo quita si rotar no basta). `good` sigue el mismo orden, sin limpiar la historia. La materia de entrevista sigue entera: "primero se rota, después se limpia" queda como "después, si hace falta".
  2. **El `.env` llega a un commit con `git add -f`** (paso 2), porque `.gitignore` lo ignora desde A: así no hace falta reescribir la historia de ejemplo para que se confirme "antes de ignorarlo". La frase explica `-f`.
  3. **El paso 3 muestra además `git status -s` (`D  .env`) y `ls .env`**, para ver que el archivo sigue en el disco; el paso 4 enseña el archivo de G con `git show HEAD~1:.env`.
  4. **Los comandos del paso 5** son los de la documentación de GitHub (`git-filter-repo --sensitive-data-removal …` y `git push --force --mirror origin`), sin ejecutar.
  5. **`team` nombra gitleaks** como ejemplo de escáner en un hook (la documentación de GitHub lo nombra) y la protección de push de GitHub.
- **Enlaces:** `[[settings]]` (`problem`), `[[hooks-y-ci]]` (`team`, el tema siguiente). `related`: los de la ficha (`force-with-lease` queda solo en el panel: el push forzado del paso 5 no lleva enlace). Pendiente, de otras piezas: `tres-areas` (`[[gitignore]]` en el paso 1 y `gitignore` en `related`) y los dos temas de Python (4.8).
- **Ejercicios.**
  - `EX_CMD` 10: el mismo caso. "`git restore .env`" y "`git reset .env`", que el tema no presenta, pasan a "`git check-ignore -v .env`" y "`git rm .env` y un commit". La correcta sigue en la posición 0. Explicado en `definition` y los pasos 1 a 3, y en `bad`.
  - `MC` 9: "Carpetas de build" pasa a "La carpeta `.venv/`" (la otra regla de la tienda, que el paso 1 nombra) y "Archivos ocultos" a "Los archivos cuyo nombre empieza por un punto". La correcta sigue en la posición 2. Explicado en `definition` y el paso 2.
  - `MC` 13: el mismo, con "Cambiar la clave en el proveedor" por "Revocar y rotar la credencial". La correcta sigue en la posición 2. Explicado en `definition`, `problem`, el paso 5 y el tercer malentendido.

### 4.4 `hooks-y-ci`

- **Estado y preparación** (`piezas/hooks-y-ci.ts`): `base`, en `main`, con el `.env` de la tienda en `tienda-api/` (el mismo de `gitignore-y-secretos`, que la declaración importa de allí). Los pasos 2, 3 y 4 son el ejemplo aparte de la tabla de la tienda, seguidos y con la marca: el lector escribe el hook en `.githooks/pre-commit` con un `cat` y un heredoc (paso 2), lo confirma (G, `chore: hook que impide confirmar el .env`), lo activa con `git config core.hooksPath .githooks` e intenta confirmar el `.env` añadido con `git add -f` (paso 3), y se lo salta con `--no-verify` (H, `chore: configuración local`, paso 4).
- **El hook** (seis líneas de shell): `git diff --cached --name-only | grep -qxF .env` y, si encuentra `.env`, un `echo` con el aviso y `exit 1`. El texto del `echo` está en español en los dos idiomas, como un mensaje de commit: es la salida del paso 3, que se compara entre idiomas.
- **Fuentes** (consultadas el 2026-12-13):
  - `https://git-scm.com/docs/githooks`: "Hooks are programs you can place in a hooks directory to trigger actions at certain points in git's execution. Hooks that don't have the executable bit set are ignored"; "By default the hooks directory is $GIT_DIR/hooks, but that can be changed via the core.hooksPath configuration variable"; `pre-commit` "can be bypassed with the --no-verify option … Exiting with a non-zero status from this script causes the git commit command to abort before creating a commit"; `commit-msg` "can be bypassed with the --no-verify option … the name of the file that holds the proposed commit log message"; `pre-push` "If this hook exits with a non-zero status, git push will abort without pushing anything".
  - `https://git-scm.com/docs/git-commit`: `--no-verify` "Bypass the pre-commit and commit-msg hooks".
  - El propio `pre-commit.sample` que crea `git init` (Git 2.54.0): "To enable this hook, rename this file to "pre-commit"" (y los ejemplos tienen permiso de ejecución: no se ejecutan por el nombre).
  - pre-commit (`https://pre-commit.com/`): "A framework for managing and maintaining multi-language pre-commit hooks", con `pip install pre-commit`. Husky (`https://typicode.github.io/husky/`): "Automatically lint your commit messages, code, and run tests upon committing or pushing", "Uses new Git feature (core.hooksPath)", "Aligns with npm best practices". Lefthook (`https://github.com/evilmartians/lefthook`): "Fast and powerful Git hooks manager for any type of projects".
  - GitHub, "About protected branches": "After enabling required status checks, all required status checks must pass before collaborators can merge changes into the protected branch". GitHub, "Continuous integration" (`docs.github.com/en/actions/get-started/continuous-integration`): "When you commit code to your repository, you can continuously build and test the code to make sure that the commit doesn't introduce errors".
  - `uv run pytest`, las pruebas de la tienda: `content/python/pytest-y-testclient/es.md`.
- **Materia de entrevista, dónde quedó:** los hooks son locales y opcionales y se saltan con `--no-verify`: `definition`, `problem`, paso 4, primer malentendido, ejercicio de opción, `interview`; `.git/hooks` no se versiona, `core.hooksPath` o una herramienta (pre-commit, Husky, Lefthook, confirmadas): paso 3, segundo malentendido, segundo punto de `team`; la verificación definitiva es la integración continua, obligatoria por regla de rama protegida: `problem`, paso 5, tercer punto de `team`, clasificación; hooks rápidos y solo sobre el staging: `problem`, paso 5, primer punto de `team`; qué va en cada sitio y `uv run pytest`: paso 5, clasificación.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **El hook se escribe en el paso 2 con `mkdir`, `cat` y un heredoc**, y lleva un comentario que dice qué hace `git diff --cached --name-only`; el texto de su `echo` va en español en los dos idiomas.
  2. **El paso 3 confirma el hook (G)** antes de `core.hooksPath`, porque compartirlo es versionarlo, e intenta el commit del `.env` con `git add -f` (la ficha decía "el intento de commit"); termina con `git log --oneline -1` para ver que no se creó.
  3. **El paso 4 deja el commit H con el `.env` dentro**, dibujado, sin deshacerlo: es lo que muestra que el hook no es una garantía.
  4. **"Qué va en cada sitio" está en el paso 5, como lista** (la ficha lo daba en el paso 5 y en `team`); `team` dice las prácticas (hooks rápidos, herramientas para compartirlos y la integración continua obligatoria), para no repetir la lista.
  5. **`team` nombra pre-commit (Python, con pip), Husky (proyectos de JavaScript) y Lefthook (cualquier lenguaje)**, cada una con su ecosistema y sin decir que la tienda las use.
- **Enlaces:** `[[gitignore-y-secretos]]` (paso 2), `[[rama-protegida]]`, `[[conventional-commits]]` y `[[pytest-y-testclient]]` (paso 5). `related`: los de la ficha. Pendientes, de otras piezas: `tres-areas` y `pull-requests` ganan `[[hook]]` en `team` y `hook` en `related`; `conflictos` y `estrategias-de-ramas`, `integracion-continua` en `related` (4.8).
- **Ejercicios.**
  - `MC` 16: "Se versionan automáticamente en `.git/hooks`" pasa a "Se suben con el repositorio, porque viven en `.git/hooks`", y "Reemplazan al CI" a "Hacen innecesaria la integración continua". La correcta sigue en la posición 1. Explicado en los pasos 3 y 4 y en el primer malentendido.
  - Nuevo: clasificar cuatro comprobaciones en "Hook" o "Integración continua". Explicado en el paso 5 (la lista) y en `problem`.
- **Comprobado:** el comprobador sobre el español (7 bloques ejecutados, 5 comparados, 2 grafos).

### 4.5 `repos-grandes`

- **Estado y preparación** (`piezas/repos-grandes.ts`): `remoto`, sin preparación. Solo el paso 1 se ejecuta, en la carpeta de al lado del repositorio (`cd ..`): un clon con `--depth 1` desde la ruta del remoto, que avisa y lo copia entero (`copia`), y otro con `file://$PWD/tienda-api.git`, que sí es superficial (`superficial`). Los pasos 2 a 5 son el ejemplo aparte de la tabla de la tienda, seguidos y con la marca, sin bloques que se ejecuten.
- **Fuentes** (consultadas el 2026-12-13):
  - `https://git-scm.com/docs/git-clone`: `--depth` "Create a shallow clone with a history truncated to the specified number of commits"; `file:///path/to/repo.git/` como forma de la dirección; `--filter` "Use the partial clone feature and request that the server sends a subset of reachable objects"; `--recurse-submodules`. Ejecutado con Git 2.54.0: desde una ruta, `warning: --depth is ignored in local clones; use file:// instead.`; con `file://`, un solo commit marcado `grafted`, y `git blame` atribuye a ese commit (con `^`) las líneas de B. Dos ejecuciones seguidas, iguales.
  - `https://git-scm.com/docs/partial-clone`: "Partial clone allows us to avoid downloading such unneeded objects in advance during clone and fetch operations … Missing objects can later be "demand fetched" if/when needed".
  - `https://git-scm.com/docs/git-sparse-checkout`: "Reduce your working tree to a subset of tracked files"; `set`.
  - `https://git-scm.com/docs/git-submodule` y Pro Git, "Git Tools - Submodules" (`git-scm.com/book/en/v2/Git-Tools-Submodules`): "Submodules allow you to keep a Git repository as a subdirectory of another Git repository"; "Git sees it as a particular commit from that repository"; "If you run git submodule update --remote, Git will go into your submodules and fetch and update for you"; "git submodule update --init --recursive"; "The given URL is recorded into .gitmodules".
  - Git LFS: `https://git-lfs.com/` ("replaces large files such as audio samples, videos, datasets, and graphics with text pointers inside Git, while storing the file contents on a remote server like GitHub"; `git lfs install`, `git lfs track "*.psd"`, `git add .gitattributes`), el README de `git-lfs/git-lfs` ("a command line extension and specification for managing large files with Git") y su `docs/spec.md` (el filtro `smudge` "runs as files are being checked out … If it's not there, download it from the server").
- **Materia de entrevista, dónde quedó:** monorepo (cambios que tocan varios proyectos, compartir código, herramientas que construyan solo lo afectado) y multirepo (independencia, coordinar versiones): `definition`, paso 2, `interview`, cuarto punto de `team`, clasificación; monorepo no es monolito: paso 2, primer malentendido, `interview`; el submódulo fija un commit y se actualiza a mano, confunde, se prefieren paquetes con versión: paso 3, segundo malentendido, `interview`, primer punto de `team`; LFS cambia los archivos por punteros y los guarda aparte: `definition`, paso 4, segundo punto de `team`; clones superficiales en la verificación automática: `problem`, `interview`, tercer punto de `team`, clasificación.
- **`[por ratificar]` Cambios visibles que la ficha no cubre o que la ejecución añade:**
  1. **El paso 1 muestra primero el clon desde la ruta**, con el aviso de Git, y después el de `file://` (la ficha pedía confirmar que hacía falta). Termina comparando con `git log --oneline` del clon normal.
  2. **El paso 1 ejecuta `git blame` en el clon superficial** (`-L 1,3 --date=short`): atribuye a Diego, en E, las líneas que Carla escribió en B. Es la prueba del tercer malentendido, que la ficha pedía confirmar ejecutando. `git bisect` va en prosa.
  3. **El monorepo de ejemplo del paso 2** (`plataforma/` con `servicios/pagos`, `servicios/envios` y `librerias/comun`) y las direcciones `https://example.com/equipo/…` de los pasos 3 y 5, inventadas como ejemplo y dichas como tal.
  4. **El paso 4 añade que un archivo pesado que ya está en la historia sigue en ella** aunque después se pase a LFS (es la razón de "desde el principio" del punto de `team`): se deduce de que la historia no cambia sin reescribirla (`objetos-de-git`, `reescribir-historia`); no se nombra `git lfs migrate`.
  5. **`team` generaliza el consejo del original** sin nombrar Nx, Turborepo ni Angular: "una herramienta que construya y pruebe solo lo afectado".
- **Enlaces:** `[[objetos-de-git]]` (paso 4). `related`: los de la ficha. Ningún enlace pendiente desde otras piezas.
- **Ejercicios.** Nuevo: clasificar cuatro casos en monorepo, submódulo, Git LFS o clon superficial. Explicado en `definition` y en los pasos 1 a 4.
- **Cambio del comprobador** (al traducir este tema): `Repo.montar` borraba solo `tienda-api/`, `tienda-api.git/` y `diego/`, y los clones del paso 1 (`copia/`, `superficial/`) quedaban en la carpeta temporal, así que el segundo idioma fallaba (`destination path 'superficial' already exists`). Ahora `montar` borra todo lo de la carpeta temporal salvo `.home/`. Las veinte piezas siguen en verde. Deshacer: volver a la lista de tres carpetas y clonar en otro sitio.
- **Comprobado:** el comprobador en los dos idiomas (5 bloques ejecutados, 5 comparados, 3 sin ejecutar en cada uno), dos veces seguidas.

### 4.6 `proyecto-kit-de-rescate`

- **Estado y preparación** (`piezas/proyecto-kit-de-rescate.ts`): `walkthrough` es una sola sección, así que cada parte vuelve a montar su estado en `antes` (`parte-N`, con `r.montar`, como `merge-rebase-squash`) y deja hecho el accidente. La primera línea de cada parte es un comentario que dice dónde se ejecuta, en qué rama y qué acaba de pasar. Partes: (1) `base`, en `main`, con G (`feat(pedidos): registrar cada cálculo del total`) confirmado en `main`; (2) `base`, en `descuento`, tras `git reset --hard HEAD~2`; (3) `conflicto`, en `descuento`, con `git rebase main` detenido en D; (4) `base`, en `main`, tras `git merge --no-edit descuento`, y antes de su tercer bloque (`parte-4.3`), `remoto` con el mismo merge ya subido; (5) `base`, en `main`, sin preparación; (6) `remoto`: Carla subió `descuento`, Diego subió H (`refactor(pedidos): el descuento sin crear la lista`) y Carla, sin traerlo, cambió el mensaje de D con `--amend` e hizo `git push --force`.
- **Cambio del comprobador:** el clon de Diego guardaba como `origin` la ruta completa de la carpeta temporal, que cambia en cada ejecución y salía en la salida de `git fetch` de la parte 6. Ahora `montar('remoto')` le pone `../tienda-api.git`, como el de Carla (`git remote set-url`). Ninguna salida publicada cambia: es la primera vez que un bloque se ejecuta en la copia de Diego. Las veinte piezas siguen en verde.
- **Fuentes** (consultadas el 2026-12-13): las de los temas que la entrada reúne. `git reset --keep`: `deshacer-cambios` (3.1). `git revert -m 1` y "revertir el revert" antes de volver a integrar: `merge-rebase-squash` y `deshacer-cambios` (2.4, 3.1), y la nota de `RESCUES` 5 del original. Los 30 días del reflog para un commit sin rama: `reflog` (3.2, `gc.reflogExpireUnreachable`). `git status` dice `interactive rebase in progress` también en un rebase normal: lo aprendido en el grupo 2.
- **`[por ratificar]` Cambios visibles que la ficha no cubre:**
  1. **La parte 3 parte del estado `conflicto`**, no de `base` ni de `remoto` como dice la ficha: un `git rebase main` solo se detiene si hay un conflicto, y en `base` no lo hay. Su `git status` se corta con `[...]` tras las sugerencias.
  2. **La parte 5 empieza con el accidente**, `git branch -D descuento`, porque la ficha pide usar el hash de su salida; las demás parten del accidente ya hecho.
  3. **La parte 6 se rescata desde la copia de Diego** (`cd ../diego`, `git fetch origin` y `git push --force-with-lease origin descuento`), ejecutado: el remoto vuelve a tener H, y la nota dice que Carla repite su `--amend` encima después.
  4. **La parte 4 ejecuta los dos casos:** sin publicar, `git reset --hard ORIG_HEAD`; publicado (otro montaje, con el merge subido), `git revert -m 1 --no-edit HEAD`.
  5. **Varios bloques por parte y notas repartidas entre ellos**, como en 3.8: 3, 2, 2, 3, 2 y 2 bloques; la nota de cada parte llega a tres o cuatro frases cortas, con la advertencia del original (su campo `warn`) en una de ellas.
  6. **La parte 1 nombra `git cherry-pick`** para el caso en que el commit ya se subió, con su enlace ([[cherry-pick-y-stash]]), como el original.
- **Enlaces:** `[[gitignore-y-secretos]]` (`context`), `[[deshacer-cambios]]` (partes 1 y 4), `[[cherry-pick-y-stash]]` (parte 1), `[[reflog]]` (partes 2 y 5), `[[rebase]]` y `[[conflictos]]` (parte 3), `[[merge]]` (parte 4), `[[ramas-y-head]]` (parte 5), `[[remotos]]` (parte 6): los seis temas de `covers`, enlazados.
- **Pruebas adaptadas:** `scripts/content/contenido-claro.test.ts` (la lista de entradas de proyecto) y `src/graph/graph.test.ts` (once entradas de proyecto en el cerebro).
- **Comprobado:** el comprobador en los dos idiomas (14 bloques ejecutados y comparados en cada uno) y `npx tsx scripts/check/project-entry.ts proyecto-kit-de-rescate`: `TODO OK` (`kind: project`, sin frecuencia ni ejercicios, los seis temas de `covers` en orden y conectados, la última de la pista, tras `repos-grandes`).

### 4.7 Traducciones

- Seis subagentes `repetidor`, uno por pieza, lanzados al terminar su español (dos a la vez, `gitignore-y-secretos` y `hooks-y-ci`), con el encargo del scratchpad (`encargo-traduccion.md`) y los textos fijados de cada pieza (título, rótulos de los pasos, comentarios de los bloques, conceptos, vocabulario). Ninguno devolvió nada sin hacer; dos avisaron de que el `summary` del español pasaba de 140 caracteres (142 y 141), que Opus acortó. Opus revisó cada una con el comprobador en los dos idiomas y la lectura entera.
- **Correcciones de Opus:** en `cherry-pick-y-stash`, el orden de una frase del primer ejercicio; en `bisect-blame-y-log`, "brought a bug" pasa a "introduced a bug" (dos veces) y "like the coffee and the mug" a "like the one with the coffee and the mug"; en `proyecto-kit-de-rescate`, el orden de una frase de la parte 6.
- **`hooks-y-ci`: el comentario dentro del hook** (el archivo que escribe el heredoc del paso 2) se tradujo, así que el commit G tenía otro contenido y otro hash en inglés. El comentario salió del archivo en los dos idiomas y lo que decía pasó a la frase del paso ("`git diff --cached --name-only` lista sus archivos"): el contenido de un archivo del repositorio no se traduce, como un mensaje de commit. Sin marca (es la forma del paso, con la misma información).

### 4.8 Enlaces desde la pista Python y pendientes

- **Desde Python** (`design.md`, decisión 10), en los dos idiomas: `entornos-y-dependencias`, paso 3, `[[gitignore]]` en lugar de `` `.gitignore` `` en la lista de lo que crea `uv init` (la frase usa el nombre exacto del concepto), y `gitignore` en `related`; `estructura-del-proyecto`, paso 6, `([[gitignore-y-secretos]])` detrás de "nunca lo sube al repositorio", y el tema en `related`. Ninguna prueba contaba los enlaces o los relacionados de esos dos temas.
- **Los pendientes de "Destino en el grupo 4"**, en los dos idiomas, entre paréntesis al final de la frase que dice "se explica en un tema posterior", como en 3.10: `tres-areas` (`([[gitignore]])` en el paso 1, `([[hook]])` en `team`, `gitignore` en `related`); `objetos-de-git` (`([[git-lfs]])` en `team`, `git-lfs` en `related`); `merge-rebase-squash` (`[[bisect-blame-y-log]]` dentro del paréntesis que ya tenía `[[git-revert]]`, en el paso 6; `bisect` en `related`); `reescribir-historia` (`([[bisect-blame-y-log]])` en `problem`); `pull-requests` (`([[hook]])` en `team`, `hook` en `related`); `conflictos` (`integracion-continua` en `related`); `estrategias-de-ramas` (`integracion-continua` y `cherry-pick` en `related`). Con eso, **la lista de enlaces pendientes queda vacía**: los de los temas del grupo 4 entre sí se pusieron al escribirlos.
- `git diff --word-diff=porcelain` sobre `content/git` y `content/python`: solo se añaden enlaces y líneas de `related`; ninguna otra palabra cambia.
- **Escenarios:** "Hogar de .gitignore", "Concepto compartido con Python" (specs/content-model) y "Enlace entre Python y Git" (specs/concept-graph), en la prueba de 4.9; el del cerebro se mira además en el navegador (4.10).

### 4.9 La pista entera contra specs/content-model

- **`scripts/content/pista-git-completa.test.ts`**, como `pista-poo-completa.test.ts`: las 21 piezas en orden con sus grupos (3, 4, 3, 5 y 6) y las carpetas de `content/git`; las dos entradas de proyecto en su sitio; ningún bloque `text` (salida, grafo o editor) difiere entre idiomas (más de 200 comparados); los pasos con ` {fuera}` son exactamente los de la tabla de la tienda, en los dos idiomas, y en `estrategias-de-ramas` lo llevan Git Flow y trunk-based y no GitHub Flow; los 53 conceptos con su hogar; ninguno repite uno de otra pista; "commit" en el buscador devuelve por separado `commit` (Git) y `commit-y-rollback` (SQL), con nombres distintos; los dos enlaces desde Python en `related` y en el texto; `gitignore-y-secretos` relacionado con `settings`, que sigue en Python; el enlace de `estructura-del-proyecto` en el grafo; ninguna pista vacía; y ninguna mención a Angular, NgRx o RxJS fuera del código. Trece casos, en verde.
- **"Grafo dibujado"** ya lo cubre `scripts/content/pista-git.test.ts` (1.4). **"Pista POO completa"**, el escenario cambiado ("La pista deja de estar pendiente"), sigue en `pista-poo-completa.test.ts`, en verde.

### 4.10 Recorrido en el navegador (servidor de desarrollo)

- **Pista en el sidebar:** Git con 21 entradas y sus cinco subtítulos (Modelo interno, Integrar cambios, Deshacer y reescribir, Remotos y equipo, Herramientas), las dos entradas de proyecto al final de su grupo.
- **Un tema de cada grupo y las dos entradas, a 1280 px:** `tres-areas`, `merge`, `reflog`, `remotos`, `cherry-pick-y-stash` y `proyecto-kit-de-rescate` (con `proyecto-un-cambio-de-la-rama-al-merge` ya visto en 3.10): las cuatro pestañas en los temas y ninguna en la entrada; la marca `{fuera}` no se ve en ningún título; la entrada enlaza sus seis temas de `covers` y `gitignore-y-secretos`.
- **Ejercicios:** uno de opción (`cherry-pick-y-stash`), uno de clasificar (`hooks-y-ci`, los cuatro casos) y uno de grafo (`merge`, el grafo de partida sin desplazarse): "Correcto" con su explicación en los tres.
- **"Concepto con el mismo nombre en otra pista":** "commit" en el buscador da `commit` (concepto de Las tres áreas, Git) y `COMMIT y ROLLBACK` (Transacciones y ACID, SQL) por separado, cada uno con el punto del color de su pista.
- **Salto desde Python:** en `estructura-del-proyecto`, el panel de relacionados lleva a `/es/git/gitignore-y-secretos`, y el botón de volver regresa al tema de Python.
- **Cerebro:** las cinco pistas con `empty: false` (ninguna atenuada); 75 nodos con el color de Git (la pista, 21 entradas y 53 conceptos); con las animaciones detenidas, el cursor sobre `estructura-del-proyecto` resalta 24 vecinos, entre ellos `gitignore-y-secretos` ("Enlace entre Python y Git"). Animaciones reanudadas al terminar.
- **A 390 × 844, las seis piezas del grupo en español y en inglés:** ningún grafo se desplaza de lado; fuera de `bad` y `good`, el bloque que más se desplaza llega a 377 px (`bisect-blame-y-log`, la línea de `git bisect good` con el hash completo), por debajo del máximo de la pista Python (505 px); la etiqueta "No está en la tienda" / "Not in the store" sale en 1, 3 y 4 pasos (`cherry-pick-y-stash`, `hooks-y-ci`, `repos-grandes`), los de la tabla. Consola sin errores.
- **Sin verificar:** la vista previa de Cloudflare de lo hecho en esta sesión (sin commit).

### 4.11 README y versión

- `README.md`: la lista de pistas incluye Git (en el orden de `tracks.yaml`: HTTP y REST, Python y FastAPI, SQL, Git y POO), y nombra el comprobador de Git junto a los otros dos (sección "Contenido" y la línea de `scripts/` en "Estructura").
- `content/README.md`, "Temas de Git": el estado propio de una pieza (`largo`, en `preparar`), que cada sección (también `walkthrough`) empieza en un montaje nuevo que borra toda la carpeta temporal, `r.montar` en `antes`, y un punto nuevo, "Entradas de proyecto de Git" (las partes como sesiones de terminal, varios bloques por parte, y las partes que vuelven a montar su estado). Comprobado contra `historia.ts`, `verificar.ts` y las dos entradas.
- `version` a `0.5.0` en `package.json` y en `package-lock.json` (las dos líneas de la raíz, como en `pista-poo`).

### 4.12 Verificación del grupo (2026-12-13)

- **El comprobador de Git**, las 21 piezas en los dos idiomas: 42 ✓, "Todo coincide". Git 2.54.0 (Apple Git-157).
- `npm run content`: 109 temas, 361 nodos, 987 enlaces. `npm run typecheck`: en verde. `npm test`: 27 archivos, 437 pruebas (424 antes del grupo, más las 13 de `pista-git-completa.test.ts`). `npm run lint`: sin errores; 15 avisos, todos en archivos de `src/` que este grupo no tocó (`Shell.tsx`, `Reader.tsx`, `Brain.tsx`, `PrefsContext.tsx`, `renderApp.tsx`). `npm run build`: en verde.
- **La lista de enlaces pendientes**, vacía (4.8).
- **Las 40 tareas del cambio, hechas.** Sigue Fable 5.2: revisar `decisiones.md` con el usuario antes de archivar.

## Revisión de Fable antes de archivar (2026-12-13)

Resolución de Fable 5.2 con el usuario, que respondió "Todo como recomiendas". El detalle está en `design.md`, decisión 15.

- **Todas las entradas `[por ratificar]` de los grupos 1 a 4, ratificadas.** Ninguna decisión debió escalarse. Sin correcciones de contenido.
- **Debieron llevar la marca y quedan aceptadas:** en "De forma, sin marca" de 3.1 (`git log --oneline -3`), 3.2 (`git log --oneline --all`), 3.3 (`git log --oneline -2`) y 3.4 (el grafo de partida del paso 1, que en 2.1 sí la llevó), y el comentario del hook de 4.7. Son cambios visibles que la ficha no cubría; la lista de lo que va sin marca está en `content-map.md`, sección 4.
- **4.3, el orden del rescate del secreto:** ratificado; Fable leyó la fuente el mismo día y dice lo que Opus escribió.
- **4.1, `notas.txt`:** aceptado; contradecía "ningún archivo nuevo en el árbol de la tienda" de `openspec/proyecto-tienda.md`, que ahora recoge la excepción.
- **4.5, la frase de LFS deducida sin fuente:** contrastada por Fable con la documentación de GitHub; se queda.
- **3.8 y 4.6, la forma de las entradas de proyecto, y 3.3, las marcas del editor:** ratificadas y llevadas a `openspec/guia-de-contenido.md`, "Temas de Git".
- **Cambiado por Fable fuera de este cambio:** `openspec/guia-de-contenido.md` ("Temas de Git" y la tabla de temas modelo, con `tres-areas`) y `openspec/proyecto-tienda.md` (hashes definitivos, estado `largo`, excepciones).
- **El cambio queda listo para archivar.**

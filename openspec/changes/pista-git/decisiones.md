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

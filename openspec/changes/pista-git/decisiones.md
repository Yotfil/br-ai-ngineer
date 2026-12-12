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

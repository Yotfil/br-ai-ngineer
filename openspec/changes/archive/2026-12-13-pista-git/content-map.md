# Mapa de contenido de `pista-git`

Vinculante. Dice qué temas tiene la pista, con qué identificadores, conceptos y relaciones, qué materia lleva cada uno y qué ejercicios. Se lee junto con `design.md` de este cambio, `openspec/proyecto-tienda.md` (sección "El repositorio de la tienda en la pista Git") y `openspec/guia-de-contenido.md` (sección "Temas de Git").

**Cómo leer las fichas (sección 4).** Cada ficha fija **qué** enseña el tema y **qué materia de entrevista del original tiene que seguir en la pista**. Los comandos exactos, su salida y los hashes los obtiene Opus ejecutando con el comprobador (`design.md`, decisión 4). Lo que Fable 5.2 ejecutó al fijar las fichas (Git 2.54.0, el 2026-12-11) está en "Lo que Fable ejecutó": Opus lo vuelve a ejecutar. Toda otra afirmación sobre Git, GitHub u otra herramienta viene del original y está **sin confirmar**: Opus la confirma, ejecutando o en la documentación oficial, antes de escribirla. Si resulta falsa o distinta, escribe lo que es cierto y lo anota `[por ratificar]`. Si no se puede confirmar, no se quita en silencio: Opus se detiene en esa tarea (`tasks.md`, "Cuándo sigue Opus y cuándo se detiene").

"El original" es `legacy/Git a fondo.html`; "tema N del original" es el elemento con `n: N` de su lista `TOPICS`. `EX_CMD`, `EX_GRAPH`, `MC`, `OPEN_Q` y `RESCUES` son las listas de ese archivo, numeradas desde 1 en su orden.

## 1. Temas, orden y grupos

Grupos de la pista en `content/tracks.yaml`, en este orden:

| id | Español | Inglés |
|---|---|---|
| `modelo` | Modelo interno | Internal model |
| `integrar` | Integrar cambios | Integrating changes |
| `deshacer` | Deshacer y reescribir | Undoing & rewriting |
| `equipo` | Remotos y equipo | Remotes & teamwork |
| `herramientas` | Herramientas | Tools |

Frecuencia: `casi` del original es `always`; `seguido`, `often`; `aveces`, `sometimes`.

| order | id | Grupo | freq | Sale del original |
|---|---|---|---|---|
| 1 | `tres-areas` (piloto) | modelo | always | tema 1 |
| 2 | `objetos-de-git` | modelo | often | tema 2 |
| 3 | `ramas-y-head` | modelo | always | tema 3 |
| 4 | `merge` (piloto) | integrar | always | tema 4 |
| 5 | `rebase` | integrar | always | tema 5 |
| 6 | `merge-rebase-squash` | integrar | always | tema 6 |
| 7 | `conflictos` | integrar | always | tema 7 |
| 8 | `deshacer-cambios` | deshacer | always | tema 8 |
| 9 | `reflog` | deshacer | often | tema 9 |
| 10 | `reescribir-historia` | deshacer | often | tema 11 |
| 11 | `remotos` | equipo | always | tema 10 |
| 12 | `estrategias-de-ramas` | equipo | always | tema 13 |
| 13 | `pull-requests` | equipo | often | tema 14 |
| 14 | `tags-y-versiones` | equipo | sometimes | tema 15 |
| 15 | `proyecto-un-cambio-de-la-rama-al-merge` | equipo | — | nueva (entrada de proyecto) |
| 16 | `cherry-pick-y-stash` | herramientas | often | tema 12 |
| 17 | `bisect-blame-y-log` | herramientas | often | tema 16 |
| 18 | `gitignore-y-secretos` | herramientas | often | tema 17 |
| 19 | `hooks-y-ci` | herramientas | sometimes | tema 18 |
| 20 | `repos-grandes` | herramientas | sometimes | tema 19 |
| 21 | `proyecto-kit-de-rescate` | herramientas | — | nueva (entrada de proyecto); sale de `RESCUES` |

Son los 19 temas del original, sin partir ni fundir. Cambia el orden de dos (el 10 y el 11 del original se intercambian; el 12 pasa al grupo Herramientas) para que los grupos queden seguidos.

### Títulos

| id | `title` (es) | `title` (en) | `short` (es) | `short` (en) |
|---|---|---|---|---|
| `tres-areas` | Las tres áreas: working directory, staging e historial | The three areas: working directory, staging and history | Las tres áreas | The three areas |
| `objetos-de-git` | Cómo guarda Git la información: blobs, trees, commits y hashes | How Git stores data: blobs, trees, commits and hashes | Blobs, trees y commits | Blobs, trees & commits |
| `ramas-y-head` | Qué es una rama: un puntero. HEAD y detached HEAD | What a branch is: a pointer. HEAD and detached HEAD | Ramas y HEAD | Branches & HEAD |
| `merge` | Merge: fast-forward y merge de tres vías | Merge: fast-forward and three-way merge | Merge | Merge |
| `rebase` | Rebase: qué hace y por qué reescribe la historia | Rebase: what it does and why it rewrites history | Rebase | Rebase |
| `merge-rebase-squash` | Merge, rebase o squash: cuándo usar cada uno | Merge, rebase or squash: when to use each | Merge, rebase o squash | Merge, rebase or squash |
| `conflictos` | Conflictos: por qué ocurren, cómo leerlos y cómo reducirlos | Conflicts: why they happen, how to read them and how to reduce them | Conflictos | Conflicts |
| `deshacer-cambios` | Deshacer cambios: restore, reset y revert | Undoing changes: restore, reset and revert | Deshacer cambios | Undoing changes |
| `reflog` | Reflog: recuperar commits perdidos | Reflog: recovering lost commits | Reflog | Reflog |
| `reescribir-historia` | Reescribir historia: commit --amend y rebase interactivo | Rewriting history: commit --amend and interactive rebase | Reescribir historia | Rewriting history |
| `remotos` | Remotos: fetch, pull, push y force | Remotes: fetch, pull, push and force | Remotos | Remotes |
| `estrategias-de-ramas` | Estrategias de ramas: Git Flow, GitHub Flow y trunk-based | Branching strategies: Git Flow, GitHub Flow and trunk-based | Estrategias de ramas | Branching strategies |
| `pull-requests` | Pull requests, Conventional Commits y ramas protegidas | Pull requests, Conventional Commits and protected branches | Pull requests | Pull requests |
| `tags-y-versiones` | Tags y versionado semántico | Tags and semantic versioning | Tags y versiones | Tags & versions |
| `proyecto-un-cambio-de-la-rama-al-merge` | Proyecto: un cambio de la tienda, de la rama al merge | Project: a change to the store, from branch to merge | — | — |
| `cherry-pick-y-stash` | cherry-pick y stash | cherry-pick and stash | — | — |
| `bisect-blame-y-log` | Depurar con Git: bisect, blame y log | Debugging with Git: bisect, blame and log | Bisect, blame y log | Bisect, blame & log |
| `gitignore-y-secretos` | .gitignore, archivos ya rastreados y secretos subidos por error | .gitignore, tracked files and secrets pushed by mistake | .gitignore y secretos | .gitignore & secrets |
| `hooks-y-ci` | Hooks e integración continua | Hooks and continuous integration | Hooks y CI | Hooks & CI |
| `repos-grandes` | Monorepo, submódulos y repositorios grandes | Monorepos, submodules and large repositories | Repositorios grandes | Large repositories |
| `proyecto-kit-de-rescate` | Proyecto: kit de rescate | Project: rescue kit | — | — |

Ningún título lleva comillas invertidas. El `summary` de cada pieza (una oración, sin HTML, 140 caracteres como máximo, también en inglés) lo escribe Opus con el tema terminado.

## 2. Conceptos y relaciones

Cada concepto tiene su hogar en el tema de su fila. `aliases` incluye siempre el nombre en el otro idioma. Si el texto final de un tema no llega a explicar uno de sus conceptos, Opus no lo declara y lo anota `[por ratificar]`. Antes de declarar un id, Opus comprueba que ningún tema ni concepto publicado lo usa ya; si choca, le añade el sufijo `-git` y lo anota. Fable comprobó el 2026-12-11 que ninguno de estos ids existe en `content/`; los parecidos que sí existen son `indice` (SQL), `commit-y-rollback` (SQL), `hashing-de-contrasenas`, `settings` y `versionado-de-api`.

| Tema | Concepto (id) | Nombre (es) | Nombre (en) | Otros alias |
|---|---|---|---|---|
| `tres-areas` | `working-directory` | working directory | working directory | directorio de trabajo, working tree |
| | `staging` | staging | staging area | index, área de preparación, git add |
| | `commit` | commit | commit | confirmación, git commit, commit atómico |
| `objetos-de-git` | `blob` | blob | blob | |
| | `tree` | tree | tree | árbol |
| | `hash-de-git` | hash de un objeto | object hash | SHA-1, SHA-256, direccionado por contenido, content-addressed |
| `ramas-y-head` | `rama` | rama | branch | git branch, git switch, puntero |
| | `head` | HEAD | HEAD | |
| | `detached-head` | detached HEAD | detached HEAD | HEAD separado |
| | `commit-huerfano` | commit huérfano | orphaned commit | commit inalcanzable, dangling commit |
| `merge` | `fast-forward` | fast-forward | fast-forward | avance rápido, --ff-only, --no-ff |
| | `merge-commit` | merge commit | merge commit | commit de merge, merge de tres vías, three-way merge |
| | `merge-base` | base común | merge base | merge-base, ancestro común |
| `rebase` | `historia-lineal` | historia lineal | linear history | |
| `merge-rebase-squash` | `squash-merge` | squash merge | squash merge | merge --squash, squash and merge |
| `conflictos` | `marcadores-de-conflicto` | marcadores de conflicto | conflict markers | zdiff3, diff3 |
| | `ours-y-theirs` | ours y theirs | ours and theirs | --ours, --theirs |
| | `conflicto-semantico` | conflicto semántico | semantic conflict | |
| | `rerere` | rerere | rerere | reuse recorded resolution |
| `deshacer-cambios` | `git-restore` | git restore | git restore | restore --staged, git checkout |
| | `git-reset` | git reset | git reset | --soft, --mixed, --hard |
| | `git-revert` | git revert | git revert | revertir |
| `reflog` | `orig-head` | ORIG_HEAD | ORIG_HEAD | |
| `reescribir-historia` | `amend` | commit --amend | commit --amend | enmendar |
| | `rebase-interactivo` | rebase interactivo | interactive rebase | rebase -i, reword, drop |
| | `fixup` | fixup | fixup | --fixup, --autosquash, squash |
| `remotos` | `remoto` | remoto | remote | origin, upstream, fork |
| | `fetch` | git fetch | git fetch | |
| | `pull` | git pull | git pull | pull --rebase |
| | `rama-de-seguimiento` | rama de seguimiento remoto | remote-tracking branch | origin/main, tracking, ahead, behind |
| | `force-with-lease` | push --force-with-lease | push --force-with-lease | force push, push --force, --force-if-includes |
| `estrategias-de-ramas` | `git-flow` | Git Flow | Git Flow | develop, release, hotfix |
| | `github-flow` | GitHub Flow | GitHub Flow | |
| | `trunk-based` | trunk-based development | trunk-based development | desarrollo basado en el tronco |
| | `feature-flag` | feature flag | feature flag | feature toggle, bandera de funcionalidad |
| `pull-requests` | `pull-request` | pull request | pull request | PR, merge request, revisión de código, code review |
| | `conventional-commits` | Conventional Commits | Conventional Commits | feat, fix, mensaje de commit |
| | `rama-protegida` | rama protegida | protected branch | branch protection, CODEOWNERS |
| `tags-y-versiones` | `tag` | tag | tag | etiqueta, tag anotado, annotated tag, tag ligero |
| | `semver` | versionado semántico | semantic versioning | SemVer, MAJOR.MINOR.PATCH |
| `cherry-pick-y-stash` | `cherry-pick` | cherry-pick | cherry-pick | backport |
| | `stash` | stash | stash | git stash, stash pop |
| `bisect-blame-y-log` | `bisect` | git bisect | git bisect | búsqueda binaria, bisect run |
| | `blame` | git blame | git blame | |
| | `pickaxe` | git log -S | git log -S | pickaxe, log -G, log -L |
| `gitignore-y-secretos` | `gitignore` | .gitignore | .gitignore | git rm --cached, check-ignore, archivo rastreado, tracked file |
| | `secreto-filtrado` | secreto filtrado | leaked secret | rotar la clave, git filter-repo |
| `hooks-y-ci` | `hook` | hook | hook | pre-commit, commit-msg, pre-push, --no-verify, core.hooksPath |
| | `integracion-continua` | integración continua | continuous integration | CI, pipeline |
| `repos-grandes` | `monorepo` | monorepo | monorepo | multirepo |
| | `submodulo` | submódulo | submodule | git submodule |
| | `git-lfs` | Git LFS | Git LFS | large file storage |
| | `clon-superficial` | clon superficial | shallow clone | --depth, partial clone, sparse-checkout |

No se declaran como concepto, porque su tema es su hogar y los enlaces apuntan al tema: merge, rebase, reflog y conflictos.

### Relaciones (`related`)

Además de los enlaces `[[id]]` del texto. Los ids en cursiva tienen su hogar en otra pista y solo se enlazan.

| Tema | `related` |
|---|---|
| `tres-areas` | `git-restore`, `gitignore`, `tree`, `conventional-commits` |
| `objetos-de-git` | `commit`, `rama`, `reescribir-historia`, `git-lfs` |
| `ramas-y-head` | `commit`, `reflog`, `tag`, `github-flow` |
| `merge` | `rama`, `rebase`, `conflictos`, `squash-merge` |
| `rebase` | `merge`, `hash-de-git`, `force-with-lease`, `rebase-interactivo`, `commit-huerfano` |
| `merge-rebase-squash` | `merge`, `rebase`, `pull-request`, `bisect` |
| `conflictos` | `merge-base`, `rebase`, `integracion-continua`, `pull-request` |
| `deshacer-cambios` | `staging`, `reflog`, `amend`, `rama-protegida` |
| `reflog` | `git-reset`, `commit-huerfano`, `detached-head`, `rebase` |
| `reescribir-historia` | `rebase`, `hash-de-git`, `force-with-lease`, `pull-request` |
| `remotos` | `rama`, `merge`, `rebase`, `rama-protegida` |
| `estrategias-de-ramas` | `rama`, `pull-request`, `tag`, `integracion-continua`, `cherry-pick` |
| `pull-requests` | `squash-merge`, `github-flow`, `semver`, `hook` |
| `tags-y-versiones` | `rama`, `hash-de-git`, `conventional-commits`, *`versionado-de-api`* |
| `cherry-pick-y-stash` | `commit`, `rama`, `git-flow`, `working-directory` |
| `bisect-blame-y-log` | `squash-merge`, `commit`, `conventional-commits` |
| `gitignore-y-secretos` | `staging`, `force-with-lease`, `hook`, *`settings`* |
| `hooks-y-ci` | `commit`, `conventional-commits`, `rama-protegida`, *`pytest`* |
| `repos-grandes` | `blob`, `remoto`, `integracion-continua` |

Opus quita de `related` lo que la compilación o las pruebas rechacen y añade los que el texto final justifique; lo anota.

## 3. El repositorio de ejemplo y sus dibujos

`design.md`, decisiones 2 y 3. La historia, sus estados con nombre, las personas y los archivos están en `openspec/proyecto-tienda.md`, "El repositorio de la tienda en la pista Git". Aquí, lo que las fichas usan de ella.

**Letras de los dibujos.** En los grafos dibujados cada commit es una letra, siempre la misma en toda la pista:

| Letra | Commit | Rama | Autor |
|---|---|---|---|
| A | `chore: estructura inicial de la tienda` | `main` | Carla |
| B | `feat(pedidos): calcular el total` | `main` | Carla |
| C | `feat(pedidos): crear_descuento` | `descuento` | Carla |
| D | `feat(pedidos): descuento desde 100000` | `descuento` | Carla |
| E | `feat(core): decorador registrar` | `main` | Diego |
| F | `refactor(pedidos): sumar sin crear la lista` | `main` | Diego (solo en los estados `conflicto` y `remoto`) |

Y las letras que nacen dentro de un tema: `M`, un merge commit; `C'` y `D'`, las copias de un rebase; `S`, el commit de un squash; `R`, un revert. Un commit que un tema crea y no es ninguno de esos lleva la letra siguiente libre (G, H…), y el tema dice en una frase qué commit es.

El grafo de partida de casi todos los temas, el estado `base`:

```text
      C---D   descuento
     /
A---B---E     main ← HEAD
```

**Estados de partida.** Cada ficha nombra el suyo: `base` (el de arriba), `conflicto` (el de arriba con F en `main`, que choca con D en `calcular_total`), `remoto` (`base` con un remoto `origin` y el clon de Diego) o `vacio` (una carpeta sin repositorio). Un tema puede preparar algo más antes de su primer paso (un archivo editado, un commit de Diego en el remoto): la preparación vive en el comprobador y el texto del paso la cuenta en una frase ("editaste dos archivos", "mientras tanto, Diego subió un commit").

**Qué es de la tienda y qué va aparte.** Todo lo que un tema hace dentro del repositorio de ejemplo con Git puro (crear una rama, un tag, un stash, un merge) es la tienda y no lleva marca. Llevan la marca ` {fuera}` los pasos que la tabla "Ejemplos fuera de la tienda en la pista Git" de `openspec/proyecto-tienda.md` lista, y solo esos.

## 4. Fichas de los temas

Formato de cada ficha: **Parte de** (el estado), **Pasos** (el recorrido de `code:example`; Opus puede fundir o partir pasos dentro del máximo de la guía), **Riesgoso y correcto** (`bad` y `good`), **Materia de entrevista que sigue** (todo lo de esta lista tiene que quedar explicado en el tema, en la sección que mejor le vaya), **En el equipo** (la sección `team`) y, si lo hay, **Aparte** (los pasos con ` {fuera}`). La analogía de cada tema parte de la del original, reescrita para que diga qué parte es qué.

**Reglas que valen para todas las fichas:**

- **Formato de un paso.** Una frase, el grafo dibujado si el paso cambia la historia (antes y después, en un bloque `text grafo` cada uno o los dos en uno si caben en 15 líneas), un bloque `bash` con los comandos y, debajo, un bloque `text` con la salida real. Detalle en `design.md`, decisión 5.
- **Menciones a otros temas de la pista.** Cuando una ficha nombra una idea que tiene su propio tema, el tema la nombra con una frase en palabras llanas que diga qué es y con su enlace, y nada más. Si ese tema es posterior y el paso no la muestra en un bloque, la frase dice que se explica más adelante en la pista (guía, regla 2). El vocabulario de `tres-areas` (working directory, staging, commit, repositorio) y el de `ramas-y-head` (rama, HEAD) se dan por sabidos en los temas siguientes.
- **El término en inglés.** Git se usa en inglés: los comandos, las salidas y las palabras que se dicen en una entrevista (commit, merge, staging, stash). El texto español usa el término en inglés cuando es el que se dice en el trabajo, y lo explica en palabras llanas la primera vez. Si usa una palabra española ("rama", "remoto", "etiqueta"), pone la inglesa entre paréntesis la primera vez, porque es la del comando: "una rama (*branch*)".
- **Rescates.** Siete temas del original traen un rescate ("Hice add de un archivo que no debía"). Va como un paso más del tema, el último numerado, con el título "Si te pasa: …" ("If it happens to you: …"), sin marca. La entrada `proyecto-kit-de-rescate` los reúne.
- **`bad` y `good`** son secuencias de comandos, cada una con su nota. Se ejecutan como los pasos, salvo que la ficha diga que van sin ejecutar. No repiten un paso.
- **`team`.** De 2 a 4 puntos, de una o dos frases cada uno: qué acordaría el equipo y por qué. Salen del campo `lead` del original. Lo que nombran de GitHub o de una herramienta se confirma en su documentación. Ninguno nombra Angular, Nx, Husky ni otra herramienta de JavaScript como si la tienda la usara: si el original da un ejemplo de frontend, se cambia por el de la tienda (`uv run pytest`, el `.env`) o se nombra la herramienta como ejemplo de otro ecosistema, en una frase.
- **Malentendidos.** La guía pide tres o cuatro. Donde el original trae uno o dos, los demás salen de su campo `problem` y de las notas de su par riesgoso y seguro, confirmados ejecutando.
- **Cuántos pasos.** Cinco numerados como máximo antes del rescate y del paso avanzado. Si un tema no cabe, Opus funde dos pasos vecinos y lo anota.
- **Sin paso "En el proyecto:".** Todos los pasos ocurren ya en el repositorio de la tienda (`design.md`, decisión 2).
- **Lo que no lleva `[por ratificar]`:** elegir entre dos opciones de un comando que la ficha deja abiertas, acortar una salida con una opción del comando (`-s`, `--oneline`, `--stat`), partir un paso en dos bloques por el máximo de 15 líneas, ajustar el enunciado de un ejercicio a los nombres del tema con la misma respuesta. Sí la lleva todo lo demás que el usuario verá y la ficha no cubre.

### Lo que Fable ejecutó

Con Git 2.54.0 (Apple Git-157), `LC_ALL=C`, autor y fechas fijos, el 2026-12-11, sobre la historia de ejemplo. Opus lo vuelve a obtener; los hashes cambian si cambia un solo byte de un archivo o de un mensaje.

| Qué | Resultado |
|---|---|
| Crear dos veces el mismo commit con el mismo autor, fecha, mensaje y contenido | El mismo hash las dos veces: las salidas son reproducibles |
| `git status -s` con un archivo editado y otro nuevo | ` M app/pedidos/service.py` y `?? borrador.txt` |
| Tras `git add` de los dos | `M  app/pedidos/service.py` y `A  borrador.txt` (la letra pasa a la columna izquierda) |
| Editar un archivo después de `git add` | `MM`: el staging guarda la versión del `add` y el disco tiene otra |
| `git restore --staged borrador.txt` | Vuelve a `??`; el archivo sigue en disco |
| `git restore archivo` cuando el cambio ya está en staging | No cambia nada: restaura desde el staging, no desde el último commit |
| `cat .git/HEAD` en `main` | `ref: refs/heads/main` |
| `cat .git/refs/heads/descuento` | El hash completo de D, 40 caracteres |
| `git cat-file -t HEAD` y `git cat-file -p 'HEAD^{tree}'` | `commit`; y una línea por entrada: `100644 blob … .gitignore`, `040000 tree … app` |
| `git hash-object .gitignore` | El mismo hash que muestra el tree para ese archivo |
| Dos archivos vacíos (`__init__.py`) | El mismo blob, `e69de29…`, en los dos |
| `git switch --detach HEAD~1`, un commit y `git switch main` | Aviso: `Warning: you are leaving 1 commit behind, not connected to any of your branches`, con el hash y la sugerencia `git branch <new-branch-name> <hash>` |
| `git merge descuento` en `base` | `Merge made by the 'ort' strategy.`; `git cat-file -p HEAD` muestra dos líneas `parent` |
| `git merge descuento` cuando `main` está en B | `Fast-forward`; ningún commit nuevo |
| `git rebase main` desde `descuento` en `base` | `Successfully rebased and updated refs/heads/descuento.`; C y D tienen hashes nuevos; el reflog guarda los pasos `rebase (start)`, `(pick)`, `(finish)` |
| La salida de `git rebase` | Lleva avisos de progreso (`Rebasing (1/2)`) separados por retornos de carro: el comprobador los normaliza |
| `git merge --squash descuento` y `git commit` | `Squash commit -- not updating HEAD`; el commit tiene un solo padre; `git branch -d descuento` falla con `error: the branch 'descuento' is not fully merged` |
| `git merge descuento` en `conflicto` | `CONFLICT (content): Merge conflict in app/pedidos/service.py`; `git status -s` muestra `UU` |
| Los marcadores con `merge.conflictStyle zdiff3` | Tres zonas: `<<<<<<< HEAD` (la línea de F), `||||||| b3c6970` (las dos líneas de B) y, tras `=======`, las cinco de D, hasta `>>>>>>> descuento` |
| `git rebase main` desde `descuento` en `conflicto` | Se detiene en D. La zona `<<<<<<< HEAD` es la de `main`, no la de tu rama: en un rebase los lados se invierten |
| `git reset --soft HEAD~1` | La rama retrocede; `git status -s` muestra el cambio en staging |
| `git reset HEAD~1` | `Unstaged changes after reset:`; el cambio queda en disco, sin staging |
| `git reset --hard HEAD~1` | `HEAD is now at …`; nada en `git status -s`; el commit ya no sale en `git log --all` |
| `git reflog` después y `git reset --hard 'HEAD@{1}'` | El reflog muestra `reset: moving to HEAD~1`; el segundo comando devuelve la rama al commit perdido |
| `git revert --no-edit HEAD` | Un commit nuevo, `Revert "…"`; el original sigue en el log |
| `git reset --keep HEAD~1` con cambios sin commit en ese archivo | `error: Entry 'app/pedidos/service.py' not uptodate. Cannot merge.` y no mueve nada |
| `git commit --amend -m …` | Un hash distinto para el último commit |
| `git push` cuando el remoto tiene un commit que no tienes | `! [rejected] main -> main (fetch first)` |
| `git fetch` y `git status -sb` | `## main...origin/main [ahead 1, behind 1]`; `main` no se movió |
| `git pull --rebase` y `git push` | Tu commit queda encima del de Diego, con hash nuevo, y el push entra |
| `git push --force-with-lease` tras un `--amend`, cuando Diego subió algo que no has traído | `! [rejected] main -> main (stale info)` |
| Un remoto creado con `git init --bare` sin `-b main` | Su `HEAD` apunta a `master` y un clon avisa `remote HEAD refers to nonexistent ref`: el remoto del comprobador se crea con `-b main` |
| `git tag v1.0.0` y `git tag -a v1.1.0 -m …`; `git cat-file -t` de cada uno | `commit` el ligero, `tag` el anotado |
| `git push origin main` con tags locales; después `git ls-remote --tags origin` | El push no sube los tags: la lista sale vacía hasta `git push origin v1.1.0` |
| `git stash push -u -m "…"`, `git stash list`, `git stash pop` | `Saved working directory and index state On main: …`; el directorio queda limpio; `pop` devuelve los cambios y termina con `Dropped refs/stash@{0}` |
| `git cherry-pick -x` de un commit que toca líneas que la rama cambió | Se detiene con `CONFLICT`, como un merge |
| `git log -S "crear_descuento" --oneline --all` | Los dos commits que cambiaron cuántas veces aparece ese texto: C y D |
| `git blame -L 1,3 app/core/registro.py` | Una línea por línea de código, con el hash, `Diego` y la fecha |
| `git check-ignore -v .env` | `.gitignore:2:.env	.env`: el archivo, la línea y la regla que lo ignora |
| Un `.env` ya rastreado y listado en `.gitignore`, tras editarlo | `git status -s` lo muestra modificado: `.gitignore` no afecta a lo ya rastreado. `git rm --cached .env` responde `rm '.env'` y el archivo sigue en disco |
| Un script `.githooks/pre-commit` que sale con 1 si `.env` está en staging, con `core.hooksPath .githooks` | El commit no se crea y se ve el mensaje del script; con `--no-verify`, se crea |
| `git bisect start`, `bad`, `good <A>` | `Bisecting: 2 revisions left to test after this (roughly 2 steps)` |

### Fuentes de lo que no se ejecuta

- **Git.** `https://git-scm.com/docs` (la página de cada comando y `gitglossary`) y el libro Pro Git, `https://git-scm.com/book/en/v2`, para: desde qué versión existen `switch` y `restore`, los plazos del reflog (`gc.reflogExpire`, `gc.reflogExpireUnreachable`), SHA-256, los packfiles, `zdiff3`, `rerere`, `--force-if-includes`, `push.autoSetupRemote`, `fetch.prune`, los clones parciales y `sparse-checkout`.
- **GitHub.** `https://docs.github.com`: pull requests, métodos de merge, ramas protegidas, `CODEOWNERS`, la cola de merge, el escaneo de secretos y la protección de push, quitar datos sensibles de un repositorio, GitHub Flow y la CLI `gh`.
- **Conventional Commits y SemVer.** `https://www.conventionalcommits.org` y `https://semver.org`.
- **Git Flow.** El artículo de Vincent Driessen, `https://nvie.com/posts/a-successful-git-branching-model/`, con su nota de 2020: se cita solo si Opus la lee ahí. **Trunk-based:** `https://trunkbaseddevelopment.com` y lo que digan los informes DORA (`https://dora.dev`), solo si Opus lo lee ahí; si no lo encuentra, el tema va sin ese dato y no es motivo para detenerse.
- **Herramientas de terceros** (`git-filter-repo`, Git LFS, gitleaks, pre-commit, Husky, Lefthook, commitlint, semantic-release): su documentación oficial. Se nombran en una frase; ninguna se instala.

### `tres-areas` (piloto)

- **Parte de.** `base`, en `main`, con dos archivos editados por la preparación: `app/pedidos/service.py` (gana el `import` de `registrar` y la línea `@registrar` sobre `calcular_total`, como en el tema publicado `decoradores`) y `.gitignore` (gana la línea `__pycache__/`).
- **Pasos.** (1) Git ve tres lugares: el working directory (tus archivos), el staging (lo que irá en el próximo commit) y el repositorio (los commits). `git status -s` muestra los dos archivos editados, con la letra en la columna derecha. (2) `git add` copia un archivo al staging: tras `git add app/pedidos/service.py`, su letra pasa a la columna izquierda y la del otro no. (3) Qué compara cada `diff`: `git diff --stat` (disco frente a staging) muestra `.gitignore`; `git diff --staged --stat` (staging frente al último commit) muestra `service.py`. (4) `git commit` convierte el staging en un commit: la salida real del commit y un `git status -s` donde `.gitignore` sigue pendiente. (5) `git add` copia el contenido de ese momento: se añade `.gitignore`, se vuelve a editar y aparece `MM`. (6) Si te pasa: hice add de un archivo que no debía; `git restore --staged`. (Avanzado) `git add -p` elige trozos de un archivo; una frase y el comando, `bash sin-ejecutar`, salvo que Opus lo ejecute con respuestas preparadas y quepa.
- **Riesgoso y correcto.** `git add .` y `git commit -m "cambios"` (entra todo lo que haya, mezclado y con un mensaje que no dice nada) frente a `git status -s`, `git add` del archivo, `git diff --staged --stat` y un commit con mensaje que describe un solo cambio. Se ejecutan los dos, cada uno desde la misma preparación.
- **Materia de entrevista que sigue.** Las tres áreas y qué hace cada comando: `git add` copia del working directory al staging y `git commit` convierte el staging en un commit y avanza la rama. El staging existe para decidir exactamente qué entra en cada commit: commits atómicos, un commit por cambio lógico, que se revisan y se revierten solos. `git add` copia el contenido actual: si editas después, el commit lleva la versión del `add`. `git diff` frente a `git diff --staged`. El staging es una foto completa de lo que tendrá el próximo commit, no una lista de archivos modificados. `git restore --staged` saca un archivo del staging y conserva el disco. `git add -p`.
- **En el equipo.** Un commit por cambio lógico, revisado con `git diff --staged` antes de confirmar. Enseñar `git add -p` a quien llega. Un hook que bloquee archivos sensibles aunque alguien haga `git add .`, en una frase y con enlace a `[[hook]]`, que se explica más adelante en la pista.
- **Nota.** El tema dice en una frase, al empezar el paso 1, que los ejemplos de la pista usan una copia reducida del repositorio de la tienda, con pocos archivos, y que quien teclea eres tú, como Carla.

### `objetos-de-git`

- **Parte de.** `base`, en `main`.
- **Pasos.** (1) Un commit es un objeto con nombre propio: `git cat-file -t HEAD` y `git cat-file -p HEAD` (tree, parent, autor, mensaje). (2) El tree es una carpeta: `git cat-file -p 'HEAD^{tree}'` lista blobs y otros trees. (3) El blob es el contenido de un archivo, sin nombre: `git cat-file -p` del blob de `.gitignore`. (4) El nombre de cada objeto es el hash de su contenido: `git hash-object .gitignore` da el mismo hash que el tree; y los dos `__init__.py` vacíos son un solo blob. (5) Lo que no cambió se reutiliza: los trees de B y de E comparten el tree de `app/pedidos`, que ninguno de los dos commits tocó; se ve comparando una línea de `git cat-file -p` de cada uno.
- **Riesgoso y correcto.** No lleva: el original no los trae y el tema es descriptivo.
- **Materia de entrevista que sigue.** Git es un almacén de objetos direccionado por contenido: cuatro tipos, blob, tree, commit y tag anotado. Un commit es una foto completa, no un diff: apunta a un tree con todo el proyecto, y los diffs se calculan al comparar dos fotos. Los archivos que no cambian no se duplican. El hash de un commit incluye el de su padre: tocar un commit antiguo cambia el hash de todos los siguientes, y eso es reescribir historia (enlace a `[[reescribir-historia]]`, más adelante). Integridad: un byte corrupto cambia el hash. Los packfiles guardan diferencias entre objetos parecidos, como compresión; el modelo sigue siendo de fotos. El commit no sabe de ramas. Git no guarda los renombres: los detecta al comparar. SHA-1, y SHA-256 como opción: solo lo que diga la documentación.
- **En el equipo.** Explicar este modelo a quien llega cambia cómo entiende el rebase y el force push: un hash nuevo es, para los demás, un commit distinto. Los binarios pesados salen caros, porque cada versión es un blob entero que todos descargan; enlace a `[[git-lfs]]`.

### `ramas-y-head`

- **Parte de.** `base`, en `main`.
- **Pasos.** (1) Una rama es un archivo con un hash: `cat .git/refs/heads/descuento` y `git rev-parse --short descuento`. (2) HEAD dice dónde estás: `cat .git/HEAD`. (3) Crear una rama no copia nada, y al hacer commit avanza la rama en la que estás: `git switch -c registro-en-total`, un commit, y el grafo antes y después. (4) Detached HEAD: `git switch --detach HEAD~1` deja HEAD apuntando a un commit, sin rama; sirve para mirar. (5) Renombrar y borrar: `git branch -m`, `git branch -d` y `git branch -D`. (6) Si te pasa: hice commits en detached HEAD y me cambié de rama; el aviso real de Git y `git branch rescate <hash>`.
- **Riesgoso y correcto.** Hacer commits en detached HEAD y cambiar de rama (quedan sin ningún puntero) frente a darles una rama con `git switch -c` antes de irse.
- **Materia de entrevista que sigue.** Una rama es un puntero móvil a un commit; crearla es instantáneo. HEAD apunta normalmente a una rama, y por eso esa rama avanza al hacer commit. `HEAD~1` es el primer padre de HEAD; `HEAD^2`, el segundo padre de un merge (una frase, con enlace a `[[merge-commit]]`, más adelante). Detached HEAD es un estado normal para inspeccionar; el riesgo es hacer commits e irse. Borrar una rama borra el puntero, no los commits; si no estaban integrados quedan huérfanos y se recuperan un tiempo con el reflog (enlace a `[[reflog]]`, más adelante). `git switch -c` equivale al antiguo `git checkout -b`.
- **En el equipo.** Nombres de rama con un tipo y un asunto (`feat/…`, `fix/…`), para filtrar y automatizar. Ramas de vida corta: una rama que vive muchos días acumula diferencias y conflictos. Borrar la rama al integrarla; `fetch.prune` se confirma antes de nombrarlo.

### `merge` (piloto)

- **Parte de.** `base`, en `main`.
- **Pasos.** (1) Dos ramas que se separaron: el grafo de partida dibujado, `git log --oneline --graph --all` con su salida, y la base común con `git merge-base main descuento` (es B). (2) El merge de tres vías: `git merge --no-edit descuento`; Git compara B con las dos puntas, combina y crea un commit nuevo, M. El grafo de después. (3) M tiene dos padres: `git log --oneline --graph`, donde se ven las dos líneas que se juntan. (4) Fast-forward: una rama nueva desde `main`, un commit en ella y `git merge`: como `main` no avanzó, Git solo mueve el puntero y no crea commit; la salida dice `Fast-forward`. (5) Elegir: `--no-ff` crea el merge commit aunque pudiera ser fast-forward, y `--ff-only` falla si no puede serlo; se muestra el error real de `--ff-only` sobre dos ramas separadas (en una copia del estado `base`, que la preparación deja lista, o volviendo atrás con un comando que el tema no tiene que explicar: lo decide Opus y lo anota).
- **Lo que el tema nombra de temas que aún no existen.** Rama y HEAD (`ramas-y-head`, anterior en la pista pero escrito después): una frase cada uno y el enlace pendiente. Conflicto: una frase que dice qué es y que tiene su tema más adelante. Los enlaces pendientes se listan en `decisiones.md`.
- **Riesgoso y correcto.** Integrar una rama sin mirar qué trae frente a mirar antes: `git log --oneline main..descuento` (los commits que entran) y `git diff --stat main...descuento` (lo que cambian). La nota de `good` dice qué muestra cada uno, sin entrar en la diferencia entre dos y tres puntos, que vive en `pull-requests`.
- **Materia de entrevista que sigue.** Si la rama actual es ancestro de la otra, fast-forward: solo se mueve el puntero. Si se separaron, merge de tres vías: la base común y las dos puntas, y un merge commit con dos padres. Por qué tres versiones: si una línea cambió solo en un lado respecto a la base, gana ese lado sin preguntar; solo hay conflicto si los dos lados cambiaron la misma zona. El merge no reescribe nada: es seguro en ramas compartidas; su costo es una historia con más bifurcaciones. `--no-ff` conserva la evidencia de que hubo una rama; `--ff-only` evita merges accidentales; `git merge --abort`. `git log --first-parent` lee `main` como una lista de integraciones. El merge commit no es un commit vacío: tiene su propio tree. El fast-forward no pierde commits: pierde la evidencia de que hubo una rama.
- **En el equipo.** Decidir cómo entran los cambios a `main` (merge commit, squash o rebase) y permitir solo ese método en el repositorio; enlace a `[[merge-rebase-squash]]`, más adelante. Evitar los merge commits accidentales al traer cambios del remoto: se explica en `[[remotos]]`, más adelante.

### `rebase`

- **Parte de.** `base`, en `descuento`.
- **Pasos.** (1) Qué hace: `git rebase main` toma los commits de tu rama que `main` no tiene y los vuelve a aplicar, uno a uno, sobre la punta de `main`. Grafo antes y después, con C' y D'. (2) Son commits nuevos: `git log --oneline --graph --all` muestra hashes distintos de los de C y D; el contenido es el mismo y el padre cambió. (3) Los originales no se borraron: `git reflog` los muestra; ninguna rama apunta ya a ellos. (4) Con la rama al día, integrarla es un fast-forward: `git switch main` y `git merge --ff-only descuento`. (5) La regla de oro: no se hace rebase de commits que otra persona ya tiene. Se cuenta en prosa, con el grafo de lo que ve la otra persona (los originales y las copias), y la frase de que para publicar una rama ya subida tras un rebase hace falta forzar el push, que se explica en `[[remotos]]`. (6) Si te pasa: el rebase quedó a medias; en una copia del estado `conflicto`, `git rebase main` se detiene, `git status` dice en qué commit va, y `git rebase --abort` devuelve todo a como estaba. Resolver el conflicto se ve en `[[conflictos]]`.
- **Riesgoso y correcto.** `git switch main` y `git rebase descuento` seguidos de un push forzado (reescribe la rama de todos) frente a rebase solo de la rama propia. Sin ejecutar el push; la nota dice qué pasaría.
- **Materia de entrevista que sigue.** Rebase reaplica; como cambia el padre, cada commit es nuevo y tiene otro hash: por eso reescribe la historia. Deja historia lineal y obliga a resolver los conflictos en tu rama, antes de integrar. El precio: si alguien ya tenía los originales, aparecen duplicados o alguien fuerza un push y borra trabajo ajeno. Rebase no mueve los commits, los copia. No evita conflictos: pueden aparecer una vez por cada commit reaplicado. No es peligroso siempre: solo sobre historia que otros ya tienen. `--continue`, `--skip` y `--abort`. Si ya terminó y quedó mal: `git reset --hard ORIG_HEAD` o el reflog de la rama, en una frase con enlace a `[[reflog]]`.
- **En el equipo.** "Rebase de tu rama cuanto quieras; nunca de `main` ni de una rama que comparten varias personas." Push forzado solo con `--force-with-lease` y `main` protegida. `rerere`, en una frase con enlace a `[[rerere]]`.

### `merge-rebase-squash`

- **Entender.** `definition` lleva una lista de tres puntos, uno por forma de integrar, con una frase cada uno: qué historia deja y qué cuesta (regla de la guía para un tema que reúne tres ideas o más).
- **Parte de.** `base`, tres veces: cada paso empieza desde el mismo grafo, y el tema lo dice.
- **Pasos.** (1) El mismo punto de partida, dibujado. (2) Merge commit: `git merge --no-ff --no-edit descuento`; el grafo y `git log --oneline --graph`. (3) Rebase y fast-forward: los dos comandos de `rebase`; historia lineal con todos los commits. (4) Squash: `git merge --squash descuento` y `git commit`; un solo commit nuevo, S, con todo el cambio. (5) Después del squash, Git no ve la rama como integrada: `git branch -d descuento` falla con el error real, y hace falta `-D`. (6) Cuál elegir, como lista: qué historia queda en `main`, si reescribe, cómo se revierte la integración entera, qué le queda a `bisect` y el riesgo de cada una (la tabla del original, que el lector no admite como tabla).
- **Riesgoso y correcto.** Seguir haciendo commits en la rama después de un squash y abrir otra integración desde ella (vuelve a traer los commits viejos y choca con su propio código) frente a borrar la rama y partir de `main`. Opus lo ejecuta si el choque se reproduce en la historia de ejemplo; si no, va sin ejecutar y lo anota.
- **Materia de entrevista que sigue.** Las tres integran el mismo código y dejan historias distintas. Merge conserva todos los commits y añade uno de unión; no reescribe. Rebase y fast-forward dejan historia lineal con todos los commits, reescribiendo la rama. Squash deja un commit por integración: `main` muy limpio y revertir es un solo `git revert`, pero se pierde detalle para `bisect` y `blame`, y la rama hay que borrarla. Revertir un merge commit pide `git revert -m 1` (una frase; el detalle, en `deshacer-cambios`). Lineal no significa correcta. Una política defendible: squash para los pull requests, rebase local para tener la rama al día y merge commit para ramas de larga vida.
- **En el equipo.** Elegir un método, configurarlo en el repositorio y documentarlo: lo que importa es la consistencia. La tienda integra con squash (`openspec/proyecto-tienda.md`), y el tema lo dice.

### `conflictos`

- **Parte de.** `conflicto`, en `main`, con `merge.conflictStyle zdiff3` puesto por un paso del tema.
- **Pasos.** (1) Por qué ocurre: Diego cambió en `main` la línea que suma (F) y tú cambiaste esa misma zona en `descuento` (D). El grafo y `git merge descuento` con su salida real; `git status -s` muestra `UU`. (2) Leer los marcadores: el trozo del archivo con las tres zonas, tu lado (`HEAD`), la base y el otro lado. Como el bloque real pasa de 38 caracteres de ancho, se muestra tal cual, con desplazamiento, y la frase dice qué es cada zona. (3) Resolver es reconstruir la intención de cada lado: Diego dejó de crear la lista; tú guardaste la suma para compararla con el mínimo. El resultado combina las dos cosas y es el `calcular_total` publicado en `proyecto-total-del-pedido`. Se muestra el trozo resuelto, `git add` y `git commit --no-edit`. (4) Un lado entero: `git checkout --ours` y `--theirs`, y cuándo es un error usarlos. (5) En un rebase los lados se invierten: en una copia del estado, `git rebase main` desde `descuento`; la zona `HEAD` es ahora la de `main`. (6) Los que Git no ve: un conflicto semántico se integra sin aviso y rompe el programa; solo lo atrapan las pruebas. En prosa, con el ejemplo de una función renombrada en un lado y llamada con el nombre viejo en el otro.
- **Riesgoso y correcto.** `git checkout --theirs .` y commit sin leer (borra en silencio lo del otro lado) frente a leer con la base a la vista, combinar, ejecutar las pruebas (`uv run pytest`, sin ejecutar aquí) y cerrar el merge.
- **Materia de entrevista que sigue.** Hay conflicto cuando las dos ramas cambiaron la misma zona respecto a la base común, o una borró o renombró lo que la otra modificó. Git no adivina la intención: se detiene y marca. Los marcadores y `zdiff3`, que enseña también la base. `--ours` y `--theirs`, y su inversión en un rebase. `git merge --abort`. Los conflictos semánticos. Cómo reducirlos: integraciones pequeñas y frecuentes, traer `main` a tu rama a diario, los formateos masivos en un commit aparte y acordado, evitar los archivos que todos editan, y `rerere`, que recuerda cómo resolviste un conflicto y lo reaplica (confirmado en la documentación; una frase, sin ejemplo).
- **En el equipo.** `zdiff3` y `rerere` en la guía de puesta en marcha. Quien abre el pull request resuelve los conflictos en su rama. Un archivo `CODEOWNERS` para que el conflicto lo revise quien conoce la zona (confirmado en la documentación de GitHub).

### `deshacer-cambios`

- **Entender.** `definition` lleva una lista de tres puntos, uno por comando (`restore`, `reset`, `revert`), con una frase cada uno: sobre qué trabaja y si toca la historia.
- **Parte de.** `base`, en `descuento`, con un archivo editado por la preparación.
- **Pasos.** (1) `git restore` trabaja sobre archivos: descarta un cambio del disco (y avisa en la frase de que eso no se recupera) o, con `--staged`, lo saca del staging. (2) `git reset` mueve la rama: con `--soft`, solo la rama, y el cambio del commit queda en staging. (3) Sin opción (`--mixed`), también vacía el staging: el cambio queda en disco. (4) Con `--hard`, también el disco: el cambio desaparece de la vista y el commit queda huérfano; el grafo de antes y de después. (5) `git revert` no mueve nada hacia atrás: crea un commit nuevo, R, que deshace otro; el grafo. (6) Si te pasa: hice commit en la rama equivocada; una rama nueva en ese commit y `git reset --keep HEAD~1` en la que no tocaba. (Avanzado) Revertir un merge commit: `git revert -m 1`.
- **Riesgoso y correcto.** En una rama compartida, `git reset --hard HEAD~1` y push forzado (sin ejecutar el push) frente a `git revert` y un push normal.
- **Materia de entrevista que sigue.** La regla: ¿el commit ya está en una rama compartida? Sí, `revert`; no, `reset` o `amend`. Los tres modos de `reset` y qué toca cada uno (rama; rama y staging; rama, staging y disco). `revert` añade un commit; el original sigue en la historia. Lo único que Git no recupera es lo que nunca entró en un commit ni en el staging: `reset --hard` y `restore` sobre cambios sin commit son las formas reales de perder trabajo. `reset --hard` no borra commits para siempre: quedan huérfanos y el reflog los guarda un tiempo. `checkout` es el comando antiguo que hacía de todo, y se repartió en `switch` y `restore` (la versión se confirma). `git checkout .` descarta sin preguntar. `reset --keep` aborta si fuera a pisar cambios sin commit. La comparación del original va como lista, no como tabla.
- **En el equipo.** `main` protegida contra el push forzado, para que lo publicado se deshaga con `revert`. Enseñar la regla "¿publicado? revert; ¿local? reset". Preferir `reset --keep` a `--hard` para mover ramas.

### `reflog`

- **Parte de.** `base`, en `descuento`.
- **Pasos.** (1) El accidente: `git reset --hard HEAD~1` y D desaparece de `git log`. Grafo. (2) Git apuntó cada movimiento de HEAD: `git reflog` con su salida real. (3) Volver: `git reset --hard 'HEAD@{1}'`, o `git branch rescate <hash>` para no mover nada. (4) El reflog de una rama y `ORIG_HEAD`: `git reflog show descuento`; `ORIG_HEAD` guarda dónde estaba la rama antes del último reset, merge o rebase. (5) Sus límites, en prosa: es local, caduca y no guarda lo que nunca se confirmó. (6) Si te pasa: borré una rama sin integrar; la salida real de `git branch -D` trae el hash, y con él se vuelve a crear.
- **Riesgoso y correcto.** No lleva: el original no los trae.
- **Materia de entrevista que sigue.** El reflog es un registro local de cada posición por la que pasaron HEAD y cada rama: commits, resets, rebases, cambios de rama y merges. Un commit "perdido" sigue en el almacén de objetos hasta que la limpieza de Git lo borre. Los plazos por defecto (90 días para las entradas alcanzables y 30 para las que no, según el original) se confirman en la documentación antes de escribirlos. No se sube al remoto, y un clon nuevo empieza con el suyo vacío. No guarda cambios sin commit; si llegaste a hacer `git add`, el blob existe y `git fsck --lost-found` puede encontrarlo (una frase, confirmada). "Antes de entrar en pánico o borrar el repositorio, `git reflog`."
- **En el equipo.** Ese mensaje, dicho a quien llega. Antes de una operación arriesgada, una rama de respaldo: cuesta un segundo. El reflog no está en GitHub: es de cada clon.
- **Malentendidos.** El original trae dos; el tercero sale de sus límites ("el reflog lo guarda todo": no guarda lo que nunca se confirmó).

### `reescribir-historia`

- **Parte de.** `base`, en `descuento`, con dos commits más que añade la preparación: uno con mensaje `wip` y otro que deja una línea de depuración (`print`), para tener qué limpiar.
- **Pasos.** (1) `git commit --amend` reemplaza el último commit: cambiar el mensaje, y el hash cambia. (2) Añadir al último commit algo que olvidaste: `git add` y `git commit --amend --no-edit`. (3) `git rebase -i` abre una lista de tus commits: se muestra la lista como la presenta Git, en un bloque de texto, y qué significa `pick`. (4) Limpiar: `fixup` junta el `wip` con su commit, `reword` cambia un mensaje y `drop` quita el de depuración; la lista editada y `git log --oneline` de antes y de después. Opus lo ejecuta con un editor preparado por el comprobador. (5) Durante una revisión: `git commit --fixup=<hash>` y, al final, `git rebase -i --autosquash`. (6) Si te pasa: quité con `drop` algo que necesitaba; `git reflog` y volver, con enlace a `[[reflog]]`.
- **Riesgoso y correcto.** `--amend` sobre un commit que otra persona ya trajo, seguido de un push forzado, frente a commits `fixup` nuevos durante la revisión y juntarlos al final, cuando nadie más trabaja en la rama. Sin ejecutar los push.
- **Materia de entrevista que sigue.** `amend` no edita el commit: crea otro con otro hash y deja huérfano el anterior. Las órdenes del rebase interactivo: `pick`, `reword`, `edit`, `squash`, `fixup`, `drop` y reordenar líneas. `squash` deja combinar los mensajes; `fixup` descarta el del commit que se junta. Todo esto reescribe: cada commit tocado y los posteriores cambian de hash; se hace antes de pedir revisión y en la rama propia, nunca en historia compartida. Por qué: commits como "wip" o "ahora sí" son difíciles de revisar y casi inútiles para `bisect` y `blame`.
- **En el equipo.** "Limpia tu historia antes de pedir revisión", si el equipo no integra con squash; la tienda integra con squash, y el tema lo dice. Durante la revisión, solo commits `fixup` nuevos: quien revisa no relee todo tras cada push forzado.

### `remotos`

- **Parte de.** `remoto`, en `main`: tu repositorio y el clon de Diego comparten el remoto `origin`.
- **Pasos.** (1) Un remoto es otro repositorio con nombre: `git remote -v`; y `origin/main` es tu copia de cómo estaba `main` allí la última vez que miraste: `git branch -vv`. La frase dice que aquí el remoto es una carpeta de tu máquina y que en un equipo sería una dirección de GitHub, con los mismos comandos. (2) `git fetch` trae lo nuevo sin tocar tus ramas: Diego subió F; tras el fetch, `git status -sb` y `git log --oneline main..origin/main`. Grafo antes y después. (3) `git pull` es fetch más integrar: con `--rebase`, tu commit local queda encima de lo que llegó. (4) `git push` y por qué a veces se rechaza: el error real cuando el remoto tiene algo que tú no. `git push -u` enlaza la rama local con la remota. (5) Forzar con red: tras reescribir un commit ya subido, `git push` se rechaza; `--force` pisaría lo que haya en el remoto; `--force-with-lease` solo fuerza si el remoto sigue donde lo viste, y se muestra su rechazo real cuando Diego subió algo entre tanto. (6) Si te pasa: un push forzado borró commits de un compañero; quien aún los tiene en su clon los vuelve a subir. En prosa y con los comandos sin ejecutar, salvo que Opus lo reproduzca entero.
- **Riesgoso y correcto.** `git push --force` tras un rebase frente a `git push --force-with-lease`. `--force-if-includes` se nombra en la nota de `good` solo si Opus confirma en la documentación qué añade.
- **Materia de entrevista que sigue.** `fetch` descarga y actualiza las ramas de seguimiento (`origin/main`) sin tocar tu trabajo; `pull` es `fetch` más merge, o más rebase si se configura. `origin/main` no es el remoto en vivo: es una copia local del último fetch. `git branch -a` muestra lo de tu último fetch; `git ls-remote` consulta el servidor. `origin` es por convención tu remoto principal y `upstream`, en un flujo de forks, el repositorio original; "upstream" nombra también la rama remota que sigue tu rama local. `ahead` y `behind`. Un `git pull` con merge en una rama que se separó crea un merge commit sin valor: se evita con `pull.rebase true` o `pull.ff only` (los nombres se confirman). `--force` frente a `--force-with-lease`. Primero fetch y mirar qué llega.
- **En el equipo.** `main` protegida: sin push forzado y sin push directo. Nunca `--force` a secas: un alias para `--force-with-lease`. `fetch.prune` y `push.autoSetupRemote`, solo si se confirman.
- **Aparte.** `upstream` y los forks se cuentan en prosa: la tienda no trabaja con forks.

### `estrategias-de-ramas`

- **Entender.** `definition` lleva una lista de tres puntos, uno por estrategia, con una frase cada uno: qué ramas tiene y cada cuánto se integra.
- **Parte de.** `remoto`, en `main`.
- **Pasos.** (1) Qué decide una estrategia: qué ramas existen, cuánto viven y cómo llega el código a producción. (2) GitHub Flow, que es como trabaja la tienda: `main` siempre lista para desplegar, una rama corta, push, pull request e integrar. Los comandos de punta a punta sobre el repositorio de ejemplo, hasta el push de la rama; abrir el pull request es de GitHub y va en una frase, con enlace a `[[pull-requests]]`. (3) En otro equipo: Git Flow, con `develop`, `release/…` y `hotfix/…` ` {fuera}`. El recorrido de un cambio, dibujado. (4) En otro equipo: trunk-based development ` {fuera}`. Se integra a `main` al menos una vez al día; lo incompleto va apagado tras un feature flag, que el paso explica en una frase. (5) Cómo se elige, como lista: cada cuánto se despliega, cuántas versiones hay que mantener a la vez y qué tan fiable es la verificación automática.
- **Riesgoso y correcto.** Sin bloques de comandos ejecutados: copiar Git Flow en una aplicación web que despliega a diario (ramas de semanas, releases que nadie necesita) frente a elegir por la frecuencia de despliegue. Van como bloques `text`, con su nota.
- **Materia de entrevista que sigue.** Las tres estrategias, con para qué sirve cada una: Git Flow, releases programados y varias versiones con soporte (aplicaciones móviles, software instalable); GitHub Flow, aplicaciones web con despliegue continuo; trunk-based, equipos con verificación automática muy fiable y feature flags. La comparación del original (ritmo de release, vida de las ramas, requisitos, dolor típico) como lista. La nota de 2020 del autor de Git Flow y lo que dicen los informes DORA, solo si se leen en su fuente. Trunk-based no significa integrar sin revisión. Los feature flags no son solo para experimentos: separan desplegar de publicar. Git Flow no es "el estándar profesional".
- **En el equipo.** Las tres preguntas del paso 5, como forma de decidirlo. Revisar la política cada cierto tiempo. Para un equipo web pequeño, GitHub Flow con ramas de pocos días.
- **Aparte.** Los pasos 3 y 4. La frase de cada uno dice qué hace la tienda: una sola rama permanente, `main`, y ramas cortas.

### `pull-requests`

- **Entender.** `definition` lleva una lista de tres puntos, uno por idea (pull request, Conventional Commits, rama protegida).
- **Parte de.** `remoto`, en una rama corta con dos commits que añade la preparación y ya subida.
- **Pasos.** (1) Un pull request es una propuesta para integrar una rama, con revisión de otra persona y verificación automática antes del merge. No es de Git: es de la plataforma (GitHub; en GitLab se llama merge request). En prosa; `gh pr create` como `bash sin-ejecutar`. (2) Qué entra en el pull request: `git log --oneline main..rama` y `git diff --stat main...rama`; la diferencia entre dos puntos y tres puntos, con su salida real. (3) Conventional Commits: `tipo(ámbito): descripción`; los mensajes de la historia de ejemplo ya lo siguen, y se leen con `git log --oneline`. Los tipos más usados, como lista, y `!` para un cambio incompatible. (4) Ramas protegidas: lo que la plataforma puede exigir antes de integrar en `main`, como lista. En prosa.
- **Riesgoso y correcto.** Un pull request enorme aprobado con un "LGTM" frente a tres pequeños y encadenados. Bloques `text`, con su nota; los números del original se adaptan a la tienda sin inventar archivos.
- **Materia de entrevista que sigue.** Un buen pull request es pequeño, tiene un propósito y llega con pruebas y verificación en verde. Conventional Commits hace la historia legible y permite generar el registro de cambios y la versión: `fix` sube el parche, `feat` la menor y un cambio incompatible la mayor (enlace a `[[semver]]`, más adelante). Ramas protegidas: integrar solo por pull request, con aprobaciones, verificación obligatoria, sin push forzado ni borrado, y descartar aprobaciones cuando llegan commits nuevos; `CODEOWNERS` y la cola de merge, confirmados en GitHub. Más aprobaciones no es más calidad. El pull request no es solo para encontrar errores: comparte contexto.
- **En el equipo.** Una plantilla de pull request (qué cambia, por qué, cómo probarlo). Una meta de tamaño y un plazo de respuesta para la revisión. Validar el formato del mensaje con un hook y en la verificación automática, con enlace a `[[hook]]`, más adelante. Rotar a quien revisa.

### `tags-y-versiones`

- **Parte de.** `remoto`, en `main`.
- **Pasos.** (1) Un tag es un nombre fijo para un commit: a diferencia de una rama, no se mueve. `git tag v1.0.0` y `git log --oneline` con la marca. (2) Ligero o anotado: `git tag -a v1.1.0 -m "…"` crea un objeto con autor, fecha y mensaje; `git cat-file -t` de cada uno. (3) Los tags no viajan con `git push`: `git ls-remote --tags origin` vacío, y `git push origin v1.1.0`. (4) Versionado semántico: `MAJOR.MINOR.PATCH`, en prosa, con un ejemplo de cada subida. (5) `git describe --tags` dice a cuántos commits estás del último tag.
- **Riesgoso y correcto.** Mover un tag ya publicado (`git tag -f` y push forzado del tag, sin ejecutar) frente a publicar una versión nueva.
- **Materia de entrevista que sigue.** Tag ligero, solo un puntero; anotado, un objeto propio, que es el que se usa para versiones. SemVer: mayor para cambios incompatibles, menor para funcionalidad compatible y parche para correcciones. `git push` no sube los tags; `--follow-tags`. Un tag publicado no se mueve: quien ya lo descargó se queda con otro commit bajo el mismo nombre. Borrar un tag local y remoto.
- **En el equipo.** Las versiones se etiquetan con tags anotados, mejor desde la verificación automática que a mano. Con Conventional Commits hay herramientas que calculan la versión y el registro de cambios (se nombran solo si se confirman).
- **Malentendidos.** El original trae uno; los demás: "un tag es una rama que no avanza" (el anotado es además un objeto), "puedo corregir un tag publicado moviéndolo".
- **Nota.** `v1.0.0` coincide con la versión que la tienda declara en `FastAPI(version="1.0.0")` (publicado en `estructura-del-proyecto`); el tema puede decirlo en una frase y enlaza `[[versionado-de-api]]` solo en el panel de relacionados.

### `cherry-pick-y-stash`

- **Entender.** `definition` dice una frase por herramienta, seguidas.
- **Parte de.** `base`, en `descuento`, con cambios sin commit que añade la preparación.
- **Pasos.** (1) `git stash` guarda tus cambios sin commit y deja el directorio limpio: `git stash push -u -m "…"`, `git stash list` y `git status -s`. (2) Recuperarlos: `git stash pop`; y `git stash apply`, que no los borra de la pila. (3) Sus riesgos, en prosa: es local, sin `-u` deja fuera los archivos nuevos, y si `pop` choca no borra el stash. (4) `git cherry-pick` copia el cambio de un commit a tu rama, como un commit nuevo: traer a `descuento` el commit E de `main` (el decorador, en otro archivo), con `-x`; grafo y `git log -1` con la línea que `-x` añade al mensaje. (5) Si la tienda mantuviera una versión anterior: llevar un arreglo de `main` a una rama `release/1.0` ` {fuera}`. Es el uso que más se pregunta, el backport.
- **Riesgoso y correcto.** El stash como almacén de días (sin nombre, fácil de perder) frente a un commit `wip` en una rama, subida al remoto. Sin ejecutar el push.
- **Materia de entrevista que sigue.** `cherry-pick` copia, no mueve: el original sigue donde estaba y la copia tiene otro hash. Sirve para llevar un arreglo a una rama de versión sin traer lo demás. Su riesgo: duplica el cambio con dos hashes; si después se integra la rama de origen, puede haber conflictos o confusión. Se usa como excepción y con `-x`. `stash` es para interrupciones cortas. La pila de stash es una sola para todo el repositorio; cada entrada recuerda en qué rama se creó. `git stash branch`.
- **En el equipo.** El arreglo urgente entra primero a `main` y de ahí se lleva a la rama de versión con `cherry-pick -x`: así no existe un arreglo en la versión que falte en `main`. Stash para minutos u horas; para más, una rama.
- **Aparte.** El paso 5: la tienda no tiene ramas de versión.
- **Malentendidos.** El original trae dos; el tercero: "stash guarda también mis archivos nuevos" (sin `-u`, no).

### `bisect-blame-y-log`

- **Entender.** `definition` lleva una lista de tres puntos, uno por herramienta.
- **Parte de.** Un estado propio, `largo`: `base` con `descuento` ya integrada y seis u ocho commits más en `main`, uno de los cuales cambia `MINIMO_PARA_DESCUENTO` a un valor equivocado (`10000`). Lo define Opus en el comprobador y lo describe en `decisiones.md`; los commits son pequeños, con mensajes de Conventional Commits, y no añaden a la tienda nada que no esté publicado (comentarios, líneas de `.gitignore`, el error y su arreglo no: el estado termina con el error dentro).
- **Pasos.** (1) `git log` responde preguntas: `--oneline --graph`, y `-S "texto"` para saber qué commits añadieron o quitaron ese texto. (2) `git blame` dice qué commit tocó por última vez cada línea: `-L` para un tramo. (3) `git bisect` busca por mitades: `start`, `bad` y `good`, y Git te deja en el commit del medio. (4) Marcar cada paso hasta llegar: la salida real que nombra el primer commit malo, y `git bisect reset`. (5) Automático: `git bisect run` con una orden que sale con 0 si el commit está bien (una línea de `grep` sobre el archivo, que se ejecuta sin instalar nada).
- **Riesgoso y correcto.** No lleva: el original no los trae.
- **Materia de entrevista que sigue.** `bisect` hace búsqueda binaria en la historia: unos 10 pasos para 1.000 commits. Su utilidad depende de la historia: commits pequeños que funcionan señalan una causa concreta; un squash de 2.000 líneas solo dice "fue esta integración". `blame` sirve para encontrar contexto, no culpables: el commit y su mensaje explican por qué existe la línea; `-w` y `-C` (se confirman). `git log -S` frente a `--grep`, que busca en los mensajes; `-G` y `-L` en una frase, confirmados.
- **En el equipo.** Commits que compilan y pasan las pruebas: es lo que hace útil a `bisect`. Un archivo con los commits de formateo masivo para que `blame` los salte (`--ignore-revs-file`, confirmado).
- **Malentendidos.** El original trae uno; los demás salen de la materia: "bisect solo sirve si sé más o menos dónde está el error", "`git log -S` busca en los mensajes".

### `gitignore-y-secretos`

- **Parte de.** `remoto`, en `main`.
- **Pasos.** (1) `.gitignore` le dice a Git qué archivos nuevos no mirar: se crea un `.env` y `git status -s` no lo muestra; `git check-ignore -v .env` dice qué regla lo ignora. (2) No afecta a lo que ya está rastreado: en una copia del estado donde `.env` se confirmó por error antes de ignorarlo, editarlo lo muestra como modificado. (3) Dejar de rastrearlo sin borrarlo: `git rm --cached .env` y commit. (4) Eso no lo quita de la historia: `git log --oneline -- .env` sigue mostrando el commit que lo añadió, y `git show` de ese commit, su contenido. (5) Si te pasa: hice push de un secreto. El orden, como lista numerada en prosa: primero cambiar la clave en el proveedor; después limpiar la historia con `git filter-repo` (`bash sin-ejecutar`), publicar la historia limpia de forma coordinada y que el equipo vuelva a clonar; y pedir a la plataforma que limpie lo suyo. Todo confirmado en la documentación de GitHub sobre quitar datos sensibles.
- **Riesgoso y correcto.** `git rm .env`, commit y push (la clave sigue en la historia, y sigue activa) frente a cambiar la clave y después limpiar. Sin ejecutar.
- **Materia de entrevista que sigue.** `.gitignore` solo evita rastrear archivos nuevos. Un secreto que llegó a un commit publicado se da por comprometido: primero se rota, después se limpia. Borrar el archivo en un commit nuevo no basta: sigue en la historia, en cada clon y en lo que guarda el servidor. Que el repositorio sea privado no lo arregla. Prevención: un `.env.example` versionado, `.env` en `.gitignore` desde el primer commit, un escáner de secretos en un hook y la protección de push de la plataforma.
- **En el equipo.** Esa prevención, y una guía escrita de "secreto filtrado" para que nadie improvise.
- **Nota.** El `.env` de la tienda y por qué no se sube están publicados en `estructura-del-proyecto`: se enlaza `[[settings]]`. El valor de ejemplo de la clave es a todas luces falso.
- **Malentendidos.** El original trae dos; el tercero: "con añadirlo a `.gitignore` deja de subirse" (si ya estaba rastreado, no).

### `hooks-y-ci`

- **Entender.** `definition` dice una frase por idea (hook, integración continua), seguidas.
- **Parte de.** `base`, en `main`.
- **Pasos.** (1) Un hook es un programa que Git ejecuta en un momento concreto: antes de crear un commit (`pre-commit`), al escribir su mensaje (`commit-msg`), antes de un push (`pre-push`). `ls .git/hooks` muestra los ejemplos que Git trae. (2) Si la tienda lo hiciera: un `pre-commit` que impide confirmar el `.env` ` {fuera}`. El script, de cuatro o cinco líneas de shell, en `.githooks/pre-commit`. (3) Si la tienda lo hiciera: compartirlo con el equipo ` {fuera}`. `.git/hooks` no se versiona; `git config core.hooksPath .githooks` apunta a una carpeta que sí. El intento de commit y el mensaje real del script. (4) Si la tienda lo hiciera: saltárselo ` {fuera}`. `git commit --no-verify` lo crea igual: por eso un hook no es una garantía. (5) La integración continua repite las comprobaciones en un servidor, en cada pull request, y esa sí puede ser obligatoria. En prosa, con qué comprobación va dónde, como lista.
- **Riesgoso y correcto.** No lleva: el original no los trae.
- **Materia de entrevista que sigue.** Los hooks son locales y opcionales; se saltan con `--no-verify`. `.git/hooks` no se versiona: se comparten con `core.hooksPath` o con una herramienta (pre-commit, Husky, Lefthook: se nombran en una frase, cada una confirmada, sin decir que la tienda las use). La verificación definitiva es la integración continua, obligatoria por regla de rama protegida. Hooks rápidos y solo sobre lo que está en staging: si son lentos, el equipo se acostumbra a saltárselos.
- **En el equipo.** Qué va en cada sitio: formato y comprobaciones rápidas antes del commit, el formato del mensaje al escribirlo, las pruebas rápidas antes del push, y todo lo que importa, otra vez, en la integración continua. En la tienda, las pruebas son `uv run pytest` (publicado en `pytest-y-testclient`).
- **Aparte.** Los pasos 2, 3 y 4, seguidos y todos con la marca: la tienda publicada no tiene hooks.
- **Malentendidos.** El original trae uno; los demás: "los hooks se suben con el repositorio", "si el hook pasa, el cambio está bien".

### `repos-grandes`

- **Entender.** `definition` lleva una lista de cuatro puntos: monorepo, submódulo, Git LFS y clon superficial.
- **Parte de.** `remoto`.
- **Pasos.** (1) Un clon normal trae toda la historia; uno superficial, solo lo último: `git clone --depth 1` del remoto de ejemplo (con una dirección `file://`, que Opus confirma que hace falta para que `--depth` se aplique) y `git log --oneline` con un solo commit. (2) En otro repositorio: monorepo o multirepo ` {fuera}`. Un árbol de carpetas dibujado, en un bloque `text`, y qué gana y qué cuesta cada opción, en prosa. (3) En otro repositorio: un submódulo es un puntero a un commit de otro repositorio ` {fuera}`. Los comandos, sin ejecutar. (4) En otro repositorio: Git LFS para archivos pesados ` {fuera}`. Los comandos, sin ejecutar. (5) En otro repositorio: traer menos ` {fuera}`. El clon parcial (`--filter=blob:none`) y `sparse-checkout`, en una frase cada uno y sin ejecutar.
- **Riesgoso y correcto.** No lleva.
- **Materia de entrevista que sigue.** Monorepo: varios proyectos en un repositorio; facilita cambios que tocan varios a la vez y compartir código, y necesita herramientas que construyan y prueben solo lo afectado. Multirepo: independencia, a costa de coordinar versiones. Monorepo no es monolito. Un submódulo fija un commit de otro repositorio y hay que actualizarlo a mano: suele confundir, y se prefieren paquetes con versión. LFS cambia los archivos pesados por punteros y los guarda aparte. Clones superficiales en la verificación automática.
- **En el equipo.** Submódulos solo si no hay alternativa. Binarios pesados en LFS desde el principio. Clones superficiales en la verificación automática. El consejo del original sobre un frontend con varias aplicaciones se generaliza: varias aplicaciones que comparten librerías suelen ir mejor en un monorepo con una herramienta que construya solo lo afectado.
- **Aparte.** Los pasos 2 a 5: la tienda es un solo repositorio pequeño, sin submódulos ni archivos pesados.
- **Malentendidos.** El original trae uno; los demás: "un submódulo se actualiza solo", "un clon superficial sirve igual para todo" (no trae la historia: `log`, `blame` y `bisect` se quedan cortos; se confirma ejecutando).

## 5. Entradas de proyecto

En una entrada de proyecto de Git, cada parte es una sesión de terminal sobre el repositorio de la tienda: su bloque empieza con un comentario que dice dónde se ejecuta y en qué estado (`# en tienda-api/, en la rama main`), lleva la salida real debajo y una nota de 1 a 3 frases que enlaza el tema donde se estudia (`design.md`, decisión 8). Máximo seis partes.

### `proyecto-un-cambio-de-la-rama-al-merge`

- **Qué muestra.** Un cambio completo de la tienda con el flujo del equipo: la regla del stock entra en `main`.
- **Parte de.** `remoto`.
- **`covers`.** `tres-areas`, `ramas-y-head`, `remotos`, `pull-requests`, `merge-rebase-squash`.
- **Partes.** (1) Ponerse al día y crear la rama: `git switch main`, `git pull --ff-only` y `git switch -c feat/comprobar-stock` (`ramas-y-head`, `remotos`). (2) El cambio en dos commits pequeños: `StockInsuficiente` y `comprobar_stock`, el código publicado en `errores-y-httpexception`, añadido a `app/pedidos/service.py`; `git add`, `git diff --staged --stat` y `git commit` con mensajes de Conventional Commits (`tres-areas`). (3) Subir la rama: `git push -u origin feat/comprobar-stock` (`remotos`). (4) Lo que verá quien revise: `git log --oneline main..feat/comprobar-stock` y `git diff --stat main...feat/comprobar-stock`; la nota dice que el pull request se abre en GitHub (`pull-requests`). (5) Integrar con squash, como lo hace la plataforma al pulsar el botón: `git switch main`, `git merge --squash` y `git commit`; `git log --oneline --graph` (`merge-rebase-squash`). (6) Limpiar: `git branch -D` y por qué no basta `-d` (`merge-rebase-squash`, `ramas-y-head`).
- **Notas.** `context` dice desde el principio que el botón de integrar es de GitHub y que la parte 5 hace a mano lo mismo. El código que se confirma es el publicado, sin cambiar nada.

### `proyecto-kit-de-rescate`

- **Qué muestra.** Seis accidentes y cómo se sale de cada uno, sobre el repositorio de la tienda. Sale de `RESCUES`.
- **Parte de.** Cada parte, de `base` o de `remoto`, con el accidente ya hecho por la preparación; el comentario inicial del bloque lo dice.
- **`covers`.** `deshacer-cambios`, `reflog`, `rebase`, `ramas-y-head`, `remotos`, `merge`.
- **Partes.** (1) Hice commit en la rama equivocada: una rama nueva en ese commit y `git reset --keep HEAD~1` (`deshacer-cambios`). (2) Perdí commits tras un `reset --hard`: `git reflog` y `git branch rescate` (`reflog`). (3) El rebase quedó a medias: `git status` y `git rebase --abort` (`rebase`). (4) Hice un merge que no debía: sin publicar, `git reset --hard ORIG_HEAD`; publicado, `git revert -m 1`, que la nota explica en una frase (`merge`, `deshacer-cambios`). (5) Borré una rama sin integrar: el hash de la salida de `git branch -D` y `git branch` (`ramas-y-head`, `reflog`). (6) Un push forzado borró commits de un compañero: quien los tiene los vuelve a subir (`remotos`).
- **Notas.** Cada nota lleva la advertencia del original (su campo `warn`) en una frase. El séptimo rescate, el secreto subido, no entra: está en `gitignore-y-secretos`, y `context` lo dice con su enlace. Una parte repite el rescate de su tema solo en lo imprescindible: la nota envía al tema.

## 6. Ejercicios

Se escriben después del tema y contra su texto (guía, sección "Los ejercicios"). "Del original" quiere decir: el mismo caso y la misma respuesta, con el enunciado y las opciones ajustados a los nombres que el tema presenta y a la tienda (`aplicarCupon`, `IVA`, `config.local.json`, `release/1.4` y `carrito` son del original y no existen aquí). Los "nuevos" los escribe Opus; su respuesta sale de ejecutar o de una frase del tema.

| Tema | Ejercicios |
|---|---|
| `tres-areas` | `EX_CMD` 1 (sacar un archivo del staging). `MC` 14 (`git diff --staged`) |
| `objetos-de-git` | `MC` 2 (qué guarda un tree). Nuevo: una clasificación de cuatro casos en blob, tree o commit |
| `ramas-y-head` | Nuevos: una pregunta sobre qué pasa con los commits al borrar una rama, y un veredicto sobre "detached HEAD es un error" |
| `merge` | `EX_GRAPH` 1 (merge de ramas separadas) y 3 (fast-forward). `MC` 5 |
| `rebase` | `EX_GRAPH` 2. Nuevo: un veredicto sobre hacer rebase de una rama que otra persona ya tiene |
| `merge-rebase-squash` | `EX_GRAPH` 5 (squash). `MC` 7 |
| `conflictos` | `MC` 3 (`--ours` en un rebase). Nuevo: una clasificación de cuatro casos en "Git se detiene" o "Git integra sin avisar" |
| `deshacer-cambios` | `EX_CMD` 2 (deshacer en historia compartida). `EX_GRAPH` 4 (`reset --soft`) y 6 (`revert`). `MC` 1 (`reset --mixed`) |
| `reflog` | `EX_CMD` 11. `MC` 8 |
| `reescribir-historia` | `EX_CMD` 3 (`--amend`) y 12 (`rebase -i`). `MC` 4 (cuál no reescribe historia) |
| `remotos` | `EX_CMD` 4 (ver qué subieron) y 5 (push rechazado tras un rebase). `MC` 6 (`origin/main`) |
| `estrategias-de-ramas` | `MC` 11. Nuevo: una clasificación de tres o cuatro equipos en la estrategia que les conviene, con los casos de `OPEN_Q` 7 |
| `pull-requests` | Nuevos: una clasificación de cuatro mensajes en `feat`, `fix` o `refactor`, y una pregunta sobre dos puntos frente a tres puntos |
| `tags-y-versiones` | `MC` 10. Nuevo: una pregunta sobre qué número sube con un cambio dado |
| `cherry-pick-y-stash` | `EX_CMD` 6 y 7 |
| `bisect-blame-y-log` | `EX_CMD` 8 y 9. `MC` 12 (con un texto de la tienda, como `MINIMO_PARA_DESCUENTO`) y 15 |
| `gitignore-y-secretos` | `EX_CMD` 10. `MC` 9 y 13 |
| `hooks-y-ci` | `MC` 16. Nuevo: una clasificación de cuatro comprobaciones en hook o integración continua |
| `repos-grandes` | Nuevo: una clasificación de cuatro casos en monorepo, submódulo, Git LFS o clon superficial |

- **Los ejercicios de grafo.** En el original las opciones son dibujos de varias líneas. Aquí el grafo de partida va en el campo `code` del ítem, con `lang: text`, y cada opción es una sola línea: un grafo corto (`A---B---E---M`) o una frase. Opus lo mira en el navegador a 390 px; si una opción no se lee, la pasa a frase y lo anota sin marca.
- **Opciones incorrectas.** Una opción incorrecta que nombra un comando o una idea con tema propio en la pista y que el tema del ejercicio no presenta se cambia por otra que el tema sí presenta, con la misma respuesta correcta en la misma posición (regla de la guía). El vocabulario de `tres-areas` y de `ramas-y-head` se da por sabido.
- **`OPEN_Q`,** las trece preguntas abiertas, no entra: va al simulacro (punto 7 del plan). Su materia es la de las respuestas de entrevista de los temas.
- **Marca.** Ajustar un enunciado, un caso o una opción a esta sección, con la misma pregunta y la misma respuesta, se anota sin `[por ratificar]`.
- Las entradas de proyecto no llevan ejercicios.

## 7. Piloto y reparto por sesiones

| Sesión de Opus | Piezas |
|---|---|
| 1. Entorno, sección nueva y piloto | El comprobador y la historia de ejemplo; la sección "En el equipo"; los bloques `text grafo`; los grupos en `tracks.yaml`; `tres-areas` y `merge`, en los dos idiomas; parada del piloto |
| 2. Modelo interno e Integrar cambios | `objetos-de-git`, `ramas-y-head`, `rebase`, `merge-rebase-squash` y `conflictos` |
| 3. Deshacer y reescribir, y Remotos y equipo | `deshacer-cambios`, `reflog`, `reescribir-historia`, `remotos`, `estrategias-de-ramas`, `pull-requests`, `tags-y-versiones` y `proyecto-un-cambio-de-la-rama-al-merge` |
| 4. Herramientas, enlaces y cierre | `cherry-pick-y-stash`, `bisect-blame-y-log`, `gitignore-y-secretos`, `hooks-y-ci`, `repos-grandes`, `proyecto-kit-de-rescate`, los enlaces desde la pista Python, los enlaces pendientes, la comprobación de la pista entera y la versión |

Los enlaces a temas que aún no existen se dejan pendientes y se listan en `decisiones.md`; cada sesión añade los que ya puede, y la última comprueba que la lista quedó vacía.

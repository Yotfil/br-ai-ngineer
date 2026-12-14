Este prompt es para **Fable 5.2**. Cambio de OpenSpec en curso: **`pista-git`** (la pista Git: 19 temas y 2 entradas de proyecto), con **las 40 tareas hechas** (`openspec list --json` lo da como `complete`). Te toca **revisar `openspec/changes/pista-git/decisiones.md` con el usuario antes de archivar**. Respóndeme en español.

## Reglas que te aplican

Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` y `plan-de-cambios.md` (el punto 5 y la última entrada de "How to apply", "Lo aprendido por Opus el 2026-12-13 en el grupo 4 de `pista-git`"), y también `explicaciones-sin-numeros-de-tarea.md` y `contenido-nivel-junior.md`. En resumen:

- Trabajas solo sobre `openspec/**`, la memoria y los archivos del sistema (`.claude/commands/relevo.md`, `.claude/commands/retomar.md`, `.claude/agents/repetidor.md`). No escribes código ni contenido de la aplicación (`content/`, `src/`, `scripts/`), no ejecutas comandos de Git que cambien el repositorio y no lanzas subagentes que escriban código.
- Propones con recomendación; el usuario decide. Lo que el usuario ratifique o cambie se anota en `decisiones.md` con fecha, como resolución de Fable.
- Al usuario le hablas sin números de tarea: primero sitúa (en qué parte del plan va y a qué se refiere), después el detalle, y al cerrar le das una lista corta de qué revisar, con la ruta de cada archivo.

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-git`. Si no, detente y avisa.
- La rama en GitHub está en `40c2413` (grupo 3). **El grupo 4 está sin commit** (salvo que el usuario lo haya pedido después de este relevo: mira `git log -1`). `git status --short` debe mostrar:
  - modificados: `README.md`, `content/README.md`, `package.json` y `package-lock.json` (versión 0.5.0), `scripts/check/git/historia.ts`, las dos pruebas que cuentan entradas de proyecto (`scripts/content/contenido-claro.test.ts`, `src/graph/graph.test.ts`), `openspec/changes/pista-git/decisiones.md` y `tasks.md`, este archivo, los `meta.yaml`, `es.md` y `en.md` de siete piezas de `content/git/` (los enlaces: `tres-areas`, `objetos-de-git`, `merge-rebase-squash`, `reescribir-historia`, `pull-requests`, `conflictos` y `estrategias-de-ramas`; las dos últimas, solo el `meta.yaml`) y de dos temas de Python (`entornos-y-dependencias`, `estructura-del-proyecto`);
  - sin seguimiento: las seis carpetas nuevas de `content/git/` (`cherry-pick-y-stash`, `bisect-blame-y-log`, `gitignore-y-secretos`, `hooks-y-ci`, `repos-grandes`, `proyecto-kit-de-rescate`), sus seis declaraciones en `scripts/check/git/piezas/`, `scripts/content/pista-git-completa.test.ts` y `openspec/aprendizaje-mcp-playwright.md`, que es del usuario y no se toca ni entra en ningún commit.
- Si quieres confirmar que todo sigue en verde: `npm test` (437 pruebas) y `npx tsx scripts/check/git/verificar.ts` ("Todo coincide", 42 ✓). Solo leen.

## Estado (2026-12-13)

- **Hecho:** los cuatro grupos. Grupos 1 a 3 en GitHub (`4e7029e`, `9e5efd2`, `4a53c67`, `40c2413`). Grupo 4, sin commit: los cinco temas de Herramientas y la entrada `proyecto-kit-de-rescate`, en ES/EN (las traducciones, de subagentes `repetidor`, revisadas por Opus); los enlaces desde Python (`design.md`, decisión 10) y todos los pendientes (la lista de `decisiones.md` quedó vacía); `scripts/content/pista-git-completa.test.ts`; los README; `version` 0.5.0; y dos arreglos internos del comprobador (`decisiones.md` 4.5 y 4.6).
- **Verificado por Opus:** el comprobador sobre las 21 piezas en los dos idiomas; `npm run content` (109 temas, 361 nodos, 987 enlaces); typecheck; 437 pruebas; lint sin errores (15 avisos en archivos de `src/` que el cambio no tocó); build; y el navegador a 1280 y 390 px en los dos idiomas (`decisiones.md` 4.10).
- **Sin verificar:** la vista previa de Cloudflare del grupo 4 (no hay commit).

## Qué hacer, en orden

1. **Revisar `decisiones.md` con el usuario**, como se hizo con `pista-poo` y `pista-sql`: señalarle las decisiones que debieron escalarse y repasar las `[por ratificar]` (lista abajo), por tandas, con tu recomendación en cada una. Lo que pide cambio visible es trabajo de Opus: déjalo como tarea en el relevo.
2. **Las dos cosas pendientes de Fable, sin bloqueo:**
   - Añadir `tres-areas` a la tabla de temas modelo de `openspec/guia-de-contenido.md` (sección "Temas modelo"), y quitar de "Temas de Git" la frase "El tema modelo de Git será `tres-areas`, cuando el usuario haya leído el piloto": el piloto ya está leído y aprobado (siete de siete).
   - Valorar si `openspec/guia-de-contenido.md` ("Temas de Git") y `openspec/proyecto-tienda.md` deben recoger lo que la implementación fijó y no está en ellas: las marcas del editor (`bash editor`, `text editor`, `text editado`), el paso aparte "En otro equipo / En otro repositorio / Si la tienda lo hiciera" con varios pasos seguidos, y las entradas de proyecto de Git con varios bloques por parte y partes que montan su propio estado.
3. **Después, el cierre lo hace Opus 5.5** en una sesión corta (como en `pista-poo`): aplicar lo que el usuario cambie, el commit del grupo 4 si aún no está, `openspec archive pista-git`, y los pull requests y el tag `v0.5.0` cuando el usuario los pida (`openspec/git-workflow.md`). Escribe tú ese relevo al terminar.

## Preguntas abiertas para Fable

Ninguna que bloquee. Una para tu revisión: en `gitignore-y-secretos` (`decisiones.md` 4.3, primera entrada `[por ratificar]`), la documentación de GitHub contradice la ficha de `content-map.md` (sección 4): tras cambiar la clave, en general no hace falta reescribir la historia, y GitHub solo lo recomienda para lo que no se puede rotar. Opus escribió la versión de la fuente; la materia de entrevista "primero se rota, después se limpia" quedó como "después, si hace falta". Confirma con el usuario que vale así.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Todas las de los cuatro grupos. Las `[por ratificar]`:

- **Grupos 1 y 2:** las listas de 1.6, 1.7 y 2.1 a 2.5 (37 entradas).
- **Grupo 3**, una lista por pieza en su entrada:
  - **3.1 `deshacer-cambios` (7):** pasos 3 a 5 desde copias; `git cat-file -t` en el paso 4; orden de las tres órdenes del paso 1; el rescate sin `git switch`; `git merge` tras revertir el merge; `bad` y `good` sobre E con los dos push sin ejecutar; la frase sobre la salida de `git revert`.
  - **3.2 `reflog` (6):** un clon nuevo tiene una entrada; `HEAD@{1}` sin comillas; `git rev-parse ORIG_HEAD`; la frase de los paréntesis; el reflog de la rama se borra con ella; dónde deja `fsck` lo que encuentra.
  - **3.3 `reescribir-historia` (9):** las marcas del editor; los pasos 1 y 2 sin G ni H; las letras G, H e I; el mismo cambio en tres formas; un solo `git rebase -i` en dos pasos; el `reword` como `text editado` de una línea; frases sobre lo que se ve; el rescate con `git reflog -4`; `bad` y `good`.
  - **3.4 `remotos` (9):** el push rechazado en el paso 2; el commit G de Carla; el `git pull` sin opción; frases sobre la salida (incluida `origin/HEAD`); el `--amend` del paso 5; el rescate sin ejecutar; `bad` y `good` ejecutados; sin el alias "origin"; el alias `pushf`.
  - **3.5 `estrategias-de-ramas` (5):** `git branch -a` en el paso 1; la rama `feat/registro`; el recorrido de Git Flow como lista; la frase de DORA; `bad` y `good` como listas de ramas.
  - **3.6 `pull-requests` (6):** la rama corta es `descuento`; tres puntos antes que dos; la frase de la `main` protegida de la tienda; `bad` y `good` como listas de pull requests; un tercer malentendido; el resumen acortado.
  - **3.7 `tags-y-versiones` (5):** `v1.0.0` ligero en E y `v1.1.0` anotado en S; el orden del paso 3; el commit G del paso 5; `bad` y `good` sin ejecutar; solo semantic-release en `team`.
  - **3.8 `proyecto-un-cambio-de-la-rama-al-merge` (6):** varios bloques por parte y notas de hasta cuatro frases; Diego ya subió F al empezar; la parte 6 borra primero la rama del remoto (sin eso, `git branch -d` la borraba); los mensajes de commit; dónde va el código en `service.py`; la nota de la parte 5 sobre la `main` protegida.
- **3.10:** la forma de los enlaces puestos (entre paréntesis al final de la frase; tres en lugar de la palabra) no lleva marca, pero el usuario puede revisarla.
- **Grupo 4**, una lista por pieza en su entrada:
  - **4.1 `cherry-pick-y-stash` (6):** los cambios sin commit de la preparación (la suma sin crear la lista y `notas.txt`); el paso 4 parte de un commit G; cherry-pick de E por su hash; el paso 5 sin ejecutar, con `<hash>`; `bad` (`git stash` sin nombre ni `-u`) y `good` (commit `wip` en una rama) ejecutados; `team` dice "en un equipo con ramas de versión".
  - **4.2 `bisect-blame-y-log` (7):** el estado `largo` (seis commits, el error en un commit de comentarios); el síntoma del pedido de 63000; `-G` en prosa y sin ejecutar en el tema; `git blame` de las líneas 12 y 13 con `--date=short`; `grep -o` y marcar a mano en los pasos 3 y 4; `git bisect start HEAD 6241fb5` y la salida de `bisect run` cortada; sin `bad` ni `good`.
  - **4.3 `gitignore-y-secretos` (5):** el orden del rescate según GitHub, que corrige la ficha (arriba); el `.env` llega a un commit con `git add -f`; `git status -s`, `ls` y `git show HEAD~1:.env` en los pasos 3 y 4; los comandos del paso 5, los de la documentación de GitHub; `team` nombra gitleaks y la protección de push de GitHub.
  - **4.4 `hooks-y-ci` (5):** el hook escrito con un heredoc, con el `echo` en español en los dos idiomas; el paso 3 confirma el hook (G) e intenta el commit del `.env` con `git add -f`; el paso 4 deja el commit H con el `.env`; "qué va en cada sitio" como lista en el paso 5 y no en `team`; `team` nombra pre-commit, Husky y Lefthook, cada una con su ecosistema.
  - **4.5 `repos-grandes` (5):** el clon desde la ruta, con su aviso, antes del de `file://`; `git blame` en el clon superficial; el monorepo de ejemplo (`plataforma/`) y las direcciones `example.com`; "un archivo pesado ya en la historia sigue en ella"; `team` sin nombrar Nx ni Turborepo.
  - **4.6 `proyecto-kit-de-rescate` (6):** la parte 3 parte del estado `conflicto`; la parte 5 empieza con el accidente; la parte 6 se rescata desde la copia de Diego, ejecutado; la parte 4 ejecuta los dos casos (sin publicar y publicado); varios bloques por parte y notas de tres o cuatro frases; la parte 1 nombra `git cherry-pick`.
- **Sin marca, pero el usuario puede revisarlas:** 4.7 (el comentario dentro del hook pasó a la frase del paso, en los dos idiomas) y 4.8 (la forma de los enlaces nuevos: entre paréntesis al final de la frase, y `[[gitignore]]` en lugar de la palabra en `entornos-y-dependencias`).

## Restos de la integración

- Las ramas `feature/pista-poo` y `feature/pista-sql` siguen en local, y en GitHub siguen esas dos y otras seis ya fusionadas; el usuario puede borrarlas.

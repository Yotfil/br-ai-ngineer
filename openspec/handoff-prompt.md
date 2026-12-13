Este prompt es para **Opus 5.5**. Te toca **terminar el grupo 3 de `pista-git`** (Deshacer y reescribir, y Remotos y equipo), que empezó otra sesión de Opus: queda la entrada de proyecto, su traducción, los enlaces pendientes y la verificación del grupo. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto:

- `reglas-fable-specs-opus-implementa.md`. Implementas tú las tareas `[opus]` y delegas las `[sonnet]` al subagente `repetidor`; revisas su diff y ejecutas tú la verificación. Las decisiones no críticas se anotan en `decisiones.md` y sigues; la regla de grupos grandes y margen `[por ratificar]` vale para este cambio (todo cambio visible que la ficha no cubre lleva la marca). Una sesión, un grupo: sigues en el 3, sin empezar el 4.
- `plan-de-cambios.md`: el punto 5 y las entradas de "How to apply" que valen para Git, sobre todo las tres últimas: "Lo aprendido por Opus el 2026-12-12 en el grupo 1", "… en el grupo 2" y "… en el grupo 3 de `pista-git`".
- `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md`, `verificar-en-el-navegador.md` y `aprender-tecleando-guiado-por-opus.md`.

Lee también `openspec/git-workflow.md` y, del cambio `pista-git`: `design.md` (decisiones 2, 4, 5 y 8), `content-map.md` (sección 5, la ficha de `proyecto-un-cambio-de-la-rama-al-merge`), `tasks.md` (las definiciones de "Traducir un tema" y "Verificación del grupo") y `decisiones.md` (1.2, cómo funciona el comprobador, y el grupo 3 entero: 3.0 a 3.9 y la tabla "Enlaces pendientes, al cerrar la sesión"). Y `openspec/guia-de-contenido.md` ("Temas de Git" y "Entradas de proyecto") y `openspec/proyecto-tienda.md` ("La regla del stock y su manejador" y "El repositorio de la tienda en la pista Git").

## Antes de escribir nada

- `git branch --show-current` debe ser `feature/pista-git`. Si no, detente y avisa.
- `git status --short` debe mostrar, y nada más:
  - modificados: `content/README.md`, `openspec/changes/pista-git/decisiones.md`, `tasks.md`, `openspec/handoff-prompt.md`, y `scripts/check/git/grafo.ts`, `historia.ts` y `verificar.ts`;
  - sin seguimiento: `content/git/deshacer-cambios/`, `reflog/`, `reescribir-historia/`, `remotos/`, `estrategias-de-ramas/`, `pull-requests/` y `tags-y-versiones/`; `scripts/check/git/editor.py` y las siete declaraciones nuevas de `scripts/check/git/piezas/`; y `openspec/aprendizaje-mcp-playwright.md`, que es del usuario y no se toca ni entra en ningún commit.
- La rama local está igual que `origin` (`9e5efd2`).
- `npm test` en verde (424 pruebas) y `npx tsx scripts/check/git/verificar.ts` en verde (catorce piezas, dos idiomas).
- **Lo primero, pregúntale al usuario** si quiere el commit de lo hecho en el grupo 3 antes de seguir (recomendación: un commit `feat` con los siete temas, el comprobador, las declaraciones, el README, la bitácora, las tareas y este relevo) y si quiere subir la rama. Solo lo haces si lo pide.

## Estado (2026-12-12)

- **Grupos 1 y 2 hechos, en GitHub** (`4e7029e`, `9e5efd2`). **Grupo 3: 7 de 10 tareas hechas y verificadas (25 de 40 en el cambio), todo sin commit.**
- Escritos y traducidos (siete subagentes `repetidor`, revisados por Opus): `deshacer-cambios`, `reflog`, `reescribir-historia`, `remotos`, `estrategias-de-ramas`, `pull-requests` y `tags-y-versiones`.
- **El comprobador cambió en este grupo** (detalle en `decisiones.md`, 3.3 y 3.4):
  - marcas ` ```bash editor `, ` ```text editor ` y ` ```text editado ` para un comando que abre un editor, con `scripts/check/git/editor.py`; las preparaciones usan `r.git([...], { editor: [...] })`;
  - los hilos de `Delta compression` y la velocidad de `push` y `fetch` no cuentan al comparar (`VARIABLES` en `verificar.ts`): el texto muestra los de esta máquina y su frase dice que cambian;
  - en `letras` de una pieza, una letra se puede declarar por el hash abreviado (para G' tras un rebase).
  - Todo está escrito en `content/README.md`.
- Verificado: el comprobador sobre las catorce piezas en los dos idiomas, `npm run content` (102 temas), `npm run typecheck` y `npm test` (424). **Sin verificar:** `npm run lint`, `npm run build`, el navegador y la vista previa de Cloudflare.

## Qué hacer, en orden (grupo 3 de `tasks.md`)

1. **3.8** [opus] La entrada `proyecto-un-cambio-de-la-rama-al-merge` en español (`content-map.md`, sección 5): parte de `remoto`, y el código de la regla del stock es el publicado en `content/python/errores-y-httpexception/es.md` (`StockInsuficiente` y `comprobar_stock`, sin los comentarios de la lección), añadido a `app/pedidos/service.py` en dos commits pequeños. Declárala en `scripts/check/git/piezas/` (el comprobador lee las partes `### Parte N.` como `parte-N`). Cada parte empieza con un comentario de dónde y en qué estado se ejecuta (`# en tienda-api/, en la rama main`) y lleva su salida real. **Cuidado:** varias partes de la ficha tienen más de un comando que imprime, y la regla de un tema de Git es un solo comando con salida por bloque. Decide si una parte lleva más de un bloque, compruébalo con la compilación y con `npx tsx scripts/check/project-entry.ts`, y anótalo `[por ratificar]`. Pásale el comprobador de Git y el escenario "Entradas de proyecto de la pista".
2. **3.9** [sonnet: como 1.6] Su traducción: un subagente `repetidor`, con el encargo de las siete anteriores como patrón (reglas, textos fijados, verificación propia sin el comprobador, y la advertencia de que los mensajes de commit y los bloques `text` no se traducen). La revisas tú con el comprobador, `npm run content` y la lectura entera. Después marcas la 3.9.
3. **3.10** [opus] La verificación del grupo (definición en `tasks.md`):
   - Pon los enlaces de la tabla "Enlaces pendientes, al cerrar la sesión" de `decisiones.md` que tienen destino en el grupo 3: en los dos idiomas, cambiando solo el enlace (guía, regla 2), y verificando con `git diff --word-diff`.
   - Ejecuta el comprobador, typecheck, `npm test`, lint y build.
   - En el navegador, a 1280 y a 390 px: que los grafos se leen sin desplazarse de lado y que ningún bloque se desplaza más que el máximo de la pista Python (505 px). Mira sobre todo las líneas largas del reflog en `reflog` y `reescribir-historia`, y las salidas de `git push`.
   - El escenario "Ejemplo fuera de la tienda" sobre `estrategias-de-ramas`, y que sus pasos 3 y 4 muestran la etiqueta "No está en la tienda".
   - Anota los resultados y lista en el resumen de cierre las entradas `[por ratificar]` del grupo.

Al terminar: resumen de cierre y `/relevo`. El grupo 4 es de Opus.

## Preguntas abiertas para Fable

Ninguna que bloquee. Pendiente de Fable, sin bloquear:

- Añadir `tres-areas` a la tabla de temas modelo de `openspec/guia-de-contenido.md`: el piloto ya está leído y aprobado.
- Revisar con el usuario la bitácora de los grupos 1, 2 y 3 cuando el usuario quiera (antes del grupo 4, o con la del grupo 4). Si el usuario prefiere hacerlo antes de terminar este grupo, abre Fable en lugar de esta sesión.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Todas las de los grupos 1, 2 y 3. Las `[por ratificar]`:

- **Grupos 1 y 2:** las listas de 1.6, 1.7 y 2.1 a 2.5 (37 entradas).
- **Grupo 3**, una lista por tema en su entrada:
  - **3.1 `deshacer-cambios` (7):** pasos 3 a 5 desde copias; `git cat-file -t` en el paso 4; orden de las tres órdenes del paso 1; el rescate sin `git switch`; `git merge` tras revertir el merge; `bad` y `good` sobre E con los dos push sin ejecutar; la frase sobre la salida de `git revert`.
  - **3.2 `reflog` (6):** un clon nuevo tiene una entrada; `HEAD@{1}` sin comillas; `git rev-parse ORIG_HEAD`; la frase de los paréntesis; el reflog de la rama se borra con ella; dónde deja `fsck` lo que encuentra.
  - **3.3 `reescribir-historia` (9):** las marcas del editor; los pasos 1 y 2 sin G ni H; las letras G, H e I; el mismo cambio en tres formas; un solo `git rebase -i` en dos pasos; el `reword` como `text editado` de una línea; frases sobre lo que se ve; el rescate con `git reflog -4`; `bad` y `good`.
  - **3.4 `remotos` (9):** el push rechazado en el paso 2; el commit G de Carla; el `git pull` sin opción; frases sobre la salida (incluida `origin/HEAD`); el `--amend` del paso 5; el rescate sin ejecutar; `bad` y `good` ejecutados; sin el alias "origin"; el alias `pushf`.
  - **3.5 `estrategias-de-ramas` (5):** `git branch -a` en el paso 1; la rama `feat/registro`; el recorrido de Git Flow como lista; la frase de DORA; `bad` y `good` como listas de ramas.
  - **3.6 `pull-requests` (6):** la rama corta es `descuento`; tres puntos antes que dos; la frase de la `main` protegida de la tienda; `bad` y `good` como listas de pull requests; un tercer malentendido; el resumen acortado.
  - **3.7 `tags-y-versiones` (5):** `v1.0.0` ligero en E y `v1.1.0` anotado en S; el orden del paso 3; el commit G del paso 5; `bad` y `good` sin ejecutar; solo semantic-release en `team`.

## Restos de la integración

- Las ramas `feature/pista-poo` y `feature/pista-sql` siguen en local, y en GitHub siguen esas dos y otras seis ya fusionadas; el usuario puede borrarlas.

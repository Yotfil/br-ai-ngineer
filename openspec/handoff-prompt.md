Este prompt es para **Opus 5.5**. El cambio en curso es **`pista-sql`**, en la rama `feature/pista-sql`. Te toca **el grupo 4 de `tasks.md`**, que es el último: `inyeccion-sql`, `n-mas-1-y-orm`, sus traducciones, los enlaces desde las pistas publicadas y el cierre. Respóndeme en español.

Los grupos 1 (con 1B y 1C), 2 y 3 están hechos y verificados: 41 de 50 tareas. El 2026-12-08 Fable 5.2 revisó con el usuario la bitácora de esas tandas ("Todo como recomiendas"): las seis entradas `[por ratificar]` quedaron ratificadas y no hay ninguna pregunta abierta (`design.md`, decisión 20; resumen en `decisiones.md`, "Revisión de Fable 5.2 de las tandas 1C, 2 y 3").

## Qué comprobar antes de escribir nada

- `git branch --show-current` da `feature/pista-sql`. El último commit es `082821b` (sin subir: GitHub sigue en `4f01474`).
- `git status --short` muestra, **sin commit, los grupos 2 y 3 enteros y la revisión de Fable**:
  - Las catorce carpetas nuevas de `content/sql/`: las ocho del grupo 2 (`tablas-tipos-y-null`, `insert-update-delete`, `joins`, `group-by-y-having`, `subconsultas`, `ctes-y-union`, `window-functions`, `proyecto-informe-de-ventas`) y las seis del grupo 3 (`relaciones-entre-tablas`, `normalizacion`, `proyecto-esquema-de-la-tienda`, `indices-y-explain`, `transacciones-y-acid`, `aislamiento-y-concurrencia`).
  - Cambios en `content/sql/select-y-orden-de-ejecucion/` y `content/sql/claves-y-constraints/` (`es.md`, `en.md` y `meta.yaml`): los enlaces que esperaban destino.
  - Las pruebas `scripts/content/contenido-claro.test.ts` y `src/graph/graph.test.ts`.
  - En `openspec/`: de `pista-sql`, `decisiones.md`, `tasks.md`, `design.md` y `content-map.md`; `proyecto-tienda.md`, `guia-de-contenido.md` y este relevo. Los cuatro últimos de `pista-sql` y los dos documentos generales los cambió Fable el 2026-12-08.
  - Además, `openspec/aprendizaje-mcp-playwright.md`, sin seguimiento: es del usuario y no se toca.

  Si ves otra cosa, detente y díselo.
- `npm test` da **387 pruebas en verde (22 archivos)**, y `openspec validate pista-sql --strict` da válido.
- El contenedor `pista-sql-postgres` (PostgreSQL 17, puerto **5433**) está levantado (`docker ps`), y `npx tsx scripts/check/sql/verificar.ts --ejercicios` da "Todo coincide" en las 16 piezas. Si Docker está cerrado, el usuario lo abre tecleando él, guiado: `open -a Docker` y `docker compose -f scripts/check/sql/compose.yaml up -d`. Los contenedores `my-database` (5432) y `pgadmin4` son suyos: no se tocan.

## Lo primero

1. **El commit.** Pregúntale al usuario si haces el commit de lo que hay sin commit, sin `openspec/aprendizaje-mcp-playwright.md`. Fable se lo recomendó el 2026-12-08 y no lo ha respondido aún. Propuesta, tres commits:
   - `feat: grupo de consultas de la pista SQL (7 temas y el informe de ventas, ES/EN)`, con las ocho carpetas del grupo 2, los enlaces de la sesión 2 en el piloto y las dos pruebas tal como quedaron en el grupo 2;
   - `feat: grupo de diseño, índices y transacciones de la pista SQL (5 temas y el esquema de la tienda, ES/EN)`, con las seis carpetas del grupo 3, los enlaces de la sesión 3 y la adaptación de las dos pruebas;
   - `docs: revisión de las tandas 1C, 2 y 3 de pista-sql y relevo para el grupo 4`, con `openspec/`.

   Separar los dos `feat` exige añadir por partes los archivos que tocan los dos grupos (las dos pruebas y los `meta.yaml`, `es.md` y `en.md` del piloto). Si eso es incómodo, un solo `feat` con los dos grupos.
2. **El pull request.** Las tandas de los grupos 1 (1, 1B y 1C), 2 y 3 están verificadas, ratificadas y sin pull request. Fable recomendó un solo PR a `develop` con las tres, con **merge commit** (`openspec/git-workflow.md`, cambio largo por tandas). Pregúntale si lo abres ahora; ábrelo solo si lo pide, y recuérdale justo antes que el botón es "Create a merge commit", no el de squash.

## Sesión de Opus: grupo 4

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` (incluido el párrafo "En prueba en el cambio `pista-sql`"), `plan-de-cambios.md` (sobre todo los apartados "Lo aprendido…" de los grupos 2 y 3 de `pista-sql`), `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md`, `verificar-en-el-navegador.md` y `aprender-tecleando-guiado-por-opus.md`. En resumen:

- **Una sesión, un grupo:** el 4, que es el último. Si no cabe en esta sesión, lo termina otra sesión de Opus, sin pasar por Fable (`design.md`, decisión 1).
- **Margen `[por ratificar]`** (`design.md`, decisión 2): si la ejecución o la fuente oficial contradicen un detalle de una ficha, escribes la versión fiel, la anotas `[por ratificar]` en `decisiones.md` y sigues. Solo te detienes en esa tarea, y sigues con las demás, si habría que:
  - (a) cambiar la tienda publicada o un tema de otra pista **más allá de la decisión 13** (los enlaces de la 4.4 sí están permitidos);
  - (b) quitar materia de entrevista de la ficha;
  - (c) cambiar el formato de la app más allá de las decisiones 8 a 10 y 17.

  En esos casos, lo dejas aquí como pregunta para Fable 5.2.
- **Decisiones no críticas:** las anotas en `decisiones.md` y sigues.
- **No se inventa información** (`tasks.md`, al principio). Cada consulta se ejecuta contra PostgreSQL 17 y se pega su resultado real; el código de Python de los dos temas se ejecuta contra PostgreSQL con el entorno de `scripts/check/entorno/`. Lo que no se ejecuta se confirma en la fuente oficial (la de SQLAlchemy 2, SQLModel o psycopg para estos dos temas), que se anota con su dirección y fecha. Copia esta regla en cada encargo al subagente.
- **La traducción (4.3)** es `[sonnet: como 1.8]`: un subagente `repetidor` por pieza. Revisas tú cada traducción entera y ejecutas `verificar.ts` en inglés antes de darla por buena: el informe del subagente no es prueba.
- **Commits, push y pull requests:** solo cuando el usuario los pida en esta sesión.
- **Al hablarle al usuario,** di qué hiciste y qué sigue con palabras, sin números de tarea.

**Estado.**
- 41 de 50 tareas hechas: grupos 1, 1B, 1C, 2 y 3. Fable añadió una tarea al grupo 4 (la 4.9) en su revisión del 2026-12-08. Las 16 piezas de la pista coinciden con PostgreSQL en los dos idiomas.
- Verificado en la sesión del grupo 3: typecheck, test (387), lint (sin errores; 14 avisos de siempre), build, `scripts/check/content.ts` (70 piezas), `scripts/check/project-entry.ts proyecto-esquema-de-la-tienda` ("TODO OK"), los escenarios "Temas partidos", "Tablas del proyecto de ejemplo" y "Entradas de proyecto de la pista", y el navegador a 1280 y 390 px.
- No verificado: la vista previa de la rama en Cloudflare (no se ha subido nada desde `4f01474`).
- Enlaces pendientes que quedan (tabla del final de `decisiones.md`): `[[inyeccion-sql]]` en el paso 6 de `select-y-orden-de-ejecucion` y el `related` `n-mas-1` de `joins`, los dos de la sesión 4.

**Qué hacer, en orden** (grupo 4 de `tasks.md`). Antes de escribir, lee:
- de `tasks.md`, el principio ("Regla sin excepciones", "Cuándo sigue Opus y cuándo se detiene" y "Qué significa cada tarea de contenido");
- de `design.md`, las decisiones 1, 2, 4, 7 a 10, 13, 15 y 16 a 20 (la 20 es nueva: léela entera);
- de `content-map.md`, las secciones 1 y 2, las fichas de `inyeccion-sql` (cambiada por Fable el 2026-12-08: pasos 1 a 4 con ` {fuera}`, y `bad` y `good` con `buscar_por_email`) y `n-mas-1-y-orm` (sección 4), los ejercicios (sección 6) y la sección 7;
- de `openspec/proyecto-tienda.md`, "La base de datos de la tienda en la pista SQL", la convención 9 y las secciones del pago y del login que usen las fichas;
- `openspec/guia-de-contenido.md`, en especial el Modelo 4, la regla 2, el punto 15 de la lista y los dos puntos nuevos de la sección de SQL (varios pasos seguidos con ` {fuera}`; `bad` y `good` sin tablas inventadas);
- de `decisiones.md`, los apartados "Grupo 2" y "Grupo 3".

Patrones: `content/sql/transacciones-y-acid/` (paso de proyecto con el registro de SQLAlchemy, y `bad` y `good` en Python), `content/sql/insert-update-delete/` (el SQL que envía SQLModel) y `content/sql/relaciones-entre-tablas/` (cómo se lee `pedido.lineas`).

1. **4.1 `inyeccion-sql`.** Ejecuta su código de Python contra PostgreSQL ("Notas para quien redacta" de su ficha). Después, **4.2 `n-mas-1-y-orm`**, con el mismo ejemplo, los mismos nombres y las mismas cifras que `content/python/orm-y-sesiones`, y el SQL que el registro muestra de verdad. Ya ejecutado en el grupo 3: leer `pedido.lineas` envía `SELECT … FROM lineapedido WHERE %(param_1)s::INTEGER = lineapedido.pedido_id`. Cada pieza se termina entera antes de la siguiente: escribir, ejecutar, `verificar.ts <id> --ejercicios` en verde, sus entradas en `decisiones.md` (lo ejecutado a mano, las fuentes, dónde quedó la materia de entrevista, cada ejercicio) y la lista de comprobación de la guía.
2. **4.3, las traducciones.** La compilación y `verificar.ts` exigen los dos idiomas de cada pieza: verifica el español con una copia provisional de `es.md` como `en.md` y lanza entonces la traducción, que la sobrescribe (como en los grupos 2 y 3). Usa el encargo común de abajo.
3. **4.4, los enlaces desde las pistas publicadas** (`design.md`, decisión 13):
   - En `orm-y-sesiones`: la transacción, la inyección SQL y el problema N+1, con sus tres `related`.
   - En `seguridad-api`: la inyección SQL, con su `related`.

   Todo en los dos idiomas y sin cambiar ninguna otra palabra. Añade además las dos filas pendientes y comprueba que la tabla de `decisiones.md` queda vacía. Adapta las pruebas que cuenten enlaces o relacionados de esos temas: `src/test/app.test.tsx` lee texto real de algunos temas, así que busca ahí sus ids.
4. **4.9, antes de la verificación final:** devolver dos datos del original, una frase cada uno, solo si los confirmas en la documentación de PostgreSQL 17 (`design.md`, decisión 20, punto 5): `GENERATED … AS IDENTITY` en "En otros motores" de `tablas-tipos-y-null`, y GIN para buscar dentro de `JSONB` en "En otros motores" de `indices-y-explain`. En los dos idiomas, sin cambiar ninguna otra palabra.
5. **4.5 a 4.8,** como dice `tasks.md`:
   - **4.5:** la pista entera contra specs/content-model, y una prueba de la pista como la de la pista Python.
   - **4.6:** el recorrido en el navegador, también en el cerebro (memoria `verificar-en-el-navegador`).
   - **4.7:** `README.md` y `content/README.md`, y `version` en `package.json` a `0.3.0`.
   - **4.8:** la verificación final y, en el relevo, para Fable 5.2, la lista completa de entradas `[por ratificar]` que el usuario aún no haya ratificado.

Lo aprendido en los grupos 2 y 3 que vale para estos temas (detalle en la memoria `plan-de-cambios`):

- **Bloques y formato.**
  - El lector no admite tablas en el texto: van como lista o como resultado de una consulta.
  - A 390 px caben unos 38 caracteres en un bloque: elige columnas cortas, y deja con desplazamiento solo la salida real (anótalo).
  - Ninguna línea de código pasa de 78 caracteres.
- **El escenario "Tablas del proyecto de ejemplo"** mira también `bad` y `good`: fuera de un paso con ` {fuera}`, un bloque de SQL solo nombra `cliente`, `producto`, `pedido`, `lineapedido` y `pago`. Pásalo con un script al terminar cada pieza, no al final.
- **Un ejemplo aparte de varios pasos seguidos** lleva ` {fuera}` en todos (ratificado por el usuario el 2026-12-08; convención 9 de `proyecto-tienda.md`).
- **`verificar.ts`.**
  - No admite dos ejecuciones a la vez: lo ejecutas tú, en serie; los subagentes validan con `npx tsx scripts/check/content.ts`.
  - Para tu base de pruebas: `CREATE DATABASE <nombre> TEMPLATE pista_sql_plantilla` (ojo: un `docker exec -i` sin `</dev/null` se come la entrada de lo que va después).
- **El registro de SQLAlchemy** (`echo=True`) añade fecha, hora, `BEGIN (implicit)` y `COMMIT`/`ROLLBACK`; si pegas solo una parte, el texto lo dice y se anota como salida parcial para Fable (1.8, 2.2, 3.5).
- **Citas de `web-fetch`.** Una cita de una página larga que traiga un subagente `web-fetch` puede venir de su resumen y no del texto: pide siempre citas literales y que diga qué no aparece; si duda, ábrela en el navegador del panel y busca la frase con `javascript_tool`.

### Encargo común de las traducciones (cópialo a un archivo de tu scratchpad y pásaselo a cada subagente con los datos de su pieza)

- **La tarea:** escribir el `en.md` como traducción del `es.md` terminado (si hay una copia provisional, la sobrescribe), con la misma estructura, los mismos bloques y pasos, los comentarios de SQL y de Python en inglés, los resultados pegados sin tocar y los nombres del código sin tocar. No se añade, quita ni cambia información. Si duda de qué significa una frase, o cree que el español tiene un error, lo devuelve en el informe; no lo corrige.
- **La regla de no inventar** de `tasks.md`, entera.
- **Referencias:** `content/sql/claves-y-constraints/` y `content/sql/transacciones-y-acid/` (es y en), y cualquier tema ya traducido.
- **Frontmatter:**
  - `title` y `short` de `content-map.md` (sección 1); `summary` de 140 caracteres como máximo.
  - Cada concepto lleva el `name` en inglés de la sección 2. En `aliases`, primero el nombre en español y después los mismos alias que `es.md`, sin el que ya es el `name`. Si el `name` es igual en los dos idiomas, los mismos alias.
  - Un valor YAML que sea `NULL`, `true`, `false`, un número o algo como `1:N` va entre comillas.
- **Ejercicios:** mismos grupos, ítems, `answer`, categorías (en el mismo orden; la compilación las compara por posición, así que pueden traducirse), `lang` y `code` (solo se traducen sus comentarios `--`).
- **Pasos:**
  - `### Step N.`, "In the project:", "Advanced.", "If the store did it:", "In another database:"; la marca ` {fuera}` se copia igual.
  - En una entrada de proyecto, `### Part N.`.
- **Bloques:**
  - `sql`: idénticos salvo los comentarios `--`. Los literales y los alias salen en el resultado, que es el mismo en los dos idiomas: no se traducen. Si el español de un bloque no lleva comentarios, el inglés tampoco (un error con `LINE …` en su resultado mostraría el comentario).
  - `text`: sin tocar.
  - Python: solo comentarios y textos que se muestran al usuario.
  - `[[id]]`: iguales y en el mismo sitio de la frase.
- **Prosa inglesa:** los productos van traducidos ("the coffee", "the mug", "the grinder"), los nombres de los clientes no cambian y los miles llevan coma (30,000).
- **Verificación del subagente:** `npx tsx scripts/check/content.ts` y comparar bloques a ojo. Nada de `npm run content`, `npm test`, `npm run build` ni `verificar.ts`. Solo crea su `en.md`; nada de `openspec/`, commits ni otros agentes.

**Al terminar el grupo,** muestra el resumen de cierre y haz `/relevo`. El cambio queda entonces listo para que Fable revise `decisiones.md` antes de archivar.

## Preguntas abiertas para Fable

Ninguna.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Ninguna: Fable revisó con el usuario los grupos 1C, 2 y 3 el 2026-12-08. Las que escribas en esta sesión son las siguientes; deja en el relevo la lista de las `[por ratificar]` (tarea 4.8).

## Pendiente, no de esta sesión

- Al terminar el grupo 4, el cambio vuelve a Fable 5.2: revisión de la bitácora del grupo 4, ratificación con el usuario, y decidir si el margen `[por ratificar]` y los grupos grandes pasan a las reglas del proyecto (tabla de compromisos de `plan-de-cambios.md`). Después, archivar.
- El violeta de la marca ` {fuera}` es el color de la pista POO: se decide al definir esa pista.
- La rama `feature/version-visible` sigue en GitHub; el usuario puede borrarla.

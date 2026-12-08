Este prompt es para **Opus 5.5**. El cambio en curso es **`pista-sql`**, en la rama `feature/pista-sql`. El piloto quedó cerrado: la tercera lectura del usuario fue favorable. Te toca el grupo **2 (Consultas)** de `tasks.md`: siete temas y una entrada de proyecto. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` (incluido el párrafo "En prueba en el cambio `pista-sql`"), `plan-de-cambios.md` (sobre todo los apartados "Lo aprendido…", que valen para fijar y escribir temas), `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md`, `verificar-en-el-navegador.md` y `aprender-tecleando-guiado-por-opus.md`. En resumen:

- Una sesión, un grupo: el 2. No sigues con el 3 aunque te sobre tiempo. Si el grupo 2 no cabe en esta sesión, lo termina otra sesión de Opus, sin pasar por Fable (prueba de `pista-sql`, `design.md`, decisión 1).
- **Margen `[por ratificar]`** (`design.md`, decisión 2): si la ejecución o la fuente oficial contradicen un detalle de una ficha, escribes la versión fiel, la anotas `[por ratificar]` en `decisiones.md` y sigues. Te detienes en esa tarea, y sigues con las demás, solo si habría que (a) cambiar la tienda publicada o un tema de otra pista, (b) quitar materia de entrevista de la ficha o (c) cambiar el formato de la app más allá de las decisiones 8 a 10 y 17. Entonces lo dejas aquí como pregunta para Fable 5.2.
- Decisiones no críticas: las anotas en `openspec/changes/pista-sql/decisiones.md` y sigues.
- **No se inventa información** (`tasks.md`, al principio): cada consulta se ejecuta contra PostgreSQL 17 y se pega su resultado real; lo que no se ejecuta se confirma en la fuente oficial, que se anota con su dirección y fecha. Copia esta regla en cada encargo al subagente.
- La traducción (2.9) es `[sonnet: como 1.8]`: un subagente `repetidor` por pieza, en paralelo. Le das el texto de la tarea, los archivos de referencia (`content/sql/select-y-orden-de-ejecucion/es.md` y `en.md`), la regla de no inventar y la verificación. Revisas tú cada diff y ejecutas la verificación antes de marcarla: el informe del subagente no es prueba.
- Commits, push y pull requests, solo cuando el usuario los pida en esta sesión.
- Al hablarle al usuario, di qué hiciste y qué sigue con palabras, sin números de tarea.

## Qué comprobar antes de escribir nada

- `git branch --show-current` da `feature/pista-sql`.
- `git status --short` muestra, sin commit, solo `openspec/changes/pista-sql/decisiones.md`, `openspec/changes/pista-sql/tasks.md` y `openspec/handoff-prompt.md`, más `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca. Si ves otra cosa, detente y díselo.
- La rama en GitHub está en `4f01474`. `openspec validate pista-sql --strict` y `openspec validate --specs --strict` dan válido. `npm test` da 387 pruebas en verde (22 archivos).
- El contenedor `pista-sql-postgres` (PostgreSQL 17, puerto **5433**) está levantado: `docker ps`. Si Docker está cerrado, el usuario lo abre tecleando él, guiado: `open -a Docker` y `docker compose -f scripts/check/sql/compose.yaml up -d`. Los contenedores `my-database` (puerto 5432) y `pgadmin4` son suyos: no se tocan.

## Lo primero

1. Pregúntale si hace el commit `docs` de lo que hay sin commit en `openspec/` (respuestas de la tercera lectura y este relevo), sin `openspec/aprendizaje-mcp-playwright.md`.
2. Recuérdale que **la tanda del grupo 1 (grupos 1, 1B y 1C) está completa y verificada, sin pull request**. Por `openspec/git-workflow.md` (cambio largo, por tandas), lleva un PR a `develop` con **merge commit**. Ábrelo solo si lo pide, y recuérdale justo antes que el botón es "Create a merge commit", no el de squash.

## Estado

- Hechas 23 de 49 tareas: grupos 1 (formato, entorno y piloto), 1B y 1C (correcciones de la primera y la segunda lectura). Commits `9c6c69a`, `506ffa9`, `c84b661`, el merge `d83340d`, `738b5cd`, `d96b41d` y `4f01474`, todos subidos.
- El formato ya admite `sql` (resaltado), `lang` en los ejercicios, la sección `engines` ("En otros motores") y la marca ` {fuera}` en un título de paso: el lector muestra la etiqueta "No está en la tienda" / "Not in the store" y un borde violeta. `content/README.md` lo documenta todo.
- `scripts/check/sql/verificar.ts` ejecuta los bloques `sql` de un tema y compara cada resultado con el bloque `text` que lo sigue: `npx tsx scripts/check/sql/verificar.ts [<id>…] [--salida] [--ejercicios]`. La marca ` ```sql sin-ejecutar ` deja un bloque fuera.
- Verificado en esta sesión: typecheck, test, lint (sin errores; 14 avisos de siempre), build, el script de SQL y el navegador a 1280 y 390 px en los dos idiomas.

## Qué hacer: grupo 2 de `tasks.md`

Antes de escribir, lee el principio de `tasks.md` ("Regla sin excepciones", "Cuándo sigue Opus y cuándo se detiene" y "Qué significa cada tarea de contenido"). Lee también:

- de `design.md`, las decisiones 1 a 4, 7 a 10 y 16 a 19;
- de `content-map.md`, las secciones 1 y 2, la ficha de cada tema (sección 4), la de la entrada de proyecto (sección 5), los ejercicios (sección 6) y la sección 7;
- de `openspec/proyecto-tienda.md`, "La base de datos de la tienda en la pista SQL", "Dónde aparece el proyecto en un tema de SQL" y la convención 9;
- `openspec/guia-de-contenido.md`, en especial la regla 2 y el punto 15 de la lista de comprobación.

Los patrones a seguir son `content/sql/select-y-orden-de-ejecucion/` (tema de consultas y su traducción) y `content/sql/claves-y-constraints/` (ejemplo fuera de la tienda y paso de proyecto).

1. **2.1 a 2.7**, en orden: `tablas-tipos-y-null`, `insert-update-delete`, `joins`, `group-by-y-having`, `subconsultas`, `ctes-y-union` y `window-functions`, en español. Cada tema se termina entero antes del siguiente: escribir, ejecutar, `verificar.ts` en verde, la línea de `decisiones.md` y la lista de comprobación de la guía.
2. **2.8**: la entrada `proyecto-informe-de-ventas`, en español.
3. **2.9**: las ocho traducciones, con subagentes `repetidor` en paralelo.
4. **2.10**: verificación del grupo, más la nota de por qué cinco temas no llevan paso de proyecto.
5. **Enlaces pendientes** (`content-map.md`, sección 7: se añaden en la sesión en que el destino ya exista). La tabla del final de `decisiones.md` tiene filas "sesión 2". Sus destinos nacen en este grupo: `null-sql` en `tablas-tipos-y-null`, `group-by` y `group-by-y-having` en `group-by-y-having`, y `cte` en `ctes-y-union`.
   - En cuanto exista cada destino, añade sus enlaces y `related` a los temas del piloto, en los dos idiomas.
   - `[[group-by-y-having]]` y `[[cte]]` van en las frases "Las dos se explican, con su ejemplo, en un tema posterior de la pista." y "Las CTE también se explican, con su ejemplo, en un tema posterior de la pista."; en inglés, "Both are explained…" y "CTEs are also explained…".
   - Quita de la tabla cada fila hecha. Las filas de las sesiones 3 y 4 se quedan.
6. Lo aprendido en el piloto vale para cada tema nuevo:
   - una cláusula de un tema posterior se nombra solo con una frase que dice qué hace; si el paso no la muestra en un bloque, otra frase dice que se explica en un tema posterior;
   - un ejemplo que no está en la tienda lleva ` {fuera}` en su título;
   - lo que una ficha dice del código publicado de la tienda se busca en `content/` antes de escribirlo;
   - cada opción de un ejercicio se ejecuta.

Al terminar el grupo, muestra el resumen de cierre y haz `/relevo`. Anota en él dos cosas. Primero, la tanda del grupo 2 lleva su PR con merge commit cuando el usuario lo pida. Segundo, Fable tiene pendiente una sesión corta: revisar la bitácora de esa tanda con el usuario, que ratifica allí las entradas `[por ratificar]`, y añadir los dos temas del piloto a la tabla de temas modelo de `openspec/guia-de-contenido.md`. El grupo 3 es de Opus.

## Preguntas abiertas para Fable

Ninguna.

## Entradas de `decisiones.md` que el usuario aún no ha revisado

Las del apartado "Grupo 1C, correcciones de la segunda lectura". Ninguna es `[por ratificar]`:

- 1.20: el párrafo de `content/rest/rest-vs-alternativas/en.md` que empieza por "Not the store: it has no such route." no se tocó. Es texto del tema, no la etiqueta.
- 1.21: la frase de la CTE va aparte, después de la que la define, para no alargar una frase que ya era larga.

## Pendiente, no de esta sesión

- El violeta de la marca ` {fuera}` es el color de la pista POO: se decide al definir esa pista (tabla de compromisos de `plan-de-cambios.md`).
- La rama `feature/version-visible` sigue en GitHub; el usuario puede borrarla.

Este prompt es para **Opus 5.5**. Te toca el **grupo 1 del cambio `pista-sql`**: formato, entorno de verificación y piloto. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md` (incluido el párrafo "En prueba en el cambio `pista-sql`"), `plan-de-cambios.md`, `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md`, `aprender-tecleando-guiado-por-opus.md` y `verificar-en-el-navegador.md`; y `openspec/git-workflow.md` y `openspec/guia-de-contenido.md` (con su sección nueva "Temas de SQL").

## Dónde estamos (2026-12-07)

- Fable definió el cambio `pista-sql` con el usuario. Está completo y válido (`openspec validate pista-sql --strict`): `proposal.md`, `design.md`, `content-map.md`, `tasks.md` (38 tareas en cuatro grupos) y tres specs.
- La ficha de la tienda vive ahora en `openspec/proyecto-tienda.md`, fuera de todo cambio, con una sección nueva al final: "La base de datos de la tienda en la pista SQL".
- **Nada de esto tiene commit.** `git status --short` debe mostrar, sin seguimiento o modificados, solo archivos de `openspec/`: `changes/pista-sql/`, `proyecto-tienda.md`, `guia-de-contenido.md`, `sistema-de-modelos.md`, `metodologia-relevo-retomar.md`, este relevo, y `aprendizaje-mcp-playwright.md`, que es del usuario y no se toca. Pregunta al usuario si quiere que hagas el commit `docs` de la definición antes de empezar.
- La rama es `feature/pista-sql`, solo en local.

## Qué leer del cambio, en este orden

1. `openspec/changes/pista-sql/design.md` entero. Lo que más cambia tu forma de trabajar son las decisiones 2 (cuándo sigues y cuándo te detienes), 4 (verificación contra PostgreSQL 17), 8 (formato) y 10 (cómo se escribe un tema de SQL).
2. `openspec/changes/pista-sql/tasks.md`: el encabezado y el grupo 1.
3. `openspec/changes/pista-sql/content-map.md`: secciones 1 y 2, y de la sección 4 las fichas de `select-y-orden-de-ejecucion` y `claves-y-constraints`; sus ejercicios, en la sección 6.
4. `openspec/proyecto-tienda.md`: "Las tablas y la conexión" y la sección final de SQL.
5. `legacy/SQL de Entrevista.html`, temas 2 y 6 del arreglo `TOPICS`: es la fuente de la materia, no del texto.

## Lo que debes saber antes de empezar

- **Fable no ejecutó nada.** No había PostgreSQL. Las fichas fijan qué enseña cada tema y qué materia de entrevista no puede perderse; las consultas exactas, sus resultados y los mensajes de error son tuyos, ejecutando. Lo que una ficha afirma sobre PostgreSQL o sobre otro motor viene de la guía original y está sin confirmar.
- **Si la ejecución contradice la ficha, no te detengas:** escribe lo que salió, anótalo en `decisiones.md` con `[por ratificar]` y sigue. Te detienes en esa tarea solo si habría que cambiar la tienda publicada, quitar materia de entrevista de la ficha o cambiar el formato de la app más allá de lo decidido.
- **Docker está instalado pero apagado, y no hay `psql` en la máquina.** La tarea del entorno empieza pidiéndole al usuario que abra Docker Desktop. Él teclea los comandos y tú explicas cada uno.
- **El esquema real manda.** Los `CREATE TABLE` que el contenido muestre son los que PostgreSQL creó a partir de los modelos de la tienda, no los de la guía original ni unos escritos de memoria.
- **Las pruebas actuales dan la pista SQL por vacía** (`src/test/app.test.tsx`, `scripts/content/content.test.ts`, `scripts/content/pista-python.test.ts`): se pasan a Git o POO.
- **El grupo termina con una parada:** el usuario lee los dos temas del piloto y responde siete preguntas (`design.md`, decisión 3). Si todas son favorables, la sesión siguiente es de Opus con el grupo 2, sin pasar por Fable.
- Si el contexto se llena antes de acabar el grupo, haz `/relevo` y otra sesión de Opus sigue con el mismo grupo.

## Para Fable, cuando toque

- Revisar `decisiones.md` de la tanda al cerrar cada pull request, con las entradas `[por ratificar]`, y presentárselas al usuario en una sola ronda.
- Tras la parada del piloto, añadir a la tabla de temas modelo de la guía los dos temas de SQL.
- Cuatro ejercicios son nuevos, propuestos por Fable (`content-map.md`, sección 6): el usuario los vio en el resumen de la definición.

## Recordatorios

- Anotado para después, sin tarea:
  - `app/core/correo.py` no aparece en el árbol abreviado de `estructura-del-proyecto`.
  - Algunos bloques de las entradas de proyecto obligan a desplazar en horizontal.
  - `exercises.ts` da dos avisos permanentes, revisados a mano (`async-y-event-loop` y `context-managers`).
  - 404 frente a 410 no entró en `codigos-de-estado` por falta de sitio.
- Hay un servidor de desarrollo del usuario escuchando en el puerto 5173.
- La rama `feature/contenido-claro` sigue en GitHub y en local; el usuario puede borrarla.

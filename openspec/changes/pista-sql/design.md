# Design

## Context

- La pista `sql` existe en `content/tracks.yaml` sin temas. La fuente es `legacy/SQL de Entrevista.html`: un arreglo `TOPICS` de 14 temas con los campos `title`, `f` (frecuencia), `def`, `analog`, `ex`, `prob`, `puente`, `motores`, `answer`, `demoTitle` y `ex2` (ejercicios), más 14 demos y un simulacro final.
- Esa guía usa su propio esquema (`clientes` con `ciudad`, `pedidos` con `total`, `fecha` y un pedido sin cliente, `pedido_productos`, `pagos`), que no es el de la tienda.
- El modelo de contenido actual no tiene: resaltado de SQL (los lenguajes admitidos son `python`, `http`, `json`, `bash`, `typescript` y `text`), sitio para el campo `motores`, ni un tipo de ejercicio como el constructor "Arma la query".
- La tienda (`openspec/proyecto-tienda.md`) usa SQLModel sobre PostgreSQL 17 y hasta hoy se verificó contra SQLite. No hay un PostgreSQL instalado en la máquina del usuario; hay Docker, apagado.
- Decisiones del usuario del 2026-12-07 ("Todo como recomiendas"), sobre nueve propuestas de Fable 5.2: son las decisiones 1 a 9 de abajo, en el mismo orden.

## Reglas de implementación

- Documentos vinculantes: este `design.md`, `content-map.md` de este cambio, `openspec/proyecto-tienda.md` y `openspec/guia-de-contenido.md`.
- La regla de no inventar información está al inicio de `tasks.md` y vale para toda tarea de contenido.
- Lo que este cambio no menciona no se toca: ningún tema de las pistas publicadas cambia, salvo los enlaces de la decisión 13.

## Goals / Non-Goals

**Goals**

- Que alguien que programa y ve SQL por primera vez pueda estudiar la pista de arriba abajo y responder las preguntas de entrevista del original.
- Que cada consulta publicada esté ejecutada contra PostgreSQL 17 y lo siga estando: la comprobación se puede repetir con un comando.
- Cerrar los compromisos pendientes del N+1, la inyección SQL y la transacción.
- Terminar la pista con menos idas y vueltas entre Opus y Fable que `contenido-claro`.

**Non-Goals**

- Demos interactivas y constructor de consultas (punto 6 del plan).
- Simulacro final (punto 7 del plan).
- Cambiar la tienda: ni tablas, ni columnas, ni rutas, ni reglas de negocio.
- Enseñar otro motor: la pista es PostgreSQL; los demás motores aparecen solo como diferencias.

## Decisions

### 1. Cuatro sesiones de Opus

`tasks.md` tiene cuatro grupos, y cada uno es una sesión: (1) formato, entorno y piloto; (2) consultas; (3) diseño de tablas, índices y transacciones; (4) SQL en la aplicación, enlaces y cierre. La regla de una sesión por grupo no cambia; cambian el tamaño de los grupos. Cada sesión termina con su resumen de cierre, su `/relevo` y, si el usuario lo pide, un pull request de esa tanda.

Si el contexto de una sesión se llena antes de acabar el grupo, Opus hace `/relevo` y otra sesión de Opus sigue con el mismo grupo: no hace falta pasar por Fable.

### 2. Opus sigue cuando la ejecución contradice la ficha ("por ratificar")

En `contenido-claro` Opus se detuvo varias veces porque un detalle fijado por Fable no coincidía con lo que hacía la librería o decía la fuente. En este cambio:

- Cuando PostgreSQL 17, al ejecutar, o la documentación oficial contradicen un detalle de `content-map.md` o de la sección de SQL de `proyecto-tienda.md`, **Opus escribe la versión fiel a lo ejecutado o a la fuente, la anota en `decisiones.md` con la marca `[por ratificar]` y sigue**. La entrada dice: tema, qué decía la ficha, qué salió, la fuente o el comando, y qué escribió.
- Lo mismo vale para elegir entre dos formas equivalentes de una consulta, para un ejemplo aparte del mismo tipo que los de la tabla "Ejemplos fuera de la tienda", y para repartir un par de entrevista entre dos temas vecinos.
- **Opus se detiene en esa tarea, y sigue con las demás, solo en tres casos**: (a) habría que cambiar la tienda publicada (una tabla, una columna, una ruta, una regla de negocio o un tema de otra pista más allá de la decisión 13); (b) habría que quitar materia de entrevista listada en la ficha del tema, porque no cabe o porque no se pudo confirmar; (c) habría que cambiar el formato de la app más allá de las decisiones 9 a 11.
- El usuario ratifica las entradas `[por ratificar]` una vez por pull request, en la sesión corta en la que Fable revisa `decisiones.md` de esa tanda. Una entrada que el usuario no acepte se corrige en la sesión siguiente de Opus.

Esta decisión vale para este cambio. Si funciona, se lleva a las reglas del proyecto al cerrar la pista.

### 3. Piloto de dos temas

Antes de escribir el resto, el usuario lee dos temas completos en la vista previa: `select-y-orden-de-ejecucion` (grupo Consultas) y `claves-y-constraints` (grupo Diseño de tablas). Entre los dos ejercitan todo lo nuevo: consultas con su resultado, un error real de PostgreSQL, un ejemplo fuera de la tienda, el paso de proyecto, la sección "En otros motores" y ejercicios con código SQL.

Guion de la parada, que Opus lee al usuario pregunta a pregunta y registra en `decisiones.md`:

1. ¿Entendiste cada consulta leyendo de arriba abajo, sin ejecutar nada?
2. ¿La tabla de resultado debajo de cada consulta se lee bien, también en el teléfono?
3. ¿Quedó claro qué filas son de la tienda y cuál es el ejemplo aparte?
4. ¿El paso "En el proyecto" te ayudó a ver dónde aparece eso en la tienda?
5. ¿La sección "En otros motores" te sirve tal como está, o sobra o falta algo?
6. ¿Algún ejercicio preguntó algo que el tema no explicó?
7. ¿La longitud de cada tema es la adecuada?

Si todas las respuestas son favorables, la sesión 2 empieza sin pasar por Fable. Si alguna no lo es, Opus anota el detalle y lo deja en el relevo como pregunta para Fable 5.2.

### 4. Verificación automática contra PostgreSQL 17

- **Entorno.** Un contenedor `postgres:17`, la imagen del `compose.yaml` de la tienda. Lo levanta el usuario, guiado por Opus. `psycopg[binary]` se añade a `scripts/check/entorno/`.
- **Esquema.** Opus crea las cinco tablas en ese PostgreSQL a partir de los modelos de "Las tablas y la conexión" de `proyecto-tienda.md`, por el camino que la tienda usa de verdad (la migración de Alembic); si ese camino no se puede montar en el entorno, con `SQLModel.metadata.create_all`, y lo anota. Guarda lo que PostgreSQL creó en `scripts/check/sql/esquema.sql`. Ese archivo es la única forma de las tablas que el contenido muestra.
- **Datos.** `scripts/check/sql/datos.sql` inserta las filas de ejemplo de `proyecto-tienda.md`.
- **Script.** Un script en `scripts/check/sql/` que, para cada tema de `content/sql/` y cada idioma: parte de una base con el esquema y los datos, ejecuta en orden los bloques ` ```sql ` del tema y compara lo que devuelve cada uno con el bloque ` ```text ` que lo sigue, si lo hay. Termina con un resumen por tema y un código de salida distinto de cero si algo no coincide. Cómo se marca un bloque que no se ejecuta (un fragmento, una consulta que necesita dos conexiones a la vez, un plan con tiempos) y cómo se deshace lo que un tema modifica lo decide Opus y lo anota; la marca no puede ser visible para el lector ni romper la paridad entre idiomas.
- **Lo que el script no cubre** se ejecuta a mano y se anota por tema en `decisiones.md`: las dos conexiones simultáneas de `aislamiento-y-concurrencia` y el código de Python de `inyeccion-sql` y `n-mas-1-y-orm`.
- El script no entra en `npm test` ni en la compilación: necesita Docker. Se ejecuta en la verificación de cada grupo y su comando queda documentado en `content/README.md`.

### 5. Dieciséis temas en cuatro grupos

La lista, con ids, títulos, orden, frecuencia, conceptos y de qué tema del original sale cada uno, está en `content-map.md`, secciones 1 y 2. Los cambios respecto al original:

- **"Comparaciones clásicas de entrevista" (tema 12) desaparece como tema.** Era una lista de pares; cada par va al tema que lo explica (`content-map.md`, sección 3).
- **Tema nuevo `insert-update-delete`.** El original no tenía un tema para modificar datos; recibe DELETE frente a TRUNCATE frente a DROP.
- **"Subqueries y CTEs" se parte** en `subconsultas` y `ctes-y-union`.
- **"Transacciones, ACID y niveles de aislamiento" se parte** en `transacciones-y-acid` y `aislamiento-y-concurrencia`.

La pista declara cuatro grupos en `tracks.yaml`: `consultas`, `diseno`, `motor` y `aplicacion`.

### 6. Dos entradas de proyecto

- `proyecto-informe-de-ventas`, al final del grupo Consultas: una sola consulta, construida parte por parte, que reúne JOIN, agrupación, CTE y window function.
- `proyecto-esquema-de-la-tienda`, al final del grupo Diseño de tablas: las cinco tablas en SQL, tal como PostgreSQL las creó, con sus claves y restricciones.

Su alcance, sus partes y sus `covers` están en `content-map.md`, sección 5.

### 7. La tienda no cambia; ejemplos aparte

Está desarrollado en `proyecto-tienda.md`, sección "La base de datos de la tienda en la pista SQL": tablas reales, filas de ejemplo, la tabla de ejemplos fuera de la tienda y dónde aparece el proyecto en un tema de SQL. La convención 9 de esa ficha (ejemplo fuera de la tienda) vale desde hoy también para la pista SQL.

Consecuencia para la regla 6 de la guía: en un tema de SQL, el proyecto está en todos los pasos (consultan la base de datos de la tienda), y el paso "En el proyecto:" existe solo cuando la tienda tiene código de Python para esa idea.

### 8. Añadidos al formato

**Lenguaje `sql`.** Un bloque puede declararse ` ```sql `. Se resalta con: palabras clave de SQL, sin distinguir mayúsculas; cadenas entre comillas simples; números; y comentarios `--`. La lista de palabras clave parte de la del original (constante `KW` de `legacy/SQL de Entrevista.html`) y Opus la completa con las que el contenido use. Los colores son los del resto de lenguajes. No se añade ninguna dependencia: el resaltado es el propio de la app.

**Resultado bajo la consulta.** Es una convención de redacción: tras el bloque `sql` va un bloque ` ```text ` con lo que PostgreSQL devolvió, en el formato de tabla de `psql`, incluida su última línea con el número de filas. Un error se muestra igual, con el mensaje real. Como es salida real, queda en inglés en los dos idiomas, y el texto del paso dice qué significa. Una sentencia que no devuelve filas muestra la etiqueta que da PostgreSQL (por ejemplo `INSERT 0 1`). Los comentarios `--` dentro de la consulta siguen explicando el porqué (regla 4 de la guía) y sí se traducen.

- Máximo 15 líneas por bloque, también en el de resultado. Si una tabla no cabe, la consulta selecciona menos columnas o menos filas.
- Para que se lea en el teléfono, una consulta de ejemplo selecciona cuatro columnas como máximo, salvo que el tema necesite más.

**Sección "En otros motores".** Clave `engines`, opcional, en la pestaña En la entrevista, después de los malentendidos. Es una lista, como `myths`. Rótulo: "En otros motores" / "In other engines". Si un idioma la tiene, el otro también. Extensión: de 2 a 4 elementos, cada uno de una o dos frases, que dicen qué cambia en MySQL, SQL Server u Oracle respecto a lo que el tema enseñó en PostgreSQL. Solo entra lo que esté en la ficha del tema o lo que Opus confirme en la documentación oficial de ese motor; una diferencia que no se pueda confirmar es el caso (b) de la decisión 2.

**Lenguaje del código de un ejercicio.** Un ítem de `choice` con `code` puede llevar `lang`, con uno de los lenguajes admitidos; sin `lang`, Python, como hasta ahora. Los dos idiomas deben declarar el mismo.

### 9. Lo que no entra

- **"Arma la query".** Los tres ejercicios de ese tipo del original pasan a opción múltiple: el enunciado es el mismo encargo y las opciones son cuatro consultas completas, una correcta; las incorrectas usan los distractores del original. El constructor interactivo queda para el cambio de demos.
- **Demos y simulacro.** No se migran. `plan-de-cambios` los anota en la tabla de compromisos: las 14 demos de SQL en el punto 6 y el simulacro final de SQL en el punto 7.

### 10. Cómo se escribe un tema de SQL

Se aplica la guía de contenido entera. Lo específico:

- **Modelo de referencia.** No hay un tema modelo de SQL en la guía. El piloto fija el patrón: `select-y-orden-de-ejecucion` para los temas de consultas y `claves-y-constraints` para los de diseño. Hasta entonces, la referencia de tono es el Modelo 1 (construir por capas) y, para `inyeccion-sql` y `n-mas-1-y-orm`, el Modelo 4 (lo que el framework hace sin que se vea).
- **Secciones.** `definition`, `analogy`, `problem`, `code:example`, `bad` y `good`, `bridge:typescript`, `interview`, `myths` y `engines`. No se usan `code:wire` ni `code:server`.
- **Pasos.** De 3 a 5, más el de proyecto si lo hay. El primero es una consulta que parece obvia. Cada paso añade una sola cláusula o una sola idea.
- **Primero las filas, luego la consulta.** El primer paso de cada tema muestra, o recuerda en una frase con enlace, las filas sobre las que se va a consultar, para que el lector pueda prever el resultado.
- **Puente con TypeScript.** Compara con métodos de arreglos u objetos (`filter`, `map`, `reduce`, `Map`). Sin menciones a Angular, NgRx, RxJS ni a ningún framework de frontend, como en la pista Python y FastAPI.
- **Malentendidos.** El original no los tiene. Salen de los errores que el original cuenta en `prob` y en sus pares "así no / así sí", con el formato de la regla 5 y confirmados ejecutando.
- **Fuentes.** La documentación de PostgreSQL 17 (`https://www.postgresql.org/docs/17/`) para todo lo que no se pueda ejecutar; la de SQLAlchemy 2 y SQLModel para los dos temas del grupo SQL en la aplicación; y la del motor correspondiente para "En otros motores".
- **Ejercicios.** Se escriben después del tema y contra su texto (guía, sección "Los ejercicios"). `content-map.md`, sección 6, dice qué ejercicios lleva cada tema. Los del original se vuelven a plantear sobre las filas de la tienda, y su respuesta sale de ejecutar la consulta.

### 11. Guía de contenido

Opus no modifica `openspec/guia-de-contenido.md`. Fable añade a la guía, en este cambio, una sección corta "Temas de SQL" que remite a las decisiones 8 y 10, y una fila en la tabla de modelos cuando el piloto esté leído.

### 12. Conceptos y choques con otras pistas

- Ningún concepto de las pistas publicadas se vuelve a declarar. Los que la pista SQL necesita de ellas se enlazan: `orm`, `sqlalchemy`, `sqlmodel`, `session-orm`, `alembic` (hogar en Python y FastAPI) y `paginacion`, `paginacion-por-cursor`, `idempotencia` (hogar en HTTP y REST).
- El concepto de la inyección SQL no se declara aparte: el tema `inyeccion-sql` es su hogar y los enlaces apuntan al tema. Lo mismo con `joins` y `normalizacion`.
- La lista completa de conceptos nuevos, con nombres y alias en los dos idiomas, está en `content-map.md`, sección 2.

### 13. Enlaces desde las pistas publicadas

Son los únicos cambios fuera de `content/sql/`, en los dos idiomas, sin cambiar ninguna otra palabra del tema:

- `content/python/orm-y-sesiones`: enlazar la transacción a `[[transaccion]]` donde la define (paso 3), la inyección SQL a `[[inyeccion-sql]]` (en `problem` y en el paso 4) y el problema N+1 a `[[n-mas-1]]` (donde lo nombra, en `good`); añadir `transaccion`, `inyeccion-sql` y `n-mas-1` a `related`.
- `content/rest/seguridad-api`: enlazar la inyección SQL a `[[inyeccion-sql]]` la primera vez que el texto la nombra fuera de un título, y añadir `inyeccion-sql` a `related`.
- `content/python/migraciones-con-alembic` no se toca: la entrada `proyecto-esquema-de-la-tienda` ya lo une por `covers`.

Si alguna prueba cuenta los enlaces o los relacionados de esos temas, se adapta.

### 14. Pruebas que dan la pista SQL por vacía

`src/test/app.test.tsx` y `scripts/content/*.test.ts` usan la pista SQL como ejemplo de pista "Próximamente". Se pasan a usar Git o POO, que siguen vacías. Es un cambio de las pruebas, no del comportamiento.

### 15. Integración y versión

- Rama `feature/pista-sql`. Cambio largo, por tandas: un pull request con merge commit por sesión de Opus, cuando el usuario lo pida.
- Tag `v0.3.0` al final, sobre el merge de `develop` en `main`.
- Los commits de Fable sobre `openspec/` los hace Opus al empezar su sesión, con tipo `docs`, si el usuario lo pide.

## Risks / Trade-offs

- **Grupos grandes llenan el contexto de Opus.** Mitigación: la decisión 1 permite partir un grupo en dos sesiones de Opus sin pasar por Fable; las traducciones van a subagentes.
- **El margen "por ratificar" puede dejar pasar una decisión que debió escalarse.** Mitigación: los tres casos de parada son explícitos, cada entrada lleva la marca y el usuario las ve todas una vez por pull request.
- **La verificación depende de Docker.** Si no está en marcha, el script no corre. Mitigación: no forma parte de `npm test`; la verificación de cada grupo lo exige y lo dice.
- **Los datos de ejemplo son pocos para índices.** Con siete pedidos PostgreSQL no usa un índice. Mitigación: `indices-y-explain` trabaja sobre una copia grande, declarada como ejemplo aparte.
- **La salida de `psql` va en inglés en la versión española.** Es el precio de pegar salida real; el texto del paso la explica.

## Temas que se retoman en cambios posteriores

| Tema | Cambio |
|---|---|
| Las 14 demos del original de SQL y el constructor "Arma la query" | Demos (punto 6) |
| El simulacro final del original de SQL | Modos Repasar y Simulacro (punto 7) |
| Llevar la decisión 2 a las reglas del proyecto, si funcionó | Al cerrar esta pista, con el usuario |

## Migration Plan

No hay migración de datos. El orden es el de `tasks.md`: formato y entorno, piloto, parada del usuario, resto del contenido por grupos, enlaces desde las otras pistas, cierre y archivado.

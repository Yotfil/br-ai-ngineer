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
- Lo que este cambio no menciona no se toca: ningún tema de las pistas publicadas cambia, salvo los enlaces de la decisión 13 y la marca de la decisión 17.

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
- **Opus se detiene en esa tarea, y sigue con las demás, solo en tres casos**: (a) habría que cambiar la tienda publicada (una tabla, una columna, una ruta, una regla de negocio o un tema de otra pista más allá de la decisión 13); (b) habría que quitar materia de entrevista listada en la ficha del tema, porque no cabe o porque no se pudo confirmar; (c) habría que cambiar el formato de la app más allá de las decisiones 8 a 10 y 17.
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

- `content/python/orm-y-sesiones`: enlazar la transacción a `[[transaccion]]` donde la define (paso 3), la inyección SQL a `[[inyeccion-sql]]` (en `problem` y en el paso 4) y el problema N+1 a `[[n-mas-1]]` (donde lo nombra, en `bad`; aquí decía `good`, que no lo nombra: corregido en la decisión 21); añadir `transaccion`, `inyeccion-sql` y `n-mas-1` a `related`.
- `content/rest/seguridad-api`: enlazar la inyección SQL a `[[inyeccion-sql]]` la primera vez que el texto la nombra fuera de un título, y añadir `inyeccion-sql` a `related`.
- `content/python/migraciones-con-alembic` no se toca: la entrada `proyecto-esquema-de-la-tienda` ya lo une por `covers`.

Si alguna prueba cuenta los enlaces o los relacionados de esos temas, se adapta.

### 14. Pruebas que dan la pista SQL por vacía

`src/test/app.test.tsx` y `scripts/content/*.test.ts` usan la pista SQL como ejemplo de pista "Próximamente". Se pasan a usar Git o POO, que siguen vacías. Es un cambio de las pruebas, no del comportamiento.

### 15. Integración y versión

- Rama `feature/pista-sql`. Cambio largo, por tandas: un pull request con merge commit por sesión de Opus, cuando el usuario lo pida.
- Tag `v0.3.0` al final, sobre el merge de `develop` en `main`.
- Los commits de Fable sobre `openspec/` los hace Opus al empezar su sesión, con tipo `docs`, si el usuario lo pide.
- El último commit del cambio sube `version` en `package.json` a `0.3.0` (regla del cambio `version-visible`).

### 16. Resultado del piloto: una cláusula de un tema posterior no se nombra sin explicarla

Decidido por el usuario el 2026-12-07, tras la parada del piloto ("Todo como recomiendas"). Su respuesta a la pregunta 1: "hay un tema que se menciona, pero no veo ejemplo entonces no me queda claro … HAVING no veo ejemplo". El párrafo que sigue al error del paso 4 de `select-y-orden-de-ejecucion` metía tres ideas de temas posteriores en cuatro frases: la CTE, el alias en `GROUP BY` y el alias en `HAVING`.

**Regla, para toda la pista y para las siguientes** (está en la guía, regla 2 y punto 15 de la lista de comprobación): una cláusula, una sentencia o una idea que se enseña en un tema posterior solo se nombra si el paso la necesita, con una frase en palabras llanas que diga qué hace y con el enlace a su tema. Nunca se cuenta un detalle, una excepción o un caso límite suyo: eso va en su tema, con su ejemplo. Si el tema de destino es de una sesión posterior, el enlace se anota en la lista de enlaces pendientes de `decisiones.md`, como hasta ahora, y la frase tiene que bastar sola mientras tanto.

**Qué cambia en `select-y-orden-de-ejecucion`** (detalle en su ficha de `content-map.md`):

- La excepción del alias en `GROUP BY` y en `HAVING` sale del tema y pasa a `group-by-y-having`, con su ejemplo ejecutado. No se pierde materia.
- La CTE queda en una sola frase con su enlace, sin ejemplo. El ejemplo va en `ctes-y-union` y continúa este mismo caso.
- `GROUP BY` y `HAVING` siguen en el orden de ejecución, porque el orden completo es materia de entrevista; cada una lleva media frase que dice qué hace, y su enlace.
- El segundo ejercicio no cambia: su distractor "En HAVING" se explica con el orden de ejecución (el alias nace en el `SELECT`, que va después de `HAVING`).

`claves-y-constraints` nombra `BEGIN`, `ROLLBACK` y `UPDATE` con una frase cada uno: ya cumple la regla y no cambia por esta decisión.

### 17. Resultado del piloto: marca visible del ejemplo fuera de la tienda

Decidido por el usuario el 2026-12-07 ("Todo como recomiendas"). Su respuesta a la pregunta 3: "simplemente no es claro, debería resaltarse con un color o algo adicional cuando es el ejercicio de la tienda". El título "Si la tienda lo hiciera: …" y la frase que lo acompaña no bastan.

- **Se marca la excepción, no la tienda.** En SQL casi todos los pasos consultan la tienda; marcarlos todos no distinguiría nada. Lo que lleva marca es el paso o el momento de la convención 9 de `proyecto-tienda.md`.
- **Marca explícita en el archivo.** El título del paso termina en ` {fuera}`, igual en los dos idiomas: `### Paso 4. Si la tienda lo hiciera: \`CHECK\` {fuera}`. La compilación quita la marca del título y deja el paso señalado. No se deduce del texto del título, que varía ("En otra API: …", "Si la tienda limitara el login: …", "Así sería el nivel 3: …", "Nivel 0, en otra API: …").
- **Qué ve quien estudia.** Junto al título del paso, la etiqueta "No está en la tienda" ("Not in the store" en inglés; hasta la decisión 19 decía "Fuera de la tienda" y "Not the store"), y el paso entero (título, texto y bloques, hasta el paso siguiente) con un borde lateral de un color distinto del resto. El color sale de los que el tema visual ya tiene; no se añade uno al tema `cerebro` ni cambia ningún otro paso. Se lee igual a 1280 y a 390 px.
- **El título y la frase no cambian.** La convención 9 sigue pidiendo que el título diga que no es la tienda y que la frase diga qué hace la tienda en su lugar. La marca se suma.
- **Paridad.** Los dos idiomas marcan los mismos pasos; si no, la compilación falla.
- **Dónde se aplica.** En los dos pasos de `claves-y-constraints` (4 y 5), en todo ejemplo aparte de los temas de SQL que faltan, y en los once momentos ya publicados de HTTP y REST que son un ejemplo aparte, en los dos idiomas:

| Tema | Momentos |
|---|---|
| `http-sin-estado` | 4 |
| `autenticacion-autorizacion` | 4 |
| `seguridad-api` | 4 |
| `diseno-api-rest` | 4 |
| `rest-richardson` | 1 y 3 |
| `rate-limiting` | 2 y 3 |
| `rest-vs-alternativas` | 2, 3 y 4 |

  En esos temas solo se añade la marca al título: no cambia ninguna otra palabra.
- **Lo que no es un paso no se marca.** El bloque de servidor de `rate-limiting` y el de `rest-vs-alternativas` son ejemplos aparte dentro de una sección. Si esa sección tiene un título de paso, se marca; si no lo tiene, queda como está y Opus lo anota en `decisiones.md` para que Fable lo revise con el usuario. No se añade un título de paso a una sección publicada para poder marcarla.
- **La pista Python y FastAPI no tiene ninguno** (comprobado en los títulos de paso el 2026-12-07).

Es el caso (c) de la decisión 2: un cambio de formato que no estaba en las decisiones 8 a 10. Sus requisitos están en `specs/content-model` ("Paso marcado como ejemplo fuera de la tienda") y `specs/app-shell` ("Etiqueta del ejemplo fuera de la tienda").

### 18. Entradas ratificadas y orden del trabajo que sigue

**Ratificadas por el usuario el 2026-12-07** (las cuatro `[por ratificar]` del grupo 1):

1. Los números van sin color propio en el resaltado de SQL, como en los demás lenguajes.
2. El alias en `GROUP BY` funciona en PostgreSQL: el distractor del segundo ejercicio es "En HAVING". La frase del paso 4 se mueve según la decisión 16.
3. `bad` y `good` de `claves-y-constraints` no muestran el código que traduce el `IntegrityError` a un 409: queda en una frase. La ficha del tema ya lo dice así.
4. La tienda solo valida la cantidad en un modelo de entrada (`LineaCrear`). Corregida la tabla "Ejemplos fuera de la tienda" de `proyecto-tienda.md`; el error era de Fable.

De las decisiones sin marca del grupo 1, Fable no encontró ninguna que debiera haberse escalado.

**Orden.** Una sola sesión de Opus con dos partes: primero el cambio `version-visible` (su propia rama, hasta verlo en producción) y después las correcciones del piloto en `feature/pista-sql` (grupo "1B" de `tasks.md`). Al terminar, el usuario relee en la vista previa solo el paso 4 de `select-y-orden-de-ejecucion` y la marca nueva. Si responde que sí a las dos cosas, el grupo 2 empieza sin pasar por Fable; si no, vuelve a Fable. Con ese sí, Fable añade los dos temas a la tabla de temas modelo de la guía al revisar la bitácora de la tanda siguiente (decisión 11); mientras tanto ya son la referencia de la pista (decisión 10).

### 19. Segunda lectura del piloto: texto de la etiqueta y aviso de "se explica más adelante"

Decidido por el usuario el 2026-12-07, tras la segunda lectura ("Todo como recomiendas"). Sus respuestas literales están en `decisiones.md`, 1.19.

**1. La etiqueta dice "No está en la tienda" / "Not in the store".** Sus palabras: "no entiendo por qué dice fuera de la tienda pero igual nombra el ejemplo en la tienda … Fuera de la tieda se entiende que no tiene que ver con la tienda". De los trece pasos marcados, nueve son de otra API, tres empiezan por "Si la tienda…" y uno es "Así sería el nivel 3"; el texto anterior solo era exacto en los nueve primeros. El nuevo vale en todos: lo que el paso muestra no está en la tienda, use o no sus tablas.

- Solo cambia el texto de la etiqueta. La marca ` {fuera}`, el borde, su color, los títulos y el contenido de los pasos no cambian.
- Descartado: dos etiquetas distintas (lo hipotético sobre la tienda y lo ajeno). Exigiría una segunda marca en el formato para una diferencia que el título del paso ya dice.
- El nombre de la convención 9 de `proyecto-tienda.md`, "Ejemplo fuera de la tienda", y las expresiones "ejemplo aparte" y "paso fuera de la tienda" de los documentos internos y de `content/README.md` siguen: son nombres de trabajo, no lo que lee quien estudia.

**2. Lo que un paso nombra sin mostrarlo dice que se explica más adelante.** Sus palabras, cuando supo que `GROUP BY` y `HAVING` tienen su tema: "si va a aparecer más adelante entonces está bien y confunde un poco que se nombre acá". Se añade a la regla de la decisión 16 (guía, regla 2 y punto 15 de la lista): cuando un paso nombra una cláusula, una sentencia o una idea de un tema posterior **y no la muestra en ninguno de sus bloques**, la frase dice, además de qué hace, que se explica con su ejemplo en un tema posterior de la pista. Mientras ese tema no exista, la frase va sin enlace; cuando exista, esa misma frase lleva el enlace.

- En el paso 4 de `select-y-orden-de-ejecucion` lo llevan dos menciones: `GROUP BY` y `HAVING` (una sola frase para las dos) y la CTE. Detalle en su ficha de `content-map.md`.
- No se añade un ejemplo de `GROUP BY` ni de `HAVING` a ese paso: adelantaría materia de `group-by-y-having` (decisión 16).
- `claves-y-constraints` no cambia: `BEGIN`, `ROLLBACK` y `UPDATE` se ven en el bloque del propio paso.

**3. Los dos ejemplos aparte sin título de paso se quedan como están.** El bloque de servidor de `rate-limiting` (el cubo de fichas en Python puro) y el de `rest-vs-alternativas` (un endpoint de SSE de otra API) no llevan etiqueta ni borde. Su texto ya dice que no son la tienda, y marcarlos exigiría ampliar el formato para dos bloques.

**Revisión de la bitácora.** De las entradas del grupo 1B y de las del cambio `version-visible` (contrastadas con su `design.md` archivado), Fable no encontró ninguna que debiera haberse escalado. Dos quedan anotadas: el violeta de la marca coincide con el color de la pista POO (tabla de compromisos de la memoria del plan), y el pull request #22 entró con merge commit y no con squash, lo que no se deshace sin reescribir `develop`.

**Orden.** Grupo "1C" de `tasks.md`, en una sesión corta de Opus, que termina con una tercera lectura del usuario: el rótulo nuevo y el paso 4. Si es favorable, el grupo 2 empieza sin pasar por Fable y los dos temas del piloto pasan a ser temas modelo (decisión 18); si no, vuelve a Fable.

### 20. Revisión de las tandas 1C, 2 y 3: entradas ratificadas y tres reglas para lo que falta

Decidido por el usuario el 2026-12-08, en una sola ronda ("Todo como recomiendas"), tras la revisión de Fable de la bitácora de los grupos 1C, 2 y 3. El resumen está en `decisiones.md`, "Revisión de Fable 5.2 de las tandas 1C, 2 y 3".

**1. Ratificadas las seis entradas `[por ratificar]`:** `TIMESTAMPTZ` es un tipo de la tienda (2.1; la fila de "Ejemplos fuera de la tienda" de `proyecto-tienda.md` queda corregida); `ONLY_FULL_GROUP_BY` sin número de versión (2.4); la frase de Kent solo para la 2FN y la 3FN (3.2); los pasos 3 a 5 de `indices-y-explain` con ` {fuera}` (3.4); su paso 4 con los dos casos de "cuándo no se usa" y su `bad` y `good` en Python (3.4); y los pasos 3 y 4 de `aislamiento-y-concurrencia` con ` {fuera}` (3.6).

**2. Un ejemplo aparte que ocupa varios pasos seguidos lleva ` {fuera}` en todos.** Es lo que Opus hizo en `indices-y-explain` y en `aislamiento-y-concurrencia`: un paso que sigue trabajando sobre lo que la tienda no tiene (la copia grande, el descuento del stock) parecería de la tienda sin la etiqueta, y el usuario lee las etiquetas al pie de la letra (1.19). Queda escrito en la convención 9 de `proyecto-tienda.md` y en la guía. Vale para `inyeccion-sql`.

**3. `bad` y `good` no llevan tablas inventadas, ni repiten el ejemplo de un paso.** `bad` y `good` no tienen título y no pueden llevar la marca. Cuando lo riesgoso no existe en la tienda, van en Python, como una variante del código publicado de la tienda (`bad`) frente al publicado (`good`), o en SQL sobre las cinco tablas. Y una ficha no pide el mismo ejemplo en un paso y en `bad` y `good`. Queda escrito en la guía.

**4. La ficha de `inyeccion-sql` cambia en dos puntos** (`content-map.md`, sección 4): los pasos 1 a 4 llevan todos ` {fuera}`, y `bad` y `good` pasan del `ORDER BY` (que se queda en el paso 4) a `buscar_por_email` armada con texto frente a la publicada.

**5. Dos datos del original vuelven a la pista**, con una frase cada uno, si Opus los confirma en la documentación de PostgreSQL 17 (tarea 4.9): `GENERATED … AS IDENTITY` junto a `SERIAL` en "En otros motores" de `tablas-tipos-y-null`, y el uso de GIN para buscar dentro de `JSONB` en "En otros motores" de `indices-y-explain`. Opus los dejó fuera porque no leyó su fuente (2.1 y 3.4); no eran materia obligatoria de la ficha.

**Revisión de la bitácora.** Ninguna entrada sin marca obligaba a detenerse. Tres contradicen la forma de una ficha y debieron llevar `[por ratificar]`; el usuario las acepta: el título "Si la tienda lo hiciera" en el paso 5 de `relaciones-entre-tablas` (3.1; la ficha decía "En otra base de datos", y el ejemplo usa `cliente`); `bad` y `good` de `transacciones-y-acid` en Python y no en SQL (3.5); y un punto añadido a "En otros motores" en `transacciones-y-acid` (Oracle, 3.5) y en `aislamiento-y-concurrencia` (SQL Server, 3.6), porque la ficha daba uno solo y la sección pide de 2 a 4. Este último es un fallo de la ficha, no de Opus. Aceptadas también las salidas parciales del registro de SQLAlchemy (2.2 y 3.5).

**Temas modelo.** Con la tercera lectura favorable (1.23), `select-y-orden-de-ejecucion` y `claves-y-constraints` son los temas modelo de SQL, y la guía lo dice ya sin condición.

**Orden.** Sigue el grupo 4, de Opus. Las tandas 1, 2 y 3 quedan ratificadas y pueden ir a `develop` en un solo pull request con merge commit, cuando el usuario lo pida.

### 21. Revisión de los grupos 4 y 5: entradas ratificadas, dos correcciones y la prueba pasa a regla

Decidido por el usuario el 2026-12-09, en una sola ronda ("Todo como recomiendas"), tras la revisión de Fable de la bitácora de los grupos 4 y 5. El resumen está en `decisiones.md`, "Revisión de Fable 5.2 de los grupos 4 y 5".

**1. Ratificadas las siete entradas `[por ratificar]` del grupo 4:**

- `inyeccion-sql`: los pasos 1 a 5 con psycopg y `cur.execute`, y `text()` de SQLAlchemy en `bad` y `good` (4.1).
- `inyeccion-sql`: cinco pasos y el de proyecto; "duplicar las comillas no basta" con su paso propio (4.1).
- `inyeccion-sql`: el `ORDER BY` pegado con `; DROP TABLE pago`, ejecutado, en el paso 5 (4.1).
- `inyeccion-sql`: el segundo punto de "En otros motores" (4.1). La ficha daba uno y la sección pide de 2 a 4: es un fallo de la ficha, el mismo de la decisión 20.
- `n-mas-1-y-orm`: el paso de proyecto es `crear_pago` leyendo las líneas de un solo pedido (4.2). La ficha pedía un listado con totales que la tienda no tiene: fallo de la ficha.
- `n-mas-1-y-orm`: los pasos 2 y 3 y `bad` y `good` muestran la misma relación (4.2). Es una excepción a la regla 3 de la decisión 20, solo para este tema: debe coincidir con el ejemplo, los nombres y las cifras de `orm-y-sesiones`.
- `orm-y-sesiones`: el enlace al N+1 va en `bad`, donde el texto lo nombra (4.4). La decisión 13 queda corregida.

**2. Aceptado lo que Opus dejó sin marca:** las salidas parciales de los registros de PostgreSQL y de SQLAlchemy y la última línea del error de Python (4.1 y 4.2), porque el texto dice qué se omitió; `raiseload` en un malentendido y no en un paso (4.2); el punto de `GENERATED ALWAYS AS IDENTITY` con tres frases, una más que el máximo de la decisión 8, como excepción (4.9); y la consulta del paso 4 de `n-mas-1-y-orm` sin `cantidad` (4.6).

**3. Revisión de la bitácora.** Ninguna entrada obligaba a detenerse. Dos cambian lo que se lee sin que la ficha lo cubra y debieron llevar `[por ratificar]`; el usuario las acepta: la consulta sin `cantidad` (4.6) y los ejercicios adaptados de los dos temas (4.1 y 4.2: "200 clientes con su número de pedidos" pasa a "200 pedidos con su número de líneas", y la opción correcta del segundo ejercicio de `inyeccion-sql` pasa a lo que el tema explica).

**4. Dos correcciones en `subconsultas`**, de las observaciones de Opus en el grupo 5 (son el grupo 6 de `tasks.md`):

- El título del paso 4, "La subconsulta correlacionada se evalúa por cada fila", sigue afirmando en general lo que la corrección 5.2 limitó a la subconsulta escrita en el `SELECT`. Pasa a "Una subconsulta correlacionada en el `SELECT` se evalúa por cada fila".
- En español, "una unión" puede leerse como `UNION`, que tiene su propio tema. En las dos frases de la corrección 5.2 pasa a "un JOIN". El inglés ya dice "join" y no cambia.

**5. La prueba de este cambio pasa a ser regla del proyecto** (decisiones 1 y 2). En las cuatro sesiones de la pista hubo diecisiete entradas `[por ratificar]`: el usuario las ratificó todas y ninguna obligó a deshacer nada; los grupos grandes cupieron en sus sesiones. Con un ajuste, que sale de los puntos 3 de esta decisión y de la 20: **todo cambio que el usuario verá y que la ficha no cubre lleva la marca `[por ratificar]`, aunque sea pequeño** (un ejercicio replanteado, una consulta estrechada, un punto añadido a una sección). Los tres casos de parada se generalizan así: Opus se detiene solo si habría que cambiar lo ya publicado fuera de lo que el cambio prevé, quitar materia que la ficha lista, o cambiar el formato de la app. Queda escrito en la memoria de reglas, en `openspec/sistema-de-modelos.md` y en `openspec/metodologia-relevo-retomar.md` (versión 0.5).

**Orden.** Una sesión de Opus hace el grupo 6 y, cuando el usuario lo pida: los commits de los grupos 4, 5 y 6, `openspec archive pista-sql`, y un solo pull request a `develop` con merge commit (ninguna tanda tiene pull request). Después, `develop` a `main` y el tag `v0.3.0`.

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
| Llevar la decisión 2 a las reglas del proyecto, si funcionó | Hecho el 2026-12-09 (decisión 21, punto 5) |

## Migration Plan

No hay migración de datos. El orden es el de `tasks.md`: formato y entorno, piloto, parada del usuario, resto del contenido por grupos, enlaces desde las otras pistas, cierre y archivado.

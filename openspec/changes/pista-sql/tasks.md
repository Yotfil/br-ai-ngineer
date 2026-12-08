# Tasks

Cada grupo (`## N.`) es una sesión de Opus. Documentos vinculantes: `design.md` y `content-map.md` de este cambio, `openspec/proyecto-tienda.md` (sobre todo su sección "La base de datos de la tienda en la pista SQL") y `openspec/guia-de-contenido.md`.

## Regla sin excepciones: no se inventa información

Pedida por el usuario el 2026-11-13. Vale para toda tarea que escriba o traduzca contenido, la haga Opus o un subagente; Opus la copia en cada encargo a Sonnet.

1. **Bajo ninguna circunstancia se inventa información.** Ni un dato, ni el nombre de una función, una cláusula o un comando, ni un mensaje de error, ni un número de versión, ni el resultado de una consulta, ni un comportamiento "que seguramente es así".
2. **Toda la información se confirma antes de escribirla.** Cada consulta se ejecuta contra PostgreSQL 17 con las filas de ejemplo y se pega su resultado real. Lo que no se puede ejecutar se comprueba en su fuente: la documentación de PostgreSQL 17, la de SQLAlchemy, SQLModel o psycopg, o la del motor del que se habla en "En otros motores".
3. **Si hay cualquier duda, se busca en internet y se confirma** en una fuente oficial y actual, antes de escribir. Recordar algo no es confirmarlo.
4. **Lo que dice una ficha de `content-map.md` sobre PostgreSQL o sobre otro motor viene de la guía original y está sin confirmar.** Se confirma como todo lo demás.
5. **Lo que no se pueda confirmar no se escribe, y tampoco se quita en silencio.** Si es materia de entrevista de la ficha, es una pregunta para Fable 5.2 (`design.md`, decisión 2, caso b).
6. Cada tarea de verificación deja en `decisiones.md`, por tema, las fuentes consultadas (dirección y fecha) para lo que no se pudo ejecutar.

## Cuándo sigue Opus y cuándo se detiene

`design.md`, decisión 2. Si la ejecución o la fuente contradicen un detalle de una ficha, Opus escribe la versión fiel, la anota en `decisiones.md` con la marca `[por ratificar]` y sigue. Se detiene en esa tarea, y sigue con las demás, solo si habría que: (a) cambiar la tienda publicada o un tema de otra pista más allá de la decisión 13; (b) quitar materia de entrevista de la ficha; (c) cambiar el formato de la app más allá de las decisiones 8 a 10 y 17.

## Qué significa cada tarea de contenido

**"Escribir un tema"** es: crear su carpeta con `meta.yaml` (id, pista, orden, grupo, frecuencia, conceptos y `related` de `content-map.md`, secciones 1 y 2) y su `es.md` completo según la guía y `design.md`, decisiones 8 y 10, con la ficha del tema (`content-map.md`, sección 4) y sus ejercicios (sección 6); ejecutar cada consulta y pegar su resultado real; confirmar en su fuente lo que no se ejecuta; comprobar que toda la "materia de entrevista que sigue" de la ficha quedó explicada; y pasar la lista de comprobación de la guía. Se verifica con `npm run content` en verde, con el script de `scripts/check/sql/` en verde para ese tema, y dejando en `decisiones.md` una línea por tema con: qué se ejecutó a mano, las fuentes, dónde quedó cada punto de la materia de entrevista y, por cada ejercicio, en qué sección del tema está explicado lo que pregunta.

**"Traducir un tema"** es: escribir su `en.md` como traducción del `es.md` terminado, con la misma estructura, los mismos bloques y pasos, los comentarios de SQL y de Python en inglés, los resultados pegados sin tocar y los nombres del código sin tocar. La traducción no añade, quita ni cambia información. Se verifica con `npm run content` en verde, con el script de SQL en verde para el tema en inglés y revisando el diff.

**"Verificación del grupo"** es: ejecutar el script de SQL sobre todas las piezas del grupo en los dos idiomas; ejecutar `npm run typecheck`, `npm test`, `npm run lint` y `npm run build`; anotar los resultados y el número de pruebas en `decisiones.md`; abrir en el navegador una pieza del grupo a 1280 px y a 390 px y comprobar que las tablas de resultado se leen; y listar en el resumen de cierre las entradas `[por ratificar]` de la sesión.

## 1. Formato, entorno y piloto

- [x] 1.1 [opus] Comprobar que la rama es `feature/pista-sql` y que `npm run typecheck`, `npm test`, `npm run lint` y `npm run build` están en verde antes de tocar nada; verificar anotando el número de pruebas que pasan
- [x] 1.2 [opus] Admitir el lenguaje `sql` en los bloques de código y resaltarlo (`design.md`, decisión 8); verificar con pruebas los escenarios "Bloque de SQL", "Lenguaje no admitido" y "La pista REST no cambia" de specs/content-model, y comparando la salida generada de las pistas publicadas antes y después
- [x] 1.3 [opus] Admitir `lang` en el código de un ítem de opción múltiple, con Python por defecto y paridad entre idiomas (`design.md`, decisión 8); verificar con pruebas los escenarios "Opción múltiple con código SQL", "Lenguaje del código distinto entre idiomas" y "Opción múltiple con código" de specs/content-model
- [x] 1.4 [opus] Añadir la sección opcional `engines` al modelo, a la compilación (paridad entre idiomas) y a la pestaña En la entrevista, con los rótulos "En otros motores" e "In other engines" en `src/locales/` (`design.md`, decisión 8); verificar con pruebas los tres escenarios de "Diferencias con otros motores" de specs/content-model y los tres escenarios nuevos de "Pestaña de entrevista en cada tema" de specs/app-shell
- [x] 1.5 [opus] Montar el entorno de verificación (`design.md`, decisión 4; `proyecto-tienda.md`, "Entorno de verificación de la pista SQL"): guiar al usuario para abrir Docker, levantar `postgres:17` y añadir `psycopg[binary]` a `scripts/check/entorno/`, explicando cada comando que teclea; crear las cinco tablas desde los modelos de la tienda y guardar lo que PostgreSQL creó en `scripts/check/sql/esquema.sql`; escribir `scripts/check/sql/datos.sql` con las filas de ejemplo; verificar con una consulta por tabla que el número de filas es 4, 4, 7, 9 y 5, y anotar en `decisiones.md` el tipo real de cada columna y qué pasa al borrar un cliente con pedidos
- [x] 1.6 [opus] Escribir el script de `scripts/check/sql/` que ejecuta los bloques `sql` de un tema y compara su resultado con el bloque `text` que los sigue (`design.md`, decisión 4), con su forma de marcar los bloques que no se ejecutan; verificar con un tema de prueba que detecta un resultado cambiado a mano y que acepta uno correcto, y anotar en `decisiones.md` el mecanismo elegido y el comando
- [x] 1.7 [opus] Declarar los cuatro grupos de la pista `sql` en `content/tracks.yaml` (`content-map.md`, sección 1) y pasar a Git o POO las pruebas que usan la pista SQL como ejemplo de pista vacía (`design.md`, decisión 14); verificar que `npm test` sigue en verde y el escenario "La pista deja de estar pendiente" cuando exista el primer tema
- [x] 1.8 [opus] Escribir y traducir `select-y-orden-de-ejecucion`; es el primer tema de la pista y fija el patrón de un tema de consultas y el de su traducción
- [x] 1.9 [opus] Escribir y traducir `claves-y-constraints`; fija el patrón de un tema de diseño, el del ejemplo fuera de la tienda y el del paso de proyecto
- [x] 1.10 [opus] Actualizar `content/README.md` con el lenguaje `sql`, `lang` en los ejercicios, la sección `engines`, la convención del resultado bajo la consulta y el comando del script de verificación; verificar siguiéndolo para crear un tema de prueba con todo ello, y borrarlo después
- [x] 1.11 [opus] Verificación del grupo
- [x] 1.12 [opus] Parada del piloto (`design.md`, decisión 3): pedir al usuario que publique la rama y lea los dos temas en la vista previa; leerle el guion de siete preguntas, una a una, y registrar sus respuestas en `decisiones.md`. Si todas son favorables, la sesión 2 puede empezar; si alguna no lo es, anotar el detalle, dejarlo en el relevo como pregunta para Fable 5.2 y no empezar el grupo 2

## 1B. Correcciones del piloto

Sesión propia de Opus, después del cambio `version-visible` y antes del grupo 2 (`design.md`, decisiones 16 a 18). No lleva pull request propio: va con la tanda del grupo 1.

- [x] 1.13 [opus] Admitir la marca ` {fuera}` al final de un título de paso (`design.md`, decisión 17): quitarla del título compilado, señalar el paso, exigir paridad entre idiomas y rechazar cualquier otra palabra entre llaves; verificar con pruebas los seis escenarios de "Paso marcado como ejemplo fuera de la tienda" de specs/content-model, y comparando la salida generada de la pista Python y FastAPI antes y después
- [x] 1.14 [opus] Mostrar la etiqueta "Fuera de la tienda" / "Not the store" (rótulos en `src/locales/`) y el borde lateral del paso marcado, con un color que el tema visual ya tenga; verificar con pruebas los cinco escenarios de "Etiqueta del ejemplo fuera de la tienda" de specs/app-shell
- [x] 1.15 [opus] Marcar los pasos 4 y 5 de `claves-y-constraints` y los once momentos de HTTP y REST de la tabla de la decisión 17, en los dos idiomas, sin cambiar ninguna otra palabra; verificar con `git diff` que en `content/rest/` solo cambian esas 22 líneas de título, y anotar en `decisiones.md` qué pasa con el bloque de servidor de `rate-limiting` y el de `rest-vs-alternativas` (decisión 17, "Lo que no es un paso no se marca")
- [x] 1.16 [opus] Corregir el paso 4 de `select-y-orden-de-ejecucion` en los dos idiomas, según su ficha ("Paso 4, corregido tras el piloto"); verificar con `verificar.ts` que las ocho consultas siguen coincidiendo, que el segundo ejercicio sigue preguntando solo lo que el tema explica, y actualizar la tabla de enlaces pendientes de `decisiones.md`
- [x] 1.17 [opus] Actualizar `content/README.md` con la marca ` {fuera}`; verificar que lo que dice coincide con lo que hace la compilación
- [x] 1.18 [opus] Verificación del grupo, sobre los dos temas del piloto y los siete temas de HTTP y REST tocados; abrir en el navegador, a 1280 px y a 390 px, `claves-y-constraints` y `rest-vs-alternativas`, en español y en inglés
- [x] 1.19 [opus] Segunda lectura del piloto (`design.md`, decisión 18): con la rama publicada, pedir al usuario que relea en la vista previa el paso 4 de `select-y-orden-de-ejecucion` y los pasos 4 y 5 de `claves-y-constraints`, y hacerle dos preguntas: "¿Se entiende ahora el paso 4 sin echar en falta un ejemplo?" y "¿Se distingue a la vista el ejemplo que no es la tienda?"; registrar sus respuestas literales en `decisiones.md`. Si las dos son favorables, el grupo 2 puede empezar; si alguna no lo es, dejarlo en el relevo como pregunta para Fable 5.2

## 1C. Correcciones de la segunda lectura

Sesión corta de Opus, antes del grupo 2 (`design.md`, decisión 19). No lleva pull request propio: va con la tanda del grupo 1.

- [x] 1.20 [opus] Cambiar el texto de la etiqueta a "No está en la tienda" / "Not in the store": los rótulos `reader.notStore` de `src/locales/`, las pruebas que los leen y lo que `content/README.md` y los comentarios del código digan del texto de la etiqueta; la marca ` {fuera}`, el borde y el contenido no cambian. Verificar con pruebas los escenarios "Paso fuera de la tienda", "Momento publicado de HTTP y REST" y "Etiqueta en inglés" de specs/app-shell, y con `git diff` que en `content/` solo cambia `README.md`
- [x] 1.21 [opus] Añadir al paso 4 de `select-y-orden-de-ejecucion`, en los dos idiomas, lo que fija su ficha ("Añadido tras la segunda lectura", puntos e, f y g): que `GROUP BY` y `HAVING`, y la CTE, se explican con su ejemplo en un tema posterior; sin bloques nuevos ni ningún otro cambio. Verificar con `verificar.ts` que las ocho consultas siguen coincidiendo y actualizar la tabla de enlaces pendientes de `decisiones.md` con la frase en la que irá cada enlace
- [x] 1.22 [opus] Verificación del grupo, sobre los dos temas del piloto; abrir en el navegador, a 1280 px y a 390 px, en español y en inglés, el paso 4 de `claves-y-constraints` y un momento "En otra API" de `rest-vs-alternativas`, y comprobar que la etiqueta nueva se lee completa
- [x] 1.23 [opus] Tercera lectura del piloto (`design.md`, decisión 19): con la rama publicada, pedir al usuario que relea en la vista previa el paso 4 de `select-y-orden-de-ejecucion` y el paso 4 de `claves-y-constraints`, y hacerle dos preguntas: "¿Se entiende ahora que `GROUP BY` y `HAVING` se explican más adelante?" y "¿Se entiende la etiqueta «No está en la tienda» en el paso «Si la tienda lo hiciera»?"; registrar sus respuestas literales en `decisiones.md`. Si las dos son favorables, el grupo 2 puede empezar y se anota en el relevo que los dos temas ya pueden entrar en la tabla de temas modelo de la guía; si alguna no lo es, dejarlo en el relevo como pregunta para Fable 5.2

## 2. Consultas

- [x] 2.1 [opus] Escribir `tablas-tipos-y-null`
- [x] 2.2 [opus] Escribir `insert-update-delete`
- [x] 2.3 [opus] Escribir `joins`
- [x] 2.4 [opus] Escribir `group-by-y-having`
- [x] 2.5 [opus] Escribir `subconsultas`
- [x] 2.6 [opus] Escribir `ctes-y-union`
- [x] 2.7 [opus] Escribir `window-functions`
- [x] 2.8 [opus] Escribir la entrada `proyecto-informe-de-ventas` en español, con el alcance, las partes y los `covers` de `content-map.md`, sección 5; ejecutar la consulta de cada parte y la consulta completa; verificar el escenario "Entradas de proyecto de la pista" de specs/content-model para esta entrada
- [x] 2.9 [sonnet: como 1.8] Traducir las ocho piezas del grupo; un subagente por pieza, en paralelo
- [x] 2.10 [opus] Verificación del grupo; además, anotar una vez en `decisiones.md` el motivo por el que cinco temas del grupo no llevan paso de proyecto (`proyecto-tienda.md`, "Dónde aparece el proyecto en un tema de SQL")

## 3. Diseño de tablas, índices y transacciones

- [x] 3.1 [opus] Escribir `relaciones-entre-tablas`
- [x] 3.2 [opus] Escribir `normalizacion`
- [x] 3.3 [opus] Escribir la entrada `proyecto-esquema-de-la-tienda` en español, con el alcance, las partes y los `covers` de `content-map.md`, sección 5, y el SQL de `scripts/check/sql/esquema.sql`; verificar el escenario "Entradas de proyecto de la pista" de specs/content-model para esta entrada
- [x] 3.4 [opus] Escribir `indices-y-explain`, con la copia grande de `pedido` como ejemplo aparte y planes cuya salida no cambie entre ejecuciones (ficha del tema, "Notas para quien redacta")
- [x] 3.5 [opus] Escribir `transacciones-y-acid`
- [x] 3.6 [opus] Escribir `aislamiento-y-concurrencia`, ejecutando a mano con dos conexiones los pasos que el script no cubre y anotando en `decisiones.md` lo que se vio en cada una
- [x] 3.7 [sonnet: como 1.9] Traducir las seis piezas del grupo; un subagente por pieza, en paralelo
- [x] 3.8 [opus] Verificación del grupo; además, comprobar los escenarios "Temas partidos" y "Tablas del proyecto de ejemplo" de specs/content-model sobre lo escrito hasta aquí

## 4. SQL en la aplicación, enlaces y cierre

- [ ] 4.1 [opus] Escribir `inyeccion-sql`, ejecutando su código de Python contra PostgreSQL (ficha del tema, "Notas para quien redacta")
- [ ] 4.2 [opus] Escribir `n-mas-1-y-orm`, con el mismo ejemplo, los mismos nombres y las mismas cifras que `content/python/orm-y-sesiones`, y el SQL que el registro muestra de verdad
- [ ] 4.3 [sonnet: como 1.8] Traducir las dos piezas del grupo; un subagente por pieza, en paralelo
- [ ] 4.4 [opus] Enlazar desde las pistas publicadas (`design.md`, decisión 13): en `orm-y-sesiones`, la transacción, la inyección SQL y el problema N+1, con sus tres `related`; en `seguridad-api`, la inyección SQL, con su `related`; en los dos idiomas y sin cambiar ninguna otra palabra; añadir los enlaces pendientes de las sesiones anteriores y comprobar que la lista de `decisiones.md` quedó vacía; adaptar las pruebas que cuenten enlaces o relacionados de esos temas; verificar los escenarios "Hogar del problema N+1", "Hogar de la inyección SQL" y "Concepto compartido con Python" de specs/content-model y "Enlace entre Python y SQL" de specs/concept-graph
- [ ] 4.5 [opus] Comprobar la pista entera contra specs/content-model: los escenarios "Cobertura de la pista", "Comparaciones repartidas", "Temas partidos", "Entradas de proyecto de la pista", "Tablas del proyecto de ejemplo", "La pista deja de estar pendiente" y "Sin menciones a frameworks de frontend"; añadir una prueba de la pista, como la de la pista Python, que fije el número de piezas, los grupos y el hogar de los conceptos
- [ ] 4.6 [opus] Recorrer en el navegador, en español e inglés: desplegar la pista SQL con sus cuatro subtítulos, abrir un tema de cada grupo y las dos entradas de proyecto, responder un ejercicio con código SQL, saltar a `orm-y-sesiones` desde el panel de relacionados de `n-mas-1-y-orm` y volver; repetir a 390 px; comprobar en el cerebro los escenarios "La pista SQL ya tiene contenido" y "Enlace entre Python y SQL" de specs/concept-graph; reanudar las animaciones al terminar
- [ ] 4.7 [opus] Actualizar `README.md` y `content/README.md` con la pista SQL; verificar que lo que dicen coincide con lo que hay; y subir `version` en `package.json` a `0.3.0` (`design.md`, decisión 15)
- [ ] 4.9 [opus] Devolver dos datos del original (`design.md`, decisión 20, punto 5), en los dos idiomas, cada uno con una frase y solo si se confirma en la documentación de PostgreSQL 17 (dirección y cita literal en `decisiones.md`): en "En otros motores" de `tablas-tipos-y-null`, que PostgreSQL tiene también `GENERATED … AS IDENTITY`, la forma del estándar de SQL, junto a `SERIAL`; en "En otros motores" de `indices-y-explain`, que GIN es el índice que se usa para buscar dentro de una columna `JSONB`. Sin cambiar ninguna otra palabra; lo que no se confirme no se escribe y se anota `[por ratificar]`. Verificar con `verificar.ts` sobre los dos temas y con `git diff` que solo cambian esas frases. Va antes de la 4.8
- [ ] 4.8 [opus] Verificación del grupo, sobre la pista entera en los dos idiomas; dejar en el relevo, para Fable 5.2, la lista completa de entradas `[por ratificar]` que el usuario aún no haya ratificado

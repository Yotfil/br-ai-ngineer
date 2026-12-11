# Tasks

Cada grupo (`## N.`) es una sesión de Opus. Documentos vinculantes: `design.md` y `content-map.md` de este cambio, `openspec/proyecto-tienda.md` (sobre todo su sección "La tienda en la pista POO") y `openspec/guia-de-contenido.md` (sobre todo "Temas de POO").

## Regla sin excepciones: no se inventa información

Pedida por el usuario el 2026-11-13. Vale para toda tarea que escriba o traduzca contenido, la haga Opus o un subagente; Opus la copia en cada encargo a Sonnet.

1. **Bajo ninguna circunstancia se inventa información.** Ni un dato, ni el nombre de una función, un decorador o un módulo, ni un mensaje de error, ni un número de versión, ni la salida de un programa, ni un comportamiento "que seguramente es así".
2. **Toda la información se confirma antes de escribirla.** Cada bloque de Python ejecutable se ejecuta y se pega su salida real. Lo que no se puede ejecutar se comprueba en su fuente: la documentación de Python 3.14, la de Pydantic, FastAPI o SQLAlchemy, o la del lenguaje del que se habla (`content-map.md`, "Fuentes de lo que no se ejecuta").
3. **Si hay cualquier duda, se busca en internet y se confirma** en una fuente oficial y actual, antes de escribir. Recordar algo no es confirmarlo.
4. **Lo que dice una ficha de `content-map.md` sobre Python o sobre otro lenguaje viene de la guía original y está sin confirmar**, salvo la tabla "Lo que Fable ejecutó", que Opus vuelve a ejecutar. Se confirma como todo lo demás.
5. **Lo que no se pueda confirmar no se escribe, y tampoco se quita en silencio.** Si es materia de entrevista de la ficha, es una pregunta para Fable 5.2. La única excepción está escrita en `content-map.md`: quién formuló un principio de SOLID o de qué libro sale un patrón no es materia de la ficha, y si no se confirma, el tema va sin ese dato.
6. Cada tarea de contenido deja en `decisiones.md`, por tema, las fuentes consultadas (dirección y fecha) para lo que no se pudo ejecutar.

## Cuándo sigue Opus y cuándo se detiene

Regla del proyecto desde el 2026-12-09. Si la ejecución o la fuente contradicen un detalle de una ficha, o la ficha tiene un hueco de forma, Opus escribe la versión fiel, la anota en `decisiones.md` con la marca `[por ratificar]` y sigue. **Todo cambio que el usuario verá y que la ficha no cubre lleva la marca, aunque sea pequeño** (un ejercicio replanteado, un paso fundido con otro, un ejemplo aislado distinto del de `content-map.md`, sección 3, un tema sin paso de proyecto que la ficha sí preveía).

Se detiene en esa tarea, y sigue con las demás, solo si habría que: (a) cambiar la tienda publicada o un tema de otra pista más allá de los enlaces de `design.md`, decisión 9; (b) quitar materia de entrevista que la ficha lista; (c) cambiar el modelo de contenido, la compilación o el formato de la app más allá de `design.md`, decisión 6; (d) partir, fundir o reordenar temas.

## Qué significa cada tarea de contenido

**"Escribir un tema"** es: crear su carpeta en `content/oop/` con `meta.yaml` (id, pista, orden, grupo, frecuencia, conceptos y `related` de `content-map.md`, secciones 1 y 2) y su `es.md` completo según la guía y `design.md`, decisiones 2 y 10, con la ficha del tema (`content-map.md`, sección 4), las clases aisladas de la sección 3 y sus ejercicios (sección 6); ejecutar cada bloque y pegar su salida real; confirmar en su fuente lo que no se ejecuta; comprobar que toda la "materia de entrevista que sigue" de la ficha quedó explicada; comprobar la regla de los nombres (`design.md`, decisión 2); y pasar la lista de comprobación de la guía. Se verifica con `npm run content` en verde, con `uv run --project scripts/check/entorno python scripts/check/python-blocks.py` en verde sobre el `es.md`, y dejando en `decisiones.md` una entrada por tema con: las fuentes, dónde quedó cada punto de la materia de entrevista, los enlaces que quedan pendientes y, por cada ejercicio, en qué sección del tema está explicado lo que pregunta.

**"Traducir un tema"** es: escribir su `en.md` como traducción del `es.md` terminado, con la misma estructura, los mismos bloques y pasos, los comentarios y los textos que el código imprime en inglés, y los nombres del código sin tocar. La traducción no añade, quita ni cambia información. Como el texto impreso cambia de idioma, la salida escrita se obtiene ejecutando el bloque traducido, no traduciéndola a mano. Se verifica con `npm run content` en verde, con `python-blocks.py` en verde sobre el `en.md` y revisando el diff.

**"Verificación del grupo"** es: ejecutar `python-blocks.py` sobre todas las piezas del grupo en los dos idiomas; ejecutar `npm run typecheck`, `npm test`, `npm run lint` y `npm run build`; anotar los resultados y el número de pruebas en `decisiones.md`; abrir en el navegador una pieza del grupo a 1280 px y a 390 px y comprobar que ningún bloque obliga a desplazarse de lado más que los de la pista Python; añadir los enlaces pendientes que ya se puedan; y listar en el resumen de cierre las entradas `[por ratificar]` de la sesión.

## 1. Marca, entorno y piloto

- [x] 1.1 [opus] Comprobar que la rama es `feature/pista-poo` y que `npm run typecheck`, `npm test`, `npm run lint` y `npm run build` están en verde antes de tocar nada; verificar anotando el número de pruebas que pasan
- [x] 1.2 [opus] Cambiar el borde y la etiqueta del paso fuera de la tienda a un trazo discontinuo de color neutro, en todas las pistas (`design.md`, decisión 6); verificar con pruebas los escenarios de "Etiqueta del ejemplo fuera de la tienda" de specs/app-shell que se puedan probar sin navegador, y en el navegador, a 1280 y a 390 px, sobre `claves-y-constraints` (SQL) y `rest-vs-alternativas` (HTTP y REST); anotar en `decisiones.md` el color y el grosor elegidos
- [x] 1.3 [opus] Declarar los tres grupos de la pista `oop` en `content/tracks.yaml` (`content-map.md`, sección 1) y adaptar las pruebas que dan la pista POO por vacía (`design.md`, decisión 13); verificar que `npm test` sigue en verde
- [x] 1.4 [opus] Comprobar que `scripts/check/python-blocks.py` cubre lo que la pista necesita (clases, `abc`, `typing`, `dataclasses`, errores con su última línea, un ejemplo de varios archivos) con un tema de prueba que luego se borra; si le falta algo, ajustarlo sin cambiar lo que hace con las pistas publicadas, y verificar ejecutándolo sobre un tema de `content/python/` antes y después
- [x] 1.5 [opus] Escribir y traducir `clases-y-objetos`; es el primer tema de la pista y fija el patrón de un tema de POO y el de su traducción
- [x] 1.6 [opus] Escribir y traducir `solid`, con los enlaces a temas que aún no existen como frases sin enlace (`design.md`, decisión 5) y la lista de pendientes en `decisiones.md`
- [x] 1.7 [opus] Actualizar `content/README.md` con lo propio de un tema de POO (las tres clases de paso, la regla de los nombres y el comando de `python-blocks.py`); verificar que lo que dice coincide con lo que hay
- [x] 1.8 [opus] Verificación del grupo; además, comprobar el escenario "La pista deja de estar pendiente" de specs/content-model y "La pista POO ya tiene contenido" de specs/concept-graph
- [x] 1.9 [opus] Parada del piloto (`design.md`, decisión 5): pedir al usuario que publique la rama y lea los dos temas en la vista previa; leerle el guion de siete preguntas, una a una, y registrar sus respuestas en `decisiones.md`. Si todas son favorables, la sesión 2 puede empezar; si alguna no lo es, anotar el detalle, dejarlo en el relevo como pregunta para Fable 5.2 y no empezar el grupo 2

## 1B. Corrección del piloto

Sesión propia y corta de Opus, antes del grupo 2 (`design.md`, decisión 15). No lleva pull request propio: va con la tanda del grupo 1.

- [x] 1.10 [opus] Reescribir `definition` de `solid` en `es.md` y `en.md` según su ficha (`content-map.md`, "Entender, corregido tras el piloto"): la lista de cinco puntos, con el nombre en inglés entre paréntesis solo en español, sin cambiar ninguna otra sección del tema; antes, buscar `solid` en `src/test/` y en `scripts/content/` por si una prueba lee texto de la definición, y adaptarla; verificar con `npm run content` en verde, con `git diff` que en `content/` solo cambia esa sección de los dos archivos, y pasando las preguntas 1, 2 y 11 de la lista de comprobación de la guía sobre la definición nueva
- [x] 1.11 [opus] Mirar la lista en el navegador, en la pestaña Entender de `solid`, en español y en inglés, a 1280 y a 390 px: que se vea como lista, que ningún punto se recorte y que la página no se desplace de lado; si le falta estilo, aplicar `design.md`, decisión 15, punto 6, y anotarlo `[por ratificar]`; ejecutar `python-blocks.py` sobre las dos piezas, `npm run typecheck`, `npm test`, `npm run lint` y `npm run build`, y anotar los resultados en `decisiones.md`
- [x] 1.12 [opus] Lectura corta del usuario (`design.md`, decisión 15, punto 7): con su sí, subir la rama para que la vea en la vista previa; leerle las dos preguntas, una a una, y registrar sus respuestas en `decisiones.md`. Si las dos son favorables, el grupo 2 puede empezar en otra sesión de Opus, sin pasar por Fable; si alguna no lo es, anotar el detalle, dejarlo en el relevo como pregunta para Fable 5.2 y no empezar el grupo 2

## 2. Clases y pilares

- [x] 2.1 [opus] Escribir `atributos-y-metodos-de-clase`
- [x] 2.2 [opus] Escribir `encapsulamiento-y-abstraccion`; fija el patrón del paso "Si la tienda lo hiciera" en la pista
- [x] 2.3 [opus] Escribir `herencia`
- [x] 2.4 [opus] Escribir `polimorfismo`
- [x] 2.5 [opus] Escribir `cuatro-pilares`, después de los tres anteriores y enlazándolos
- [x] 2.6 [opus] Escribir la entrada `proyecto-las-clases-de-la-tienda` en español, con el alcance, las partes y los `covers` de `content-map.md`, sección 5, copiando el código de los temas publicados que la ficha nombra; verificar el escenario "Entradas de proyecto de la pista" de specs/content-model para esta entrada
- [x] 2.7 [sonnet: como 1.5] Traducir las seis piezas del grupo; un subagente por pieza, lanzado al terminar el español de esa pieza. Solo Opus ejecuta `python-blocks.py` sobre el resultado
- [x] 2.8 [opus] Verificación del grupo; además, comprobar los escenarios "Tema de herencia" y "Clases del proyecto de ejemplo" de specs/content-model, y "Paso marcado en un tema de POO" de specs/app-shell sobre `encapsulamiento-y-abstraccion`

## 3. Diseño de clases

- [x] 3.0 [opus] Corregir el segundo malentendido de `herencia`, en `es.md` y `en.md` (`design.md`, decisión 17, punto 3): la frase dice que el padre común es del ejemplo aparte ("en el ejemplo del padre común, `except ErrorDeTienda` atrapa un `EmailYaRegistrado`"), sin cambiar ninguna otra palabra; verificar con `git diff` que solo cambia esa línea en cada idioma y con `npm run content` en verde
- [x] 3.1 [opus] Escribir `clases-abstractas-y-protocolos`
- [x] 3.2 [opus] Escribir `composicion-vs-herencia`
- [x] 3.3 [opus] Escribir `inyeccion-de-dependencias`
- [x] 3.4 [opus] Escribir `acoplamiento-y-cohesion`
- [x] 3.5 [opus] Escribir `inmutabilidad-por-diseno`, enlazando y sin volver a explicar lo que vive en la pista Python (ficha del tema)
- [x] 3.6 [opus] Escribir la entrada `proyecto-la-regla-del-stock` en español, con el alcance, las partes y los `covers` de `content-map.md`, sección 5; verificar el escenario "Entradas de proyecto de la pista" de specs/content-model para esta entrada
- [x] 3.7 [sonnet: como 1.5] Traducir las seis piezas del grupo; un subagente por pieza, lanzado al terminar el español de esa pieza. Solo Opus ejecuta `python-blocks.py` sobre el resultado
- [x] 3.8 [opus] Poner en `solid`, en los dos idiomas, los enlaces que quedaron pendientes en el piloto y que ya tienen destino, sin cambiar ninguna otra palabra; verificar con `git diff`
- [x] 3.9 [opus] Verificación del grupo; además, comprobar los escenarios "Concepto compartido con Python" y "Argumento por defecto mutable" de specs/content-model

## 4. Patrones, enlaces y cierre

- [x] 4.0 [opus] Dos retoques del grupo 3, en `es.md` y `en.md` (`design.md`, decisión 18, punto 4), sin cambiar ninguna otra palabra: en el paso 2 de `acoplamiento-y-cohesion`, la frase que presenta el primer bloque dice que el `Carrito` es el del paso anterior, reducido a su lista de precios; en `bad` y `good` de `clases-abstractas-y-protocolos`, alinear los comentarios de las líneas de `Resumen` con los demás del bloque. Verificar con `npm run content` y `python-blocks.py` en verde sobre las cuatro piezas; si las carpetas siguen sin seguimiento, con reemplazos que exijan una sola coincidencia
- [x] 4.1 [opus] Escribir `strategy-y-factory`
- [x] 4.2 [opus] Escribir `observer-y-singleton`
- [x] 4.3 [sonnet: como 1.5] Traducir las dos piezas del grupo; un subagente por pieza. Solo Opus ejecuta `python-blocks.py` sobre el resultado
- [x] 4.4 [opus] Enlazar desde la pista Python (`design.md`, decisión 9): los cinco temas de la tabla, cada uno con su `related` y su enlace en el texto, en los dos idiomas y sin cambiar ninguna otra palabra; añadir los enlaces pendientes de las sesiones anteriores y comprobar que la lista de `decisiones.md` quedó vacía; adaptar las pruebas que cuenten enlaces o relacionados de esos temas; verificar los escenarios "Hogar de la inyección de dependencias" y "Hogar de la inmutabilidad" de specs/content-model y "Enlace entre Python y POO" de specs/concept-graph
- [x] 4.5 [opus] Comprobar la pista entera contra specs/content-model: todos los escenarios de "Pista POO completa" y el escenario cambiado de "Pista SQL completa"; añadir una prueba de la pista, como `scripts/content/pista-sql-completa.test.ts`, que fije el número de piezas, los grupos, el hogar de los conceptos y la regla de los nombres
- [x] 4.6 [opus] Recorrer en el navegador, en español e inglés: desplegar la pista POO con sus tres subtítulos, abrir un tema de cada grupo y las dos entradas de proyecto, responder un ejercicio de cada tipo, saltar a `inyeccion-con-depends` desde el panel de relacionados de `inyeccion-de-dependencias` y volver; repetir a 390 px; comprobar en el cerebro los escenarios de specs/concept-graph; reanudar las animaciones al terminar
- [x] 4.7 [opus] Actualizar `README.md` y `content/README.md` con la pista POO; verificar que lo que dicen coincide con lo que hay; y subir `version` en `package.json` a `0.4.0` (`design.md`, decisión 14)
- [x] 4.8 [opus] Verificación del grupo, sobre la pista entera en los dos idiomas; dejar en el relevo, para Fable 5.2, la lista completa de entradas `[por ratificar]` que el usuario aún no haya ratificado

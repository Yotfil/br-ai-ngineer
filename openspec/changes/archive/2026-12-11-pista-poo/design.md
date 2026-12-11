# Design

## Context

- La pista `oop` existe en `content/tracks.yaml` sin temas, con el color `#a78bfa` (violeta). La fuente es `legacy/POO en Python para entrevistas.html`: la única guía en HTML estático. Cada tema es una `<section class="tema">` con `data-id`, `data-title` y `data-freq`, y dentro lleva, según el tema: una entradilla (`p.lead`), una analogía (`.analogy`), bloques de código (`pre.code`, a veces en pares `.codepair` con las etiquetas "mal" y "bien"), tablas comparativas, tarjetas (`.card`), pestañas (`.tabs` y `.panel`), una nota "Detalle de Python" (`.pynote`), un puente (`.bridge`, casi siempre "Puente con Angular"), una respuesta de entrevista (`.say`), una demo (`.demo`) y, en tres temas, un cuestionario (`data-quiz`). El tema 13 es el simulacro: nueve tarjetas de pregunta abierta (`FLASH`) y un test de doce preguntas (`QUIZ.final`).
- El original no tiene `prob` (qué pasa sin el concepto) ni malentendidos, y sus ejemplos usan dominios sueltos (cuenta bancaria, facturas, modelos de IA), no la tienda.
- **La tienda está hecha con funciones y módulos, no con clases** (`openspec/proyecto-tienda.md`, "Las capas y `crear_pedido` con la regla del stock"). Sus clases son: las tablas (`Producto`, `Cliente`, `Pedido`, `LineaPedido`, `Pago`), los modelos de entrada y salida (`ClienteBase`, `ClienteCrear`, `ClientePublico`, `PedidoCrear`…), dos errores propios (`StockInsuficiente`, `EmailYaRegistrado`) y `Settings`.
- Ningún tema publicado explica qué es una clase. `dataclasses-y-pydantic` presenta `__init__` en una frase; `excepciones` y `modelos-y-response-model` usan la herencia sin explicarla; `tipado-y-type-hints` nombra `typing.Protocol` en su puente. El argumento por defecto mutable ya vive en `funciones-y-parametros` (concepto `default-mutable`), y los alias, las copias e `is` frente a `==`, en `identidad-copias-mutabilidad`.
- El modelo de contenido ya tiene todo lo que la pista necesita: pasos con título, la marca ` {fuera}`, entradas de proyecto, los tres tipos de ejercicio y el resaltado de Python. `scripts/check/python-blocks.py` ya ejecuta los bloques de Python de un tema y compara la salida escrita con la real.
- Decisiones del usuario del 2026-12-10 ("Todo como recomiendas"), sobre siete propuestas de Fable 5.2: son las decisiones 2 a 9 de abajo.

## Reglas de implementación

- Documentos vinculantes: este `design.md`, `content-map.md` de este cambio, `openspec/proyecto-tienda.md` (sobre todo su sección "La tienda en la pista POO") y `openspec/guia-de-contenido.md` (sobre todo "Temas de POO").
- La regla de no inventar información está al inicio de `tasks.md` y vale para toda tarea de contenido.
- Vale la regla del proyecto de grupos grandes y margen `[por ratificar]` (memoria de reglas; `openspec/sistema-de-modelos.md`): cuándo sigue Opus y cuándo se detiene está al inicio de `tasks.md`.
- Lo que este cambio no menciona no se toca: ningún tema de las pistas publicadas cambia, salvo los enlaces de la decisión 9.

## Goals / Non-Goals

**Goals**

- Que alguien que programa y nunca ha escrito una clase pueda estudiar la pista de arriba abajo y responder las preguntas de entrevista del original.
- Que cada bloque de Python publicado esté ejecutado y su salida sea la real.
- Cerrar los compromisos pendientes: inyección de dependencias, inmutabilidad, dataclasses y el color de la marca.

**Non-Goals**

- Demos interactivas (punto 6 del plan) y simulacro final (punto 7).
- Cambiar la tienda: ni clases nuevas, ni métodos en sus tablas, ni rutas, ni reglas de negocio.
- Enseñar POO en otro lenguaje: la pista es Python; Java, C# y TypeScript aparecen solo donde la diferencia se pregunta en entrevista.
- Cambiar el modelo de contenido o la compilación.

## Decisions

### 1. Cuatro sesiones de Opus

`tasks.md` tiene cuatro grupos, y cada uno es una sesión: (1) marca, entorno y piloto; (2) Clases y pilares; (3) Diseño de clases; (4) Patrones, enlaces y cierre. Desde el 2026-12-10 hay además un grupo corto de corrección tras el piloto, el 1B, con su propia sesión (decisión 15). Si el contexto de una sesión se llena antes de acabar el grupo, Opus hace `/relevo` y otra sesión de Opus sigue con el mismo grupo, sin pasar por Fable.

### 2. La tienda no cambia; cómo aparece en un tema de POO

Decidido por el usuario el 2026-12-10. La tienda publicada sigue como está: con funciones y módulos. Eso también se enseña: en Python no todo tiene que ser una clase, y la pista lo dice donde venga al caso.

Un tema de POO tiene tres clases de paso:

1. **Pasos con código mínimo y aislado** (convención 2 de la tienda). Usan clases pequeñas del mundo de una tienda en línea que la tienda **no** tiene: un carrito, un notificador, un cupón, un envío. Se pueden copiar y ejecutar tal cual. No llevan marca.
2. **El paso "En el proyecto:"**, el último numerado. Muestra dónde la tienda publicada ya usa la idea, con la ruta del archivo. La tabla "Dónde aparece cada idea en la tienda" de `proyecto-tienda.md` dice qué código es, tema por tema, y en qué tema publicado está. Si un tema no tiene un lugar natural, no se fuerza y se anota (convención 5).
3. **El paso "Si la tienda lo hiciera: …"**, con la marca ` {fuera}`. Muestra cómo quedaría un trozo de la tienda con una idea que la tienda no usa (por ejemplo, la pasarela de pagos detrás de un contrato). La frase que lo acompaña dice qué hace la tienda en su lugar. Solo en los casos que lista la ficha del tema; otro del mismo tipo, Opus lo anota `[por ratificar]`.

**Regla de los nombres.** Un bloque que no está en un paso marcado ` {fuera}` ni es el paso de proyecto no define una clase llamada `Producto`, `Cliente`, `Pedido`, `LineaPedido`, `Pago`, `Settings`, `StockInsuficiente`, `EmailYaRegistrado` ni ninguno de los modelos de entrada y salida de la tienda. Así el lector nunca ve dos `Pedido` distintos sin que la app le avise. Vale también para `bad` y `good`, que no tienen título y no pueden llevar la marca: van con las clases aisladas del tema, o como una variante del código publicado de la tienda frente al publicado.

**Una sola familia de ejemplos aislados.** Para que los temas se lean seguidos, los pasos aislados reutilizan las mismas clases pequeñas de tema en tema cuando la idea lo permite. `content-map.md`, sección 3, fija cuáles son y qué tema presenta cada una.

### 3. Catorce temas en tres grupos

La lista, con ids, títulos, orden, frecuencia, conceptos y de qué tema del original sale cada uno, está en `content-map.md`, secciones 1 y 2. Los cambios respecto al original:

- **Tema nuevo `herencia`.** El original la explicaba solo dentro de "Los cuatro pilares" y de "Composición vs. herencia".
- **"Los cuatro pilares" queda como tema corto de repaso** (`cuatro-pilares`), al final de su grupo. Sus cuatro pestañas "Cada pilar en un proyecto real" se reparten: cada una va al tema de su pilar.
- **"Encapsulamiento vs. abstracción"** recibe el pilar del encapsulamiento y el de la abstracción.
- **"Patrones de diseño" se parte** en `strategy-y-factory` y `observer-y-singleton`.
- **"Estático vs. de instancia" sube** al segundo puesto, como `atributos-y-metodos-de-clase`: es base para lo demás.
- **"Mutabilidad" pasa a `inmutabilidad-por-diseno`.** Conserva solo la inmutabilidad como decisión de diseño. Qué tipos son mutables, los alias, las copias y el argumento por defecto mutable ya viven en la pista Python: se enlazan y no se vuelven a explicar.
- **SOLID es un solo tema de cinco pasos**, uno por letra. Es el más largo de la pista; por eso está en el piloto (decisión 5). Si el usuario lo encuentra largo, se parte antes de escribir el resto, y es una pregunta para Fable 5.2.

La pista declara tres grupos en `tracks.yaml`: `clases`, `diseno-de-clases` y `patrones`.

### 4. Dos entradas de proyecto

- `proyecto-las-clases-de-la-tienda`, al final del grupo Clases y pilares: las clases que la tienda ya tiene, una por parte.
- `proyecto-la-regla-del-stock`, al final del grupo Diseño de clases: la regla del stock pieza por pieza, para ver quién decide, quién lanza el error y quién responde.

Todo su código es el publicado. Su alcance, sus partes y sus `covers` están en `content-map.md`, sección 5. El grupo Patrones de diseño no lleva entrada: son dos temas.

### 5. Piloto de dos temas

Antes de escribir el resto, el usuario lee dos temas completos en la vista previa: `clases-y-objetos` (fija el patrón de un tema de POO: pasos aislados, paso de proyecto, puente, ejercicios) y `solid` (el más largo de la pista). Ninguno de los dos lleva un paso ` {fuera}`: la marca, con su color nuevo, se mira en un tema publicado que sí los tiene, `claves-y-constraints`.

`solid` se escribe antes que los temas que explica por delante (`herencia`, `clases-abstractas-y-protocolos`, `inyeccion-de-dependencias`): lo que necesite de ellos lo nombra con una frase que dice qué es y dice que tiene su tema en la pista (regla 2 de la guía); el enlace queda pendiente y se añade cuando ese tema exista. Opus lleva la lista de enlaces pendientes en `decisiones.md`.

Guion de la parada, que Opus lee al usuario pregunta a pregunta y registra en `decisiones.md`:

1. ¿Entendiste cada paso leyendo de arriba abajo, sin ejecutar nada?
2. ¿Quedó claro qué código es un ejemplo pequeño, con clases que la tienda no tiene, y cuál es de la tienda?
3. ¿El paso "En el proyecto" te ayudó a ver dónde aparece eso en la tienda?
4. En `claves-y-constraints`, de la pista SQL: ¿la marca "No está en la tienda", con su color nuevo, se distingue bien del resto, también en el teléfono?
5. ¿`solid` tiene la longitud adecuada, o prefieres partirlo?
6. ¿Algún ejercicio preguntó algo que el tema no explicó?
7. ¿El puente con TypeScript te sirve tal como está?

Si todas las respuestas son favorables, la sesión 2 empieza sin pasar por Fable. Si alguna no lo es, Opus anota el detalle y lo deja en el relevo como pregunta para Fable 5.2.

### 6. Color y trazo de la marca "No está en la tienda"

Decidido por el usuario el 2026-12-10 (compromiso pendiente de `pista-sql`, `decisiones.md`, 1.14). Hoy el borde del paso marcado y su etiqueta son violeta (`--violet`), el mismo valor que el color de la pista POO: en un tema de POO, el borde del paso marcado y la raya de los títulos normales no se distinguirían.

- En **todas las pistas**, el borde lateral del paso marcado pasa a ser **discontinuo y de color neutro**, y la etiqueta, del mismo color neutro. La marca se distingue por el trazo, no por el tono: no puede chocar con el color de ninguna pista, ni de una futura.
- "Neutro" es uno de los grises que la app ya tiene en `src/styles/tokens.css` (hoy `--muted` y `--faint`), o uno nuevo junto a ellos si ninguno se lee bien. El tono exacto y el grosor los elige Opus mirándolo en el navegador a 1280 y a 390 px, sobre un tema de cada pista con pasos marcados, y lo anota. La etiqueta tiene que leerse sin esfuerzo sobre el fondo.
- No cambian: el texto de la etiqueta ("No está en la tienda" / "Not in the store"), la marca ` {fuera}`, la compilación ni el ancho del texto y del código.
- El usuario lo ve en la parada del piloto (pregunta 4). Si no le convence, se cambia ahí.

### 7. Puentes sin frameworks de frontend

Como en las pistas Python y SQL: la sección `bridge:typescript` compara con el lenguaje (`class`, `constructor`, `this`, `private`, `readonly`, `static`, `abstract`, `interface`, `implements`, `extends`), y ningún texto fuera de los bloques de código menciona Angular, NgRx ni RxJS. Los "Puente con Angular" del original dan la idea de la comparación; se reescriben con el equivalente del lenguaje. El ejercicio del original que pregunta por el `Subject` de RxJS se replantea con `addEventListener`.

### 8. Lo que no entra, y los cuestionarios

- **Demos.** Las once demos del original no se migran: van al cambio de demos (punto 6).
- **Simulacro.** Las nueve preguntas abiertas y el test de doce preguntas van a los modos Repasar y Simulacro (punto 7). El test no se pierde entre tanto: cada pregunta suya está repartida como ejercicio en el tema que la explica (`content-map.md`, sección 6).
- **Cuestionarios.** Los tres del original pasan a ejercicios de clasificación: "¿Qué pilar es?" en `cuatro-pilares`, "¿Cuál usarías?" en `clases-abstractas-y-protocolos` y "¿Es un o tiene un?" en `composicion-vs-herencia`.

`plan-de-cambios` anota las demos y el simulacro en la tabla de compromisos.

### 9. Enlaces desde la pista Python

Son los únicos cambios fuera de `content/oop/`, en los dos idiomas. Cada tema gana un `related` y un enlace en el texto, en la frase que ya nombra la idea. Un enlace a un tema se muestra con su título completo, así que va entre paréntesis; un enlace a un concepto va en lugar de la palabra (aprendido en `pista-sql`). Si el tema no tiene una frase donde el enlace quepa sin cambiar más que eso, Opus añade el `related`, no toca el texto y lo anota `[por ratificar]`.

| Tema de Python | Enlaza a | Dónde |
|---|---|---|
| `inyeccion-con-depends` | `inyeccion-de-dependencias` (tema) | En el puente, donde dice "ya inyectas dependencias" |
| `pytest-y-testclient` | `inyeccion-de-dependencias` (tema) | En el paso de `conftest.py`, donde explica `dependency_overrides` |
| `identidad-copias-mutabilidad` | `inmutabilidad` (concepto) | En el paso 3, donde define "inmutable" |
| `dataclasses-y-pydantic` | `clases-y-objetos` (tema) | En el paso 1, donde presenta `__init__` |
| `tipado-y-type-hints` | `protocol` (concepto) | En el puente, donde nombra `typing.Protocol` |

Si alguna prueba cuenta los enlaces o los relacionados de esos temas, se adapta.

### 10. Cómo se escribe un tema de POO

Se aplica la guía de contenido entera, con su sección "Temas de POO". Lo específico:

- **Modelo de referencia.** El Modelo 1 de la guía (Decoradores: un concepto del lenguaje que se construye por capas) hasta que el piloto esté leído; después, `clases-y-objetos`. Para `inyeccion-de-dependencias`, además, el Modelo 4.
- **Secciones.** `definition`, `analogy`, `problem`, `code:example`, `bad` y `good`, `bridge:typescript`, `interview` y `myths`. No se usan `code:wire`, `code:server` ni `engines`.
- **Pasos.** De 3 a 5, más el de proyecto si lo hay. El primero es tan simple que parece obvio. En un tema que compara dos cosas (encapsulamiento y abstracción, clase abstracta y protocolo, composición y herencia), cada una tiene su paso antes del paso que las compara.
- **"Mal" y "bien" dentro de un paso.** Cuando un paso necesita enseñar el código sin la idea y con ella (cada letra de SOLID, el `if` por tipo frente al polimorfismo), lleva dos bloques seguidos, cada uno precedido de una frase que dice cuál es. Las secciones `bad` y `good` del tema son otra pareja, y no repiten la de un paso.
- **Todo se ejecuta.** Cada bloque de Python ejecutable muestra debajo su salida real, y un error, la última línea real del traceback. Opus lo comprueba con `scripts/check/python-blocks.py` sobre el `es.md` y el `en.md` de cada pieza. `content-map.md`, sección 4, lista lo que Fable ejecutó con Python 3.14.7 al fijar las fichas; Opus lo vuelve a ejecutar.
- **Las tablas del original** (encapsulamiento frente a abstracción, sobrecarga frente a sobrescritura, clase abstracta frente a interfaz, los tres tipos de método) no se pueden mostrar como tabla: el lector no las admite (aprendido en `pista-sql`). Su contenido va en la prosa de los pasos o como lista.
- **Otros lenguajes.** Lo que el original dice de Java, C# o TypeScript (no hay `private` real en Python; una sola clase padre en Java y C#; sobrecarga resuelta al compilar) es materia de entrevista. Se cuenta en una frase, en el paso o en el puente, y se confirma en la documentación de ese lenguaje.
- **Malentendidos.** El original no los tiene. Salen de lo que cuenta en sus notas "Detalle de Python", en sus pares "mal" y "bien" y en los `w` de sus cuestionarios, con el formato de la regla 5 y confirmados ejecutando.
- **Fuentes.** La documentación de Python 3.14 (`https://docs.python.org/3.14/`): el tutorial de clases, `abc`, `typing` (`Protocol`), `dataclasses`, `functools`. Para SOLID, los patrones, acoplamiento y cohesión no hay un estándar: la ficha dice qué fuente se usa (`content-map.md`, sección 4, "Fuentes de lo que no se ejecuta").
- **Ejercicios.** Se escriben después del tema y contra su texto (guía, sección "Los ejercicios"). `content-map.md`, sección 6, dice qué ejercicios lleva cada tema.

### 11. Conceptos y choques con otras pistas

- Ningún concepto de las pistas publicadas se vuelve a declarar. Los que la pista POO necesita de ellas se enlazan: `dataclass`, `pydantic`, `mutabilidad`, `default-mutable`, `copia-superficial-y-profunda`, `is-vs-igual`, `depends`, `dependency-overrides`, `fixture`, `type-hints`, `closure`, `decorador`, `exception-handler`, `capas`, `settings`, `modelos-de-entrada-y-salida`, `sqlmodel`, `try-except`.
- Cuando el nombre natural de un concepto coincide con el id de su tema, no se declara aparte: el tema es su hogar y los enlaces apuntan al tema. Pasa con `herencia`, `polimorfismo`, `solid` e `inyeccion-de-dependencias`.
- La lista completa de conceptos nuevos, con nombres y alias en los dos idiomas, está en `content-map.md`, sección 2.

### 12. Guía de contenido y ficha de la tienda

Opus no modifica `openspec/guia-de-contenido.md` ni `openspec/proyecto-tienda.md`. Fable añade en este cambio la sección "Temas de POO" de la guía y la sección "La tienda en la pista POO" de la ficha, y añade `clases-y-objetos` a la tabla de temas modelo cuando el piloto esté leído.

### 13. Pruebas que dan la pista POO por vacía

`scripts/content/pista-python.test.ts` y `scripts/content/pista-sql-completa.test.ts` esperan que las pistas sin temas sean `git` y `oop`; `scripts/content/content.test.ts` usa `oop` como ejemplo de pista no declarada en un `tracks.yaml` de prueba. Se adaptan: la única pista vacía pasa a ser `git`. Es un cambio de las pruebas, no del comportamiento.

### 14. Integración y versión

- Rama `feature/pista-poo`. Cambio largo, por tandas: un pull request con merge commit por sesión de Opus o uno solo al final, cuando el usuario lo pida.
- Tag `v0.4.0` al final, sobre el merge de `develop` en `main`. El último commit del cambio sube `version` en `package.json` a `0.4.0`.
- Los commits de lo que Fable escribe en `openspec/` los hace Opus al empezar su sesión, con tipo `docs`, si el usuario lo pide.
- En la lista de pistas, Git sigue antes que POO y aparece como "Próximamente": el orden de `tracks.yaml` no cambia.

### 15. Tras el piloto: cada idea de un tema que reúne varias se explica ya en Entender

Decidido por el usuario el 2026-12-10, en una sola ronda ("Sí, todo como recomiendas"), tras leer el piloto (`decisiones.md`, 1.9). Seis de siete respuestas fueron favorables. No lo fue la primera, que la quinta concreta, con sus palabras: "en SOLID son muy escuetas las explicaciones de cada letra, sin extenderte mucho deberían ser más elaboradas para saber qué significa cada una", y "en 'Entender' ahondaría más en las explicaciones de cada letra, no un párrafo, pero sí una frase que explique mejor el concepto". El tema no se parte.

**1. `solid`: una lista de cinco puntos en `definition`.** La frase que hoy nombra las cinco letras seguidas se sustituye por una lista, un punto por letra. Cada punto lleva la letra, el nombre del principio y una sola frase que dice qué pide y qué evita, con el ejemplo de su paso. La primera frase de la definición y su segundo párrafo no cambian, y el resto del tema tampoco. Lo que dice cada punto está en la ficha de `solid` (`content-map.md`, "Entender, corregido tras el piloto").

**2. En español, el nombre en inglés entre paréntesis.** Pedido por el usuario al aprobar la decisión: "a parte de lo que significa en español deja entre paréntesis lo que significa en inglés, para darle sentido de donde viene letra". Cada punto de la versión española lleva, tras el nombre en español, el nombre en inglés entre paréntesis y en cursiva: *Single Responsibility*, *Open/Closed*, *Liskov Substitution*, *Interface Segregation*, *Dependency Inversion*. La versión inglesa no lleva paréntesis: el nombre ya empieza por la letra. Es la única diferencia admitida entre los dos idiomas de este tema.

**3. Excepción a la extensión de `definition`.** La guía pide de 2 a 4 frases. Un tema que reúne tres ideas o más puede superarlas con esa lista: una frase por punto, sin subpuntos y sin segundo nivel. Lo demás de la definición sigue dentro de la extensión.

**4. La regla vale para toda la pista.** Un tema que reúne varias ideas con nombre propio dice ya en Entender, de cada una, qué es o qué pide y qué evita, con una frase y en palabras llanas, antes del código. Con tres ideas o más, en lista (`solid`, `cuatro-pilares`); con dos, en dos frases seguidas dentro de la extensión normal (`strategy-y-factory`, `observer-y-singleton`, y los temas que comparan dos ideas, que ya lo pedían). Queda escrita en la guía ("Temas de POO") y en las fichas de esos temas. El nombre en inglés entre paréntesis es propio de `solid`: los pilares no tienen letra y los patrones ya se llaman en inglés.

**5. Las frases de Entender no dan nada por sabido.** Van antes que los pasos, así que una palabra que el tema define en un paso (heredar, clase hija, contrato) no puede aparecer en la lista sin decir en la misma frase qué es (regla 2 de la guía). Cada frase usa el ejemplo de su paso, no uno nuevo.

**6. La lista se mira en el navegador.** El saneado del texto deja pasar listas (`scripts/content/markdown.ts`), pero ningún tema publicado lleva una en `definition`. Opus la mira a 1280 y a 390 px. Si la pestaña Entender no le da a la lista viñetas, sangría y separación como las de una lista en el texto de un paso, Opus le da ese mismo estilo, sin cambiar nada más de la app, y lo anota `[por ratificar]`; el usuario lo ve en la lectura corta.

**7. Grupo de corrección y lectura corta.** Las correcciones son el grupo 1B de `tasks.md`, una sesión corta de Opus antes del grupo 2. Termina con una lectura del usuario, de dos preguntas:

1. Con la frase de cada letra en Entender, ¿sabes ya qué significa cada principio antes de ver el código?
2. ¿La lista se lee bien, también en el teléfono, y te sirve el nombre en inglés entre paréntesis?

Si las dos son favorables, el grupo 2 empieza sin pasar por Fable. Si alguna no lo es, Opus anota el detalle y lo deja en el relevo como pregunta para Fable 5.2.

### 16. Revisión de la bitácora del grupo 1

Decidido por el usuario el 2026-12-10, en la misma ronda. El resumen está en `decisiones.md`, "Revisión de Fable 5.2 del grupo 1".

- **Ratificadas las cinco entradas `[por ratificar]`:** en `clases-y-objetos` (1.5), la comparación de los dos carritos con `is`, el segundo bloque del paso 2 con el error real de crear un carrito sin cliente, y el malentendido sobre quién llama a `__init__`; en `solid` (1.6), `RepoFacturas` como contrato y `RepoEnArchivo` como herramienta concreta, y la nota de `NotImplementedError` del paso 4. La tabla de `content-map.md`, sección 3, dice ya cuál es el contrato.
- **Ninguna entrada obligaba a detenerse.** Una debió llevar la marca y queda aceptada: la analogía de `solid` cubre cuatro de las cinco letras (1.6, "de forma, sin marca"); es un hueco que el usuario ve y que la ficha no prevé.
- **Lo que no necesitaba marca,** porque la ficha lo cubre: el enunciado del ejercicio de la D con "contratos" y "herramientas concretas" (son las palabras de la materia de la ficha, y `content-map.md`, sección 6, pide ajustar el enunciado a los nombres del tema); `bad` y `good` con `Caja` (la ficha lo deja a elección de Opus); los pasos partidos en dos bloques por el máximo de 15 líneas; y la tercera prueba adaptada, la del carrusel (la decisión 13 no la nombraba, pero es el mismo cambio de las pruebas, no del comportamiento).
- **`clases-y-objetos` es el tema modelo de POO** desde hoy (decisiones 10 y 12): el usuario no le puso ninguna pega. Ya figura en la tabla de temas modelo de la guía.
- **La marca gris discontinua** (`2px dashed var(--muted)`, decisión 6) queda aprobada por el usuario en el piloto.

### 17. Revisión de la bitácora de los grupos 1B y 2

Decidido por el usuario el 2026-12-10, en una sola ronda ("Todo como recomiendas"). Fable leyó los seis `es.md` del grupo 2, sus fichas y el test de la guía original. El resumen está en `decisiones.md`, "Revisión de Fable 5.2 de los grupos 1B y 2".

**1. Ratificadas las dieciséis entradas `[por ratificar]` del grupo 2** (lista en `decisiones.md`, 2.8). Ninguna obligaba a detenerse y ninguna entrada sin marca debió llevarla. El grupo 1B no deja nada por decidir: el usuario ya leyó y aprobó la lista de `solid`.

**2. Los cinco puntos que Opus dejó a criterio de Fable:**

- **El enlace a `polimorfismo` de la entrada `proyecto-las-clases-de-la-tienda` se queda en la parte 5.** `session.add` recibe un `Pago` con la misma llamada con que `guardar_cliente` recibe un `Cliente` (publicado en `orm-y-sesiones`), y cada clase de tabla lleva su descripción. La alternativa de la ficha (un `except Exception` que atrapa `StockInsuficiente`) enseña herencia.
- **La lista de tres puntos en `definition` de `atributos-y-metodos-de-clase` se queda.** La regla general de las fichas (`content-map.md`, sección 4, "Entender en un tema que reúne varias ideas") ya la cubría: vale para todo tema con tres ideas o más con nombre propio, lo diga o no su ficha, y no necesita marca.
- **Los nombres del paso marcado de `herencia` no chocan con la ficha de la tienda.** La tabla "Ejemplos fuera de la tienda en la pista POO" pide "un padre común para los errores de la tienda": las hijas son `StockInsuficiente` y `EmailYaRegistrado`, el paso va marcado y dice qué hace la tienda. El 400 por defecto del padre, tomado del original, se queda.
- **Opciones incorrectas que nombran una idea de otro tema.** Regla para toda la pista, escrita en `content-map.md`, sección 6, y en la guía ("Temas de POO"): una opción incorrecta que nombra una idea con tema propio en la pista y que el tema del ejercicio no presenta se cambia por otra que el tema sí presenta, con la misma respuesta correcta en la misma posición. El vocabulario de `clases-y-objetos` (clase, objeto, método, atributo, constructor) se da por sabido en toda la pista y no cuenta como idea de otro tema. Es un ajuste que la ficha cubre: se anota sin marca.
- **Los títulos van sin comillas invertidas.** La tabla de títulos de `content-map.md` queda como lo publicado, y el de `clases-abstractas-y-protocolos` pasa a "Clase abstracta frente a interfaz: ABC y Protocol".

**3. Una corrección en `herencia`** (tarea nueva al principio del grupo 3). El segundo malentendido nombra `except ErrorDeTienda` y `EmailYaRegistrado` sin decir que el padre común es del ejemplo aparte; fuera del paso marcado, puede leerse como si la tienda lo tuviera. Pasa a decir "en el ejemplo del padre común", en los dos idiomas, sin cambiar ninguna otra palabra.

**4. Fichas de los grupos 3 y 4, corregidas** (`content-map.md`, sección 6 y fichas):

- El cuestionario "¿Es un o tiene un?" de `composicion-vs-herencia` no usa `Pedido` (clase de la tienda, que no tiene dirección de envío) ni clases que la pista no presenta: sus parejas pasan a la familia de ejemplos aislados.
- La pregunta 5 del test (`strategy-y-factory`) no ofrece "Singleton", y la 9 (`observer-y-singleton`) no ofrece "Factory" ni "Strategy".
- El paso de proyecto de `observer-y-singleton` avisa de que un bloque con `Settings()` no se ejecuta sin su `.env`.

**5. Qué lleva la marca `[por ratificar]`, aclarado.** No la lleva, y se anota igual: ajustar el enunciado, un caso o una opción de un ejercicio a los nombres que el tema presenta (misma pregunta, misma respuesta); la lista de `definition` en un tema con tres ideas o más; un título sin comillas invertidas; un malentendido que solo repite lo que un paso ya muestra. Sí la lleva: una frase que añade un dato que la ficha no pide (en un puente, un malentendido o un paso), un paso de proyecto distinto del de la ficha y todo lo demás de la regla del 2026-12-09.

### 18. Revisión de la bitácora del grupo 3

Decidido por el usuario el 2026-12-10, en una sola ronda ("Todo como recomiendas"). Fable leyó los seis `es.md` del grupo 3, sus fichas y lo publicado de la tienda en `content/`. El resumen está en `decisiones.md`, "Revisión de Fable 5.2 del grupo 3".

**1. Ratificadas las diez entradas `[por ratificar]` del grupo 3** (lista en `decisiones.md`, 3.9). Ninguna obligaba a detenerse y ninguna entrada sin marca debió llevarla.

**2. Dos fichas estaban mal, y Opus escribió la versión fiel:**

- **C# no tiene `implements`.** La clase nombra sus interfaces tras los dos puntos de su declaración (Microsoft Learn). La ficha de `clases-abstractas-y-protocolos` queda corregida.
- **El manejador de `EmailYaRegistrado` con `{"detail": …}` no está publicado en `content/`.** Solo está publicado en formato Problem Details, en `proyecto-api-completa`; la versión con `detail` vive solo en `openspec/proyecto-tienda.md`. La parte 5 de `proyecto-la-regla-del-stock` se queda con `EmailYaRegistrado` y `guardar_cliente`, de `orm-y-sesiones`. Corregidas la ficha de la entrada y una nota en la ficha de la tienda. Las fichas del grupo 4 no arrastran el error: Fable comprobó en `content/` que `tareas.add_task(enviar_confirmacion, …)`, `settings = Settings()`, `crear_descuento(10)` y `diez_por_ciento` están publicados donde las fichas dicen.

**3. Comentarios en el paso de proyecto.** La regla "el código es el publicado, sin cambiar nada" se aclara: el código no cambia, pero el paso puede añadir a una línea publicada un comentario que señale la idea del tema (como "tiene líneas" en `composicion-vs-herencia` o "el precio de ese día, copiado del producto" en `inmutabilidad-por-diseno`). Se anota sin marca. Escrito en `content-map.md`, sección 4.

**4. Dos retoques, tarea nueva al principio del grupo 4** (4.0), en los dos idiomas y sin cambiar ninguna otra palabra:

- **`acoplamiento-y-cohesion`, paso 2.** El paso 1 muestra un `Carrito` completo y el paso 2 lo redefine reducido a su lista sin avisar. La frase que presenta el bloque pasa a decir que es el carrito del paso anterior, reducido a su lista de precios. Es el motivo de la regla de los nombres, aplicado dentro de un tema: el lector no ve dos clases del mismo nombre y distinto cuerpo sin aviso. Las redefiniciones siguientes del tema ya lo dicen ("si el carrito cambia por dentro").
- **`clases-abstractas-y-protocolos`, `bad` y `good`.** Al acortar el nombre de la hija a `Resumen`, los comentarios de sus líneas quedaron en otra columna que los del resto del bloque. Se alinean.

**5. Lo que se deja como está.** `NotificadorEmail` aparece en `composicion-vs-herencia` (hija de `Notificador`) y en `solid` (clase suelta): cada tema la define entera y no es una clase de la tienda. La frase de los `import` del paso de proyecto de `acoplamiento-y-cohesion` se queda.

**6. Regla para lo que falta y para Git.** Cuando un tema redefine en un paso una clase aislada que ya mostró con otro cuerpo, la frase que presenta el bloque lo dice. Se anota sin marca.

### 19. Revisión de la bitácora del grupo 4

Decidido por el usuario el 2026-12-11, en una sola ronda ("Todo como recomiendas"). Fable leyó los `es.md` de `strategy-y-factory` y `observer-y-singleton`, sus fichas y lo publicado de la tienda en `content/`. El resumen está en `decisiones.md`, "Revisión de Fable 5.2 del grupo 4".

**1. Ratificadas las seis entradas `[por ratificar]` del grupo 4** (lista en `decisiones.md`, 4.8): la frase del `None` en el paso 5 de `strategy-y-factory`, su segundo malentendido, las dos frases del puente sobre `implements`, `good` sin volver a definir las clases de `bad`, el ejemplo de reponer un producto agotado en `observer-y-singleton` y los dos enlaces a concepto entre paréntesis en la pista Python. Ninguna obligaba a detenerse.

**2. Una entrada sin marca debió llevarla, y queda aceptada.** En `bad` y `good` de `observer-y-singleton`, `Config` es una clase normal con la instancia única creada en el módulo. La ficha no decía cómo era esa instancia, y es un hueco de forma que el usuario ve.

**3. Enlace a un concepto entre paréntesis.** La decisión 9 decía que un enlace a un concepto va en lugar de la palabra y que, si no cabe, se pone solo el `related`. Se corrige: va en lugar de la palabra solo si la frase usa el nombre exacto del concepto; si usa otra forma ("inmutable" frente a "inmutabilidad", `typing.Protocol` frente a "Protocol"), va entre paréntesis, detrás. La regla queda en `openspec/guia-de-contenido.md`, regla 2, para todas las pistas.

**4. `classmethod` se queda en `related` de `strategy-y-factory`** sin frase en el texto: Opus no encontró una fuente que llame fábrica a un constructor alternativo y no lo afirmó.

**5. Sin correcciones.** No hay grupo nuevo en `tasks.md`: 39 de 39, listo para archivar.

## Risks / Trade-offs

- **Dos mundos en un tema: las clases aisladas y la tienda.** El lector puede no saber cuál está leyendo. Mitigación: la regla de los nombres (decisión 2), la marca en todo "si la tienda lo hiciera" y la pregunta 2 del piloto.
- **La tienda tiene pocas clases propias.** Algún tema puede quedar sin paso de proyecto. Mitigación: la tabla de `proyecto-tienda.md` fija el lugar de cada tema; donde no lo hay, lo dice y el tema no lo fuerza.
- **`solid` puede quedar largo.** Mitigación: está en el piloto.
- **SOLID, los patrones y acoplamiento y cohesión no tienen documentación oficial.** Mitigación: lo que se afirma se limita a la materia de la ficha y a lo que el código ejecutado muestra; las citas de origen (quién formuló cada principio, de qué libro sale un patrón) solo entran si Opus las confirma en la fuente que la ficha nombra.
- **Cambiar el color de la marca toca tres pistas publicadas.** Mitigación: es solo estilo; Opus lo mira en un tema de cada pista.

## Temas que se retoman en cambios posteriores

| Tema | Cambio |
|---|---|
| Las once demos del original de POO | Demos (punto 6) |
| El simulacro final del original de POO (nueve preguntas abiertas y test de doce) | Modos Repasar y Simulacro (punto 7) |

## Migration Plan

No hay migración de datos. El orden es el de `tasks.md`: marca y entorno, piloto, parada del usuario, resto del contenido por grupos, enlaces desde la pista Python, cierre y archivado.

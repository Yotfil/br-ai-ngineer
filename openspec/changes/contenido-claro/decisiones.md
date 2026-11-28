# Decisiones no críticas de la implementación

Bitácora de Opus 5.5 (regla "Anotar y seguir"). Una entrada por decisión: tarea, qué se decidió, por qué y cómo deshacerlo. Antes de archivar, Fable 5.2 la revisa y señala las que debieron escalarse.

## Confirmaciones del usuario

- **2026-11-13, al empezar el grupo 1.** El usuario confirmó los cinco detalles del diseño que Fable escribió por recomendación: rótulo "Paso a paso" / "Step by step" (decisión 5); direcciones de los ocho temas partidos sin redirección (decisión 8); entrada de proyecto como nodo igual que un tema en el cerebro (decisión 6); borrar `scripts/migrate/` (decisión 13); sin ejercicios nuevos para `closures-y-lambdas` y `openapi-automatico` (`content-map.md`, sección 1). Respuesta: "Sí, confirmo".

## Grupo 1. Formato: pasos y paridad de código

**Comprobaciones.** 1.1, antes de tocar nada: `typecheck`, `test` (264 pruebas en 14 archivos), `lint` (0 errores, 14 avisos) y `build` en verde. 1.6, al cerrar el grupo: `typecheck`, `test` (289 pruebas en 16 archivos), `lint` (0 errores, los mismos 14 avisos) y `build` en verde. `npm run content`: 41 temas, 156 nodos, 215 enlaces; el contenido actual cumple la paridad de la 1.4 sin tocarlo. En el navegador, el rótulo se ve como "Paso a paso" en `/es/python/decoradores` y "Step by step" en `/en/python/decoradores`, sin errores en la consola.

### 1.2 El título de paso se genera como `<h4>`, saneado aparte

- **Qué.** En `scripts/content/markdown.ts`, un encabezado `###` se genera como `<h4>`. Su texto inline se sanea por separado y el `<h4>` se inserta después del saneado general, igual que ya se hacía con el código resaltado (el marcador interno pasa de `data-code` a `data-raw`, porque ahora guarda las dos cosas). Los encabezados de otros niveles no cambian: el saneado general sigue sin admitir encabezados y los quita, como antes.
- **Por qué.** El lector ya usa `<h3>` para el rótulo de cada sección ("Paso a paso", "Así viaja por la red"…): el paso va un nivel por debajo. Si se añadiera `h4` a la lista general de etiquetas, un `####` escrito por error en cualquier sección aparecería con aspecto de paso.
- **Cómo deshacerlo.** Revertir el cambio de `renderMarkdown` y de `SANITIZE` en `markdown.ts`.

### 1.2 Qué se reconoce como título de paso

- **Qué.** `scanSection` (en `scripts/content/sections.ts`) reconoce `###` como lo hace marked: hasta tres espacios delante, `###` seguido de espacio o solo. `####` no es un paso y lo que va dentro de un bloque de código no cuenta. Error en una sección que no lo admite: `<archivo>: la sección "<clave>" no admite títulos de paso (###)`. La misma función sirve para `checkExample` y para la paridad (1.4).
- **Por qué.** Validación y render deben estar de acuerdo sobre qué es un paso; una sola función evita que se separen.
- **Cómo deshacerlo.** Revertir `sections.ts`.

### 1.3 Aspecto de los títulos de paso

- **Qué.** En `src/shell/Reader.module.css`, clase `.steps`, la misma en las tres secciones (`code:example`, `code:wire`, `code:server`); sustituye a `.example`. El título de paso: 16 px, peso 700, blanco, línea vertical de 2 px a la izquierda con el color de la pista al 70 %, 22 px de margen arriba (2 px si es lo primero de la sección) y 8 px abajo, y `overflow-wrap: anywhere` para que nunca se recorte. Entre un bloque de código y lo que le sigue (y entre lo que precede a un bloque y el bloque) quedan 10 px, la misma separación que ya había entre bloques consecutivos. `code:wire` y `code:server` reciben también `data-section` en el lector.
- **Por qué.** El rótulo de sección es mayúscula pequeña en monoespaciada y color de pista; el paso debía distinguirse de él y del texto sin salirse de la estética: tamaño y peso de subtítulo, y la línea de color como único acento. Ningún tema actual tiene texto junto al código en estas tres secciones (comprobado en los 41 temas), así que la separación nueva no cambia nada de lo publicado.
- **Comprobación a 390 px** (escenario "Teléfono"). Se añadieron pasos de prueba a `content/python/decoradores/es.md` solo en local; después se restauró con `git checkout`. Medidas en el navegador: ancho de página 390 px sin desplazamiento horizontal (`scrollWidth` 390); cada título de paso ocupa 326 px y su contenido no desborda (`scrollWidth` = `clientWidth`), el más largo pasa a tres líneas; los bloques anchos se desplazan dentro de su recuadro (contenido de 735 y 796 px en 326 px, `overflow-x: auto`). Captura fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/159158de-9577-4108-96de-cabe20f65413/tool-results/mcp-Claude_Browser-blob-1794626986332-qhhecv.jpg`.
- **Cómo deshacerlo.** Revertir el bloque `.steps` de `Reader.module.css` y las tres clases de `Reader.tsx`.

### 1.4 Paridad de código: alcance y mensajes

- **Qué.** `checkCodeParity` (en `scripts/content/validate.ts`) se aplica a todas las secciones presentes en los dos idiomas, no solo a las de código, y compara el lenguaje resuelto con la misma regla del render (`codeLanguage`): en `code:wire`, `bad` y `good`, un bloque sin lenguaje declarado se compara por el lenguaje que se le deduce. Mensajes: `tema "<id>": la sección "<clave>" tiene N bloques de código en "es" y M en "en"`, `… el bloque N es <lenguaje> en "es" y <lenguaje> en "en"` y `… tiene N títulos de paso en "es" y M en "en"`.
- **Por qué.** La spec dice "en cada sección". Comparar el lenguaje resuelto, y no el texto de la valla, deja pasar `py` frente a `python`, que se ven igual, y detecta lo que el lector mostraría distinto.
- **Cómo deshacerlo.** Quitar la llamada a `checkCodeParity` en `validateContent`.

### 1.2 a 1.4 Dónde van las pruebas

- **Qué.** Archivos nuevos `scripts/content/contenido-claro.test.ts` (pasos y paridad) y `src/test/contenido-claro.test.tsx` (lector), como ya se hizo con un archivo por cambio en `pista-python` y `rendimiento-movil`. La prueba de `pista-python.test.ts` que exigía "solo bloques de código" se adaptó a la regla nueva (design.md decisión 14), y a su lado se añadió el escenario "Ejemplo principal sin código": así los cinco escenarios de "Ejemplo principal opcional" quedan juntos en el `describe('1.3 ejemplo principal opcional')` de ese archivo. Las pruebas que comprobaban el rótulo antiguo ("Ejemplo: la API de la tienda") pasan a comprobar "Paso a paso" / "Step by step".
- **Por qué.** Mantener la trazabilidad por cambio sin duplicar los escenarios que ya estaban probados.
- **Cómo deshacerlo.** Mover o borrar los archivos nuevos; restaurar la prueba adaptada desde Git.

## Grupo 2. Modelo: entradas de proyecto

**Comprobaciones.** Antes de tocar nada: `typecheck`, `test` (289 pruebas en 16 archivos), `lint` (0 errores, 14 avisos) y `build` en verde. 2.5, al cerrar el grupo: `typecheck`, `test` (327 pruebas en 16 archivos: 38 nuevas), `lint` (0 errores, los mismos 14 avisos) y `build` en verde. `npm run content` sobre el contenido real: 41 temas, 156 nodos, 215 enlaces, y los 85 archivos de `src/generated/` son idénticos byte a byte a los de antes del grupo (comparados con `diff -r` antes y después). En el navegador, a 1280 px: `decoradores`, `cache-http`, `metodos-http` y `rate-limiting` se ven con sus pestañas y su frecuencia; pestañas, anterior, siguiente, sidebar, un enlace del texto (`metodos-http` → `cors`) y un relacionado funcionan como antes, sin errores en la consola. Captura de un tema existente: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/7e067968-eead-447c-8abc-db2a441f4465/tool-results/mcp-Claude_Browser-blob-1794628548151-9v1156.jpg`.

**Comprobación visual de una entrada de proyecto.** Se creó solo en local `content/python/proyecto-prueba-local` (tres partes, `covers` con dos temas de Python y `codigos-de-estado`), se miró en el navegador y se borró; después se recompiló y la salida volvió a ser idéntica a la de antes. A 1280 px: sin pestañas ni frecuencia, contexto, partes y lista en una columna, relacionados con los tres temas. A 375 px: sin desplazamiento horizontal (`scrollWidth` 375) y los bloques se desplazan dentro de su recuadro. Capturas fuera del repositorio, en la misma carpeta que la anterior: `mcp-Claude_Browser-blob-1794628633860-rzsvmu.jpg` (escritorio), `mcp-Claude_Browser-blob-1794628643265-ip4sou.png` (final de la columna, con la lista) y `mcp-Claude_Browser-blob-1794628643265-mfykqx.jpg` (teléfono). Observación: con el servidor de desarrollo abierto, compilar el contenido a mano mientras su vigilante también lo compilaba dejó la app sin datos hasta reiniciar el servidor; no afecta a `build` ni a la vista previa publicada, y no se tocó.

### 2.1 y 2.2 El modelo: `kind`, `covers` y `freq` opcional, también en el nodo del grafo

- **Qué.** En `src/content/model.ts`: `KINDS = ['project']`, `PROJECT_SECTION_KEYS = ['context', 'walkthrough']`, el tipo `BodySectionKey` (secciones de un tema o de una entrada) y `sectionKeysOf(kind)`. `TopicContent` gana `kind` y `covers` y su `freq` pasa a opcional; una entrada lleva `exercises: []`. El nodo del grafo (`GraphNode`) de una entrada lleva también `kind` y `covers` (en el orden declarado) y no lleva `freq`.
- **Por qué.** La decisión 6 fija que en la salida generada una entrada es un tema con `kind` y `covers` y sin `freq`; `graph.json` es parte de esa salida. La app necesita saber que un nodo es una entrada antes de cargar su contenido (para no pintar pestañas mientras carga) y conocer sus `covers` para el panel de relacionados. **Para que Fable lo revise:** toca el contrato entre la compilación y la app; lo clasifiqué como no crítico porque aplica la representación que ya fija la decisión 6 y es aditivo (el contenido real genera exactamente lo mismo).
- **Cómo deshacerlo.** Quitar `kind` y `covers` de `GraphNode` y de `graph.ts`, y hacer que el lector y `relatedOf` lean `covers` del contenido cargado.

### 2.1 Reglas de validación y mensajes

- **Qué.** En `meta.yaml` (`scripts/content/schema.ts`): una entrada no puede declarar `freq`, `concepts`, `related` ni `demo`, aunque sea una lista vacía (se rechaza el campo); `covers` es obligatorio, con al menos 2 temas, y además **no puede repetir un tema**; un tema normal sigue necesitando `freq` y no puede declarar `covers`. En `es.md`/`en.md` (`reader.ts`): una entrada no puede declarar `concepts` ni `exercises`. En el cuerpo (`sections.ts`): una entrada exige `context` y `walkthrough` y ninguna otra; las dos admiten títulos de paso; cada bloque de `walkthrough` declara su lenguaje (anunciado al usuario al empezar el grupo); un tema con `## context` o `## walkthrough` recibe un mensaje propio ("solo se admite en una entrada de proyecto") en lugar de "sección desconocida". En la validación cruzada (`validate.ts`): cada tema de `covers` existe, no es un concepto, no es otra entrada **ni la propia**, y aparece enlazado con `[[id]]` en `walkthrough` (un enlace en `context` no cuenta) en cada idioma; la paridad de código recorre las secciones de la entrada. Mensajes, por ejemplo: `entrada de proyecto "<id>": el tema reunido "<x>" no existe`, `entrada de proyecto "<id>" (en): el recorrido (walkthrough) no enlaza el tema reunido "<x>"`, `<archivo>: la sección "analogy" es de un tema y no se admite en una entrada de proyecto`.
- **No se comprueba al compilar** (son límites de redacción de la decisión 6, no reglas de compilación): de 3 a 6 partes, 25 líneas por bloque, `context` sin código, ni que haya al menos un bloque en `walkthrough`.
- **Por qué.** Las reglas añadidas (`covers` sin repetidos ni la propia entrada, mensaje propio para `context` en un tema) solo rechazan casos sin sentido y hacen los mensajes más claros; ninguna afecta al contenido real.
- **Cómo deshacerlo.** Quitar la comprobación correspondiente en `schema.ts`, `sections.ts` o `validate.ts`.

### 2.2 Conexiones de una entrada en el cerebro

- **Qué.** En `scripts/content/graph.ts`, las conexiones de tipo relación entre cada entrada y sus temas reunidos se crean antes que las de `related` y las menciones `[[id]]`. Así ese par siempre queda como "relación", aunque otro tema mencione antes la entrada.
- **Por qué.** El grafo guarda una sola conexión por par; sin este orden, una mención previa ocuparía el par con el tipo "mención". En el contenido actual no hay entradas y el grafo sale idéntico.
- **Cómo deshacerlo.** Mover ese bucle dentro del de `related`.

### 2.2 y 2.4 Relacionados y vecinos de una entrada

- **Qué.** `relatedOf` (`src/graph/relations.ts`) devuelve, para una entrada, exactamente sus temas de `covers` en su orden: sin conceptos y sin lo que el recorrido enlace aparte. Al pasar el cursor por su nodo en el cerebro se resaltan la entrada y esos temas.
- **Consecuencia, para que Fable la revise (no la elegí: sale de que la relación es una conexión en los dos sentidos):** en el panel de relacionados de un tema reunido aparece la entrada de proyecto que lo reúne.
- **Cómo deshacerlo.** Quitar la línea de `kind === 'project'` en `relatedOf`.

### 2.3 Aspecto del lector de una entrada

- **Qué.** En `Reader.tsx`: si el nodo o el contenido es una entrada, no hay pestañas ni etiqueta de frecuencia; la columna lleva `context`, `walkthrough` y la lista de `covers`, cada uno bajo su rótulo `h3`. `context` y `walkthrough` usan la clase `.steps`, así cada "Parte N." se ve igual que un título de paso del grupo 1. La lista es una `<ul>` de enlaces con `data-node` (los abre el mismo manejador que los enlaces del texto), con el título completo de cada tema y el color de enlace de siempre. Sin pestañas, una línea igual a la que subraya las pestañas (`.noTabs::after` en `Reader.module.css`) separa la cabecera del contenido. El cuerpo de una entrada no lleva `role="tabpanel"`, porque no hay pestañas. Rótulos nuevos: `section.context`, `section.walkthrough` y `reader.covers` en `src/locales/es.json` y `en.json`, con los textos de la decisión 6.
- **Por qué.** Reutilizar el estilo de los pasos y de los enlaces mantiene la estética sin elementos nuevos; la línea evita que la cabecera se pegue al contenido cuando faltan las pestañas.
- **Cómo deshacerlo.** Revertir el bloque `isProject` de `Reader.tsx`, `.noTabs` del CSS y las tres claves de los textos.

### 2.4 Listas y cerebro: sin refuerzo visual

- **Qué.** No se añadió ningún refuerzo visual opcional a la entrada en el sidebar ni en la hoja del teléfono: la distingue solo el prefijo "Proyecto:" de su título corto. En el cerebro, el nodo de una entrada, que no tiene frecuencia, toma el tamaño de un tema "a veces" (el valor por defecto que el renderizador ya usaba para un tema sin frecuencia); no se cambió código para ello.
- **Por qué.** La decisión 6 deja el refuerzo como opcional y el prefijo ya cumple; el tamaño del nodo no está fijado en el diseño. **Para que Fable lo revise:** el tamaño del nodo es visible para el usuario.
- **Cómo deshacerlo.** No hay nada que revertir; un refuerzo o un tamaño propio se añadiría en `Sidebar.tsx`, `BottomBar.tsx` o `canvas-renderer/scene.ts`.

### 2.1 a 2.4 Dónde van las pruebas

- **Qué.** En los mismos archivos del grupo 1: `scripts/content/contenido-claro.test.ts` (`describe` "2.1" con los nueve escenarios de content-model y las reglas añadidas, y "2.2" con salida, buscador, grafo y "Más conexiones entre pistas") y `src/test/contenido-claro.test.tsx` ("2.3" con los seis escenarios de lectura, más cerrar, teléfono y un tema normal, y "2.4" con los tres de las listas, más relacionados y cerebro). Las entradas de prueba usan los identificadores y títulos de `content-map.md`, sección 3, para que los escenarios se lean igual que en la spec. `scripts/content/fixtures.ts` gana `project()` y `walkthrough()`.
- **Cómo deshacerlo.** Borrar esos `describe` y las dos funciones de `fixtures.ts`.

## Grupo 3. Orden de la pista Python y FastAPI

**Comprobaciones.** Antes de tocar nada: `typecheck`, `test` (327 pruebas en 16 archivos), `lint` (0 errores, 14 avisos) y `build` en verde. 3.1, al cerrar el grupo: `typecheck`, `test` (327 pruebas en 16 archivos: la prueba de orden se sustituye, no se añade ninguna), `lint` (0 errores, los mismos 14 avisos) y `build` en verde. `npm run content`: 41 temas, 156 nodos, 215 enlaces.

**Orden.** Los 21 `meta.yaml` llevan el orden de `content-map.md` sección 2: final en 13 temas y provisional en los 8 aún sin partir (3, 5, 9, 11, 13, 24, 27 y 32); 18 archivos cambian, porque `tipado-y-type-hints`, `estructuras-de-datos` y `comprehensions-y-generadores` ya tenían 1, 2 y 3. La lista de temas de Python de `graph.json`, ordenada por `order`, es idéntica antes y después (21 temas, mismo grupo y misma posición), y los 85 archivos de `src/generated/` solo difieren en el valor de `order` (comparados sin ese campo). En el navegador (`/es/python/decoradores`, servidor de desarrollo): el sidebar lista 10 temas bajo "Python" y 11 bajo "FastAPI" en el mismo orden de antes; "Siguiente" desde `decoradores` lleva a `errores-y-context-managers`, "Anterior" a `funciones-y-closures`, y "Siguiente" desde `identidad-copias-mutabilidad` (16) lleva a `rutas-y-parametros` (18), saltando el hueco; sin errores en la consola. Captura del sidebar fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/2d7217d5-9eee-4b13-87f0-fe353501d7cf/tool-results/mcp-Claude_Browser-blob-1794630246970-zjzekp.png`.

**Observación.** Había un servidor de desarrollo de este proyecto abierto en el puerto 5173 desde antes de la sesión (no lo arrancó Opus); `npm test` y `npm run build` compilan el contenido y podían dejarlo sin datos (aviso del handoff). Se comprobó después: seguía mostrando el tema y la lista completa. No se tocó.

### 3.1 La prueba fija el orden de `content-map.md`, final o provisional

- **Qué.** En `scripts/content/pista-python.test.ts`, la prueba "21 temas en el orden de la guía" (21 temas, órdenes de 1 a 21, `concurrencia` en el octavo puesto) pasa a ser "orden relativo: cada entrada lleva el orden y el grupo de content-map.md, final o provisional". Lleva copiadas la tabla de la sección 2 (34 filas con su grupo y su tipo: tema, tema nuevo o proyecto) y las ocho particiones de la sección 1, y comprueba: (a) que cada entrada de la pista tiene el orden y el grupo de la tabla, o el provisional (el del primero de sus sustitutos) si aún no se ha partido, lo que implica el orden relativo y que "Python" va antes que "FastAPI"; (b) que existen los 13 temas que se conservan; (c) que cada tema que se parte está entero o partido en sus dos mitades, nunca a medias ni a la vez. Las entradas de proyecto no se exigen mientras no existan. Se mantiene la comprobación de pistas vacías. Se verificó que falla con un mensaje claro si un tema lleva un orden distinto del de la tabla (`decoradores` con 4 en lugar de 7, y luego restaurado).
- **Por qué.** La decisión 9 pide comprobar el orden relativo sin exigir órdenes consecutivos. Comparar con los números de la tabla lo cumple y además sirve sin cambios en los grupos 4 a 13, mientras se parten temas y se añaden entradas (ninguna tarea de esos grupos adapta la prueba; se deja con las cifras finales en la 14.1), y detecta un número equivocado en una mitad o una entrada nueva. Es más estricta que comprobar solo la secuencia, pero los números son los del documento vinculante, no una elección de Opus.
- **Cómo deshacerlo.** Para comprobar solo la secuencia, comparar los `id` ordenados con los de `FINAL_ORDER` (con cada tema sin partir en el lugar de su primera mitad) filtrados a los presentes, sin mirar `order`; o restaurar la prueba anterior desde Git.

## Grupo 4. Piloto

**Comprobaciones antes de tocar nada** (2026-11-13): `typecheck`, `test` (327 pruebas en 16 archivos), `lint` (0 errores, 14 avisos) y `build` en verde. Había un servidor de desarrollo de este proyecto escuchando en el puerto 5173 (proceso `vite`, no lo arrancó Opus); no se tocó.

**Herramientas fuera del repositorio** (en el scratchpad de la sesión, `/private/tmp/claude-501/-Users-yotfil--claude-spares-spare-QTpqJO/f3e5da49-0ef9-411b-bf0b-1fb84992f1fe/scratchpad/`):

- `check-python.py`: extrae los bloques de Python de un `es.md` o `en.md`, cuenta sus líneas, ejecuta los ejecutables con `python3` (3.14.7) y compara la salida real con las líneas `# …` escritas debajo. En `code:example` ejecuta los pasos acumulados (cada paso ve lo definido en los anteriores); las demás secciones, cada bloque solo. No ejecuta los bloques que importan de `app.`, FastAPI, SQLModel o Pydantic.
- `check-content.mts`: llama a `buildContent` sin escribir `src/generated/`, para validar el contenido sin pisar el vigilante del servidor abierto.

### 4.1 Patrón de reescritura de un tema

- **Qué.** Lo que fija `decoradores` para los demás temas:
  - **Frontmatter.** `title`, `short` y `concepts` no cambian. `summary` se redacta de nuevo (aquí 111 caracteres). En `exercises` no cambian `prompt`, `q`, `code`, `options` ni `answer`; solo se reescribe `why`, con la regla 4 (por qué, sin repetir la respuesta).
  - **Pasos.** `### Paso N. …`; el de proyecto es el último numerado, `### Paso N. En el proyecto: …`; el avanzado va después, `### Avanzado. …`.
  - **15 líneas por bloque, contando todas**: las vacías y las de salida. Si un paso no cabe, lleva dos bloques (la definición y el uso, con una frase entre ellos), como permite design.md decisión 2.
  - **Salida.** Debajo del código, como líneas `# …`. Si el bloque termina en un error, se escribe solo la última línea del traceback (`# TypeError: …`), que es la que reconoce el lector; una aclaración, entre paréntesis en esa misma línea.
  - **Pasos que se apoyan en los anteriores**, como en el modelo: el paso 2 usa `saludar` del paso 1. Se ejecutan acumulados. `bad` y `good` se pueden ejecutar solos.
  - **Conceptos de otros temas**: enlace `[[id]]` y una frase (`[[closure]]` en el paso 2, `[[args-kwargs]]` en el paso 4).
  - **Paso de proyecto.** Comentario con la ruta, imports de `app.*` para lo que se da por hecho (convención 7 de `proyecto-tienda.md`) y frase de cuándo se ejecuta. Se comprueba con simulaciones mínimas de los módulos importados en el scratchpad (`decoradores/proyecto/`), nunca en el repositorio.
- **Por qué.** El modelo de la guía ya pasa de 15 líneas en el paso 4 (17) y en el `code:server` del Modelo 3 (20); contar todas las líneas es la lectura estricta de la regla 3 y de la pregunta 6.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 4.1 Diferencias con el Modelo 1

- **Qué.**
  - Paso 3: añadida la llamada `saludar()` con su salida (pregunta 7).
  - Paso 4: dos bloques (definición y uso), y un comentario que explica `__name__` (pregunta 2).
  - Paso 5, de proyecto, nuevo: el código del ejemplo de la regla 6 de la guía, más el import de `LineaPedido`.
  - Avanzado: el `consultar` con `...` pasa a ser uno que falla siempre y muestra los tres intentos y el error, para que se pueda ejecutar; dos bloques. Al final, una frase sobre `@app.get(...)` de FastAPI, que es un decorador con argumentos.
  - `bad` y `good`: un solo fallo, el `return` olvidado, mostrando que el error salta lejos del decorador. `functools.wraps` queda en el paso 4 y en el malentendido 2. Antes, `bad` juntaba los dos fallos.
  - Malentendido 2: dice solo lo confirmado. Sin `wraps`, Python ve `(*args, **kwargs)` en lugar de `(a, b)` (ejecutado con `inspect.signature`), y FastAPI saca los parámetros con `inspect.signature` (fuente abajo). El modelo decía que FastAPI "lee el nombre y los parámetros ... para saber qué recibe el endpoint": el nombre lo usa para el nombre de la ruta, no para saber qué recibe, así que se quitó.
  - Malentendido 3: añadido el error real de `@avisar()`.
  - `bridge:typescript`: se quita "un decorador de clase (como `@Entity` en TypeORM) suele adjuntar metadatos", que no se confirmó.
- **Paso de proyecto, para que Fable lo revise.** La guía, en su ejemplo para Decoradores, dice que `calcular_total` "la llama el endpoint `POST /v1/pedidos` cada vez que un cliente crea un pedido". No se usó: la entrada `proyecto-crear-pedido` (4.6) muestra ese endpoint completo con el alcance de `content-map.md` sección 3, que no incluye el total, y `proyecto-tienda.md` no fija quién llama a `calcular_total` ni que el pedido tenga total. La frase dice cuándo se ejecuta ("cada vez que la tienda calcula el total de un pedido"), que la regla 6 admite. Conviene fijarlo antes de `proyecto-total-del-pedido` (grupo 5).
- **Cómo deshacerlo.** Restaurar el texto del modelo en cada punto.

### 4.1 Patrón de traducción

- **Qué.**
  - Se traducen: textos, títulos de paso (`### Step N.`, `In the project:`, `### Advanced.`), comentarios, lo que el código imprime (`print("hola")` → `print("hello")`), los mensajes de las excepciones que crea el ejemplo (`ConnectionError("sin red")` → `"no network"`) y, en consecuencia, las salidas escritas.
  - No se traducen: nombres de variables, funciones, clases, módulos y rutas; los mensajes que genera Python (`TypeError: …`), que ya están en inglés; los enlaces `[[id]]`.
  - Ejercicios: no se tocan `code` ni `options`, porque las opciones citan lo que imprime ese código y las respuestas no cambian. Se traducen `prompt`, `q` y `why`.
  - Si el texto español nombra en castellano algo que el lector inglés ve en el código, la traducción lo señala: "*wrapper* (envoltura)" pasa a "*wrapper* (`envoltura` in the code)".
  - La versión inglesa se ejecuta también con `check-python.py`.
- **Por qué.** design.md decisiones 4 y 10, y la convención 1 de `proyecto-tienda.md`.
- **Cómo deshacerlo.** Es redacción: se rehace la traducción.

### 4.1 Fuentes de `decoradores` (consultadas el 2026-11-13)

- Ejecutado con `python3` 3.14.7: los diez bloques ejecutables en los dos idiomas, los tres malentendidos (incluido `inspect.signature` con y sin `wraps`) y los dos ejercicios.
- FastAPI, `fastapi/routing.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/routing.py): `APIRouter.get` devuelve `self.api_route(...)`, cuyo `decorator(func)` llama a `self.add_api_route(path, func, ...)` y hace `return func`; `route.name = get_name(endpoint) if name is None else name`.
- FastAPI, `fastapi/applications.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/applications.py): `FastAPI.get` hace `return self.router.get(...)`.
- FastAPI, `fastapi/dependencies/utils.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/dependencies/utils.py): `_get_signature` llama a `inspect.signature(call, eval_str=True)` y `get_dependant` recorre esos parámetros.
- TypeScript, manual de decoradores (https://www.typescriptlang.org/docs/handbook/decorators.html): "can be attached to a class declaration, method, accessor, property, or parameter".
- TypeScript 5.0 (https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html): los decoradores "customize classes and their members"; el ejemplo `loggedMethod` devuelve una función que reemplaza al método.

### 4.2 Patrón de partición de un tema

- **Qué.** Lo que fija `funciones-y-closures` para las otras siete particiones:
  - Se crean las dos carpetas nuevas con su `meta.yaml`: `id`, `track`, `order` de `content-map.md` sección 2; `freq` y `group` heredados; `concepts` y `related` de la sección 1.
  - La carpeta antigua se borra con `rm -r` (no `git rm`): el borrado queda sin preparar, como el resto de cambios, hasta que el usuario haga el commit. Antes se comprueba con `grep` que nada de `content/` la nombra.
  - Los conceptos se copian del tema antiguo con el mismo nombre y los mismos alias **en cada idioma** (el inglés tiene los suyos: `args-kwargs` se llama "*args and **kwargs" en `en.md`).
  - Los ejercicios van a la mitad que indica la sección 1, con las reglas de la 4.1 (solo cambia `why`). Una mitad sin ejercicios no lleva la clave `exercises`.
  - Una mitad nombra a la otra con `[[id]]` cuando la usa (`closures-y-lambdas`, paso 5, enlaza `[[funciones-y-parametros]]` por el valor por defecto `n=numero`), sin repetir su explicación (design.md decisión 8).
  - Mientras falta el inglés, el español se valida con `check-content-es.mts`, que copia `content/` al scratchpad y usa `es.md` como inglés provisional donde falta `en.md`.
- **Comprobación.** `funciones-y-closures` ya no existe y `grep -rn funciones-y-closures content/` no encuentra nada. `check-content-es.mts`: 42 temas, 157 nodos, 221 enlaces.
- **Cómo deshacerlo.** `git checkout -- content/python/funciones-y-closures` y borrar las dos carpetas nuevas.

### 4.2 `closures-y-lambdas`: diferencias con el Modelo 2

- **Qué.**
  - El modelo explica solo `closure`; el tema tiene también `lambda`. Se añade un párrafo a la definición, una frase al problema, el paso 4 ("Una lambda es una función de una línea, sin nombre", con `sorted` y los tres productos de la tienda) y un cuarto malentendido.
  - La trampa del bucle pasa del paso 4 al 5, porque usa lambdas y en el modelo aparecían antes de explicarlas.
  - Analogía: entre paréntesis, qué es cada cosa (pregunta 3).
  - Paso 6, de proyecto: `crear_descuento(porcentaje)` en `app/pedidos/service.py`, con un segundo bloque que lo usa con el precio del café.
  - `bad` y `good`: la trampa del bucle con descuentos de la tienda (5, 10 y 20 %).
  - Malentendido 2: añadido el mensaje real de `UnboundLocalError`.
  - En la entrevista se quita la frase sobre decoradores: el tema no explica qué es un decorador ni una envoltura (pregunta 10). El malentendido 4 sí lo menciona, enlazando `[[decoradores]]`.
- **Para que Fable lo revise.** El descuento del paso 6 aplica un alcance que `content-map.md` (sección 3) da a `proyecto-total-del-pedido` ("aplica un descuento" en `app/pedidos/service.py`): un porcentaje entero con división entera, porque los precios son enteros en pesos. Esa entrada (grupo 5) debería usar este mismo `crear_descuento`.
- **Cómo deshacerlo.** Reescribir el paso 6 y `bad`/`good`.

### 4.2 `funciones-y-parametros`: cómo se escribió

- **Qué.**
  - No hay modelo propio: se escribe con la forma del Modelo 2 (definición corta, analogía y pasos).
  - Pasos: 1. por posición o por nombre; 2. valor por defecto; 3. `*args`; 4. `**kwargs`; 5. `*` y `**` al llamar; 6. de proyecto.
  - El paso 5 no estaba en el ejemplo antiguo, solo en su puente ("`f(*lista)` y `f(**dic)` ≈ spread"). Se añade porque `decoradores` (paso 4) usa `func(*args, **kwargs)` y lo necesita entendido.
  - La trampa del valor por defecto mutable va en `bad`/`good` y en un malentendido, no en los pasos. El paso 2 la anuncia.
  - Paso 6, de proyecto: `GET /v1/productos` en `app/productos/router.py`, con `pagina: int = 1` y `tamano: int = 20`, y `repository.listar(pagina, tamano)` dado por hecho. El router se crea con `router = APIRouter()` y la ruta completa en el decorador, sin prefijo; la 4.6 usa la misma forma.
- **Para que Fable lo revise.** `proyecto-api-completa` (grupo 10) muestra "el listado paginado y cacheable de productos" en este mismo archivo: debería conservar estos nombres y valores, o ajustar este paso.
- **Cómo deshacerlo.** Reescribir el paso 6.

### 4.2 Fuentes de las dos mitades (consultadas el 2026-11-13)

- Ejecutado con `python3` 3.14.7: todos los bloques ejecutables de las dos mitades, los mitos (`UnboundLocalError`, `type(lambda: 0)`, `lambda x: return x` → `SyntaxError`, `append` sobre la tupla de `*args`, `type` de `**kwargs` → `dict`) y los dos ejercicios. Los dos bloques de FastAPI y del servicio solo se compilan con `ast.parse`; `crear_descuento` además se ejecuta, porque no importa nada.
- Python, referencia, "Function definitions" (https://docs.python.org/3/reference/compound_stmts.html): los valores por defecto "are evaluated ... when the function definition is executed", el aviso sobre listas y diccionarios y la solución con `None`; `*identifier` es una tupla y `**identifier` "a new ordered mapping".
- Python, referencia, "Lambdas" (https://docs.python.org/3/reference/expressions.html): `lambda parameters: expression` equivale a un `def` con `return expression`; "cannot contain statements or annotations".
- MDN, "Closures" (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures): la trampa del bucle con `var` y su solución con `let`/`const`; `privateCounter += val` reasigna la variable de fuera sin palabra especial.
- MDN, funciones flecha (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions): "either an expression body or the usual block body".
- MDN, parámetros por defecto (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters): "evaluated at call time. Unlike with Python ... a new object is created each time".
- MDN, parámetros rest (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters): "accept an indefinite number of arguments as an array".
- FastAPI, "Query Parameters" (https://fastapi.tiangolo.com/tutorial/query-params/): los parámetros de consulta "can be optional and can have default values"; sin ellos en la URL se usan los valores por defecto.
- FastAPI, "Bigger Applications" (https://fastapi.tiangolo.com/tutorial/bigger-applications/): `router = APIRouter()` y `@router.get(...)`, "the same way you would use the `FastAPI` class".

### 4.3 `cache-http`: diferencias con el Modelo 3

- **Error del modelo, corregido** (regla 5 de "no se inventa información"). En el Modelo 3 el 304 solo lleva `ETag`, en la conversación y en el código del servidor. La RFC 9110, sección 15.4.5, dice que el servidor que genera un 304 "MUST generate any of the following header fields that would have been sent in a 200 (OK) response", entre ellos `ETag` y `Cache-Control`. Ahora el 304 lleva las dos, en el momento 3 (con un comentario que lo dice) y en el código (un solo diccionario `cache` para el 200 y el 304). Se añade además que con esas cabeceras el navegador renueva su copia (RFC 9111, sección 4.3.4).
- **Comparación del ETag.** El modelo comparaba `request.headers.get("if-none-match") == etag`. La RFC 9110, sección 13.1.2, admite una lista de ETag separados por comas en `If-None-Match` y obliga a responder 304 si coincide cualquiera. El código usa `etag in request.headers.get("if-none-match", "")`, con un comentario. Comprobado con una simulación mínima en el scratchpad (`cache/`): 304 con un ETag solo y dentro de una lista, y 200 con un ETag nuevo si el producto cambia.
- **Quitado por no confirmarse.** "En la pestaña Network aparece como `(disk cache)`" (momento 2). La referencia del panel Network de Chrome (https://developer.chrome.com/docs/devtools/network/reference) no documenta esa etiqueta; solo aparece en una prueba del código de DevTools, que no es documentación. El momento 2 dice lo confirmado: el navegador no envía nada.
- **Otros cambios.**
  - `problem`: "Pedro" pasa a "Luis", porque los clientes de ejemplo de `proyecto-tienda.md` son Ana y Luis.
  - Momento 1: línea vacía entre cabeceras y cuerpo, y `nombre` en el cuerpo del producto.
  - `code:server`: ruta del archivo, nombre `obtener_producto`, `repository.buscar` en lugar de `repo.buscar`, y como máximo 15 líneas (el bloque del modelo tiene 20). El caso 404 se omite y el comentario lo dice. Una frase antes del bloque dice qué son `router` y `repository`, y otra después, quién llama a la función.
  - `bad` y `good`: petición y respuesta completas, con `Authorization: Bearer <token de Ana>`. La nota de `bad` explica por qué `public` es lo que abre la puerta (RFC 9111, sección 3.5).
  - `bridge:typescript` reescrito con `fetch`; el antiguo hablaba del panel Network, no de TypeScript.
- **Para que Fable lo revise.** Las peticiones no llevan `Host`, como en el modelo. Los temas de REST sin reescribir usan `Host: api.tienda.co`, pero `proyecto-tienda.md` no fija ningún dominio; convendría fijarlo antes del grupo 11.
- **Cómo deshacerlo.** Restaurar el texto del modelo en cada punto. La corrección del 304 no debería deshacerse.

### 4.3 Fuentes de `cache-http` (consultadas el 2026-11-13)

- RFC 9110 (https://www.rfc-editor.org/rfc/rfc9110.txt, descargada al scratchpad, `rfc/`): 8.8.3 (`ETag`: "an opaque quoted string", `opaque-tag = DQUOTE *etagc DQUOTE`), 13.1.2 (`If-None-Match`: lista de ETag, comparación débil, 304 para GET y HEAD) y 15.4.5 (304: cabeceras obligatorias; "cannot contain content").
- RFC 9111 (https://www.rfc-editor.org/rfc/rfc9111.html): 5.2.2.1 `max-age`, 5.2.2.4 `no-cache` ("MUST NOT be used to satisfy any other request without forwarding it for validation"), 5.2.2.5 `no-store`, 5.2.2.7 `private` ("a shared cache MUST NOT store the response"), 5.2.2.9 `public` ("MAY store the response even if it would otherwise be prohibited"), 3.5 (respuestas a peticiones con `Authorization` en cachés compartidos), 4.3.4 (el caché actualiza su copia con las cabeceras del 304) y 2 (la clave del caché es, como mínimo, el método y la URI).
- FastAPI, "Response Headers" (https://fastapi.tiangolo.com/advanced/response-headers/): parámetro `response: Response` para poner cabeceras, y devolver un `Response` con `headers=`.
- FastAPI, "Using the Request Directly" (https://fastapi.tiangolo.com/advanced/using-request-directly/): un parámetro de tipo `Request` recibe la petición.
- Starlette, `starlette/datastructures.py` (https://raw.githubusercontent.com/encode/starlette/master/starlette/datastructures.py): `Headers` busca sin distinguir mayúsculas; `MutableHeaders.update(other)` asigna cada cabecera.
- MDN, `Request.cache` (https://developer.mozilla.org/en-US/docs/Web/API/Request/cache): con `default`, el navegador hace la petición condicional y, si no cambió, "it will be returned from the cache"; ejemplo `fetch("some.json", { cache: "no-store" })`.

### 4.4 `codigos-de-estado`: cómo se reescribió con el Modelo 3

- **Qué.**
  - `code:wire` en cuatro momentos (el máximo de la tabla de la guía), todos con rutas y clientes de la tienda: 201 con `Location` al crear un pedido, 401 sin token, 403 cuando Luis pide el pedido de Ana (con la nota de que se puede responder 404 para ocultarlo) y 422 con el cuerpo de error de FastAPI, recortado.
  - `code:server`: `GET /v1/pedidos/{id}` en `app/pedidos/router.py`, con los comentarios numerados en el orden de ejecución: 401 desde `ClienteActual`, 404, 403 y 200. Usa `HTTPException(status_code=..., detail=...)`, como la documentación.
  - `bad` y `good`: la misma petición con 200 y `{"ok": false}` frente a 404 con `{"detail": ...}`, el formato que produce el bloque del servidor. El `good` antiguo usaba `application/problem+json`, que no es lo que responde `HTTPException`.
  - Malentendidos: de seis a cuatro (la regla 5 pide 3 o 4). Se quedan 401/403, 400/422, 200/201/204 y la familia 5xx; salen 301/302 y 404/410.
  - Ejercicios: los nueve `why` reescritos con la regla 4. Enunciados, opciones y respuestas, sin cambios.
- **Error del contenido antiguo, corregido.** El malentendido decía "400 es una petición mal formada (JSON roto ...); FastAPI usa 422 para validación". En FastAPI un JSON roto en el cuerpo también responde 422: `routing.py` captura `json.JSONDecodeError` y lanza `RequestValidationError` con `"type": "json_invalid"`, y el manejador de ese error responde 422. El malentendido nuevo lo dice.
- **Quitado.** En `problem`, "que las cachés guarden respuestas de error como si fueran válidas": la RFC 9110 (sección 15.1) también trata el 404 como cacheable por heurística, así que la frase se presta a confusión.
- **Para que Fable lo revise.** El momento 1 responde `Location` al crear un pedido; la entrada `proyecto-crear-pedido` (4.6) lo envía igual, para ser coherente. El bloque del servidor da por hecho que `ClienteActual` responde 401 si el token falta o no vale, como en el tutorial de seguridad de FastAPI; `autenticacion-en-fastapi` (grupo 9) debería mantenerlo.
- **Cómo deshacerlo.** Reescribir las secciones; la corrección del 422 no debería deshacerse.

### 4.4 Fuentes de `codigos-de-estado` (consultadas el 2026-11-13)

- RFC 9110 (texto descargado al scratchpad, `rfc/rfc9110.txt`): sección 15 (tres dígitos; las cinco familias) y 15.1 (frases de estado orientativas; códigos cacheables por heurística, entre ellos 404); 201 (15.3.2, `Location`), 202 (15.3.3), 204 (15.3.5), 400 (15.5.1), 401 (15.5.2: "lacks valid authentication credentials", `WWW-Authenticate` obligatoria), 403 (15.5.4: credenciales insuficientes; puede responderse 404 para ocultar el recurso), 409 (15.5.10), 422 (15.5.21: nombre "Unprocessable Content"), 500 (15.6.1), 502 (15.6.3), 503 (15.6.4) y 504 (15.6.5).
- `python3`: `http.HTTPStatus(422).phrase` es "Unprocessable Content".
- FastAPI, "Handling Errors" (https://fastapi.tiangolo.com/tutorial/handling-errors/): `raise HTTPException(status_code=404, detail="Item not found")` responde `{"detail": "Item not found"}` y corta la función; ejemplo de error de cuerpo con `"loc": ["body", "size"]`.
- FastAPI, `fastapi/exception_handlers.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/exception_handlers.py): el error de validación responde 422 con `{"detail": ...}`.
- FastAPI, `fastapi/routing.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/routing.py): `json.JSONDecodeError` pasa a `RequestValidationError` con `"type": "json_invalid"`.
- FastAPI, "Security - First Steps" (https://fastapi.tiangolo.com/tutorial/security/first-steps/): sin `Authorization` o sin `Bearer`, `OAuth2PasswordBearer` responde 401 directamente.
- SQLModel, "Read One Model with FastAPI" (https://sqlmodel.tiangolo.com/tutorial/fastapi/read-one/): `session.get(Hero, hero_id)` y 404 si no existe.
- Pydantic, errores de validación (https://pydantic.dev/docs/validation/latest/errors/validation_errors/): tipo `greater_than` y el mensaje "Input should be greater than 10"; manejo de errores (https://pydantic.dev/docs/validation/latest/errors/errors/): `loc` como lista, con el índice del elemento, `('items', 1, 'value')`.
- MDN, `fetch()` (https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch): solo rechaza por fallo de red, no por 404 o 504; y `Response.ok` (https://developer.mozilla.org/en-US/docs/Web/API/Response/ok): "status in the range 200-299".

### 4.5 `inyeccion-con-depends`: diferencias con el Modelo 4

- **Qué.**
  - Las rutas de los pasos 1 a 3 pasan de `/pedidos` y `/clientes` a `/v1/productos` y `/v1/productos/{id}`, que están en la tabla de rutas de `proyecto-tienda.md` (`/v1/clientes` no está). La paginación de productos es la misma del paso 6 de `funciones-y-parametros` (`pagina=1`, `tamano=20`).
  - Paso 1: la salida de la respuesta, sin espacios (`{"offset":10,"limit":10}`), que es como la envía FastAPI. Además, una frase sobre `offset` y `limit`.
  - Paso 2: el comentario 3 decía "al terminar la petición"; ahora dice "cuando la respuesta ya salió". La documentación actual de FastAPI dice que el código tras el `yield` se ejecuta después de enviar la respuesta con el `scope` por defecto (`"request"`).
  - Pasos 2 y 3: comentarios para `select`, `session.exec` y `session.get`, porque el tema de ORM (orden 24) va después de este (20). Enlaces a `[[yield]]`, `[[context-manager]]` y `[[session-orm]]`.
  - Paso 4: el comentario de la columna 0 pasa al texto, para no confundirlo con una salida, y se añade cómo quitar el cambio (`app.dependency_overrides = {}`).
  - Paso 5, de proyecto: `GET /v1/pedidos` en `app/pedidos/router.py`, con `ClienteActual` y `SessionDep` de `app/deps.py` y un `where` para que cada cliente vea solo sus pedidos.
  - `bad` y `good`: la sesión global frente a `SessionDep`. La nota de `bad` se apoya en la documentación de SQLAlchemy y en que FastAPI ejecuta las funciones `def` en varios hilos.
  - Malentendido 1: "ejecutas la función tú" pasa a "llamas tú a la función". Con una función con `yield`, como `get_session`, llamarla no ejecuta su cuerpo: crea un generador. El ejercicio 2 dice lo mismo.
- **Error del contenido antiguo, corregido.** El puente decía que los contenedores de TypeScript "como InversifyJS o tsyringe ... suelen entregar singletons". No se confirmó, y no se escribe; el puente nuevo no nombra librerías. Fuente que no se consultó: la documentación de cada librería.
- **Para que Fable lo revise.** `related` sigue con `base-de-datos`: la tarea 9.1 lo cambia a `orm-y-sesiones` cuando exista ese tema. Hoy no se puede: la compilación falla con un `related` a un tema inexistente.
- **Cómo deshacerlo.** Restaurar el texto del modelo en cada punto.

### 4.5 Fuentes de `inyeccion-con-depends` (consultadas el 2026-11-13)

- `python3`: la función `paginacion` del paso 1 devuelve `{"offset": 10, "limit": 10}` con `pagina=2, tamano=10`. Los demás bloques importan FastAPI o SQLModel o usan nombres de otros pasos: solo se compilan con `ast.parse`.
- FastAPI, "Dependencies" (https://fastapi.tiangolo.com/tutorial/dependencies/): `Depends` recibe "something like a function" y "You don't call it directly"; en cada petición FastAPI la llama y asigna su resultado; alias con `Annotated` (`CommonsDep`).
- FastAPI, "Dependencies with yield" (https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/): "The code following the `yield` statement is executed after the response"; `scope` `"request"` por defecto y `"function"`; `with` dentro de la dependencia.
- FastAPI, "Sub-dependencies" (https://fastapi.tiangolo.com/tutorial/dependencies/sub-dependencies/): una dependencia pedida varias veces se llama "only once per request" y su valor se reutiliza; `use_cache=False`.
- FastAPI, "Testing Dependencies with Overrides" (https://fastapi.tiangolo.com/advanced/testing-dependencies/): `app.dependency_overrides` "is a simple `dict`"; se vacía con `app.dependency_overrides = {}`.
- FastAPI, "Concurrency and async / await" (https://fastapi.tiangolo.com/async/): una función `def` "is run in an external threadpool".
- FastAPI, `fastapi/routing.py`: sin modelo ni anotación de retorno, el `dict` se responde con `JSONResponse`. Starlette, `starlette/responses.py` (https://raw.githubusercontent.com/encode/starlette/master/starlette/responses.py): `JSONResponse.render` usa `separators=(",", ":")`.
- SQLModel, "Session with FastAPI Dependency" (https://sqlmodel.tiangolo.com/tutorial/fastapi/session-with-dependency/): `get_session` con `with Session(engine) as session: yield session`; `session.exec(select(Hero)...).all()`. "Filter Data with WHERE" (https://sqlmodel.tiangolo.com/tutorial/where/): `select(Hero).where(Hero.name == "Deadpond")`.
- SQLAlchemy, "Session Basics" (https://docs.sqlalchemy.org/en/20/orm/session_basics.html): la sesión "represents a single database transaction" y "cannot be shared among concurrent threads or asyncio tasks without careful synchronization".
- Vitest, `vi` (https://vitest.dev/api/vi.html): `vi.mock` "Substitutes all imported modules from provided `path` with another module".

### 4.7 Traducciones de Sonnet: encargo y revisión

- **Encargo.** Cinco subagentes `repetidor` en paralelo, uno por tema, lanzados al terminar el español de las cinco piezas y mientras Opus escribía la 4.6. Cada encargo llevaba: la tarea y la definición de "traducir"; `decoradores` en los dos idiomas como referencia, con las reglas del patrón de la 4.1; los requisitos de paridad (design.md decisiones 4 y 10); el título, el corto y los conceptos en inglés (para las dos mitades, los del `en.md` antiguo de `funciones-y-closures`, sacados de Git); qué se conserva del `en.md` antiguo (`title`, `short`, `concepts` y, de cada ejercicio, `prompt`, `q`, `options` y `answer`); la regla "no se inventa información" entera; y cómo verificar sin compilar en `src/generated/` (`check-python.py` y `check-content-es.mts`).
- **Ampliación del patrón de traducción, decidida para este encargo.** Los datos de ejemplo de la tienda (`café`, `taza`, `molinillo`, `Ana`, `Luis`) y las claves de los diccionarios y del JSON se quedan igual en los dos idiomas, como nombres propios. Las frases que el código devuelve al usuario sí se traducen: `detail="Pedido no encontrado"` pasa a `"Order not found"`, y `nota="es un regalo"` a `"it's a gift"`. Los marcadores también: `<token de Ana>` pasa a `<Ana's token>`. Rótulos citados en el texto: "Riesgoso" es "Risky".
- **Revisión de Opus.** Leídos los cinco `en.md` enteros frente a su español. `check-python.py` sobre los cinco: todas las salidas inglesas coinciden con la ejecución real. `check-content.mts` sobre el contenido real, sin inglés provisional: 42 temas, 157 nodos, 227 enlaces, paridad en verde. Correcciones de Opus tras la revisión:
  - `funciones-y-parametros` (en): "Ana's coffee" pasa a "the `café` Ana added", para que coincida con el dato del código.
  - `funciones-y-parametros` (es y en): el resumen terminaba en "y un valor por defecto, ninguno", poco claro también en español. Ahora dice que un valor por defecto permite omitir un argumento.
  - `cache-http` e `inyeccion-con-depends` (en): "In the shop" pasa a "In the store", como en los demás temas.
  - `codigos-de-estado` (en): las comillas anidadas del primer malentendido pasan a `"401 means 'not authorized'."`, y el primer `why` dice "The token already says who they are", como el español.
- **Lo que los subagentes señalaron y se dejó así.** Traducciones no literales ("the scrub nurse", "backpack", "taken for granted"), "café" dentro de frases inglesas porque es el nombre del producto, y "(`envoltura` in the code)" en el último malentendido de `closures-y-lambdas`, que sigue el patrón. Ninguno encontró errores en el español.
- **Cómo deshacerlo.** Rehacer la traducción del tema.

### 4.6 Patrón de una entrada de proyecto

- **Qué.** Lo que fija `proyecto-crear-pedido` para las otras cuatro:
  - `meta.yaml`: `id`, `track`, `order` y `group` de `content-map.md` sección 2, `kind: project` y `covers` en el orden de la sección 3. `es.md` y `en.md`: `title`, `short` y `summary` (títulos de la sección 3), sin `concepts` ni `exercises`.
  - `context`: cuatro frases, sin bloques de código: qué se construye, quién lo usa, qué hace y qué archivos se verán.
  - `walkthrough`: una parte por archivo o pieza (`### Parte N. …`), con un bloque que empieza por la ruta del archivo y una nota de 1 a 3 frases que dice qué hace esa parte y enlaza los temas. Si un archivo no cabe en un bloque, se parte en dos partes seguidas, y la segunda empieza por `# <ruta> (sigue)` (en inglés, `(continued)`).
  - El código es de la tienda de principio a fin. Lo que viene de archivos que la entrada no muestra se importa y se comenta ("se da por hecho: …").
  - Cada tema de `covers` queda enlazado al menos una vez en las notas, en los dos idiomas.
  - La traducción sigue el patrón de la 4.1: las frases que el código devuelve al usuario se traducen (`detail=f"No existe el producto {…}"` → `f"Product {…} does not exist"`).
- **Contenido.** Cuatro partes: 1. `schemas.py` (`LineaCrear`, `PedidoCrear`, `PedidoPublico`); 2. `deps.py` (`SessionDep`, `ClienteActual`); 3. `router.py`, con `buscar_productos`, que responde 404 si un producto no existe; 4. `router.py`, el endpoint: crea el pedido, `flush` para tener su id, una línea por producto con el precio copiado, `commit`, `Location` y 201, con `response_model=PedidoPublico`. Bloques de 16, 12, 19 y 15 líneas; el límite de una entrada es 25.
- **Comprobaciones.** Las partes 3 y 4 se ejecutaron con módulos falsos mínimos de FastAPI, SQLModel y la tienda (scratchpad, `proyecto-crear-pedido/`): sale 201 con `Location: /v1/pedidos/1093` y una línea con `precio_unitario` 38000, y sale 404 con "No existe el producto 7". `check-content.mts`: 43 temas, 158 nodos, 236 enlaces. Escenario "Entrada de proyecto válida" (`check-entry.mts`, en el scratchpad): en los dos idiomas la entrada tiene `kind: project`, sin `freq` ni ejercicios, las secciones `context` y `walkthrough` y los ocho temas en el orden declarado; el nodo es un tema de Python con orden 23 y grupo `fastapi`, conectado por relación con los ocho; el anterior es `endpoints-async-vs-sync` y el siguiente, hoy, `base-de-datos` (orden 24 provisional). Escenario "Abrir una entrada de proyecto", en el navegador (servidor de desarrollo, `/es/python/proyecto-crear-pedido`): sin pestañas ni frecuencia; rótulos "Qué vamos a construir", "El código, parte por parte" con las cuatro partes, y "Temas que reúne este proyecto" con ocho enlaces; en inglés, "What we're building", "The code, part by part" y "Topics this project brings together"; el enlace de la parte 2 abre `inyeccion-con-depends`; sin errores en la consola. Captura fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/f3e5da49-0ef9-411b-bf0b-1fb84992f1fe/tool-results/mcp-Claude_Browser-blob-1794634145848-pm707l.jpg`.
- **Para que Fable lo revise.**
  - `errores-problem-details` está en `covers`, pero el formato Problem Details se produce con un manejador de excepciones en `app/main.py` (así lo muestra hoy ese tema), y `main.py` no está entre los archivos de la entrada (`content-map.md` sección 3). La entrada responde el 404 con el formato de `HTTPException` (`{"detail": …}`) y enlaza Problem Details como el formato estándar. Si se quiere que la entrada lo use, hay que añadir `main.py` a sus archivos.
  - Supuestos sobre archivos que llegan en grupos posteriores, dichos en comentarios: `get_cliente_actual` vive en `app/core/security.py`; `Cliente`, en `app/clientes/models.py`; `get_session`, en `app/db.py`, como dice `proyecto-tienda.md`; y el modelo `Pedido` pone `creado_en` solo al crearse. `proyecto-pedidos-con-login` (grupo 9) muestra `models.py` y `deps.py`, y debería coincidir con esto.
  - `PedidoPublico` lleva `id`, `estado` y `creado_en`, campos que ya tiene `Pedido` en `proyecto-tienda.md`. No se añadió ninguno: por eso no lleva total ni líneas.
  - El 404 por un producto inexistente en el cuerpo de la petición sigue `content-map.md` ("responde 404 o 422 cuando corresponde").
- **Cómo deshacerlo.** Borrar `content/python/proyecto-crear-pedido/`.

### 4.6 Fuentes de `proyecto-crear-pedido` (consultadas el 2026-11-13)

- RFC 9110, 9.3.3 (POST, en `rfc/rfc9110.txt`): uno de sus usos es "Creating a new resource that has yet to be identified by the origin server", y si se crea un recurso el servidor "SHOULD send a 201 (Created) response containing a Location header field".
- FastAPI, `fastapi/_compat/v2.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/_compat/v2.py): la respuesta se valida con `validate_python(value, from_attributes=True)`, así que un objeto de SQLModel pasa a un modelo de Pydantic sin configuración extra.
- FastAPI, "Response Model" (https://fastapi.tiangolo.com/tutorial/response-model/): `response_model` cuando se devuelve "a dictionary or a database object" distinto del tipo declarado, y el filtrado de los campos.
- FastAPI, "Response Status Code" (https://fastapi.tiangolo.com/tutorial/response-status-code/): `status_code=201` es parámetro del decorador.
- FastAPI, "Response Headers" y "Handling Errors": ver las fuentes de la 4.3 y la 4.4 (cabeceras con `response: Response`; `HTTPException` lanzada desde una función auxiliar corta la petición).
- FastAPI, "Concurrency and async / await" (https://fastapi.tiangolo.com/async/): con una librería de base de datos que no admite `await`, "declare your path operation functions as normally, with just `def`".
- Pydantic, tipos de la biblioteca estándar (https://pydantic.dev/docs/validation/latest/api/standard_library_types/): en listas, `min_length` es "The list must have at least this many items".
- SQLAlchemy, "Data Manipulation with the ORM" (https://docs.sqlalchemy.org/en/20/tutorial/orm_data_manipulation.html): tras el flush, los objetos tienen su clave primaria y la transacción sigue abierta hasta el commit. "Session Basics" (https://docs.sqlalchemy.org/en/20/orm/session_basics.html): `refresh()` vuelve a leer el objeto; al cerrar la sesión sin commit, la transacción se deshace.
- SQLModel: `session.get(...)` y `get_session` con `with`/`yield`, fuentes de la 4.4 y la 4.5.

### 4.8 Verificación del grupo

**Una línea por pieza** (lista de comprobación de la guía; las fuentes de cada pieza están en su sección de arriba):

- `decoradores`: lista pasada (13 de 13). El paso 4 conserva la forma del Modelo 1, que junta en un paso las tres mejoras de la versión real (argumentos, `return` y `wraps`). Fuentes: 4.1.
- `funciones-y-parametros`: lista pasada (13 de 13). Fuentes: 4.2.
- `closures-y-lambdas`: lista pasada (13 de 13). Fuentes: 4.2.
- `cache-http`: lista pasada (13 de 13). Fuentes: 4.3.
- `codigos-de-estado`: lista pasada (13 de 13). Fuentes: 4.4.
- `inyeccion-con-depends`: lista pasada (13 de 13). Fuentes: 4.5.
- `proyecto-crear-pedido`: cumple la sección "Entradas de proyecto" de la guía: 4 partes, bloques de 25 líneas como máximo, notas de 1 a 3 frases y los ocho temas de `covers` enlazados en los dos idiomas; reglas 2, 3 y 4 aplicadas. Fuentes: 4.6.

**Cómo se contó.** Las 15 líneas por bloque cuentan todas las líneas, también las vacías y las de salida (`check-python.py`); en la entrada, el límite es 25. Los bloques ejecutables de los dos idiomas se ejecutaron con `python3` 3.14.7, y su salida coincide con la escrita.

**Ejercicios "¿Qué imprime?"** (`check-48.mts`, en el scratchpad: extrae el código del contenido compilado y lo ejecuta). `decoradores`: "A B hola C", que coincide con la respuesta marcada, en los dos idiomas. `funciones-y-parametros`: "[1, 2]" y "(1, 2) {'x': 3}", que coinciden en los dos idiomas. Las demás piezas no tienen ejercicios de este tipo. Ninguna discrepancia.

**Sin cambios frente a `HEAD`** (`check-48.mts`, comparando con una copia de `content/` de `HEAD`): en las cuatro piezas con ejercicios, los ejercicios son idénticos salvo `why`, en los dos idiomas; para las dos mitades, se comparó con `funciones-y-closures`. Los 110 conceptos tienen los mismos ids, nombres y alias en los dos idiomas. Solo cambian de hogar los cuatro de `content-map.md` sección 1: `args-kwargs` y `default-mutable` pasan a `funciones-y-parametros`, y `closure` y `lambda`, a `closures-y-lambdas`. Ningún texto de las siete piezas fuera de los bloques de código menciona Angular, NestJS ni RxJS (la misma expresión que la prueba de `pista-python.test.ts`, aplicada también a los dos temas de REST).

**En el navegador** (servidor de desarrollo): `/es/python/funciones-y-closures` muestra "No se encontró el tema."; `closures-y-lambdas` no tiene la pestaña Practicar (no tiene ejercicios); la lista de Python pone "Funciones y parámetros" y "Closures y lambdas" entre "Comprehensions y generadores" y "Decoradores". Después de `npm test` y `npm run build`, el servidor del puerto 5173 siguió mostrando los temas, sin errores en la consola.

**Comprobaciones del proyecto.** `typecheck` en verde; `test`, 327 pruebas en 16 archivos, en verde; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 43 temas, 158 nodos, 236 enlaces → 89 archivos`).

### 4.8 Prueba adaptada: entradas de proyecto en el contenido real

- **Qué.** La primera vez, `npm test` falló en una sola prueba, de `scripts/content/contenido-claro.test.ts` (grupo 2): "el contenido real no cambia: ningún tema es entrada de proyecto todavía". Era una guarda temporal para el grupo 2, y la 4.6 añade a propósito la primera entrada. Se adaptó (design.md decisión 14) a "el contenido real: solo las entradas de `content-map.md` (sección 3) son entradas de proyecto; los demás temas no cambian": las cinco ids de la sección 3 deben ser `kind: project` y sin `freq`, y todos los demás temas, sin `kind` y con `freq`. Se comprobó que falla, nombrando el tema, si una entrada del contenido no está en la lista (se quitó `proyecto-crear-pedido` de la lista y luego se restauró).
- **Por qué.** Mantiene lo que la guarda protegía (que el modelo nuevo no cambia los temas normales) y lo ajusta al contenido que este cambio va añadiendo; los números son los del documento vinculante.
- **Cómo deshacerlo.** Restaurar la prueba desde Git; volvería a fallar mientras exista una entrada de proyecto.

### 4.9 Parada del piloto: guion de revisión

Rama publicada el 2026-11-14 a petición del usuario: commit `c1ebf73` ("feat: piloto de contenido claro (siete piezas, ES/EN)"), subido a `origin/feature/contenido-claro` junto con `f437d2f` (grupo 3). El usuario lee las siete piezas en la vista previa de la rama. Respuestas, en el orden del guion (design.md decisión 12):

1. **¿Entendiste cada tema leyéndolo una sola vez, sin buscar nada fuera?** Esperado: sí. **Respuesta: no del todo.** Palabras del usuario: "algunos si los estendí, otros no, hay un tema que si veo que sucede y es que en las preguntas de la tab "Practicar" algunos no los entiendo porque pregunta cosas que no se explicaron 😕 o al menos tener más pista para saber a qué se refiere". **No coincide: va a Fable 5.2.**
   - **Comprobado por Opus en el contenido** (búsqueda en el cuerpo de cada tema, fuera del frontmatter):
     - `codigos-de-estado`: el ejercicio "Recibes la orden de generar un reporte pesado…" tiene como respuesta 202, que el tema no menciona en ninguna sección. Los dos ejercicios del email repetido tienen como respuesta 409, que solo aparece en una frase de la respuesta de entrevista.
     - `decoradores`: el ejercicio "¿A qué equivale `@cache` encima de `def precio()`?" usa `cache` (`functools.cache`), que el tema no explica. Lo que pregunta (la arroba) sí está explicado.
     - `funciones-y-parametros` e `inyeccion-con-depends`: lo que preguntan sus ejercicios está en el tema ("Riesgoso" y los malentendidos).
   - **Por qué pasa.** La guía solo pide revisar el `why` de los ejercicios (regla 4), y `content-map.md` (sección 6) prohíbe cambiar sus respuestas y no prevé ejercicios nuevos. Nada obliga a que el tema explique lo que su ejercicio pregunta, y los ejercicios vienen de las guías originales sin tocar.
   - **Detalle del usuario** (pedido por Opus). El tema que no entendió del todo es `inyeccion-con-depends`: "aunque entiendo el concepto en general por angular, como que esa explicación es clara, luego en "Practicar" nombran "SessionDep" y no se nombró antes por lo que no sé a qué se refiere". **Comprobado por Opus:** `SessionDep` y `get_session` solo aparecen dentro de los bloques de código de la pestaña "En código" (pasos 2 y 3, y en el resto de pasos, en `good` y en los malentendidos). La frase del paso 3 explica `Annotated`, pero no nombra `SessionDep`, y la pestaña "Entender" no menciona ninguno de los dos. El primer ejercicio ("Dos dependencias del mismo endpoint piden `SessionDep`…") los da por sabidos y no dice qué son. Así que lo que el usuario echa en falta es doble: que el texto, y no solo el código, presente los nombres que luego usan los ejercicios, y que el ejercicio dé una pista de qué es cada nombre.
   - **Pregunta para Fable 5.2.** ¿Se añade a la guía una regla del tipo "todo lo que pregunta un ejercicio está explicado en su tema, y los nombres que usa se presentan en el texto, no solo dentro de un bloque de código", y se decide cómo cumplirla? Hay dos formas: ampliar el tema (por ejemplo, 202 y 409 en `codigos-de-estado`) o reescribir el enunciado (`q`) para dar la pista, sin cambiar la respuesta. Opus no lo corrige en el piloto: es un cambio de la guía.
2. **¿Apareció alguna palabra técnica sin explicar?** Esperado: no. **Respuesta: "No".** Coincide.
3. **¿Los pasos van de lo simple a lo real, sin saltos?** Esperado: sí. **Respuesta: "Sí".** Coincide.
4. **¿Los comentarios del código te ayudaron a entenderlo?** Esperado: sí. **Respuesta: "Sí".** Coincide.
5. **¿El último paso de cada tema te dejó claro dónde se usa eso en un proyecto real?** Esperado: sí. **Respuesta: "Sí".** Coincide.
6. **¿La entrada "Proyecto: el endpoint de crear un pedido" te ayudó a ver los temas trabajando juntos?** Esperado: sí. **Respuesta: "Sí".** Coincide.
7. **¿Los enlaces de la entrada de proyecto te llevan al tema que esperabas?** Esperado: sí. **Respuesta: "Sí".** Coincide.
8. **¿Algún tema se te hizo demasiado largo o aburrido?** Esperado: no. **Respuesta: "No".** Coincide.
9. **¿Los dos temas que salieron de "Funciones" se entienden mejor separados?** Esperado: sí. **Respuesta: "Sí".** Coincide.
10. **En inglés, abriendo un tema cualquiera del piloto: ¿los comentarios del código están en inglés?** Esperado: sí. **Respuesta: "Sí".** Coincide.
11. **En el teléfono: ¿los títulos de los pasos y los bloques de código se leen bien?** Esperado: sí. **Respuesta: "Sí".** Coincide.

**Resultado del guion.** Coinciden 10 de 11 respuestas; la 1 no coincide (detalle arriba). Según design.md decisión 12 y la tarea 4.9, el grupo 5 no empieza: antes va una sesión de Fable 5.2 que decida, con el usuario, cómo ajustar la guía para que los ejercicios de Practicar solo pregunten lo que su tema explica y presenten los nombres que usan.

## Resoluciones de Fable 5.2 con el usuario (2026-11-14)

Sesión de specs tras la parada del piloto. Cada punto lo eligió el usuario entre opciones; aquí solo se deja dónde quedó escrito. No son decisiones de Opus.

- **Pregunta 1 del guion (ejercicios).** Regla aprobada: un ejercicio solo pregunta lo que su tema explica en prosa, con nombres ya presentados; la respuesta de entrevista y el interior de un bloque de código no cuentan. Se cumple ampliando el tema (materia del tema) o reescribiendo el enunciado (nombre accesorio). Las correcciones del piloto van en una sesión propia antes del grupo 5 (tareas 4.10 a 4.16), y el usuario relee Practicar en una segunda parada. Escrito en: guía (sección "Los ejercicios" y pregunta 14), design.md decisiones 11, 12 y 17, `content-map.md` sección 7.
- **Ejercicios repetidos de `codigos-de-estado`.** Se quitan el 8 y el 9. Lo encontró Fable al revisar; no estaba en el relevo. Cambia el escenario "Ejercicios trasladados" de specs/content-model.
- **4.1, quién llama a `calcular_total`.** `POST /v1/pagos`, para saber cuánto cobrar. Corregida la frase del ejemplo de la regla 6 de la guía. Escrito en `proyecto-tienda.md`.
- **4.2, `crear_descuento` y la paginación de productos.** Se fijan como los escribió Opus. Escrito en `proyecto-tienda.md`, "Detalles ya fijados por el contenido publicado".
- **4.3, dominio.** `api.tienda.co`; la cabecera `Host` solo en los temas que la explican o la necesitan. El piloto queda como está. Escrito en `proyecto-tienda.md`, convención 8.
- **4.4 y 4.6, supuestos sobre archivos de grupos posteriores.** Se fijan como los escribió Opus. Escrito en `proyecto-tienda.md`, misma sección.
- **4.6, Problem Details.** `errores-problem-details` pasa de los `covers` de `proyecto-crear-pedido` a los de `proyecto-api-completa`, que muestra el manejador de `app/main.py`. Escrito en `content-map.md` sección 3 y en tres escenarios de las specs (siete temas reunidos, dos de HTTP y REST).
- **4.5, `related` con `base-de-datos`.** Sin cambio: lo resuelve la tarea 9.1, como estaba previsto.
- **Herramientas de verificación.** Se guardan en el repositorio (tarea 4.10) y se quedan al cerrar el cambio. Escrito en design.md decisión 11.
- **Modelos de la guía.** Corregidos por Fable los datos que la confirmación de Opus encontró mal: el 304 sin `Cache-Control` y la comparación del ETag (Modelo 3), la etiqueta `(disk cache)` (Modelo 3), lo que FastAPI lee sin `functools.wraps` (regla 5 y Modelo 1) y cuándo se ejecuta el código tras el `yield` (Modelo 4). La guía dice ahora que, si un modelo y su tema publicado difieren, vale el tema publicado.

## Grupo 4, correcciones del piloto (4.10 a 4.16)

**Comprobaciones antes de tocar nada** (2026-11-16): rama `feature/contenido-claro` y árbol como dice el relevo; `typecheck`, `test` (327 pruebas en 16 archivos), `lint` (0 errores, 14 avisos) y `build` (43 temas, 158 nodos, 236 enlaces) en verde. Servidor de desarrollo del proyecto escuchando en el puerto 5173 (no lo arrancó Opus); no se tocó.

### 4.10 Scripts de verificación en `scripts/check/`

- **Qué.** Los cinco scripts del scratchpad del grupo 4 pasan a `scripts/check/`, con nombres en inglés como el resto de `scripts/`. Se ejecutan desde la raíz del repositorio:

  | Script | Sustituye a | Qué hace | Cómo se ejecuta |
  |---|---|---|---|
  | `python-blocks.py` | `check-python.py` | Cuenta las líneas de cada bloque (15; 25 en `walkthrough`) y ejecuta los de Python, acumulados en `code:example`, comparando la salida real con la escrita. | `python3 scripts/check/python-blocks.py content/python/<tema>/es.md [...]` |
  | `content.ts` | `check-content.mts` | Valida el contenido como `npm run content`, sin escribir `src/generated/`. | `npx tsx scripts/check/content.ts` |
  | `content-es.ts` | `check-content-es.mts` | Lo mismo sobre una copia temporal, con `es.md` como inglés donde falta `en.md` o en los temas indicados. | `npx tsx scripts/check/content-es.ts [<tema> ...]` |
  | `project-entry.ts` | `check-entry.mts` | Escenario "Entrada de proyecto válida": tipo, secciones, temas reunidos con su pista, conexiones del cerebro, anterior y siguiente. | `npx tsx scripts/check/project-entry.ts [<entrada> ...]` |
  | `exercises.ts` | `check-48.mts` | Ejecuta los "¿Qué imprime?", compara cada ejercicio con un commit, ayuda con la pregunta 14 y compara los conceptos. | `npx tsx scripts/check/exercises.ts <tema>[=<origen>] ... [--ref <commit>]` |

  Más `shared.ts`, con la raíz del repositorio y el aviso de errores de compilación. Cada script explica su uso en su comentario inicial.
- **Cambios frente a los del scratchpad.**
  - Sin rutas absolutas: la raíz se calcula desde el propio archivo y las copias van a la carpeta temporal del sistema (`os.tmpdir()`), que se borra al terminar.
  - `exercises.ts` compara con un commit extraído con `git archive` (antes, una copia de `content/` hecha a mano). Compara ejercicio por ejercicio y campo por campo, porque desde la sección 7 de `content-map.md` `q` y las opciones sí pueden cambiar: dice qué campos cambian y cuáles se quitan o son nuevos, y marca PROBLEMA si cambian `answer`, `code`, `prompt` o el número de opciones, o si aparece un ejercicio nuevo. En un tema partido, `<tema>=<origen>` lo compara con el tema antiguo, y la mitad sin ejercicios lista como "quitados" los que fueron a la otra mitad.
  - `exercises.ts` añade una ayuda para la pregunta 14 que no estaba en el scratchpad. Por ejercicio, lista los nombres del enunciado y de las opciones (lo que va entre comillas invertidas y sus identificadores, las opciones cortas y las categorías) y en qué secciones del tema aparecen en prosa, sin contar los bloques de código ni `interview`. Si no aparecen, dice "NO PRESENTADO". Si la frase explica de verdad qué es cada nombre lo sigue decidiendo quien revisa.
  - `project-entry.ts` sirve para cualquier entrada (sin argumentos, todas) y termina con error si algo no se cumple. Además se corrigió una condición del original que daba por buena cualquier conexión de relación sin mirar a qué tema iba.
  - `python-blocks.py` usa el mismo intérprete que lo lanza, aplica 25 líneas en `walkthrough`, no ejecuta los bloques que importan de `starlette` y separa el frontmatter sin confundirlo con un `---` del cuerpo.
- **Sin dependencias nuevas** ni cambios en `package.json`: se lanzan con `tsx`, que ya era dependencia, y con `python3`. Los `.ts` quedan dentro de `tsconfig.node.json`, que incluye `scripts/`, así que `typecheck` y `lint` los revisan. `npm test` no los ejecuta: no se llaman `*.test.ts`.
- **Verificación.**
  - Sobre `decoradores`, `python-blocks.py` da la misma salida que `check-python.py` (`diff` vacío, salvo la línea nueva con la versión de Python, 3.14.7).
  - `content.ts`: 43 temas, 158 nodos, 236 enlaces. `content-es.ts decoradores`: lo mismo, con `decoradores` como inglés provisional.
  - `project-entry.ts`: `proyecto-crear-pedido` cumple. Hoy reúne 8 temas, 5 de Python y 3 de REST; la 4.14 lo cambia.
  - `exercises.ts` sobre las siete piezas frente a `HEAD`: todo igual, los tres "¿Qué imprime?" coinciden y los conceptos son los mismos. Frente a `f437d2f` (antes del piloto), con `funciones-y-parametros=funciones-y-closures` y `closures-y-lambdas=funciones-y-closures`, reproduce lo anotado en la 4.8: ejercicios iguales salvo `why`, conceptos iguales, y los cuatro cambios de hogar.
  - Sobre `decoradores`, la ayuda de la pregunta 14 ya señala `@cache`, `cache` y `precio` como "NO PRESENTADO".
  - `python-blocks.py` sobre el contenido completo, 86 archivos: 0 problemas en las siete piezas del piloto y 80 en los temas que aún no se han reescrito. Es lo esperado: los grupos 5 a 13 los reescriben.
  - `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos.
- **Cómo deshacerlo.** Borrar `scripts/check/`.

### 4.11 `codigos-de-estado`: ejercicios y ampliación

- **Ejercicios.** Quitados el 8 y el 9, en los dos idiomas (`content-map.md` sección 7). Quedan siete, iguales a los de `HEAD` campo por campo, incluido `why` (`exercises.ts`).
- **202 y 409, en prosa.** No caben en un momento ni en un malentendido nuevos, porque los dos están en su máximo (4). Van como una frase más en dos malentendidos que ya existían, y los malentendidos siguen siendo cuatro:
  - 202, al final del de "Si salió bien, siempre 200", que ya distinguía 201 y 204: la petición se aceptó pero se procesará después, como un reporte pesado que se deja en cola; dice que aún no está terminada, y la respuesta debería indicar dónde consultar cómo va.
  - 409, al final del de "400 y 422 son lo mismo", que ya distinguía los dos errores de datos: los datos cumplen las reglas pero chocan con lo que ya está guardado, como un email que ya usa otro cliente; el cliente puede resolver el conflicto y volver a enviar la petición.
- **Ampliación que la tarea no nombra.** Al repasar los siete ejercicios con la pregunta 14 (lo pide la propia 4.11), el 6 ("La petición llega sin header Authorization…") nombra una cabecera que solo aparecía dentro de los bloques de código. Se hizo como en `inyeccion-con-depends` (el ejemplo de la guía): una frase la presenta. Es la del momento 2: la petición no lleva la cabecera `Authorization`, que es donde viaja el token que identifica al cliente, y sin ella el servidor responde 401. Por coherencia, el momento 1 gana también su frase: Ana crea un pedido con `POST /v1/pedidos`, la respuesta es 201 Created y `Location` dice dónde quedó. Esa ruta la nombra el ejercicio 5. Así los cuatro momentos llevan la frase que pide la tabla de la guía; antes la llevaban solo el 3 y el 4. El enunciado del 6 no se tocó.
- **El ejemplo del email, para que Fable lo revise.** Ni la RFC 9110 ni MDN ponen como ejemplo de 409 un email repetido: la RFC define el 409 como un conflicto "with the current state of the target resource", que el usuario puede resolver para volver a enviar la petición, y MDN pone ejemplos de WebDAV y de tareas simultáneas. La frase aplica esa definición al caso del ejercicio 3, cuya respuesta, 409, fija `content-map.md` sección 7, como ya lo hacía la respuesta de entrevista.
- **Prueba adaptada** (design.md decisión 14). En `scripts/content/pista-python.test.ts`, "ejercicios trasladados" exigía que los dos últimos ejercicios fueran los dos que se quitan. Ahora comprueba el escenario "Ejercicios trasladados": siete ejercicios en los dos idiomas, y en español el caso del pedido de otro cliente y el del email, una vez cada uno. Con los nueve de antes, la cuenta de siete falla. La parte de `metodos-seguros-idempotentes` no cambia.
- **Verificación.** `content.ts`: 43 temas, 158 nodos, 236 enlaces. `pista-python.test.ts`: 37 pruebas en verde. Pregunta 14 de los siete ejercicios: en la 4.15, con el registro por ejercicio.
- **Fuentes (consultadas el 2026-11-16).**
  - RFC 9110 (https://www.rfc-editor.org/rfc/rfc9110.txt, la copia descargada en el grupo 4): 15.3.3 (202: "accepted for processing, but the processing has not been completed"; la respuesta "ought to describe the request's current status and point to (or embed) a status monitor"), 15.5.10 (409) y 11.6.2 (`Authorization` lleva las credenciales con las que el cliente se autentica).
  - MDN, 202 (https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/202): "processing has not been completed or may not have started"; su ejemplo devuelve una URL para seguir el estado de la tarea. MDN, 409 (https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409): "a request conflict with the current state of the target resource".
  - RFC 6750, 2.1 (https://www.rfc-editor.org/rfc/rfc6750.html): el token de acceso se envía en la cabecera `Authorization` con el esquema `Bearer`.
- **Cómo deshacerlo.** Restaurar los dos archivos del tema y la prueba desde Git.

### 4.12 `decoradores`: el ejercicio de `@cache`

- **Qué.** En los dos idiomas, `cache` pasa a `registrar`, como propone `content-map.md` sección 7, y además `precio` pasa a `calcular_total`. Los dos son nombres del paso 5, presentados en su frase ("el decorador `registrar` de `app/core/registro.py`…" y "`calcular_total` no sabe que existe"). `precio` tampoco se presentaba en ninguna parte del tema, y la sección 7 permite cambiar en `q` un nombre que el tema no presenta por uno que sí; las opciones solo cambian esos dos nombres. Enunciado: "¿A qué equivale `@registrar` encima de `def calcular_total`?". Sin paréntesis, porque `calcular_total` recibe `lineas`; la regla 2 de la guía escribe igual "`@avisar` encima de `def saludar`". El `why` cambia los mismos dos nombres. `answer` sigue en 1 (la segunda opción, `calcular_total = registrar(calcular_total)`); `code` y `prompt` no cambian.
- **Comprobación.** `exercises.ts decoradores`: cambian `text` y `options`, sin PROBLEMA. `answer`, `code`, `prompt` y el número de opciones se conservan. Ejecutado con `python3` 3.14.7 en el scratchpad (`registrar_eq.py`, con un `registrar` mínimo): `@registrar` sobre `def calcular_total` y `calcular_total = registrar(calcular_total)` dejan en el nombre la misma envoltura. `content.ts` en verde.
- **Cómo deshacerlo.** Restaurar el ejercicio desde Git.

### 4.13 `inyeccion-con-depends`: `get_session` y `SessionDep` en prosa

- **Qué, en los dos idiomas.**
  - Paso 2: la primera frase presenta `get_session` ("es la dependencia que abre una sesión de base de datos y se la entrega al endpoint"). Las dos frases que había se juntan en una, para que el paso siga con dos (regla 1).
  - Paso 3: una frase nueva presenta `SessionDep` ("una `Session` que FastAPI saca de `get_session` en cada petición"). Así queda presentado también `Session`, que nombra el ejercicio 2.
  - Ejercicio 1: el enunciado recuerda qué es cada nombre, como permite `content-map.md` sección 7: "piden `SessionDep`, la sesión que entrega `get_session`".
- **Ampliaciones que la tarea no nombra** (sección 7: lo que no cumpla la regla "se corrige igual"):
  - El ejercicio 1 da por hecho que una dependencia puede pedir otra ("Dos dependencias del mismo endpoint piden…"). El tema no lo decía en prosa. El malentendido 2 lo dice ahora entre paréntesis: "una dependencia también puede pedir otras, igual que un endpoint".
  - El ejercicio 2 tiene la opción "Falta async", y el tema no nombraba `async`. El malentendido 3 dice ahora que la dependencia es una función normal "con `def` o con `async def`" y enlaza `[[async-await]]`. Es una conexión más en el cerebro: 237 enlaces, antes 236.
  - Los malentendidos siguen siendo tres.
- **Verificación.** `exercises.ts inyeccion-con-depends`: solo cambia el enunciado del 1; `answer`, `code`, `prompt`, opciones y `why` quedan iguales. Los nombres `SessionDep`, `get_session`, `Session` y `Depends` aparecen en prosa en los dos idiomas. `content.ts` en verde. Pregunta 14 de los dos ejercicios: en la 4.15, con el registro por ejercicio.
- **Fuentes (consultadas el 2026-11-16).** FastAPI, "Sub-dependencies" (https://fastapi.tiangolo.com/tutorial/dependencies/sub-dependencies/): "You can create dependencies that have sub-dependencies"; si varias dependencias tienen una subdependencia común, FastAPI la llama "only once per request". FastAPI, "Dependencies" (https://fastapi.tiangolo.com/tutorial/dependencies/): "You can use `async def` or normal `def`" para las dependencias; alias con `Annotated` (`CommonsDep`). Lo que se ejecuta tras el `yield` ya estaba confirmado en la 4.5.
- **Ajuste de la herramienta.** En `exercises.ts`, una opción sin comillas invertidas cuenta como nombre solo si es una sola palabra con cifras, mayúsculas o signos de código ("401", "GET"). Antes salían como nombres palabras corrientes como "Una" o "Nada". Un nombre dentro de una frase sin comillas ("header Authorization", "Falta async") sigue sin detectarse: esa parte se revisa a mano.
- **Cómo deshacerlo.** Restaurar las frases y el enunciado desde Git.

### 4.14 `proyecto-crear-pedido`: siete temas reunidos

- **Qué.** `errores-problem-details` sale de `covers` en `meta.yaml`. El texto no cambia: la nota de la parte 3 sigue enlazando `[[errores-problem-details]]` en los dos idiomas, como el formato estándar de los errores. Esa mención mantiene en el cerebro la conexión entre la entrada y el tema, como "mención" en lugar de "relación". Por eso el total de enlaces no cambia (237).
- **Pruebas adaptadas** (design.md decisión 14).
  - `scripts/content/contenido-claro.test.ts`: los temas reunidos de prueba son cinco de Python y dos de REST. `errores-problem-details` sigue entre los temas de prueba, porque la prueba de "Más conexiones entre pistas" lo reúne en `proyecto-api-completa`. Los nombres de dos pruebas pasan de "ocho" a "siete" y de "tres de HTTP y REST" a "dos". "Entrada de proyecto válida" comprueba además que los temas reunidos son 7. Dos pruebas tenían fijo el número de partes del recorrido de prueba (el bloque 9; 8 y 9 bloques) y ahora lo calculan desde la lista de temas.
  - `src/test/contenido-claro.test.tsx`: la lista de temas de la entrada pierde `errores-problem-details`, y la prueba de "Abrir una entrada de proyecto" dice "siete".
- **Verificación.**
  - `project-entry.ts`: en los dos idiomas, 7 temas en el orden declarado, 5 de Python y 2 de REST, con una relación cada uno. El anterior sigue siendo `endpoints-async-vs-sync` y el siguiente, `base-de-datos`.
  - `npm test`: 327 pruebas en 16 archivos. Los escenarios "Entrada de proyecto válida", "Vecinos de una entrada de proyecto" y "Abrir una entrada de proyecto" quedan probados con siete temas.
  - En el navegador (servidor de desarrollo del puerto 5173, `/es/python/proyecto-crear-pedido`): sin pestañas; "Temas que reúne este proyecto" lista siete enlaces, los dos últimos de `/es/rest/`; la nota de la parte 3 conserva el enlace a `errores-problem-details`; sin errores en la consola. Captura fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/1bfa5dfd-184e-4dd3-a661-f49c25ead249/tool-results/mcp-Claude_Browser-blob-1794887248798-v659du.jpg`.
- **Observación.** Al abrir la vista previa, la herramienta arrancó un segundo servidor en el puerto 5174 en lugar de usar el abierto. Se paró enseguida, sin compilar a mano, y la comprobación se hizo en el del 5173.
- **Cómo deshacerlo.** Volver a añadir el tema a `covers` y restaurar las dos pruebas desde Git.

### 4.15 Verificación de las correcciones

**Pregunta 14, ejercicio por ejercicio** (design.md decisión 11). Para cada uno: dónde explica el tema en prosa lo que pregunta y dónde presenta los nombres de su enunciado y sus opciones, y qué se cambió. Vale para los dos idiomas: `exercises.ts` encuentra los mismos nombres en las mismas secciones en español y en inglés. `closures-y-lambdas`, `cache-http` y `proyecto-crear-pedido` no tienen ejercicios.

- `funciones-y-parametros`
  1. "¿Qué imprime?" (lista como valor por defecto, `[1, 2]`): `problem`, paso 2, nota de `bad` y malentendido 1. Las opciones son salidas. Sin cambios.
  2. "¿Qué imprime?" (`*a` y `**k`, `(1, 2) {'x': 3}`): `definition` (segundo párrafo), títulos de los pasos 3 y 4, y malentendidos 2 (es una tupla) y 3 (el nombre es una costumbre). Sin cambios.
- `codigos-de-estado`
  1. Token válido, pedido de otro cliente (403): momento 3 (título y frase: 403, o 404 para ocultarlo) y malentendido 1. Opciones: 401 (momento 2, malentendido 1), 404 (momento 3, `good`), 400 (malentendido 2). Sin cambios.
  2. JSON válido con cantidad -3 (422): momento 4 y malentendido 2. Opciones: 409 (malentendido 2, desde la 4.11), 500 (malentendido 4). Sin cambios en el ejercicio.
  3. Email que ya existe (409): malentendido 2, frase nueva de la 4.11. Se amplió el tema.
  4. El balanceador no recibe respuesta en 60 s (504): malentendido 4. **Se cambió en esta tarea.** El malentendido nombraba juntos el 502 y el 504 ("cuando tu aplicación le responde algo inválido o no le responde a tiempo") sin decir cuál era cuál, y el ejercicio pregunta justo esa diferencia. Ahora la misma frase dice "el 502 cuando tu aplicación le responde algo inválido, y el 504 cuando no le responde a tiempo", en los dos idiomas (RFC 9110, 15.6.3 y 15.6.5). "Balanceador" ya estaba explicado ahí.
  5. `POST /v1/pedidos` creó el pedido (201): momento 1 (frase nueva de la 4.11, que nombra la ruta) y malentendido 3. Opciones: 200 (`problem`), 202 y 204 (malentendido 3).
  6. Sin cabecera `Authorization` (401): momento 2 (frase nueva de la 4.11, que presenta la cabecera) y malentendido 1. Se amplió el tema.
  7. Reporte pesado en cola (202): malentendido 3, frase nueva de la 4.11. Se amplió el tema.
- `decoradores`
  1. "¿En qué orden se imprime?" (`A B hola C`): malentendido 1 (el decorador se ejecuta una sola vez, cuando Python lee el `def`, y en cada llamada se ejecuta la envoltura) y paso 2 (la envoltura llama por dentro a la original). Las opciones son salidas. Sin cambios.
  2. "¿A qué equivale `@registrar` encima de `def calcular_total`?": paso 3 (la arroba es un atajo de esa asignación) y frase del paso 5 (presenta `registrar` y `calcular_total`). Se reescribió el enunciado (4.12).
- `inyeccion-con-depends`
  1. Cuántas veces corre `get_session` si dos dependencias piden `SessionDep` (una): malentendido 2 (una vez por petición, y una dependencia también puede pedir otras), con `get_session` presentado en el paso 2 y `SessionDep` en el paso 3. Se amplió el tema y el enunciado recuerda qué es cada nombre (4.13).
  2. Qué está mal en `Depends(get_session())`: malentendido 1. Nombres: `Session` (paso 3), `Depends` (`definition`) y `get_session` (paso 2). Opciones: "Falta async" (malentendido 3, desde la 4.13) y "Depends solo acepta clases" (malentendido 3 y `bridge:typescript`: la dependencia es una función). Se amplió el tema (4.13).

**Lista de comprobación de lo añadido.** Cada frase nueva está confirmada en su fuente (preguntas 12 y 14; fuentes en 4.11, 4.13 y aquí). Ningún bloque cambió: `python-blocks.py` sobre las siete piezas, en los dos idiomas, da "TODO OK". Las extensiones de la guía se mantienen: cuatro momentos y cuatro malentendidos en `codigos-de-estado`, tres malentendidos en `inyeccion-con-depends`, y dos frases en el paso 2.

**"Detalles ya fijados por el contenido publicado"** (`proyecto-tienda.md`). Las siete piezas coinciden con las siete filas: `calcular_total` y `registrar` en `app/pedidos/service.py`; `crear_descuento(porcentaje: int)` con `//`; `GET /v1/productos` en `app/productos/router.py` con `pagina: int = 1`, `tamano: int = 20` y `repository.listar(pagina, tamano)`; `router = APIRouter()` sin prefijo y la ruta completa en cada decorador; `ClienteActual` responde 401 y `get_cliente_actual` vive en `app/core/security.py`; `creado_en` lo pone el modelo y `PedidoPublico` lleva `id`, `estado` y `creado_en`; los errores salen con `HTTPException` y `{"detail": …}`, y Problem Details solo se enlaza. **Ninguna diferencia: no hay preguntas para Fable.** Dos observaciones, sin cambios:
- El paso 5 de `decoradores` dice cuándo se ejecuta `calcular_total` ("cada vez que la tienda calcula el total de un pedido"), que la regla 6 admite, pero no nombra `POST /v1/pagos`, que es quien la llama según la tabla. No la contradice. Si se quiere nombrar, es una frase.
- En `inyeccion-con-depends`, los pasos 1 a 3, `bad` y `good` son ejemplos aislados con `app = FastAPI()` y `@app.get("/v1/productos")`, no el archivo de la tienda. Los valores de paginación del paso 1 coinciden con la tabla, y el paso de proyecto, el 5, usa `@router.get`.

**Comprobaciones del proyecto.** `typecheck`, en verde después de un arreglo: la prueba adaptada en la 4.11 contaba los ejercicios con `flatMap` sobre una unión de tipos, que `tsc` rechaza, y ahora suma sus longitudes. `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 43 temas, 158 nodos, 237 enlaces → 89 archivos`). Después del build, el servidor de desarrollo del 5173 siguió mostrando los temas, y Practicar de `codigos-de-estado` lista siete ejercicios, sin los dos quitados. `exercises.ts` sobre las siete piezas: "TODO OK".

### 4.16 Segunda parada del piloto

Rama publicada el 2026-11-16 a petición del usuario: commit `52244bd` ("fix: correcciones del piloto (ejercicios y scripts de verificación)"), subido a `origin/feature/contenido-claro`. Incluye los cambios de Fable en `openspec/` que estaban sin commit. El usuario releyó en la vista previa, en español, la pestaña Practicar de `codigos-de-estado`, `decoradores` e `inyeccion-con-depends` (design.md decisión 12).

- **Pregunta.** ¿Entendiste todas las preguntas de Practicar sin que nombraran nada que el tema no hubiera explicado antes? Esperado: sí.
- **Respuesta.** Palabras del usuario: "todo está bien". **Coincide.**

**Resultado.** Según design.md decisión 12 y la tarea 4.16, el grupo 4 queda cerrado y el grupo 5 empieza con Opus en una sesión nueva.

## Grupo 5. Python: datos, comprehensions y primer proyecto

**Comprobaciones antes de tocar nada** (2026-11-17): rama `feature/contenido-claro` y árbol como dice el relevo (tres archivos de `openspec/` sin commit sobre `52244bd`); `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y 14 avisos; `build` en verde; `content.ts`: 43 temas, 158 nodos, 237 enlaces. No había ningún servidor escuchando en el puerto 5173.

### 5.1 `python-blocks.py`: un paso que termina en error no rompe los siguientes

- **Qué.** En `code:example`, un bloque que termina en error se acumula envuelto en `try`/`except`, como lo deja una sesión interactiva: lo asignado antes del error sigue disponible para los pasos siguientes. Su salida se sigue comparando sin envolver. Antes, el error se repetía en cada ejecución acumulada y los pasos siguientes salían sin salida, como "DISTINTA".
- **Por qué.** El paso 2 de `tipado-y-type-hints` muestra el `TypeError` de `"2" + 1` y el bloque siguiente usa la misma variable. Es la primera vez que un error aparece antes del último bloque de un ejemplo.
- **Comprobación.** `decoradores` en los dos idiomas sigue en "TODO OK".
- **Cómo deshacerlo.** Volver a `acc += b + "\n"` en `check` y quitar `run_status` y `as_session`.

### 5.1 `tipado-y-type-hints`: cómo se reescribió

- **Forma.** Modelo 1 (concepto del lenguaje por capas). Pasos: 1. el tipo es del valor (`type()`); 2. Python no mezcla tipos (`TypeError`, `int()`, tipado fuerte); 3. la anotación (`: int`, `-> int`, `list[int]`); 4. Python no la comprueba; 5. queda guardada (`get_type_hints()`), y la leen mypy, pyright y FastAPI; 6. de proyecto.
- **Paso de proyecto.** `GET /v1/productos/{id}` en `app/productos/router.py`, con los mismos nombres que el bloque del servidor de `cache-http` (`obtener_producto`, `repository.buscar`) y `router = APIRouter()` sin prefijo, como fija `proyecto-tienda.md`. FastAPI convierte el `7` de la URL y responde 422 a `abc`.
- **`bad` y `good`.** Un precio leído como texto pasa por `total_linea(cantidad: int, precio: int)` y da `"3800038000"`; `good` lo convierte con `int()` al llegar. Antes, `bad` y `good` tenían `...` en lugar del cuerpo (regla 3).
- **Ejercicios.** Solo cambia `why`. Para la pregunta 14, el tema explica en prosa lo que preguntan: que la anotación no se comprueba y que `*` repite un texto (paso 4) para el primero; `bool()`, los valores falsos y por qué `"0"` y `[0]` son verdaderos (malentendido 3) para el segundo. Era materia del tema: el contenido antiguo lo tenía como malentendido.
- **Errores del contenido antiguo, corregidos.**
  - El puente decía que en TypeScript "el compilador bloquea el build si no cuadran". El manual de TypeScript dice lo contrario: por defecto `tsc` genera el JavaScript aunque haya errores, salvo con `noEmitOnError`. El puente nuevo dice solo que TypeScript revisa los tipos al compilar y los borra.
  - El puente nombraba Zod y class-validator: no se confirmó y se quitó, como en la 4.5.
  - `func.__annotations__` pasa a `get_type_hints()`: la guía de anotaciones de Python dice que no se acceda a `__annotations__` directamente, y el glosario da `typing.get_type_hints()` para leer los type hints de una función.
- **Quitado por no estar explicado en el tema.** Lo de tipado estructural y nominal (`typing.Protocol`) del puente, y el malentendido "solo existe `None`" (quedan tres).
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 5.1 Fuentes de `tipado-y-type-hints` (consultadas el 2026-11-17)

- Ejecutado con `python3` 3.14.7: los seis bloques ejecutables, `bad`, `good`, los ejemplos de los malentendidos (`int("1") + 1`, `"1" + str(1)`, los seis `bool()`) y los dos ejercicios.
- Python, glosario (https://docs.python.org/3/glossary.html): un type hint es "An annotation that specifies the expected type"; "Type hints are optional and are not enforced by Python but they are useful to static type checkers. They can also aid IDEs with code completion"; se leen con `typing.get_type_hints()`.
- Python, `typing` (https://docs.python.org/3/library/typing.html): "The Python runtime does not enforce function and variable type annotations"; ejemplo `x: list[int] = []`.
- Python, "Annotations Best Practices" (https://docs.python.org/3/howto/annotations.html): "You should avoid accessing `__annotations__` directly on any object".
- Python, "Truth Value Testing" (https://docs.python.org/3/library/stdtypes.html): son falsos `None`, `False`, el cero de cualquier tipo numérico y las secuencias y colecciones vacías (`''`, `[]`…); `s * n` es "equivalent to adding s to itself n times".
- Python Wiki, archivo, "Why is Python a dynamic language and also a strongly typed language" (https://wiki.python.org/python/archive/Why%20is%20Python%20a%20dynamic%20language%20and%20also%20a%20strongly%20typed%20language.html): en un lenguaje fuertemente tipado "you can't do 'Hello' + 5 + 'Goodbye'"; en uno dinámico "the value has a type ... but the variable itself doesn't". Es una wiki de la comunidad en python.org; la documentación oficial no define "fuerte".
- mypy, "Getting started" (https://mypy.readthedocs.io/en/stable/getting_started.html): "it will check for errors without ever running your code"; "You can always use the Python interpreter to run your code, even if mypy reports errors"; mensaje `Argument 1 to "greeting" has incompatible type "int"; expected "str"`.
- Pyright (https://github.com/microsoft/pyright): "a full-featured, standards-based static type checker for Python".
- FastAPI, "Path Parameters" (https://fastapi.tiangolo.com/tutorial/path-params/): sin tipo, `/items/foo` da `{"item_id":"foo"}`; con `item_id: int`, la función recibe `3` "as a Python int, not a string"; con `foo`, error `int_parsing`. FastAPI, "Python Types Intro" (https://fastapi.tiangolo.com/python-types/): con las anotaciones FastAPI define requisitos, convierte, valida y documenta; `list[str]`. El 422 de un error de validación: `fastapi/exception_handlers.py`, fuente de la 4.4.
- FastAPI, `fastapi/routing.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/routing.py): el `dependant` de la ruta se construye al crearla (`_build_dependant_with_parameterless_dependencies(path=..., call=route.endpoint, ...)`) y en cada petición se usa el ya guardado (`solve_dependencies(request=request, dependant=dependant, ...)`).
- TypeScript, "The Basics" (https://www.typescriptlang.org/docs/handbook/2/basic-types.html): "Type annotations never change the runtime behavior of your program"; las anotaciones "were completely erased"; `tsc` genera el JavaScript con errores salvo con `noEmitOnError`.
- MDN, "Falsy" (https://developer.mozilla.org/en-US/docs/Glossary/Falsy): la lista completa de valores falsos de JavaScript no incluye `[]`.

### 5.2 `estructuras-de-datos`: cómo se reescribió

- **Forma.** Modelo 2 (varios conceptos en un tema): un paso por estructura (1. lista; 2. tupla, con desempaquetar y el `TypeError` al cambiarla; 3. diccionario, con `KeyError` y `get()`; 4. set), 5. `in` en lista frente a set, con O(n) y O(1), y 6. de proyecto.
- **Paso de proyecto, para que Fable lo revise.** `calcular_total(lineas: list[LineaPedido]) -> int` en `app/pedidos/service.py`, con un bucle `for`, llamada por `POST /v1/pagos`. Es el principio de un hilo entre cuatro temas: aquí, el bucle sobre la lista; en `comprehensions`, una lista de subtotales; en `generadores`, el cuerpo fijado en `proyecto-tienda.md` (`sum(... for linea in lineas)`); y en `decoradores`, ya publicado, `@registrar` encima. Los tres temas anteriores a `decoradores` muestran la función sin el decorador, que aún no se ha explicado (orden 7). La fila de "Detalles ya fijados" dice que la función "lleva el decorador `registrar`": no la contradice el nombre, la firma, el archivo ni quién la llama, pero sí la muestra antes de tener el decorador. Si se prefiere, se añade `@registrar` con un enlace a `[[decoradores]]`, o se usa otra función.
- **`bad` y `good`.** La misma función `esta_registrado` con 100 000 ids en una lista y en un set. Medido en el scratchpad con `python3` 3.14.7: 10 000 llamadas con la lista tardan 3,8 s. Antes, `bad` tenía pseudocódigo (`[ ... 100_000 ids ... ]`), que no se puede ejecutar (regla 3).
- **Ejercicios.** En el de clasificar, el segundo enunciado pasa de "por su código SKU" a "por su nombre": "SKU" no se presenta en el tema y el nombre sí es la clave del diccionario del paso 3 (`content-map.md` sección 7). La categoría sigue siendo `dict`. Los cinco `why` se reescriben. Para la pregunta 14: las cuatro estructuras, su orden, si cambian, la búsqueda por clave, el set sin repetidos y la búsqueda rápida están en la definición y en los pasos 1 a 5; `get()` con y sin segundo argumento y `KeyError`, en el paso 3; `len()`, en el paso 1; y un set entre llaves que pierde los repetidos, en el paso 4.
- **Corregido o quitado del contenido antiguo.**
  - El mensaje de una lista como clave no es `unhashable type: 'list'`: en Python 3.14.7 es `TypeError: cannot use 'list' as a dict key (unhashable type: 'list')` (ejecutado). El puente usa el real.
  - "busca en O(1)": la tabla oficial de complejidad dice que los tiempos de `dict` y `set` son del caso promedio y que en el peor caso son O(n). El tema dice "O(1) en promedio".
  - Se quitan "hashable", que el tema no explica, y que el diccionario conserva el orden de inserción, que es cierto pero no hace falta en el tema.
  - El malentendido "`{}` crea un set" ya no da como motivo que las llaves "ya eran del diccionario", que no se confirmó: dice lo que se ve, `type({})` es `dict`.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 5.2 Fuentes de `estructuras-de-datos` (consultadas el 2026-11-17)

- Ejecutado con `python3` 3.14.7: los nueve bloques ejecutables, `bad`, `good`, los ejemplos de los malentendidos y del puente (`type((1))`, `type((1,))`, `type({})`, `type({"café"})`, `[].length`, `{["café"]: 1}`, una tupla como clave, `set(...)[0]`) y el ejercicio "¿Qué imprime?".
- Python, tutorial, "Data Structures" (https://docs.python.org/3/tutorial/datastructures.html): `append` "Add an item to the end of the list"; "Tuples are immutable"; la tupla de un elemento lleva coma; "sequence unpacking"; "A set is an unordered collection with no duplicate elements. Basic uses include membership testing and eliminating duplicate entries"; "to create an empty set you have to use `set()`, not `{}`"; las listas no pueden ser claves y las tuplas sí, si solo contienen textos, números o tuplas; `d[key]` con una clave que no existe "raises a KeyError", y `get()` "returns None (or a specified default value)".
- Python, "Time complexity of built-in types" (https://docs.python.org/3/builtins/time-complexity.html, la página a la que remite ahora la de la wiki): `x in l` es O(n) en una lista; `x in s` y `key in d` son O(1); los de `dict` y `set` son tiempos del caso promedio, y en el peor caso, O(n).
- TypeScript, "Object Types" (https://www.typescriptlang.org/docs/handbook/2/objects.html): `readonly` "won't change any behavior at runtime"; las tuplas `readonly`, como `ReadonlyArray`, no tienen "representation at runtime".
- MDN, "Working with objects" (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects): "Nonexistent properties of an object have the value `undefined`".

### 5.3 Partición de `comprehensions-y-generadores`

- **Como la 4.2.** Dos carpetas nuevas con su `meta.yaml`: `comprehensions` (orden 3) y `generadores` (orden 4), con `freq: often` y `group: lenguaje` heredados, y `concepts` y `related` de `content-map.md` sección 1. Los conceptos se copian con el mismo nombre y los mismos alias en cada idioma. Cada mitad se lleva su "¿Qué imprime?", con el `prompt` del grupo. La carpeta antigua se borró con `rm -r`, después de comprobar con `grep` que nada de `content/` la nombraba. El enlace `[[yield]]` de `inyeccion-con-depends` sigue valiendo: es un concepto, y ahora vive en `generadores`.
- **`comprehensions`.** Pasos: 1. el bucle con `append` que se va a sustituir (10 % de descuento con `//`, como `crear_descuento`); 2. la misma lista en una línea; 3. con `if`; 4. con llaves, un diccionario (a partir de tuplas desempaquetadas) o un set; 5. de proyecto, `calcular_total` con una lista de subtotales. `bad` y `good`: una comprehension usada solo para imprimir, que construye `[None, None, None]`, frente a un `for`. Para la pregunta 14 del ejercicio (`{n: n ** 2 for n in range(3)}`), el paso 4 explica las llaves con `clave: valor`, el set sin clave, `range(3)` y `**`, y el malentendido 3 vuelve sobre `range`.
- **`generadores`.** Pasos: 1. `yield` y la pausa; 2. llamar a la función no ejecuta su cuerpo, `next()`; 3. la expresión generadora, con `range` y `list()`; 4. se agota, y `next()` lanza `StopIteration`; 5. memoria, con `sys.getsizeof` (8448728 bytes la lista de un millón y 208 el generador, en Python 3.14.7; el texto dice con qué versión se midió); 6. de proyecto, `calcular_total` con el cuerpo fijado, y una frase sobre `get_session` de `app/db.py`, la otra función con `yield` de la tienda, con enlace a `[[inyeccion-con-depends]]`. `bad` y `good`: `max()` agota el generador y `sum()` da 0, frente a una lista. Para la pregunta 14 del ejercicio, los pasos 3 y 4 explican la expresión generadora, `list()`, `range(3)` y que el generador no vuelve a empezar.
- **Del contenido antiguo.** Su `code:example` juntaba los dos conceptos y usaba `productos`, sin definir, y un archivo `pedidos.csv`; `bad` y `good` leían un archivo `ventas_2026.csv` de 4 GB que no existe. Nada de eso se podía ejecutar (regla 3). El ejemplo con IVA (`p * 1.19`) no se conserva: el porcentaje no está en `proyecto-tienda.md`.
- **Cómo deshacerlo.** `git checkout -- content/python/comprehensions-y-generadores` y borrar las dos carpetas nuevas.

### 5.3 Fuentes de `comprehensions` y `generadores` (consultadas el 2026-11-17)

- Ejecutado con `python3` 3.14.7: todos los bloques ejecutables de las dos mitades, `bad` y `good`, los ejemplos de los malentendidos (`[100 // n for n in [5, 0, 2] if n != 0]`, `{n * 2 for n in [1, 1, 2]}`, `list(range(3))`, `list(range(1, 4))`, `type(...)` de una expresión generadora, `tuple(...)`) y los dos ejercicios.
- Python, tutorial, "Data Structures" (https://docs.python.org/3/tutorial/datastructures.html): las list comprehensions y su equivalencia con el bucle que hace `append`, "the order of the `for` and `if` statements is the same"; set comprehensions; dict comprehensions, `{x: x**2 for x in (2, 4, 6)}`; `items()`.
- Python, referencia, "Expressions" (https://docs.python.org/3/reference/expressions.html): "the expression after `if` is evaluated before each element is added to the resulting container, and if it is false, the element is skipped"; la expresión generadora tiene la sintaxis de una comprehension "enclosed in parentheses instead of brackets"; "Using a yield expression in a function's body causes that function to be a generator function"; al llamar a una función generadora "it returns an iterator known as a generator ... The execution starts when one of the generator's methods is called", y en cada `yield` se suspende conservando su estado.
- Python, glosario (https://docs.python.org/3/glossary.html): "generator iterator": "Each `yield` temporarily suspends processing ... it picks up where it left off"; "iterator": cuando no quedan datos se lanza `StopIteration` y "the iterator object is exhausted"; un iterador agotado, recorrido otra vez, parece "an empty container".
- Python, funciones integradas (https://docs.python.org/3/library/functions.html): `next()` lanza `StopIteration` cuando el iterador se agota y no hay valor por defecto; `max()` "Return the largest item in an iterable".
- Python, `sys.getsizeof` (https://docs.python.org/3/library/sys.html): "Return the size of an object in bytes"; "Only the memory consumption directly attributed to the object is accounted for, not the memory consumption of objects it refers to".
- MDN, `function*` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*): cada llamada devuelve un `Generator` suspendido al principio del cuerpo; `next()` devuelve un objeto con `value` y `done`.
- MDN, `Array.prototype.map()` y `filter()` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map y .../filter), y `Object.fromEntries()` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries): "transforms a list of key-value pairs into an object".
- `get_session` con `yield` y su cierre tras la respuesta: fuentes de SQLModel y FastAPI de la 4.5.

### 5.4 `proyecto-total-del-pedido`: detenida, pregunta para Fable 5.2

- **Qué falta.** `content-map.md` sección 3 dice que la entrada muestra "la función que calcula el total de un pedido: recorre sus líneas, aplica un descuento y deja registro de cada cálculo". Pero `proyecto-tienda.md` fija `calcular_total(lineas: list[LineaPedido]) -> int`, sin ningún parámetro para el descuento, y la tabla de rutas dice que el `monto` de `POST /v1/pagos` "es lo que devuelve `calcular_total`". Además, ni `Pedido` ni `Pago` tienen un campo de descuento o de cupón, y no hay ninguna regla que diga cuándo se aplica uno ni de cuánto.
- **Por qué es crítica.** Cambia lo que el usuario estudia y la spec tiene un vacío justo ahí (criterios 1 y 4); cualquier forma de aplicarlo cambiaría un detalle fijado o inventaría un campo o una regla de negocio. No se escribió la entrada ni su traducción.
- **Pregunta y opciones en el relevo** (`openspec/handoff-prompt.md`).
- **Resuelta el 2026-11-17:** ver "Resoluciones de Fable 5.2 con el usuario (2026-11-17)", al final de este archivo.

### 5.4 `proyecto-total-del-pedido`: cómo se escribió

Sesión del 2026-11-17, tras la resolución de Fable. **Comprobaciones antes de tocar nada:** rama y árbol como dice el relevo; `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y 14 avisos; `build`, 44 temas, 159 nodos y 242 enlaces.

- **Forma.** Como la 4.6: `meta.yaml` con orden 8, grupo `lenguaje`, `kind: project` y los siete `covers` en el orden de `content-map.md` sección 3; `context` de cuatro frases, sin bloques. El recorrido tiene cuatro partes: 1. `app/core/registro.py`, con `registrar`; 2. `app/pedidos/service.py`, con `crear_descuento`, `MINIMO_PARA_DESCUENTO` y `diez_por_ciento`; 3. `service.py (sigue)`, con `calcular_total`; 4. los dos pedidos de ejemplo. Bloques de 13, 11, 7 y 23 líneas (el límite es 25); notas de 3, 2, 2 y 3 frases. `registro.py` va primero porque `service.py` lo importa.
- **El código.** Nombres, firmas y valores, los de "Versión final de `calcular_total` y de `registrar`". Se comprobó con un script que, quitando los comentarios, los bloques son idénticos a los de `proyecto-tienda.md` en los dos idiomas; en inglés solo cambia el texto del log ("calling %s"), como cualquier texto impreso. Los comentarios son de Opus, y reutilizan los de `decoradores` y `closures-y-lambdas` donde la línea es la misma.
- **La frase de la evolución** está en la nota de la parte 3: es la función que fue cambiando en los cuatro temas, enlazados, y esta es su última versión. Esos temas no se tocaron.
- **`logging`** se presenta en la nota de la parte 1, y `basicConfig`, en un comentario y en la nota de la parte 4. Fuentes, abajo.
- **Cómo se crean las líneas (decisión no crítica que el relevo dejó a Opus).** El bloque de la parte 4 usa el modelo real, `from app.pedidos.models import LineaPedido`, con sus cuatro campos, como hace `proyecto-crear-pedido` al crear las líneas. Para ejecutarlo, como SQLModel no está instalado, `app/pedidos/models.py` se sustituyó por una clase con esos cuatro campos: `calcular_total` solo lee `cantidad` y `precio_unitario`. **Para que Fable lo revise:** hacen falta ids, y solo el de café estaba fijado (42, en `cache-http`). Los de taza (43) y molinillo (44) y los de los dos pedidos (1201 y 1202) son nuevos; no se usó 1093 porque en HTTP y REST es otro pedido. Si se quieren fijos, van a "Detalles ya fijados" de `proyecto-tienda.md`.
- **La parte 4 no es un archivo de la tienda. Para que Fable lo revise.** La guía dice que cada bloque de una entrada empieza por la ruta de su archivo, pero la tarea pide ejecutar los dos pedidos de ejemplo y pegar la salida, y ningún archivo de la tienda lo hace: los pedidos llegan por `POST /v1/pagos`, que es del grupo 9, y `tests/` usa pytest, que es del 10. El bloque empieza por `# en la consola de Python, abierta en la carpeta tienda-api/` (en inglés, `# in the Python console, opened in the tienda-api/ folder`), que dice dónde se ejecuta. Si se prefiere, la parte se quita y los resultados se dicen solo en prosa, o se fija un archivo de la tienda que lo haga.
- **Cómo se ejecutó.** Un script del scratchpad saca los bloques del propio `es.md` o `en.md`, monta el paquete `app/` con ellos y ejecuta la parte 4 de tres formas: como script en una terminal de verdad (`script`, que da un pty), con las dos salidas unidas y sin búfer (`python3 -u … 2>&1`), y en modo interactivo (`python3 -i`). Las tres dan lo mismo, en este orden: la línea `INFO` y después el total de cada llamada. En una terminal, `logging` escribe en la salida de error en cuanto se llama, antes del `print`.
- **Cómo deshacerlo.** Borrar `content/python/proyecto-total-del-pedido/`.

### 5.4 Fuentes de `proyecto-total-del-pedido` (consultadas el 2026-11-17)

- Ejecutado con `python3` 3.14.7: el código completo de la entrada en los dos idiomas, como se explica arriba. Salida en español: `INFO:app.core.registro:llamando a calcular_total`, `63000`, `INFO:app.core.registro:llamando a calcular_total`, `142200`. En inglés, la misma con "calling".
- Python, `logging` (https://docs.python.org/3/library/logging.html): el módulo "defines functions and classes which implement a flexible event logging system for applications and libraries"; `getLogger(name)` "Return a logger with the specified name", y se recomienda `__name__`; `info()` "Logs a message with level INFO on this logger"; `basicConfig` crea un `StreamHandler` con un formato por defecto y lo añade al logger raíz, y ese formato son "attributes `levelname`, `name` and `message` separated by colons"; *msg* y *args* se unen "using the string formatting operator"; "the root logger is created with level WARNING".
- Python, "Logging HOWTO" (https://docs.python.org/3/howto/logging.html): "Logging is a means of tracking events that happen when some software runs"; "The default level is WARNING, which means that only events of this severity and higher will be tracked"; INFO: "Confirmation that things are working as expected"; con `logger = logging.getLogger(__name__)`, "logger names track the package/module hierarchy"; el formato de ejemplo `WARNING:root:Watch out!`.
- Python, `logging.handlers` (https://docs.python.org/3/library/logging.handlers.html): `StreamHandler` sin *stream* usa `sys.stderr`.
- PEP 8 (https://peps.python.org/pep-0008/): "Constants are usually defined on a module level and written in all capital letters with underscores separating words".
- Python, tutorial, "Modules" (https://docs.python.org/3/tutorial/modules.html): las sentencias de un módulo "are executed only the *first* time the module name is encountered in an import statement".
- `functools.wraps`, `*args` y `**kwargs`, y el closure: fuentes de la 4.1 y la 4.2.

### 5.5 Traducciones de Sonnet: encargo y revisión

- **Encargo.** Cuatro subagentes `repetidor`, uno por pieza: `tipado-y-type-hints` en cuanto terminó su español, y las otras tres en paralelo al terminar la 5.3. Cada encargo llevaba lo mismo que en la 4.7: la definición de "traducir", `decoradores` en los dos idiomas como referencia (y una mitad ya traducida, para las dos nuevas), las reglas del patrón de la 4.1 y la 4.7, qué se conserva del inglés antiguo (para las mitades, del `en.md` de `comprehensions-y-generadores` en `52244bd`), la regla "no se inventa información" entera, y cómo verificar con `python-blocks.py` y `content-es.ts`, sin compilar en `src/generated/`. La entrada `proyecto-total-del-pedido` no se tradujo: no se escribió (5.4).
- **Revisión de Opus.** Leídos los cuatro `en.md` enteros frente a su español: misma información, mismos pasos y bloques. Correcciones:
  - `generadores` (en): lo que imprime el paso 2 pasa de "preparing coffee" y "preparing cup" a "preparing café" y "preparing taza": los productos de la tienda no se traducen (4.7), y son los mismos valores que entrega `yield`.
  - `tipado-y-type-hints` y `estructuras-de-datos` (en): "assumed to exist" pasa a "taken for granted", como en el piloto, para el comentario de lo que se da por hecho.
- **Lo que señalaron y se dejó así.** "two cafés and one taza" en un comentario de `tipado-y-type-hints`, que sigue la regla de los productos. Ninguno encontró errores en el español.
- **`proyecto-total-del-pedido`, traducida por Opus (2026-11-17), no por Sonnet.** Corrige la etiqueta `[sonnet]` en este caso, como permiten las reglas: es una pieza corta que Opus acababa de escribir, y para un subagente releer el patrón (la 4.6 y la 4.1 en los dos idiomas) costaba más que traducirla. Sigue el patrón de la 4.1 y la 4.7: el título y el corto, los de `content-map.md` sección 3; los productos (`café`, `taza`, `molinillo`) sin traducir; el texto del log traducido ("calling %s"); y los comentarios que repiten una línea de `decoradores`, `closures-y-lambdas` o `generadores`, con la misma traducción que en esos temas.

### 5.6 Verificación del grupo

**Una línea por pieza** (lista de comprobación de la guía, ahora de 14 preguntas; las fuentes de cada pieza están en su sección de arriba):

- `tipado-y-type-hints`: lista pasada (14 de 14). Fuentes: 5.1.
- `estructuras-de-datos`: lista pasada (14 de 14). Fuentes: 5.2.
- `comprehensions`: lista pasada (14 de 14). Fuentes: 5.3.
- `generadores`: lista pasada (14 de 14). Fuentes: 5.3.
- `proyecto-total-del-pedido`: cumple la sección "Entradas de proyecto" de la guía: `context` de 4 frases, 4 partes, bloques de 25 líneas como máximo, notas de 1 a 3 frases y los siete temas de `covers` enlazados en los dos idiomas; reglas 2, 3 y 4 aplicadas. La parte 4 no empieza por la ruta de un archivo (5.4, para que Fable lo revise). Fuentes: 5.4. Verificada el 2026-11-17 (abajo, "Verificación de la entrada").

**Pregunta 14, ejercicio por ejercicio** (design.md decisión 11). Vale para los dos idiomas: las traducciones conservan cada frase.

- `tipado-y-type-hints`
  1. "¿Qué imprime?" (`doble("ha")` con `n: int`, `haha`): paso 4 (Python no comprueba la anotación; con un texto, `*` lo repite) y malentendido 1. Opciones: `TypeError` (paso 2), `None` (malentendido 3). Sin cambios en el ejercicio.
  2. "¿Qué imprime?" (`bool("")`, `bool("0")`, `bool([0])`): malentendido 3, que presenta `bool()`, `True`, `False` y `None`, dice qué cuenta como falso y por qué `"0"` y `[0]` no lo son. Se amplió el tema: antes era un malentendido de una línea ("Truthiness distinta").
- `estructuras-de-datos`
  1. Historial de estados en orden (list): definición y paso 1.
  2. Precio por nombre (dict): definición y paso 3. Se reescribió el enunciado: "código SKU" pasa a "nombre" (5.2).
  3. Emails únicos (set): definición y pasos 4 y 5.
  4. Latitud y longitud (tuple): paso 2, que pone ese ejemplo.
  5. "¿Qué imprime?" (`d.get("b")`, `len({1, 1, 2})`): paso 3 (`get()` devuelve `None`, o el segundo argumento), paso 1 (`len()`) y paso 4 (un set entre llaves no guarda repetidos). Opciones: `KeyError` y `0` (paso 3).
- `comprehensions`
  1. "¿Qué imprime?" (`{n: n ** 2 for n in range(3)}`): paso 4 (llaves con `clave: valor` dan un diccionario, sin clave un set; `range(3)` da 0, 1 y 2; `**` es la potencia) y malentendidos 2 y 3. Opciones: la lista (paso 2) y el set (paso 4).
- `generadores`
  1. "¿Qué imprime?" (el generador recorrido dos veces): paso 3 (expresión generadora, `list()`, `range(3)`), paso 4 (se agota, y el segundo `list()` da vacío sin error) y malentendido 3. Opción "Error": el paso 4 distingue el `[]` sin error del `StopIteration` de `next()`.

**Ejercicios "¿Qué imprime?"** (`exercises.ts`, que ejecuta su código): los cinco del grupo coinciden con la respuesta marcada en los dos idiomas, y los tres del piloto (`decoradores` y `funciones-y-parametros`) siguen igual. **Frente a `52244bd`**: en las cuatro piezas, los ejercicios son iguales salvo `why` y el enunciado reescrito de `estructuras-de-datos`; ningún PROBLEMA. Las dos mitades se compararon con `comprehensions-y-generadores`. Los conceptos tienen los mismos ids, nombres y alias en los dos idiomas; solo cambian de hogar los tres de `content-map.md` sección 1 (`comprehension` a `comprehensions`; `generador` y `yield` a `generadores`).

**Bloques.** `python-blocks.py` sobre las cuatro piezas en los dos idiomas: "TODO OK" (15 líneas como máximo por bloque, contando todas, y la salida escrita igual a la real con `python3` 3.14.7). Ningún texto de las cuatro piezas fuera de los bloques de código menciona Angular, NestJS ni RxJS.

**Comprobaciones del proyecto.** `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 44 temas, 159 nodos, 242 enlaces → 91 archivos`). La prueba de orden de `pista-python.test.ts` acepta la partición sin tocarla.

**El navegador: sin verificar en la primera sesión, verificado el 2026-11-17.** En la primera sesión no había ningún servidor en el puerto 5173, y arrancar uno con la vista previa fue rechazado por el permiso de la sesión (el relevo ya pedía no usarla). En la sesión de cierre, el usuario levantó su servidor de desarrollo y Opus lo revisó con el navegador de la app:

- **Lista de Python, en orden:** "Tipado y type hints", "list, tuple, dict, set", "Comprehensions", "Generadores y yield", "Funciones y parámetros", "Closures y lambdas", "Decoradores", "Proyecto: total del pedido" y "Errores y with".
- **`/es/python/comprehensions-y-generadores`** dice "No se encontró el tema.".
- **Pasos de las cuatro piezas** (pestaña "En código"): `tipado-y-type-hints`, 6 pasos; `estructuras-de-datos`, 6; `comprehensions`, 5; `generadores`, 6. Todos con título, y el último, "En el proyecto: …".
- **Practicar:** cada pieza tiene sus ejercicios. Se respondió el de `comprehensions` (`{0: 0, 1: 1, 2: 4}`) y el de `generadores` (`[0, 2, 4] y []`); los dos dan "✓ Correcto" y su explicación.
- **`proyecto-total-del-pedido`, en los dos idiomas:** sin pestañas ni frecuencia; "Qué vamos a construir", "El código, parte por parte" con las cuatro partes y "Temas que reúne este proyecto" con los siete; en inglés, "What we're building", "The code, part by part" y "Topics this project brings together", y el log con "calling". "Anterior" lleva a `decoradores`, "Siguiente tema" a `errores-y-context-managers`, y el enlace de la parte 2 abre `closures-y-lambdas`.
- **Sin errores en la consola.** Los comentarios largos de algunos bloques obligan a desplazar el bloque en horizontal, como en `proyecto-crear-pedido`.

### 5.6 `exercises.ts`: una opción puede unir las líneas impresas con "y" o "and"

- **Qué.** El "¿Qué imprime?" de `generadores` imprime dos líneas, y su opción correcta las une con "y" (`[0, 2, 4] y []`; en inglés, "and"). El script las unía solo con un espacio y lo marcaba como PROBLEMA. Ahora acepta un espacio, " y " o " and " entre las líneas.
- **Por qué.** La respuesta es correcta (la ejecución da `[0, 2, 4]` y `[]`); el aviso era de formato. No se cambia la opción: `options` no puede cambiar (`content-map.md` sección 7).
- **Cómo deshacerlo.** Volver a comparar solo `lines.join(' ')` en `checkPrints`.

### 5.6 Verificación de la entrada (2026-11-17)

- **`scripts/check/` sobre `proyecto-total-del-pedido`, en los dos idiomas.** `python-blocks.py`: "TODO OK" (13, 11, 7 y 23 líneas). Ejecuta la parte 1 y no las otras tres, porque importan de `app.` o usan un nombre de otra parte; esas se ejecutaron enteras con el script del scratchpad (5.4). `content.ts`: 45 temas, 160 nodos, 250 enlaces, con la paridad de código en verde. `project-entry.ts`, escenario "Entrada de proyecto válida": en los dos idiomas, `kind: project`, sin `freq` ni ejercicios, las secciones `context` y `walkthrough` y los siete temas en el orden declarado, todos de Python; el nodo es un tema de Python con orden 8 y grupo `lenguaje`; el anterior es `decoradores` y el siguiente, hoy, `errores-y-context-managers` (orden 9 provisional). `exercises.ts` no aplica: las entradas no tienen ejercicios.
- **Sin menciones** de Angular, NestJS ni RxJS en la entrada.
- **Comprobaciones del proyecto, con el grupo completo.** `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 45 temas, 160 nodos, 250 enlaces → 93 archivos`). Ninguna prueba hubo que adaptarla: la de `contenido-claro.test.ts` ya esperaba esta entrada entre las cinco de `content-map.md` sección 3.

## Resoluciones de Fable 5.2 con el usuario (2026-11-17)

Sesión de specs tras el grupo 5. Cada punto lo eligió el usuario entre opciones; aquí solo se deja dónde quedó escrito. No son decisiones de Opus.

- **5.4, cómo aplica el descuento `proyecto-total-del-pedido`.** Una cuarta opción, distinta de las tres del relevo: regla fija de la tienda, 10 % cuando las líneas suman 100000 pesos o más, aplicada dentro de `calcular_total` con `crear_descuento(10)`. No cambian la firma, las entidades ni la frase sobre el `monto` del pago. El cuerpo de la función en la entrada ya no es la línea única de `generadores` y `decoradores`: la entrada lo presenta como el último paso, y esos temas no se tocan. Escrito en `proyecto-tienda.md` ("Reglas de negocio", tabla de rutas, "Detalles ya fijados" y "Versión final de `calcular_total` y de `registrar`"), `content-map.md` sección 3 y la tarea 5.4.
- **5.4, el cuerpo de `registrar`.** Vacío que encontró Fable al revisar; no estaba en el relevo. `decoradores` solo dice que `registrar` hace lo mismo que `avisar` pero escribe en el log. La entrada muestra `app/core/registro.py`: el `avisar` del paso 4 con `logging`, que presenta en una frase. Fable ejecutó el código fijado con `python3` 3.14.7 (63000 y 142200, y una línea `INFO` por llamada). Escrito en los mismos sitios; `content-map.md` añade ese archivo a los de la entrada.
- **5.2, `calcular_total` sin `@registrar` antes de `decoradores`.** Aceptado como lo escribió Opus. La fila de "Detalles ya fijados" dice ahora que lo lleva desde `decoradores` en adelante.
- **5.2, "por su código SKU" pasa a "por su nombre".** Aceptado como lo escribió Opus.

Siguen sin revisar por Fable las entradas de los grupos 1 a 4 que lista el relevo y las demás del grupo 5 (5.1, 5.3, 5.5 y 5.6).

## Grupo 6. Python: errores, módulos y entornos

**Comprobaciones antes de tocar nada** (2026-11-17): rama `feature/contenido-claro` y árbol como dice el relevo (solo `openspec/handoff-prompt.md` modificado sobre `432da4c`); `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y 14 avisos; `build` en verde; `content.ts`: 45 temas, 160 nodos, 250 enlaces. Había un servidor de desarrollo del proyecto escuchando en el puerto 5173 (no lo arrancó Opus); se usó para el navegador y no se tocó.

### 6.1 y 6.2 `python-blocks.py`: carpeta temporal, archivos de ejemplo y comandos

- **Qué.** Tres cambios en `scripts/check/python-blocks.py`, explicados en su comentario inicial:
  - Cada archivo se comprueba dentro de una carpeta temporal nueva, que se borra al terminar. Antes los bloques se ejecutaban en la carpeta desde la que se lanzaba el script, y los de `context-managers` que escriben `notas.txt` habrían dejado ese archivo en el repositorio.
  - Un bloque de Python cuya primera línea es `# <ruta>.py`, fuera de las carpetas de la tienda (`# precios.py`, `# catalogo/precios.py`), es un **archivo de ejemplo**: no se ejecuta, se revisa su sintaxis y se guarda con esa ruta en la carpeta temporal. Los de la tienda (`# app/`, `# scripts/`…) siguen como antes.
  - En un bloque `bash`, cada línea que no empieza por `#` es un comando, y las líneas `# …` que le siguen, su salida. Se ejecutan, sin shell, solo `python3`/`python` (con `-c` o con un archivo que exista en la carpeta temporal) y `mkdir`, `touch` y `mv` con rutas relativas (rechaza rutas absolutas y `..`). Los demás (`uv`, `pip`, `source`…) no se ejecutan. Python corre aquí con `-E -s`, no con `-I`, porque `-I` quita del `sys.path` la carpeta del script y `import precios` no encontraría `precios.py`.
- **Por qué.** `modulos-y-paquetes` solo se explica con varios archivos y con lo que imprime la terminal. Así su verificación, y la de su traducción, es reproducible con la herramienta del repositorio, sin un script del scratchpad como en la 5.4.
- **Comprobación.** Sobre todo el contenido (`content/python` y `content/rest`, los dos idiomas), la salida del script es idéntica a la de antes del cambio en todos los temas que no son de este grupo (`diff` vacío; sigue en "68 PROBLEMAS", todos de temas aún sin reescribir). Con una salida cambiada a propósito (`114001` en lugar de `114000`), el bloque sale como DISTINTA con la salida real y la escrita. Ningún archivo nuevo en el repositorio tras ejecutarlo.
- **Cómo deshacerlo.** Restaurar `scripts/check/python-blocks.py` desde Git.

### 6.1 Partición de `errores-y-context-managers`

- **Como la 4.2.** Dos carpetas nuevas: `excepciones` (orden 9) y `context-managers` (orden 10), con `freq: always` y `group: lenguaje` heredados, y `concepts` y `related` de `content-map.md` sección 1. Los conceptos se copian con el mismo nombre y los mismos alias en cada idioma. El grupo "¿Qué imprime este código?" va a `excepciones` y la "Pregunta rápida" de `with open(...)`, a `context-managers`, cada uno con su `prompt`. La carpeta antigua se borró con `rm -r`, después de comprobar con `grep` que nada de `content/` la nombraba. El enlace `[[context-manager]]` de `inyeccion-con-depends` sigue valiendo: el concepto vive ahora en `context-managers`. La prueba de orden de `pista-python.test.ts` ya tenía esta partición y no se tocó.
- **Cómo deshacerlo.** `git checkout -- content/python/errores-y-context-managers` y borrar las dos carpetas nuevas.

### 6.1 `excepciones`: cómo se escribió

- **Forma.** Modelo 2 (dos conceptos en un tema). Pasos: 1. un error detiene el programa (`int("tres")`, `ValueError`); 2. `try` y `except`; 3. `else` y `finally`, con `ZeroDivisionError` (definición y uso en dos bloques, porque juntos pasaban de 15 líneas); 4. una excepción propia que hereda de `Exception`, `raise` y `except ... as error`; 5. EAFP frente a LBYL, con el `KeyError` de un diccionario ([[estructuras-de-datos]]); 6. de proyecto.
- **Paso de proyecto, para que Fable lo revise.** `validar_filas(filas: list[dict]) -> list[dict]` en `scripts/importar_catalogo.py`: convierte el precio de cada fila con `int()` y, si falla, imprime `descartada: <nombre>` y sigue con la siguiente. Las filas son diccionarios con las claves `nombre` y `precio`, todo como texto, como las entrega el módulo `csv`. Ver "Las tres piezas de `scripts/importar_catalogo.py`", abajo.
- **`bad` y `good`.** Un `except` sin tipo que devuelve 0 para `"25.000"` (la taza se vendería gratis) frente a `except ValueError` que devuelve `None`.
- **Ejemplo de producto que no existe.** Los pasos 4 y 5 buscan `"tetera"`, que no es un producto de la tienda a propósito: es el que no se encuentra. No es un dato nuevo de `proyecto-tienda.md`.
- **Del contenido antiguo.** Su ejemplo usaba un diccionario `stock` sin definir y la regla de "stock insuficiente", que no está en las reglas de negocio de la tienda; `good` usaba `logger`, `ErrorDePedido` y `raise ... from e` sin presentarlos. Nada de eso se conserva. Quitado por no confirmarse: el malentendido "relanzar con `raise e` en vez de `raise` a secas cambia el punto de origen del traceback". Los tres malentendidos nuevos (`except` sin tipo, `finally` y `BaseException`) se ejecutaron y están en la documentación.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 6.1 `context-managers`: cómo se escribió

- **Forma.** Modelo 1 (concepto del lenguaje por capas). Pasos: 1. `open()`, `write()` y `close()` a mano; 2. `with ... as`; 3. lo cierra aunque haya un error, y el error sigue saliendo; 4. `__enter__` y `__exit__`, con una clase `Aviso`; 5. `@contextmanager` con `yield` dentro de `try` y `finally` ([[decoradores]], [[generadores]]); 6. de proyecto.
- **Paso de proyecto, para que Fable lo revise.** `leer_catalogo(ruta: str) -> list[dict]` en `scripts/importar_catalogo.py`, con `open(ruta, newline="", encoding="utf-8")` y `csv.DictReader`. El texto muestra un archivo de dos filas (`café,38000` y `taza,25.000`, con la cabecera `nombre,precio`) y lo que devuelve la función, ejecutado en el scratchpad. Se pasa `encoding="utf-8"` siempre: la documentación actual dice que el valor por defecto es UTF-8, pero en Python 3.14, que es el que se ejecuta aquí, depende del sistema. Una frase nombra `get_session` como el otro `with` de la tienda ([[inyeccion-con-depends]]).
- **Pregunta 14: la opción "Que la lectura es async".** El tema no hablaba de lo asíncrono. Al final del paso 4, una frase dice que para código asíncrono ([[async-await]]) existe `async with`, con `__aenter__` y `__aexit__`, y que el `with` normal no tiene nada de asíncrono. Es una conexión más en el cerebro.
- **Del contenido antiguo.** Se conserva, confirmado, que lo más parecido en TypeScript es `using` (desde TypeScript 5.2). La transacción con `@contextmanager` del ejemplo antiguo (`sesion.commit()` y `rollback()`) no se conserva: es materia de `orm-y-sesiones`.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 6.1 Fuentes de `excepciones` y `context-managers` (consultadas el 2026-11-17)

- Ejecutado con `python3` 3.14.7: todos los bloques ejecutables de los dos temas, `bad` y `good`, el ejercicio y los malentendidos (`finally` con `return`; una excepción que hereda de `BaseException` no la atrapa `except Exception`; un `except` sin tipo atrapa `NameError` y `KeyboardInterrupt`; leer un archivo cerrado da `ValueError: I/O operation on closed file.`; sin `finally`, lo que va tras el `yield` de `@contextmanager` no corre si el bloque falla; `__exit__` de un archivo devuelve `None`), y `leer_catalogo` con el archivo de dos filas.
- Python, tutorial, "Errors and Exceptions" (https://docs.python.org/3/tutorial/errors.html): "If an exception occurs during execution of the try clause, the rest of the clause is skipped"; `else`, "useful for code that must be executed if the try clause does not raise an exception"; "The finally clause runs whether or not the try statement produces an exception", y se ejecuta "just prior to" un `return` del `try`; "Exceptions should typically be derived from the Exception class"; la variable tras `as` es la instancia de la excepción.
- Python, referencia, "Compound statements" (https://docs.python.org/3/reference/compound_stmts.html): "An expression-less except clause ... matches any exception"; la sentencia `with`: `__enter__`, el valor que recibe el `as`, `__exit__` "whether or not" hubo excepción, su equivalente con `try`/`finally`, y que la excepción se relanza si `__exit__` devuelve falso; `async with`.
- Python, "Built-in Exceptions" (https://docs.python.org/3/library/exceptions.html): "programmers are encouraged to derive new exceptions from the Exception class or one of its subclasses, and not from BaseException"; `KeyboardInterrupt` (Control-C) y `SystemExit` heredan de `BaseException` para que no los atrape un `except Exception`; `ValueError`, `ZeroDivisionError` y `KeyError`.
- Python, glosario (https://docs.python.org/3/glossary.html): EAFP, "Easier to ask for forgiveness than permission. This common Python coding style ..."; LBYL, "Look before you leap ... contrasts with the EAFP approach"; "context manager".
- Python, modelo de datos, "With Statement Context Managers" y "Asynchronous Context Managers" (https://docs.python.org/3/reference/datamodel.html): `__enter__` y el `as`; `__exit__(self, exc_type, exc_value, traceback)`, con tres `None` si no hubo excepción, y un valor verdadero para silenciarla; `__aenter__` y `__aexit__`, para `async with`. Los objetos de archivo son context managers.
- Python, `contextlib` (https://docs.python.org/3/library/contextlib.html): el generador de `@contextmanager` hace un solo `yield`; "If an unhandled exception occurs in the block, it is reraised inside the generator at the point where the yield occurred", y por eso la limpieza va en `try`/`finally`.
- Python, tutorial, "Reading and Writing Files" (https://docs.python.org/3/tutorial/inputoutput.html): `'w'` borra el archivo si existe; sin modo se asume `'r'`; con `with` "the file is properly closed after its suite finishes, even if an exception is raised"; el aviso de que `f.write()` sin `with` ni `close()` "might result in the arguments of f.write() not being completely written to the disk"; usar un archivo cerrado falla con `ValueError`.
- Python, `io` (https://docs.python.org/3/library/io.html): `IOBase.close()`, "Flush and close this stream"; `closed`, "True if the stream is closed".
- Python, `csv` (https://docs.python.org/3/library/csv.html): `DictReader` usa la primera fila como nombres de campo; el archivo "should be opened with `newline=''`", y por qué; "No automatic data type conversion is performed".
- TypeScript 4.0 y 4.4 (https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-0.html y .../typescript-4-4.html): la variable de un `catch` es `any`, o `unknown` con `useUnknownInCatchVariables`, que activa `strict`. MDN, `try...catch` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch): los `catch` condicionales con `instanceof`; `finally` "always executes".
- TypeScript 5.2 (https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-2.html): soporte de `using`, que llama a `Symbol.dispose` al final del bloque. MDN, `using` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using): "declares block-scoped local variables", como `const`.

### 6.2 Partición de `modulos-y-entornos`

- **Como la 4.2.** `modulos-y-paquetes` (orden 11) y `entornos-y-dependencias` (orden 12), con `freq: often` y `group: lenguaje` heredados, y `concepts` y `related` de `content-map.md` sección 1. El ejercicio de `if __name__ == "__main__":` va a `modulos-y-paquetes` y el de `uv.lock`, a `entornos-y-dependencias`; los dos conservan el `prompt` del grupo ("Pregunta rápida"). La carpeta antigua se borró con `rm -r` tras comprobar con `grep` que solo la nombraba el `related` de `estructura-del-proyecto`, que pasa de `modulos-y-entornos` a `modulos-y-paquetes` (`content-map.md`, "Referencias de otros temas que hay que actualizar").
- **Cómo deshacerlo.** `git checkout -- content/python/modulos-y-entornos content/python/estructura-del-proyecto/meta.yaml` y borrar las dos carpetas nuevas.

### 6.2 `modulos-y-paquetes`: cómo se escribió

- **Forma.** Modelo 1. Pasos: 1. `import precios` con dos archivos, `precios.py` y `tienda.py`; 2. `from precios import CAFE, total`; 3. un paquete, creado en la terminal con `mkdir`, `touch catalogo/__init__.py` y `mv`; 4. `__name__` al ejecutar (`__main__`) y al importar (`catalogo.precios`); 5. `if __name__ == "__main__":`; 6. de proyecto. Cada bloque de un archivo es el archivo completo, para que el lector, y el script, lo tengan entero. Las salidas son las de ejecutar los comandos (`python-blocks.py`, 6.1 y 6.2).
- **Nombres del ejemplo aislado.** El paquete se llama `catalogo` y el módulo `precios`, fuera de `app/`, para no inventar archivos de la tienda. Los comandos usan `python3`, como el contenido antiguo y el paso 1 de `entornos-y-dependencias`.
- **Paso de proyecto, para que Fable lo revise.** El bloque `if __name__ == "__main__":` al final de `scripts/importar_catalogo.py`: lee `catalogo.csv` con `leer_catalogo`, valida las filas con `validar_filas` e imprime `productos listos para guardar: N`. El texto dice que el archivo del proveedor está "ya descargado" y que el script se ejecuta desde `tienda-api/` con `python3 scripts/importar_catalogo.py`. La salida que se muestra (`descartada: taza` y `productos listos para guardar: 1`) es la real: el script se montó con las tres piezas de los `es.md` (y de los `en.md`, para la traducción) y se ejecutó en el scratchpad.
- **`bad` y `good`.** Dos `import *` en los que el segundo tapa el `total` del primero, frente a imports explícitos. Ejecutado en el scratchpad: con los dos `import *`, `total(2, CAFE)` llama al de `descuentos` y falla con `TypeError`.
- **Del contenido antiguo.** Quitado por no confirmarse: "La documentación actual de FastAPI usa uv por defecto". Los comandos de terminal iban en un bloque `python`; ahora van en `bash`. `from app.utilidades import calcular_iva` no se conserva: el IVA no está en `proyecto-tienda.md`. El malentendido de los imports circulares no se conserva: con Python 3.14.7, el error de un import circular entre dos módulos sugiere renombrar el archivo ("consider renaming ... if it has the same name as a library you intended to import") y explicarlo bien no cabía en un malentendido.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 6.2 `entornos-y-dependencias`: cómo se escribió

- **Forma.** Modelo 1, sin código de Python. Pasos: 1. `python3 -m venv .venv` y activarlo; 2. `pip install`, `pip freeze > requirements.txt` y `pip install -r`; 3. `uv init tienda-api`, con `pyproject.toml` y `.python-version`; 4. `uv add fastapi`, `uv.lock`; 5. `uv sync` y `uv run`. Todos los nombres de la pregunta del ejercicio (`package-lock.json`, `pyproject.toml`, `requirements.txt`, `uv.lock`, `.python-version`) se presentan en prosa.
- **Sin paso de proyecto** (`proyecto-tienda.md`, convención 5): el tema trata de herramientas, no de código de la tienda. El paso 5 usa `uv run python scripts/importar_catalogo.py`, el script de [[modulos-y-paquetes]], y una frase dice que el tema no tiene paso "En el proyecto".
- **Los comandos no muestran su salida. Para que Fable lo revise.** La regla 3 de la guía pide la salida debajo de lo que imprime algo. `uv` no está instalado en esta máquina, `pip install` y `uv add` necesitan descargar paquetes, y lo que imprimen cambia con la versión y la máquina; ninguna página de la documentación muestra esa salida para estos comandos. Cada comando lleva un comentario que dice qué hace. La única salida que el tema escribe, `ModuleNotFoundError: No module named 'fastapi'` en la nota de `bad`, se ejecutó.
- **`uv init`.** La guía de uv muestra que crea también `README.md`, `.gitignore`, `.git/` y, en la versión actual, una carpeta `src/` con el paquete del proyecto. El tema nombra solo `pyproject.toml` y `.python-version`, que son los que explica; no menciona `main.py` ni lo que imprime `uv run`, porque la documentación actual no los muestra para un proyecto así.
- **Del contenido antiguo.** Se conserva, confirmado, que `.venv` no se sube al repositorio (malentendido 2). El de "instalar sin activar el venv y luego no encontrar el paquete" pasa a la nota de `bad` con el mensaje real. "`uv run` ≈ `npx`/`npm run`" no se conserva.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 6.2 Fuentes de `modulos-y-paquetes` y `entornos-y-dependencias` (consultadas el 2026-11-17)

- Ejecutado con `python3` 3.14.7, con archivos de verdad en el scratchpad: los pasos 1 a 5 (también con `python-blocks.py`), un `json.py` propio que tapa el módulo (`AttributeError: module 'json' has no attribute 'dumps'`, seguido de una sugerencia de renombrar el archivo que el tema no copia porque incluye la ruta), `from precios import CAFE` ejecuta el archivo entero, un módulo importado dos veces se ejecuta una sola vez, el `import *` de `bad`, el script del catálogo montado, `python3 -m venv .venv` (con `python` y `pip` dentro de `.venv/bin` y `sys.prefix != sys.base_prefix` al activarlo) e `import fastapi` sin FastAPI instalado.
- Python, tutorial, "Modules" (https://docs.python.org/3/tutorial/modules.html): "A module is a file containing Python definitions and statements"; `__name__`; las sentencias de un módulo "are executed only the first time the module name is encountered in an import statement" y "each module is only imported once per interpreter session"; `from fibo import fib` no define `fibo`; importar `*` "is frowned upon, since it often causes poorly readable code"; al ejecutar un módulo, `__name__` vale `"__main__"`; la carpeta del script va "ahead of the standard library path", y por eso un archivo con el nombre de un módulo de la biblioteca estándar lo tapa; `__init__.py` hace que una carpeta sea un paquete y "can just be an empty file"; `A.B` es el submódulo `B` del paquete `A`.
- Python, `__main__` (https://docs.python.org/3/library/__main__.html): al importar, `__name__` es el nombre del módulo; el bloque `if __name__ == '__main__'` evita que el código de script se ejecute al importar el módulo, "for example to unit test it".
- Python, glosario: "regular package" (con `__init__.py`) y "namespace package".
- MDN, `import` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import): importa "bindings which are exported by another module".
- Python, `venv` (https://docs.python.org/3/library/venv.html): un entorno virtual contiene "a specific Python interpreter and software libraries"; carpeta `.venv` por convención; "Not checked into source control systems such as Git"; "Not considered as movable or copyable"; activación con `source <venv>/bin/activate` en bash/zsh y `<venv>\Scripts\activate.bat` o `Activate.ps1` en Windows; activar pone el entorno delante en el `PATH`; dentro de un entorno, pip instala en él "without needing to be told to do so explicitly".
- pip, `pip freeze` (https://pip.pypa.io/en/stable/cli/pip_freeze/): "Output installed packages in requirements format", líneas `nombre==versión`, y el ejemplo `pip freeze > requirements.txt` / `pip install -r requirements.txt`.
- uv, "Working on projects" (https://docs.astral.sh/uv/guides/projects/): `uv init`, `pyproject.toml` ("metadata about your project"), `.python-version` ("the project's default Python version"), `.venv`, y `uv.lock` ("contains the exact resolved versions that are installed in the project environment", "should be checked into version control", "should not be edited manually"); `uv add` "will also update the lockfile and project environment"; antes de cada `uv run`, uv comprueba que el lockfile está al día con `pyproject.toml` y el entorno con el lockfile; la carpeta `.venv` y `uv.lock` se crean la primera vez que se ejecuta `uv run`, `uv sync` o `uv lock`. "Locking and syncing" (https://docs.astral.sh/uv/concepts/projects/sync/): "Syncing is the process of installing a subset of packages from the lockfile into the project environment"; con `uv run`, "the project is locked and synced before invoking the requested command".
- npm, `package-lock.json` (https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json): "describes the exact tree that was generated"; "intended to be committed into source repositories".
- Node.js, "Loading from node_modules folders" (https://nodejs.org/api/modules.html): Node busca `node_modules` en la carpeta del módulo y sube por las carpetas de arriba.

### 6.1 y 6.2 Las tres piezas de `scripts/importar_catalogo.py`, para que Fable lo revise

Los pasos de proyecto de `excepciones`, `context-managers` y `modulos-y-paquetes` muestran, cada uno, una pieza del mismo archivo, como `calcular_total` en el grupo 5. Juntas forman el script entero y se ejecutaron así, en los dos idiomas. Fijan detalles que `proyecto-tienda.md` no tiene y que `proyecto-importar-catalogo` (grupo 7) debería conservar o presentar como su última versión:

- `leer_catalogo(ruta: str) -> list[dict]`, con `open(ruta, newline="", encoding="utf-8")` y `csv.DictReader`.
- El archivo del proveedor es un CSV con la cabecera `nombre,precio` (los nombres de los campos de `Producto`), y en los ejemplos se llama `catalogo.csv` y está "ya descargado" en `tienda-api/`. Sus dos filas de ejemplo: `café,38000` y `taza,25.000` (el precio con punto de miles es el error que se descarta).
- `validar_filas(filas: list[dict]) -> list[dict]`: descarta la fila cuyo precio no es un entero, con `print(f"descartada: {fila['nombre']}")`, y devuelve diccionarios con `nombre` y `precio` ya como entero. No toca `stock`: ningún tema lo necesitó.
- El bloque `if __name__ == "__main__":` del final, que imprime `productos listos para guardar: N`, y que el script se ejecuta con `python3 scripts/importar_catalogo.py` desde `tienda-api/`.

La entrada del grupo 7 reúne además `async-y-event-loop` ("lo descarga"), `dataclasses-y-pydantic` e `identidad-copias-mutabilidad`, así que su versión final cambiará al menos la descarga y, quizá, cómo se valida cada fila. Si se quieren fijos, van a "Detalles ya fijados" de `proyecto-tienda.md`.

### 6.3 Traducciones de Sonnet: encargo y revisión

- **Encargo.** Cuatro subagentes `repetidor`, uno por tema: `excepciones` y `context-managers` en paralelo en cuanto estuvieron los dos españoles (antes no se podía validar: borrar el tema antiguo exigía tener sus dos mitades), y `modulos-y-paquetes` y `entornos-y-dependencias` en paralelo al terminar los suyos, mientras Opus revisaba las dos primeras traducciones. Cada encargo llevaba lo mismo que en la 4.7 y la 5.5: la definición de "traducir", `decoradores` y una mitad ya traducida como referencia, las reglas del patrón de la 4.1 y la 4.7, qué se conserva del inglés antiguo (de `HEAD`, que es `432da4c`), la regla "no se inventa información" entera y cómo verificar con `python-blocks.py` y `content-es.ts`, sin compilar en `src/generated/`.
- **Decidido para estos encargos.** `"tres"` (una palabra que escribe el usuario, no un dato de la tienda) pasa a `"three"`, en el código y en la salida. `"tetera"`, como los productos, no se traduce. La primera línea de un archivo de ejemplo (`# precios.py`) no cambia, porque el script la usa como ruta. Lo que imprime el script del catálogo en inglés sale de la traducción de `excepciones` (`discarded: taza`), y la frase del bloque `__main__` se fijó en el encargo (`products ready to save: N`).
- **Revisión de Opus.** Leídos los cuatro `en.md` enteros frente a su español: misma información, mismos pasos y bloques. Correcciones:
  - `excepciones` (es y en): el resumen decía que en Python "se intenta antes de comprobar", y en inglés quedó "try first and check later", que no es EAFP. Ahora: "se intenta sin comprobar antes" y "you try instead of checking first".
  - `excepciones` (en): "with a thousands dot" pasa a "a dot as the thousands separator".
- **Lo que señalaron y se dejó así.** "she" para la cajera de la analogía, porque el español dice "la cajera"; "the Risky example", que es el rótulo de `bad` en inglés, como en la 4.7. Ninguno encontró errores en el español.

### 6.4 Verificación del grupo

**Una línea por pieza** (lista de comprobación de la guía, 14 preguntas):

- `excepciones`: lista pasada (14 de 14). Fuentes: 6.1.
- `context-managers`: lista pasada (14 de 14). Fuentes: 6.1.
- `modulos-y-paquetes`: lista pasada (14 de 14). Fuentes: 6.2.
- `entornos-y-dependencias`: lista pasada con dos excepciones anotadas en 6.2: sin paso de proyecto (pregunta 13, motivo anotado según la convención 5) y los comandos de uv y pip sin su salida escrita (pregunta 7, para que Fable lo revise). Fuentes: 6.2.

**Pregunta 14, ejercicio por ejercicio** (design.md decisión 11). Vale para los dos idiomas: las traducciones conservan cada frase.

- `excepciones`
  1. "¿Qué imprime?" (`try` con `1 / 0`, `else` y `finally`; `1 3 5`): paso 2 (lo que queda del `try` se salta y corre el `except` de ese tipo) y paso 3 (`else` solo sin error, `finally` siempre, y dividir entre cero con `/` o `//` lanza `ZeroDivisionError`). Las opciones son salidas. Sin cambios en el ejercicio.
- `context-managers`
  1. "¿Qué garantiza `with open("pedidos.csv") as f:`?" (que se cierra, incluso con error): definición, pasos 2 y 3. Nombres: `open` (paso 1), `with` y `as`, y el nombre que va tras `as`, que aquí es `f` (paso 2); `pedidos.csv` es el nombre de un archivo. Opciones: "Que el archivo existe" (`with` no comprueba nada antes, `why`), "Que la lectura es async" (paso 4, frase nueva sobre `async with`) y "Que no hay excepciones" (paso 3 y malentendido 1). Se amplió el tema. `exercises.ts` marca `f`, `pedidos` y la expresión entera como "NO PRESENTADO": se revisó a mano, como arriba.
- `modulos-y-paquetes`
  1. "¿Cuándo corre el código dentro de `if __name__ == "__main__":`?" (al ejecutar el archivo, no al importarlo): pasos 4 y 5. Opciones: "Cuando se importa por primera vez" (paso 1, `import` ejecuta el archivo, y malentendido 3, solo la primera vez; el paso 5 muestra que importarlo no ejecuta el bloque). Sin cambios en el ejercicio.
- `entornos-y-dependencias`
  1. "¿Qué archivo cumple el papel de `package-lock.json` con uv?" (`uv.lock`): paso 4 (`uv.lock` guarda la versión exacta de lo instalado) y `bridge:typescript` (`package-lock.json` y `package.json`). Opciones: `pyproject.toml` y `.python-version` (paso 3) y `requirements.txt` (paso 2). Sin cambios en el ejercicio.

**Ejercicios frente a `432da4c`** (`exercises.ts`, con `<tema>=<origen>`): en las cuatro piezas, el ejercicio es igual al de su tema de origen salvo `why`, en los dos idiomas; ningún PROBLEMA. El "¿Qué imprime?" de `excepciones` da `1 3 5`, la respuesta marcada, en los dos idiomas. Los conceptos tienen los mismos ids, nombres y alias; solo cambian de hogar los siete de `content-map.md` sección 1.

**Bloques.** `python-blocks.py` sobre los ocho archivos: "TODO OK", 50 bloques con la salida escrita igual a la real con `python3` 3.14.7 y ninguno de más de 15 líneas. Sin ejecutar, como se espera: los comandos de uv, pip y `venv` de `entornos-y-dependencias`, el bloque de terminal del paso 6 de `modulos-y-paquetes` y el bloque `__main__` (usa nombres de otras piezas). El script del catálogo se montó con sus tres piezas, en cada idioma, y su salida coincide con la escrita. Ningún texto de las cuatro piezas fuera de los bloques de código menciona Angular, NestJS ni RxJS.

**Comprobaciones del proyecto.** `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 47 temas, 162 nodos, 261 enlaces → 97 archivos`). Ninguna prueba hubo que adaptarla: `pista-python.test.ts` ya tenía las dos particiones.

**En el navegador** (servidor de desarrollo del puerto 5173):

- **Lista de Python, en orden:** "Decoradores", "Proyecto: total del pedido", "Excepciones", "Context managers y with", "Módulos y paquetes", "Entornos y uv" y "async, hilos y GIL". "Siguiente tema" desde la entrada de proyecto lleva a `excepciones`, y de ahí, uno a uno, a `context-managers`, `modulos-y-paquetes`, `entornos-y-dependencias` y `concurrencia`.
- **`/es/python/errores-y-context-managers` y `/es/python/modulos-y-entornos`** dicen "No se encontró el tema.".
- **Pasos** (pestaña "En código"): `excepciones`, 6; `context-managers`, 6; `modulos-y-paquetes`, 6; `entornos-y-dependencias`, 5, sin paso de proyecto. Los bloques `bash` se ven como los demás.
- **Practicar:** los cuatro temas tienen su ejercicio; respondidos con la opción marcada, los cuatro dan "✓ Correcto" y su explicación.
- **Inglés:** `/en/python/modulos-y-paquetes` tiene sus seis pasos ("Step 1." a "Step 6. In the project: …") y las salidas en inglés (`__name__ is __main__`, `discarded: taza`).
- **Sin errores en la consola.** Captura fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/01c77f9a-6e94-4948-98ee-8254918c3508/tool-results/mcp-Claude_Browser-blob-1794952300747-zkswxg.jpg`.

## Resoluciones de Fable 5.2 con el usuario (2026-11-17, tras el grupo 6)

Sesión de specs antes del grupo 7. Cada punto lo eligió el usuario entre opciones; aquí solo se deja dónde quedó escrito. No son decisiones de Opus.

- **7.4, la descarga del catálogo.** Con `httpx.AsyncClient`, asíncrona, y a disco: guarda `catalogo.csv` y `leer_catalogo(ruta)` queda como en `context-managers`. `httpx` pasa a ser dependencia de la tienda; Fable confirmó en su documentación lo que se fija. La dirección es `https://proveedor.example/catalogo.csv` (dominio reservado, RFC 2606). Escrito en `proyecto-tienda.md` ("Versión final de `scripts/importar_catalogo.py`"), `content-map.md` sección 3 y la tarea 7.4.
- **7.4, la validación de cada fila.** Con un modelo de Pydantic, `ProductoImportado` (`nombre` y `precio`), en lugar de diccionarios. Fable no pudo ejecutarlo (Pydantic no está instalado): si la fila `taza,25.000` no se descarta, Opus se detiene y pregunta. Escrito en los mismos sitios.
- **6.1 y 6.2, las tres piezas del script.** Fijadas como las escribió Opus, en "Detalles ya fijados" de `proyecto-tienda.md`. Los tres temas no se cambian; la entrada presenta la versión final y lo dice en una frase.
- **6.2, los comandos de uv y pip sin salida.** Aceptado. Escrito como excepción en la regla 3 de `openspec/guia-de-contenido.md`, en la pregunta 7 de su lista y en "Decisiones tomadas".
- **5.4, la parte que se ejecuta en la consola.** Aceptada. Escrito como excepción en "Entradas de proyecto" de la guía: como máximo una por entrada, la última, y empieza diciendo dónde se ejecuta.
- **5.4, los ids de ejemplo.** Fijados: taza 43, molinillo 44, pedidos 1201 y 1202 (café 42 ya lo estaba). Escrito en "Detalles ya fijados" de `proyecto-tienda.md`.
- **Flujo de Git.** `openspec/git-workflow.md` recoge ahora las dos formas de integrar un cambio en `develop`: una tanda, un pull request con squash; por tandas, un pull request con merge commit por tanda y también el último.

Siguen sin revisar por Fable las entradas que lista el relevo ("La revisión completa de `decisiones.md`").

Añadido en la misma sesión:

- **Entorno de verificación.** `httpx`, Pydantic, FastAPI y uv no están instalados en la máquina, y la entrada del catálogo necesita ejecutar los dos primeros. El usuario decidió que se prepare un entorno permanente con uv y que lo teclee él, guiado por Opus, para aprender. Escrito como tarea 7.0. Fable no instaló nada.

## Grupo 7. Python: concurrencia, modelos de datos y segundo proyecto

Antes de empezar (2026-11-19): `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y 14 avisos; `build`, `[content] 47 temas, 162 nodos, 261 enlaces → 97 archivos`. Igual que el relevo.

### 7.0 Entorno de verificación con uv

- **Dónde.** `scripts/check/entorno/`: `pyproject.toml`, `uv.lock` y `.python-version` van al repositorio; `.venv` no. uv crea dentro de `.venv` un `.gitignore` con `*`, así que no hizo falta tocar el `.gitignore` del proyecto. Comprobado con `git status --short -uall scripts/check/entorno/`: solo los tres archivos.
- **Comandos, tecleados por el usuario el 2026-11-22** (guiado, como decidió el 2026-11-17), desde la raíz del repositorio:
  1. `brew install uv`. El usuario ejecutó también el instalador oficial (`curl -LsSf https://astral.sh/uv/install.sh | sh`), que dejó una segunda copia en `~/.local/bin` y, por el `PATH` de su `.zshrc`, era la que se usaba. Eligió conservar la de Homebrew y borró la otra con `rm ~/.local/bin/uv ~/.local/bin/uvx`, el comando de desinstalación de la documentación. El instalador no modificó `.zshrc` (fecha anterior; `~/.local/bin` ya estaba en el `PATH`).
  2. `uv init --bare scripts/check/entorno`.
  3. `cd scripts/check/entorno` y `uv python pin 3.14`.
  4. `uv add httpx pydantic`.
  5. Comprobación: `uv run python --version` da `Python 3.14.7`; `uv run python -c "import httpx, pydantic; print(httpx.__version__, pydantic.__version__)"` da `0.28.1 2.14.4`; `python3 -c "import httpx"`, fuera del entorno, da `ModuleNotFoundError: No module named 'httpx'`.
- **Versiones.** uv 0.13.9 (Homebrew). CPython 3.14.7, el de `/Library/Frameworks/Python.framework/Versions/3.14/bin/python3.14`, el mismo `python3` con el que se verifica el contenido. httpx 0.28.1 y pydantic 2.14.4; por debajo, `uv tree`: anyio 4.16.0, certifi 2026.11.20, h11 0.16.0, httpcore 1.0.9, idna 3.20, pydantic-core 2.50.5, annotated-types 0.8.0, typing-extensions 4.16.0 y typing-inspection 0.4.5.
- **Decidido por Opus.** `--bare`, para que solo cree `pyproject.toml` (sin README, sin `main.py` y sin repositorio de Git nuevo). `.python-version` con `3.14`: sin él, uv tomaba un CPython 3.13.5 que había descargado en enero en `~/.local/share/uv/python` (uv busca primero los suyos) y escribió `requires-python = ">=3.13"`; el contenido se verifica con 3.14.7, y una versión distinta puede cambiar una salida. `requires-python` se deja como lo escribió uv. El nombre del proyecto es el de la carpeta, `entorno`. Cómo deshacerlo: borrar la carpeta.
- **Cómo se reconstruye.** Con uv instalado: `uv sync --project scripts/check/entorno` crea `.venv` con las versiones de `uv.lock`. Para ejecutar algo dentro: `uv run --project scripts/check/entorno python <archivo>`.
- **Fuentes** (consultadas el 2026-11-19): https://docs.astral.sh/uv/getting-started/installation/ (métodos de instalación y desinstalación), https://docs.astral.sh/uv/concepts/projects/init/ y https://docs.astral.sh/uv/reference/cli/#uv-init (`--bare`), https://docs.astral.sh/uv/concepts/projects/layout/ (`.venv` "automatically excluded from `git` with an internal `.gitignore` file"; `uv.lock` "should be checked into version control"), https://docs.astral.sh/uv/concepts/python-versions/ (orden de búsqueda y `.python-version`).

### 7.4 `proyecto-importar-catalogo`: detenida, pregunta para Fable 5.2

- **Qué pasó.** Es el punto de parada de `proyecto-tienda.md`. Con Pydantic 2.14.4, un campo `precio: int` acepta el texto `"25.000"` y lo convierte en `25`. Ejecutado en el entorno de 7.0 el 2026-11-22:

  ```text
  ProductoImportado(nombre="café", precio="38000")  -> precio=38000
  ProductoImportado(nombre="taza", precio="25.000") -> precio=25
  ```

  Con el script fijado, la salida sería `productos listos para guardar: 2`, sin `descartada: taza`, y la taza se guardaría a 25 pesos en lugar de 25000.
- **Fuente.** Tabla de conversión de Pydantic, fila `int` desde `str` en modo normal (https://pydantic.dev/docs/validation/latest/concepts/conversion_table/, consultada el 2026-11-22): "Leading and trailing whitespace, underscores and a zero fractional part (e.g. `1.0`) are allowed". Y en modo estricto un `int` no acepta ningún texto (https://pydantic.dev/docs/validation/latest/concepts/strict_mode/): rechazaría también `"38000"`, y todo lo que sale de `csv.DictReader` es texto.
- **Más pruebas, para decidir** (mismo entorno y fecha). En modo normal, `"25.0"` da 25; `"25.001"`, `"25.5"`, `"25,000"` y `"veinte"` se rechazan. Con `Field(strict=True)` se rechazan todos, también `"38000"`. Estas dos formas rechazan `"25.000"` y aceptan `"38000"` (error de tipo `value_error`): `precio: Annotated[int, BeforeValidator(int)]` (convierte con el `int()` de Python, que no admite el punto), y un `@field_validator("precio", mode="before")` que rechaza el texto que no sea solo dígitos. Ninguno de los dos lo explica ningún tema.
- **Por qué es crítica.** Cambia lo que el usuario estudia, y `proyecto-tienda.md` dice que en este caso Opus no cambia el modelo, ni la fila, ni añade un modo estricto: es una pregunta para Fable 5.2.
- **Qué depende de la respuesta.** La entrada y su traducción, y el paso de proyecto de `dataclasses-y-pydantic`, que debe encajar con `ProductoImportado` (y su traducción). No dependen: las dos mitades de `concurrencia` e `identidad-copias-mutabilidad`, cuyo paso de proyecto puede usar el `validar_filas` con diccionarios de `excepciones`, que ya descarta `"25.000"` con `int()`.
- **Pregunta y opciones en el relevo** (`openspec/handoff-prompt.md`).

### 7.1 `python-blocks.py`: direcciones de memoria

- **Qué.** `clean()` compara cualquier `0x` seguido de cifras hexadecimales como `0x...`, que es como se escribe en el tema. Explicado en el comentario inicial del script.
- **Por qué.** El paso 1 de `async-y-event-loop` imprime una corrutina (`<coroutine object saludar at 0x104cea800>`), cuya dirección cambia en cada ejecución. Ningún tema escribía antes una salida con una dirección (`grep` en `content/`), así que el cambio no afecta a los demás.
- **Cómo deshacerlo.** Quitar `HEX` y su uso en `clean()`.

### 7.1 Partición de `concurrencia`

- **Como la 4.2.** Dos carpetas nuevas: `async-y-event-loop` (orden 13) y `hilos-procesos-y-gil` (orden 14), con `freq: always` y `group: lenguaje` heredados, y `concepts` y `related` de `content-map.md` sección 1. Los conceptos se copian con el mismo nombre y los mismos alias en cada idioma. El grupo "¿Qué imprime este código?" va a `async-y-event-loop` y la clasificación "¿Qué herramienta de concurrencia usarías?", a `hilos-procesos-y-gil`, cada uno con su `prompt`. La carpeta antigua se borró con `rm -r`, después de las dos mitades en español y tras comprobar con `grep` que en `content/` no la nombraba nada. Los enlaces `[[async-await]]` de `inyeccion-con-depends` y `context-managers` siguen valiendo. La prueba de orden de `pista-python.test.ts` ya tenía esta partición, y la de las líneas 80 a 87 usa un tema de prueba llamado `concurrencia`, creado en la propia prueba, que no depende del contenido real: no se tocó ninguna.
- **Cómo deshacerlo.** `git checkout -- content/python/concurrencia` y borrar las dos carpetas nuevas.

### 7.1 `async-y-event-loop`: cómo se escribió

- **Forma.** Modelo 1. Pasos: 1. `async def` crea una corrutina y llamarla no la ejecuta; 2. `asyncio.run`; 3. dos `await` seguidos tardan 2 s; 4. `asyncio.gather` las espera a la vez (1 s) y el nombre "concurrencia"; 5. de proyecto. `asyncio.sleep(1)` hace de espera de red y `time.perf_counter()` mide, redondeado a segundos enteros, para que la salida sea siempre la misma.
- **Paso de proyecto, para que Fable lo revise.** `descargar_catalogo(url, ruta)`, en `scripts/importar_catalogo.py`, tal como la fija `proyecto-tienda.md`: `async with httpx.AsyncClient() as cliente`, `await cliente.get(url)`, `raise_for_status()` y la escritura de `respuesta.text` con `with open(...)`. No muestra la constante `URL_CATALOGO`: la frase de debajo la nombra en la llamada `asyncio.run(descargar_catalogo(URL_CATALOGO, "catalogo.csv"))` del bloque `__main__`. Ejecutada en el entorno de 7.0 contra un servidor local (`python3 -m http.server` en `127.0.0.1:8765`, sirviendo `catalogo.csv`): guarda el archivo con su contenido exacto, y `respuesta.text` se lee bien después de cerrar el cliente; con una dirección que no existe, `raise_for_status()` lanza `HTTPStatusError` ("Client error '404 File not found' …"). La última frase dice que con una sola descarga no se gana tiempo y que `gather` lo haría con varias: es cierto y conecta con el paso 4, sin añadir nada a la tienda.
- **El aviso `RuntimeWarning`.** Sale por la salida de errores, que `python-blocks.py` no compara si el programa termina bien, así que va en la prosa del paso 1, con el texto real de la ejecución (el mismo de la documentación de asyncio).
- **Del contenido antiguo.** Se conserva, confirmado: `gather` ≈ `Promise.all` y la diferencia de cuándo empieza a ejecutarse una `Promise` frente a una corrutina; que `time.sleep()` dentro de `async def` bloquea el event loop. No se conserva: `asyncio.to_thread(generar_pdf_factura, pedido_id)` (una función y un dato que la tienda no tiene; `to_thread` pasa a `hilos-procesos-y-gil`); `requests` y `psycopg2` como ejemplos de librerías bloqueantes (no son de la tienda y el tema no los explica); `AbortController`, las Tasks cancelables y los generadores asíncronos (sin explicar); "Node no tiene GIL porque nunca tuvo hilos de JS compartiendo memoria" (no se confirmó; el puente de `hilos-procesos-y-gil` dice solo lo confirmado). El `good` antiguo usaba `client`, `url` y `r.json()` sin definirlos.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 7.1 `hilos-procesos-y-gil`: cómo se escribió

- **Forma.** Modelo 2 (dos conceptos). Pasos: 1. `threading.Thread`, `start()` y `join()`; 2. `ThreadPoolExecutor` con tres esperas de 1 s que tardan 1 s; 3. el mismo pool con cálculo no gana tiempo, y el nombre "GIL"; 4. `ProcessPoolExecutor` sí; 5. de proyecto.
- **Salidas que dependen de la máquina.** Los pasos 3 y 4 imprimen `round()` de cuántas veces más rápido va (`1` con hilos, `2` con procesos), no los segundos. Ejecutado tres veces: con hilos, 1,77 s frente a 1,75 s; con procesos, 1,8 s frente a 1,0 s (`os.cpu_count()` da 14 en este equipo). Cada cálculo suma los cuadrados hasta 30 millones (unos 0,9 s), para que el arranque de los procesos no tape la ganancia. El texto dice que con un solo núcleo libre no habría ganancia. `python-blocks.py` tarda unos 30 s en este tema.
- **El paso 4 va en un archivo.** En macOS los procesos nuevos arrancan con `spawn` e importan el módulo principal, que debe poder importarse (documentación de `concurrent.futures` y de `multiprocessing`). Con `python3 -c` no funciona, así que es un archivo de ejemplo (`# calculo.py`) con el arranque dentro de `if __name__ == "__main__":` y un bloque `bash`, como en `modulos-y-paquetes`.
- **Paso de proyecto, para que Fable lo revise.** `content-map.md` sección 3 deja este tema fuera de las entradas de proyecto, pero el tema tiene su paso, porque hay un lugar natural: `listar_productos` de `app/productos/router.py`, el mismo de `funciones-y-parametros` (detalle fijado en `proyecto-tienda.md`), con la frase de la documentación de FastAPI de que un endpoint `def` se ejecuta en un threadpool externo en lugar de llamarse directamente, porque bloquearía el servidor. Enlaza `[[endpoints-async-vs-sync]]`, que es donde vive el concepto `threadpool`.
- **`bad` y `good`.** Una función bloqueante llamada tal cual desde una corrutina (2 s) frente a `asyncio.to_thread` (1 s). La nota de `bad` presenta "bloqueante", *legacy* y SDK, que usa el ejercicio 3.
- **Del contenido antiguo.** Se conserva, confirmado: el GIL deja ejecutar código Python a un hilo a la vez; hilos para esperas y procesos para cálculo; desde 3.13 existe una versión opcional sin GIL (en 3.14, con soporte oficial; la 3.14.7 de esta máquina lo tiene activo: `sys._is_gil_enabled()` da `True`). La analogía de la libreta compartida se cambia por la de la cocina con un solo cuchillo, que también explica por qué esperar sí funciona.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 7.1 Pregunta 14, ejercicio por ejercicio

Vale para los dos idiomas: las traducciones conservan cada frase.

- `async-y-event-loop`
  1. "¿Qué imprime?" (`print(f())` de una función `async`; `<coroutine object f at 0x...> y un RuntimeWarning`): paso 1 (llamarla devuelve una corrutina sin ejecutar el cuerpo; `print` la muestra con su dirección; el aviso `RuntimeWarning: coroutine '…' was never awaited`). Opciones: `1` (paso 2, solo con `asyncio.run`), `Promise { 1 }` (`bridge:typescript`, la `Promise` de JavaScript) y `None`. `exercises.ts` lo marca como PROBLEMA porque compara el texto de la opción, con "y un RuntimeWarning" y `&lt;`, con la salida estándar, y el aviso va por la salida de errores. Revisado a mano en los dos idiomas: la salida estándar es `<coroutine object f at 0x…>` y la de errores, `RuntimeWarning: coroutine 'f' was never awaited`. La respuesta marcada es correcta. Sin cambios en el ejercicio.
- `hilos-procesos-y-gil`
  1. httpx.AsyncClient (async): paso 2 (si la librería ya es asíncrona, como `httpx.AsyncClient`, basta el event loop) y [[async-await]].
  2. Fotos (procesos): pasos 3 y 4 (con cálculo, los hilos no ganan tiempo; los procesos sí, en varios núcleos).
  3. SDK *legacy* bloqueante (hilos): notas de `bad` (qué es una librería bloqueante, *legacy* y un SDK) y `good` (`asyncio.to_thread`).
  4. Estadísticas en Python puro (procesos): pasos 3 y 4, y malentendido 1.
  Categorías: async (paso 2, [[async-await]]), hilos y procesos (definición). Sin cambios en los ejercicios.

### 7.3 `identidad-copias-mutabilidad`: cómo se escribió

- **Forma.** Modelo 2 (tres conceptos). Pasos: 1. `==` frente a `is`, con los términos "objeto" e "identidad"; 2. asignar no copia y una lista es mutable ([[default-mutable]]); 3. los inmutables (`str` con `+`, la tupla que da `TypeError`) y la lista de tipos mutables e inmutables; 4. copia superficial con `.copy()`; 5. copia profunda con `copy.deepcopy()`; 6. de proyecto.
- **Paso de proyecto, para que Fable lo revise.** `validar_filas` de `excepciones`, sin cambiar el código, con comentarios sobre la lista y los diccionarios nuevos, y una llamada con las dos filas del proveedor que muestra `productos is filas` y `productos[0] is filas[0]` (`False False`) y la fila intacta. Usa la versión con diccionarios, así que no depende de la pregunta de Pydantic (7.4). La frase final dice qué pasaría si la función hiciera `fila["precio"] = precio`.
- **`bad` y `good`.** `[[0] * 2] * 3` frente a una comprehension, con una tabla de ventas por día. La nota de `bad` explica qué hace `*` con una lista, que pregunta el segundo "¿Qué imprime?".
- **Del contenido antiguo.** No se conserva: "`==` llama a `__eq__`" y "`== None` se puede sobrescribir" (sin explicar); "`is` con enteros pequeños (-5 a 256) funciona por la caché de CPython" (se cambia por lo que dice el modelo de datos: dos valores iguales e inmutables pueden ser o no el mismo objeto, según la implementación; y el `SyntaxWarning` de `is` con un literal, ejecutado); "las tuplas pueden ser claves de diccionario" (en la entrevista, sin explicar en el tema). `a = b = []` queda cubierto por el paso 2.
- **Pregunta 14** (los dos idiomas).
  1. "¿Qué imprime?" (`a == b, a is b` con dos `[1, 2]`; `True False`): paso 1. Sin cambios.
  2. "¿Qué imprime?" (`[[0] * 2] * 2`; `[[9, 0], [9, 0]]`): nota de `bad` (`*` repite la misma lista; cambiar una fila cambia todas las posiciones) y nota de `good`. La opción `Error`: el código no falla. Sin cambios.
  3. Clasificación mutable o inmutable: `list`, `tuple`, `str`, `dict` y `frozenset` se nombran en el paso 3 (y `frozenset` se explica como la versión inmutable de un `set`); `list` y `dict`, además, en los pasos 2 y 4. Sin cambios.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 7.1 y 7.3 Fuentes (consultadas el 2026-11-22)

La documentación de Python que se sirve hoy en https://docs.python.org/3/ es la de 3.15.2; lo que se cita se ejecutó también con 3.14.7.

- Ejecutado con `python3` 3.14.7: todos los bloques de los tres temas, `bad` y `good`, los tres "¿Qué imprime?" y los malentendidos (el `SyntaxWarning` de `nombre is "Ana"`; la tupla con una lista dentro; `frozenset` sin `add`, `AttributeError`); `descargar_catalogo` con httpx 0.28.1 en el entorno de 7.0, contra un servidor local.
- asyncio, "Coroutines and Tasks" (https://docs.python.org/3/library/asyncio-task.html): "simply calling a coroutine will not schedule it to be executed"; `gather`, "Run awaitable objects in the aws sequence concurrently" y "The order of result values corresponds to the order of awaitables"; `sleep()` "always suspends the current task, allowing other tasks to run"; `to_thread`, "Asynchronously run function func in a separate thread", pensado para "IO-bound functions/methods that would otherwise block the event loop".
- asyncio, "Runners" (https://docs.python.org/3/library/asyncio-runner.html): `asyncio.run` "runs the awaitable, taking care of managing the asyncio event loop"; "The loop is closed at the end"; "should be used as a main entry point for asyncio programs, and should ideally only be called once".
- asyncio, "Event Loop" (https://docs.python.org/3/library/asyncio-eventloop.html): "The event loop is the core of every asyncio application".
- asyncio, "Developing with asyncio" (https://docs.python.org/3/library/asyncio-dev.html): el aviso "RuntimeWarning: coroutine 'test' was never awaited"; "Blocking (CPU-bound) code should not be called directly", y que un cálculo de 1 s retrasa 1 s todas las tareas.
- Glosario (https://docs.python.org/3/glossary.html): GIL, "only one thread executes Python bytecode at a time", "the GIL is always released when doing I/O", "As of Python 3.13, the GIL can be disabled using the --disable-gil build configuration"; corrutina y función corrutina, `async def`.
- `threading` (https://docs.python.org/3/library/threading.html): "only one thread can execute Python code at once"; para aprovechar varios núcleos, `multiprocessing` o `ProcessPoolExecutor`; "threading is still an appropriate model if you want to run multiple I/O-bound tasks simultaneously"; `target`, `args`, `start()` y `join()`.
- `concurrent.futures` (https://docs.python.org/3/library/concurrent.futures.html): `ThreadPoolExecutor` "uses a pool of threads", `ProcessPoolExecutor` "uses a pool of processes" y "side-step the Global Interpreter Lock"; el `with` "will shutdown the Executor (waiting as if Executor.shutdown() were called with wait set to True)"; `map`, "Similar to map(fn, *iterables)"; "The __main__ module must be importable by worker subprocesses".
- `multiprocessing` (https://docs.python.org/3/library/multiprocessing.html): `spawn` es el método por defecto en macOS; "Safe importing of main module" y la protección con `if __name__ == '__main__':`.
- Novedades de 3.14 (https://docs.python.org/3/whatsnew/3.14.html): "PEP 779: Free-threaded Python is officially supported". "Python support for free threading" (https://docs.python.org/3/howto/free-threading-python.html): los instaladores oficiales de macOS y Windows lo instalan de forma opcional desde 3.13; `sys._is_gil_enabled()`.
- Funciones incorporadas (https://docs.python.org/3/library/functions.html): `map`, "Return an iterator that applies function to every item of iterable"; `round` sin `ndigits`, "returns the nearest integer". `time` (https://docs.python.org/3/library/time.html): `perf_counter`, "a clock with the highest available resolution to measure a short duration"; `sleep`, "Suspend execution of the calling thread". Análisis léxico (https://docs.python.org/3/reference/lexical_analysis.html): los guiones bajos de un número "group digits for enhanced readability".
- FastAPI, "Concurrency and async / await" (https://fastapi.tiangolo.com/async/): "When you declare a path operation function with normal def instead of async def, it is run in an external threadpool that is then awaited, instead of being called directly (as it would block the server)".
- httpx (https://www.python-httpx.org/async/ y https://www.python-httpx.org/quickstart/): `async with httpx.AsyncClient() as client:` y `await client.get(...)`; `HTTPStatusError` "is raised by response.raise_for_status() on responses which are not a 2xx success code"; `response.text`, el contenido decodificado como texto.
- MDN, `async function` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function): "Async functions always return a promise"; "Top-level code, up to and including the first await expression (if there is one), is run synchronously". `Promise.all` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all): "takes an iterable of promises as input and returns a single Promise".
- Node.js, `worker_threads` (https://nodejs.org/api/worker_threads.html): "Workers (threads) are useful for performing CPU-intensive JavaScript operations". "The Node.js Event Loop" (https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick): "a single JavaScript thread is used by default".
- Modelo de datos, "Objects, values and types" (https://docs.python.org/3/reference/datamodel.html): "Every object has an identity, a type and a value"; "numbers, strings and tuples are immutable, while dictionaries and lists are mutable"; tras `a = 1; b = 1`, "a and b may or may not refer to the same object", y `c = []; d = []` son siempre dos listas distintas; un contenedor inmutable que guarda un objeto mutable cambia de valor si ese objeto cambia; "Frozen sets — These represent an immutable set". Expresiones, "Identity comparisons" (https://docs.python.org/3/reference/expressions.html): "`x is y` is true if and only if x and y are the same object", y el `SyntaxWarning` de `is` con un literal.
- `copy` (https://docs.python.org/3/library/copy.html): "Assignment statements in Python do not copy objects"; las definiciones de copia superficial y profunda; `list.copy()` y `dict.copy()` hacen copias superficiales. Tipos incorporados, operaciones de secuencias, nota 2 (https://docs.python.org/3/library/stdtypes.html): con `s * n`, "items in the sequence s are not copied; they are referenced multiple times", con el ejemplo `[[]] * 3` y la comprehension como alternativa.
- `None` (https://docs.python.org/3/library/constants.html): "the sole instance of the NoneType type". PEP 8 (https://peps.python.org/pep-0008/): "Comparisons to singletons like None should always be done with is or is not". Novedades de 3.8 (https://docs.python.org/3/whatsnew/3.8.html): el `SyntaxWarning` "when identity checks (is and is not) are used with certain types of literals".
- MDN: el *spread* de un objeto "creates a shallow copy" (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax); `structuredClone()` "creates a deep clone" (https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone); con dos objetos, `===` da `true` "only if they refer to the same object" (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality).

### 7.5 Traducciones de Sonnet (tres de las cinco piezas): encargo y revisión

- **Encargo.** Tres subagentes `repetidor`, uno por tema: `async-y-event-loop` y `hilos-procesos-y-gil` en paralelo en cuanto estuvieron los dos españoles (y borrado `concurrencia`), e `identidad-copias-mutabilidad` al terminar el suyo, mientras Opus revisaba las dos primeras. Cada encargo llevaba lo mismo que en la 6.3: la definición de "traducir", `decoradores` y `excepciones` como referencia (y `context-managers` o `modulos-y-paquetes`, según el tema), las reglas del patrón de la 4.1 y la 4.7, qué se conserva del inglés antiguo (de `HEAD`, que es `432da4c`: `concurrencia/en.md` para las dos mitades), la regla "no se inventa información" entera y cómo verificar con `python-blocks.py` y `content-es.ts` o `content.ts`, sin compilar en `src/generated/`.
- **Decidido para estos encargos.** Los textos que imprime el código se traducen y los productos no: `"hola"` pasa a `"hello"`; `listo:` y `"catálogo"` (un texto que se imprime, no un producto) pasan a `done:` y `"catalog"`; `"sigo con otra cosa"`, a `"doing something else"`; `" molido"`, a `" ground"`; `descartada:`, a `discarded:`, como en `excepciones`. `"pesos"` no cambia: es la moneda y no se imprime.
- **Revisión de Opus.** Leídos los tres `en.md` enteros frente a su español: misma información, mismos pasos y bloques. Correcciones:
  - `async-y-event-loop` (en): "the coffee query … the cup one" y "the cup does not start until the coffee one finishes" pasan a "the `café` query … the `taza` one": los productos no se traducen (4.7). El título del paso 2, "runs it", pasa a "runs the coroutine", porque "it" parecía el event loop.
  - `hilos-procesos-y-gil` (en): la última frase del paso de proyecto pasa a "When to use `def` and when `async def` is covered in [[endpoints-async-vs-sync]]".
- **Lo que señalaron y se dejó así.** "He" para el mesero de la analogía, porque el español dice "un mesero" (como "she" para la cajera en la 6.3); "5 cafés" en `bad` de `identidad-copias-mutabilidad`; la categoría `threads` del inglés frente a `hilos`, que viene del inglés antiguo. El `summary` inglés de `identidad-copias-mutabilidad` tiene justo 140 caracteres, el máximo. Ninguno encontró errores en el español.
- **Falta.** `dataclasses-y-pydantic` y `proyecto-importar-catalogo`, que esperan la respuesta de Fable (7.4).

### 7.6 Verificación de lo hecho (tres de las cinco piezas), 2026-11-22

**Una línea por pieza** (lista de comprobación de la guía, 14 preguntas):

- `async-y-event-loop`: lista pasada (14 de 14). Fuentes: "7.1 y 7.3 Fuentes".
- `hilos-procesos-y-gil`: lista pasada (14 de 14). Las salidas de los pasos 3 y 4 dependen de la máquina (7.1). Fuentes: las mismas.
- `identidad-copias-mutabilidad`: lista pasada (14 de 14). Fuentes: las mismas.

**Pregunta 14:** ejercicio por ejercicio en "7.1 Pregunta 14" y en "7.3 `identidad-copias-mutabilidad`: cómo se escribió".

**Ejercicios frente a `432da4c`** (`exercises.ts`, con `<tema>=concurrencia` en las mitades): en las tres piezas, cada ejercicio es igual al de su origen salvo `why`, en los dos idiomas. El único PROBLEMA es el "¿Qué imprime?" de `async-y-event-loop`, explicado en "7.1 Pregunta 14": la opción incluye el aviso, que sale por la salida de errores. Los dos "¿Qué imprime?" de `identidad-copias-mutabilidad` coinciden con la ejecución en los dos idiomas. Los conceptos tienen los mismos ids, nombres y alias; cambian de hogar los cuatro de `concurrencia`.

**Bloques.** `python-blocks.py` sobre los seis archivos: "TODO OK", sin ningún bloque de más de 15 líneas. Sin ejecutar, como se espera: los dos pasos de proyecto que importan `httpx` o `fastapi` (sintaxis revisada; `descargar_catalogo` se ejecutó aparte, 7.1). Ningún texto de las tres piezas fuera de los bloques de código menciona Angular, NestJS ni RxJS.

**Comprobaciones del proyecto.** `content.ts`: 48 temas, 163 nodos, 273 enlaces. `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 48 temas, 163 nodos, 273 enlaces → 99 archivos`). Ninguna prueba hubo que adaptarla.

**En el navegador** (servidor de desarrollo del puerto 5173, que no arrancó Opus):

- **Lista de Python, en orden:** … "Entornos y uv", "async/await", "Hilos, procesos y GIL", "Dataclasses y Pydantic", "is, ==, copias", "Rutas y parámetros" …
- **`/es/python/concurrencia`** dice "No se encontró el tema.".
- **Pasos** (pestaña "En código"): `async-y-event-loop`, 5; `hilos-procesos-y-gil`, 5; `identidad-copias-mutabilidad`, 6.
- **Practicar:** respondidos con la opción marcada, los doce elementos de las tres piezas dan "✓ Correcto" y su explicación.
- **Inglés:** `/en/python/hilos-procesos-y-gil` tiene sus cinco pasos ("Step 1." a "Step 5. In the project: …") y las salidas en inglés (`doing something else`, `done: catalog`).
- **Sin errores en la consola.** Captura fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/2aed4461-813b-42d1-b046-f180d23e18c7/tool-results/mcp-Claude_Browser-blob-1795409926189-9wi2h2.jpg`.

**Falta para cerrar la 7.6:** `dataclasses-y-pydantic`, la entrada (`project-entry.ts proyecto-importar-catalogo` y el script ejecutado entero en los dos idiomas) y repetir las cuatro comprobaciones con todo el grupo.

## Resoluciones de Fable 5.2 con el usuario (2026-11-23, durante el grupo 7)

Sesión corta de specs para la pregunta de la 7.4. Cada punto lo eligió el usuario entre opciones; aquí solo se deja dónde quedó escrito. No son decisiones de Opus.

- **7.4 y 7.2, el precio `"25.000"`.** Se conservan la fila `taza,25.000` y las salidas fijadas, y se endurece el modelo: `ProductoImportado` lleva un `@field_validator("precio", mode="before")` que convierte con `int(valor)`. Se descartó cambiar el dato (lo usan tres temas publicados y esconde un error real) y se descartó `Annotated[int, BeforeValidator(int)]`, la forma que recomendaba Opus, porque `Annotated` no se explica hasta los temas de FastAPI y `field_validator` ya es materia de `dataclasses-y-pydantic` (el tema anterior a la reescritura lo usaba sobre `nombre`). Fable lo ejecutó el 2026-11-23 en el entorno de 7.0: `"38000"` da `38000`; `"25.000"` se rechaza con `value_error`; con las dos filas, `descartada: taza` y `productos listos para guardar: 1`. Escrito en `proyecto-tienda.md` ("El validador de `precio`", la fila de `ProductoImportado` y el punto de parada).
- **Dónde se cuenta la sorpresa.** En el tema `dataclasses-y-pydantic`, ejecutada y como malentendido; la entrada usa el modelo ya corregido y enlaza el tema. Escrito en `content-map.md` sección 3 (cuatro puntos) y en las tareas 7.2 y 7.4.
- **Límites que el contenido no debe pasar por alto.** El validador admite lo que admite `int()` (`" 38000 "`, `"38_000"`, `"-5"`) y un `None` lanza `TypeError`, no `ValidationError`. Escrito en "El validador de `precio`".
- **Metodología.** Dos prácticas de la sesión de Opus del 2026-11-22 pasan a `openspec/metodologia-relevo-retomar.md` (versión 0.2): el relevo para el definidor se escribe en cuanto aparece el bloqueo, y un grupo que quedó a medias por un bloqueo lo termina una segunda sesión del implementador.

Siguen sin revisar por Fable las entradas que lista el relevo.

## Grupo 7, segunda sesión de Opus (2026-11-23)

Termina el grupo tras la resolución de Fable. **Antes de empezar:** rama `feature/contenido-claro`, último commit `432da4c` y `git status` exactamente como el relevo. No se repitieron las cuatro comprobaciones al empezar, porque el relevo dice que después de la última solo cambió `openspec/`; al terminar están en verde (7.6, abajo).

### 7.2 `python-blocks.py`: Pydantic y httpx con el entorno de uv (decisión que el relevo dejó a Opus)

- **Qué.** `pydantic` y `httpx` salen de `NO_EJECUTABLE` y pasan a `DEL_ENTORNO`. Al arrancar, el script mira con `importlib.util.find_spec` si el intérprete que lo ejecuta tiene las dos (`ENTORNO`) y lo dice en la primera línea. Si las tiene, un bloque que las importa se ejecuta como cualquier otro. Si no, no se ejecuta (se revisa su sintaxis y dice "falta el entorno de uv"), y en `code:example` tampoco los que le siguen, porque usarían lo que ese bloque define. Se lanza así, explicado en el comentario inicial: `uv run --project scripts/check/entorno python scripts/check/python-blocks.py <archivos>`.
- **Por qué.** Para ejecutar y comparar la salida de los pasos de `dataclasses-y-pydantic` y de las partes de la entrada, sin dependencias nuevas: el entorno existe desde 7.0. El modo aislado (`-I`) no impide usar las librerías del entorno, porque el intérprete de `.venv` las encuentra por su `pyvenv.cfg`, no por variables de entorno.
- **Efecto en el resto del contenido.** Comparado el resultado de los 96 archivos de `content/` (sin los dos `en.md` que se estaban traduciendo) con `python3` y con el entorno: solo cambian los bloques que importan Pydantic o httpx. Pasan a ejecutarse y dan la salida escrita el paso 5 de `async-y-event-loop` y la parte 1 de `proyecto-crear-pedido`, en los dos idiomas. **Para el grupo 8:** el bloque principal de `modelos-y-response-model` (tema antiguo) pasa de "no ejecutable" a "salida DISTINTA", porque importa `EmailStr`, que pide la librería `email-validator`, y el entorno no la tiene. No se tocó: el tema se reescribe en el grupo 8, y añadir `email-validator` al entorno sería una dependencia nueva, que es decisión crítica.
- **Cómo deshacerlo.** Devolver `pydantic` y `httpx` a `NO_EJECUTABLE` y quitar `DEL_ENTORNO`, `ENTORNO` y `sin_entorno`.

### 7.2 `dataclasses-y-pydantic`: cómo se escribió

- **Forma.** Modelo 2 (dos conceptos). Todo el tema usa la misma clase, `ProductoImportado` con `nombre` y `precio`, para que los cuatro puntos de `content-map.md` sección 3 se construyan sobre un solo ejemplo. Pasos: 1. `@dataclass` escribe `__init__`, `__repr__` y `__eq__`; 2. no revisa los tipos (`"25.000"` se guarda como texto y `*` lo repite); 3. la misma clase con `BaseModel`: convierte `"38000"`, `model_dump()` y `model_dump_json()`, y rechaza `"veinte"` con un `ValidationError` (punto 1); 4. la sorpresa, `"25.000"` da 25, ejecutada, con el modo estricto en una frase (punto 2; también malentendido 2); 5. de proyecto: el validador en `scripts/importar_catalogo.py`, con la frase de `mode="before"` y la de qué recibe un validador sin él, y la ejecución con `"38000"` y `"25.000"` (puntos 3 y 4).
- **Decidido por Opus.** La corrección y el paso de proyecto son el mismo paso: el código de la corrección es exactamente el `ProductoImportado` del script, y separarlos repetía el bloque. Quedan cuatro pasos más el de proyecto, dentro de la tabla de la guía; el concepto `dataclass` tiene dos, como el GIL tiene uno en `hilos-procesos-y-gil`.
- **`@classmethod`.** La frase dice lo que dice la documentación de Pydantic (`@field_validator` se aplica sobre un método de clase) y qué es un método de clase. Ejecutado: con Pydantic 2.14.4, el validador funciona también sin `@classmethod`, así que el tema no dice que sea obligatorio.
- **Paso de proyecto, para que Fable lo revise.** Dice quién lo usa (`validar_filas`, del script del catálogo) y termina enlazando `[[proyecto-importar-catalogo]]`: un tema que enlaza a la entrada de proyecto que lo reúne, cosa que ningún tema anterior hacía.
- **`bad` y `good`.** El mismo modelo con `.dict()` (Pydantic v1) y con `model_dump()` (v2). La nota de `bad` dice lo que avisa Pydantic al ejecutarlo (`PydanticDeprecatedSince20`, el método se quitará en 3.0) y nombra `@validator`; la de `good` presenta `model_dump_json()`, `.to_json()` y `dict(modelo)`, que usan las opciones del ejercicio 1.
- **Del contenido antiguo.** Se conserva, confirmado: lo que genera `@dataclass` y que no valida; que Pydantic valida y convierte; que FastAPI se basa en Pydantic; `.dict()` y `@validator` de v1 frente a `model_dump()` y `@field_validator`; la comparación con Zod (`parse`, `z.infer`); la analogía del formulario y el funcionario; el malentendido de `"30"` a 30, que pasa a ser el de `"25.000"`; y "dataclasses para lo interno, Pydantic en la frontera", ahora razonado en el paso 3. No se conserva: `ItemCarrito` (no es de la tienda; ver el ejercicio 2); `field(default_factory=list)` y su malentendido (no hacen falta para los cuatro puntos y alargaban); `EmailStr` y `email-validator` (no instalado ni explicado; vive en `modelos-y-response-model`); `Field(min_length=…, ge=…)`; `ConfigDict(from_attributes=True)` y `orm_mode` (sin explicar; son de los temas de FastAPI y del ORM); JSON Schema; `model_validate`; y las dataclasses de Pydantic del `why` antiguo.
- **Pregunta 14, ejercicio por ejercicio** (los dos idiomas).
  1. "¿Cómo conviertes un modelo a dict?" (`.model_dump()`): paso 3 (`model_dump()` y `model_dump_json()`), nota de `bad` (el método `.dict()`, obsoleto) y nota de `good` (`model_dump_json()`, no `.to_json()`; `dict(modelo)` no convierte los modelos que lleve dentro). Ejecutado: el modelo no tiene `to_json`. Sin cambios en el ejercicio salvo `why`.
  2. **Enunciado reescrito**, como permite `content-map.md` sección 7: `ItemCarrito(producto_id="abc")` pasa a `ProductoImportado(nombre="taza", precio="abc")`, y la tercera opción cambia el mismo nombre (`producto_id` por `precio`). Ningún tema presenta `ItemCarrito` ni `producto_id` como campo de una dataclass; `ProductoImportado`, `nombre` y `precio` los presenta una frase del paso 1, añadida después de que la ayuda de `exercises.ts` los marcara como "solo dentro del código" en inglés. Opciones: `ValidationError` (paso 3), `TypeError` (paso 2: no protesta; malentendido 3), "Se crea sin error" (paso 2) y "Convierte a int" (paso 3, lo hace Pydantic). Ejecutado: la dataclass se crea con `precio='abc'`. `answer` sigue en 2.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 7.4 `proyecto-importar-catalogo`: cómo se escribió

- **Forma.** Como la 4.6: `meta.yaml` con orden 17, grupo `lenguaje`, `kind: project` y los seis `covers` en el orden de `content-map.md` sección 3; `context` de cuatro frases, sin código. Seis partes: 1. los `import`, `URL_CATALOGO` y `descargar_catalogo` (15 líneas); 2. `leer_catalogo` (4); 3. `ProductoImportado` (9); 4. `validar_filas` (11); 5. el bloque `__main__` (6); 6. ejecutarlo (bloque `bash`, 4). Notas de una o dos frases.
- **El código.** Nombres, orden y piezas de "Versión final de `scripts/importar_catalogo.py`" y de "El validador de `precio`" de `proyecto-tienda.md`. `descargar_catalogo`, `leer_catalogo` y el modelo son idénticos, comentarios incluidos, a los de `async-y-event-loop`, `context-managers` y `dataclasses-y-pydantic`. **Decidido por Opus:** `validar_filas` crea el modelo con `ProductoImportado(nombre=fila["nombre"], precio=fila["precio"])` y no con `**fila`, para no depender de recordar el reparto de argumentos de `funciones-y-parametros` y para que una columna de más en el archivo no llegue al modelo. Atrapa `ValidationError` por su nombre, que es lo que enseña el tema (ejecutado: hereda de `ValueError`).
- **Frases que pide la tarea.** "Es la última versión del script que fuiste viendo por piezas en…", en la nota de la parte 5; la dirección de ejemplo y el dominio `.example`, en la nota de la parte 1. La sorpresa de `"25.000"` no se repite: la nota de la parte 3 dice qué descarta el validador y envía al tema.
- **Decidido por Opus, para que Fable lo revise: el comando de la parte 6 es `uv run python scripts/importar_catalogo.py`.** El detalle fijado el 2026-11-17 (`python3 scripts/importar_catalogo.py`) es el de las versiones sin librerías externas. La versión final importa httpx y Pydantic, que solo están en el entorno del proyecto, y `python3` sin activar el entorno daría `ModuleNotFoundError`. `entornos-y-dependencias` (paso 5) ya muestra este mismo comando con `uv run`, y la nota lo enlaza, aunque ese tema no está en `covers` (`content-map.md` lo deja fuera de las entradas; aquí solo se enlaza). Cómo deshacerlo: volver a `python3` y decir en la nota que el entorno está activado.
- **La parte 6 es la parte que se ejecuta a mano** (excepción de la guía): empieza por `# en la terminal, en la carpeta tienda-api/` (en inglés, `# in the terminal, in the tienda-api/ folder`).
- **Cómo se ejecutó.** Un script del scratchpad (`runner/run_entry.py`) saca los bloques de Python del recorrido del propio `es.md` o `en.md`, monta con ellos `tienda-api/scripts/importar_catalogo.py`, sirve `catalogo.csv` (`nombre,precio`, `café,38000`, `taza,25.000`) con `python -m http.server` en `127.0.0.1`, desde otra carpeta, cambia solo la línea de `URL_CATALOGO` y ejecuta el script desde `tienda-api/` con el Python del entorno de 7.0. Español: `descartada: taza` y `productos listos para guardar: 1`, nada en la salida de errores y el archivo descargado igual al servido. Inglés: `discarded: taza` y `products ready to save: 1`. Además, `validar_filas` devuelve `[ProductoImportado(nombre='café', precio=38000)]` y deja `filas` igual que una copia profunda hecha antes.
- **Cómo deshacerlo.** Borrar `content/python/proyecto-importar-catalogo/`.

### 7.2 y 7.4 Fuentes (consultadas el 2026-11-23)

La documentación de Python que se sirve hoy en https://docs.python.org/3/ es la de 3.15.2; lo que se cita se ejecutó también con 3.14.7.

- **Ejecutado** en el entorno de 7.0 (CPython 3.14.7, Pydantic 2.14.4, httpx 0.28.1): todos los bloques de las dos piezas en los dos idiomas, `bad` y `good`, y el script entero de la entrada (arriba). Además: la dataclass con `precio="abc"` (se crea) y sin `precio` (`TypeError: ProductoImportado.__init__() missing 1 required positional argument: 'precio'`); `model_dump()`, `model_dump_json()` y `dict(modelo)`; que el modelo no tiene `to_json`; `"veinte"`, `"25.5"`, `"25,000"` y `"25.001"` rechazados (`int_parsing`) y `"25.0"` a 25; con `Field(strict=True)`, `"38000"` y `"25.000"` rechazados (`int_type`); un validador sin `mode` recibe `25`, y con `mode="before"`, `'25.000'`; con el validador, `" 38000 "` y `"38_000"` dan 38000, `"-5"` da -5 y `None` lanza `TypeError`; los avisos de `.dict()` y de `@validator` (`PydanticDeprecatedSince20 … Deprecated in Pydantic V2.0 to be removed in V3.0`); la firma de `field_validator` (`mode … = 'after'`); que `ValidationError` hereda de `ValueError`; y que `csv.DictReader` pone `None` en el precio de una fila `café` sin coma.
- Python, `dataclasses` (https://docs.python.org/3/library/dataclasses.html): "automatically adding generated special methods such as `__init__()` and `__repr__()`"; "A field is defined as a class variable that has a type annotation. With two exceptions described below, nothing in `@dataclass` examines the type specified in the variable annotation"; `eq`, "an `__eq__()` method will be generated. This method compares the class by comparing each field in order".
- Python, funciones incorporadas, `classmethod` (https://docs.python.org/3/library/functions.html#classmethod): "A class method receives the class as an implicit first argument, just like an instance method receives the instance".
- Python, `csv` (https://docs.python.org/3/library/csv.html): "Each row read from the csv file is returned as a list of strings. No automatic data type conversion is performed"; en `DictReader`, "If a non-blank row has fewer fields than fieldnames, the missing values are filled-in with the value of restval (which defaults to None)".
- Pydantic, "Validators" (https://pydantic.dev/docs/validation/latest/concepts/validators/): los validadores se definen "using the `@field_validator` decorator, applied on a class method"; los *after* "run after Pydantic's internal validation"; los *before* "run before Pydantic's internal parsing and validation (e.g. coercion of a str to an int)" y "The value returned from this callable is then validated against the provided type annotation by Pydantic"; "ValueError: this is the most common exception raised inside validators".
- Pydantic, "Conversion Table" (https://pydantic.dev/docs/validation/latest/concepts/conversion_table/): `int` desde `str`, "Must be a valid integer, e.g. 123. Leading and trailing whitespace, underscores and a zero fractional part (e.g. 1.0) are allowed".
- Pydantic, "Strict Mode" (https://pydantic.dev/docs/validation/latest/concepts/strict_mode/): "By default, Pydantic will attempt to coerce values to the desired type when possible. For example, you can pass the string '123' as the input for the int number type"; en modo estricto, "Most of the time, strict mode will only allow instances of the type to be provided", y el ejemplo rechaza `'123'` para un `int`.
- Pydantic, "Serialization" (https://pydantic.dev/docs/validation/latest/concepts/serialization/): con `model_dump()`, los modelos "will be (recursively) converted to dictionaries"; `model_dump_json()` serializa "directly to a JSON-encoded string"; y "calling `dict()` on a model can be used to construct a dictionary of the model", con el ejemplo en que un submodelo queda como modelo.
- Pydantic, "Migration Guide" (https://pydantic.dev/docs/validation/latest/get-started/migration/): "all non-deprecated BaseModel methods now have names matching either the format `model_.*` or `__.*pydantic.*__`"; los métodos antiguos se conservan, "but calling them will emit DeprecationWarnings"; `dict()` pasa a `model_dump()` y `json()` a `model_dump_json()`; "`@validator` has been deprecated, and should be replaced with `@field_validator`".
- FastAPI, "Features" (https://fastapi.tiangolo.com/features/): "FastAPI is fully compatible with (and based on) Pydantic" y "FastAPI is based on Pydantic for all the data handling".
- Zod, "Basic usage" (https://zod.dev/basics): "use `.parse` to validate an input"; "When validation fails, the `.parse()` method will throw a ZodError"; el ejemplo en que `xp: "100"` con `z.number()` da "expected number, received string"; `z.infer` extrae el tipo del esquema. "Defining schemas" (https://zod.dev/api#coercion): "To coerce input data to the appropriate type, use `z.coerce` instead", con `z.coerce.number(); // Number(input)`.
- TypeScript: la fuente de 5.1 ("Type annotations never change the runtime behavior of your program").
- RFC 2606, sección 2 (https://www.rfc-editor.org/rfc/rfc2606.html): "`.example` is recommended for use in documentation or as examples".
- httpx, `asyncio.run`, `with` y `async with`: las fuentes de 7.1 y de la 6.1.

### 7.5 Traducciones de Sonnet (las dos piezas que faltaban): encargo y revisión

- **Encargo.** Dos subagentes `repetidor` en paralelo, al terminar los dos españoles. Cada encargo llevaba lo mismo que en la 6.3 y la primera parte de la 7.5, más los textos fijados: para el tema, `title`, `short`, `concepts` y el ejercicio 1 del inglés antiguo (de `HEAD`) y el ejercicio 2 con el enunciado nuevo y la opción `It's created without error with precio = "abc"`; para la entrada, el título y el corto de `content-map.md` sección 3, `discarded:` y `products ready to save:`, `(continued)` y `(end of the file)`, y los comentarios de las piezas ya traducidas. Los dos comentarios del validador, que salen en las dos piezas, se fijaron en el encargo para que coincidieran. Verificación: `python-blocks.py` con el entorno de uv y `content-es.ts`.
- **Revisión de Opus.** Leídos los dos `en.md` enteros frente a su español: misma información, mismas partes, pasos y bloques. Correcciones: en la entrada, "the script that you were seeing in pieces" pasa a "the script you saw piece by piece", y "rejects the taza" a "rejects the `taza` row". En el tema, "each `nombre: tipo` line" se leía como el campo `nombre`; se cambió en los dos idiomas (abajo).
- **Cambios en los dos idiomas después de traducir.** La frase del paso 1 que presenta `ProductoImportado`, `nombre` y `precio` (en lugar de "cada línea `nombre: tipo`"), y en la nota de `bad`, "el método `.dict()`" en lugar de "`dict`" (pregunta 14).
- **Lo que señalaron y se dejó así.** "he" para el funcionario de la analogía, porque el español dice "el funcionario" (como "she" para la cajera en la 6.3); "veinte" sin traducir, porque es el dato del código; el resumen inglés del tema, acortado por el subagente para no pasar de 140 caracteres sin quitar información; "rejects" para el precio y "discards" para la fila. Ninguno encontró errores en el español.

### 7.6 Verificación del grupo (completa), 2026-11-23

**Una línea por pieza** (lista de comprobación de la guía, 14 preguntas):

- `async-y-event-loop`, `hilos-procesos-y-gil` e `identidad-copias-mutabilidad`: verificadas el 2026-11-22 (arriba); no se tocaron en esta sesión.
- `dataclasses-y-pydantic`: lista pasada (14 de 14). Fuentes: "7.2 y 7.4 Fuentes".
- `proyecto-importar-catalogo`: cumple la sección "Entradas de proyecto" de la guía: `context` de 4 frases, 6 partes, bloques de 25 líneas como máximo (el mayor, 15), notas de 1 a 2 frases y los seis temas de `covers` enlazados en los dos idiomas; la última parte es la que se ejecuta a mano; reglas 2, 3 y 4 aplicadas. El comando de la parte 6, para que Fable lo revise (7.4). Fuentes: las mismas.

**Pregunta 14:** ejercicio por ejercicio en "7.1 Pregunta 14", en "7.3 `identidad-copias-mutabilidad`: cómo se escribió" y en "7.2 `dataclasses-y-pydantic`: cómo se escribió".

**Ejercicios frente a `432da4c`** (`exercises.ts` sobre las cuatro piezas con ejercicios, con `<tema>=concurrencia` en las dos mitades): cada ejercicio es igual al de su origen salvo `why`, en los dos idiomas, y el enunciado reescrito del ejercicio 2 de `dataclasses-y-pydantic` (cambia `text` y `options`, ni `answer` ni `prompt` ni el número de opciones). El único PROBLEMA es el ya explicado en "7.1 Pregunta 14" (`async-y-event-loop`, el aviso va por la salida de errores). Los conceptos tienen los mismos ids, nombres y alias en los dos idiomas que en `HEAD`.

**Bloques.** `python-blocks.py` con el entorno de uv sobre los diez archivos del grupo: "TODO OK", ningún bloque de más de 15 líneas (25 en el recorrido). Sin ejecutar, como se espera: en `hilos-procesos-y-gil`, el archivo de ejemplo del paso 4 (ejecutado con su bloque `bash`) y el paso 5 (importa `fastapi`); en la entrada, las partes 3 y 5 (usan nombres de otras partes; el script entero se ejecutó aparte) y el comando `uv` de la parte 6. El paso de proyecto de `async-y-event-loop` ahora se ejecuta, con su salida. Ningún texto de las dos piezas nuevas fuera de los bloques de código menciona Angular, NestJS ni RxJS.

**Entrada.** `project-entry.ts proyecto-importar-catalogo`: en los dos idiomas, `kind: project`, sin `freq` ni ejercicios, las secciones `context` y `walkthrough` y los seis temas en el orden declarado, todos de Python; el nodo es un tema de Python con orden 17 y grupo `lenguaje`; el anterior es `identidad-copias-mutabilidad` y el siguiente, `rutas-y-parametros`. "TODO OK".

**Comprobaciones del proyecto.** `content.ts`: 49 temas, 164 nodos, 284 enlaces. `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 49 temas, 164 nodos, 284 enlaces → 101 archivos en src/generated/`). Ninguna prueba hubo que adaptarla.

**En el navegador** (servidor de desarrollo arrancado por Opus con la vista previa; el 5173 estaba ocupado y usó el 5174; parado al terminar):

- **Lista de Python, en orden:** … "async/await", "Hilos, procesos y GIL", "Dataclasses y Pydantic", "is, ==, copias", "Proyecto: importar catálogo", "Rutas y parámetros" …
- **`dataclasses-y-pydantic`:** pestañas Entender, En código, Practicar y En la entrevista; en "En código", los cinco pasos (el último, "Paso 5. En el proyecto: …") y nueve bloques (los siete del paso a paso, `bad` y `good`). En Practicar, los dos ejercicios respondidos con la opción marcada dan "✓ Correcto" y su explicación. En inglés, "Step 1." a "Step 5. In the project: …".
- **`proyecto-importar-catalogo`, en los dos idiomas:** sin pestañas, con las seis partes y seis bloques; en inglés, la salida `products ready to save: 1`, y los botones de anterior y siguiente llevan a "is, ==, copies" y "Routes and parameters".
- **Sin errores en la consola.** Captura fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/59809d59-2e1d-4f33-9ac2-317b58d07fa8/tool-results/mcp-Claude_Browser-blob-1795493759820-wxkhqs.jpg`.

## Grupo 8. FastAPI: rutas, modelos y errores

**Antes de empezar** (2026-11-23): rama `feature/contenido-claro`, último commit `25ccf4a`, `git status` vacío. `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y 14 avisos; `build` con 49 temas, 164 nodos y 284 enlaces. Igual que al cerrar el grupo 7.

### 8.2 `modelos-y-response-model`: detenida, pregunta para Fable 5.2

- **Qué pasó.** Es el aviso que dejó el relevo. El tema antiguo declara `email: EmailStr` en `ClienteBase`. Ejecutado el 2026-11-23 en el entorno de 7.0 (Pydantic 2.14.4), solo con definir un modelo con ese campo: ``ImportError: email-validator is not installed, run `pip install 'pydantic[email]'` ``. Ni la tienda ni el entorno de verificación tienen esa librería.
- **Por qué es crítica, en los dos sentidos.** Conservar `EmailStr` añade una dependencia a la tienda y al entorno (criterio 3). Declarar el email como `str` cambia lo que el usuario estudia (criterio 1). El relevo pedía no resolverlo.
- **Lo que también choca con `proyecto-tienda.md`, encontrado al leer el tema antiguo.** Sus endpoints son `POST /clientes` y `GET /clientes/{cliente_id}`; la tabla de rutas solo tiene `GET /v1/clientes/me` y `PATCH /v1/clientes/{id}`, y ninguna ruta para registrar un cliente. Sus modelos `ClienteBase` y `ClienteCrear` no están en la lista de modelos de entrada y salida (`PedidoCrear`, `LineaCrear`, `PedidoPublico`, `ProductoPublico`, `ClientePublico`). `Cliente` tiene `id`, `nombre`, `email` y `password_hash`.
- **Qué depende de la respuesta.** La reescritura del tema, su traducción y su parte de la verificación del grupo (también la coherencia de `proyecto-crear-pedido` con este tema). No dependen: `rutas-y-parametros`, `errores-y-httpexception` y `endpoints-async-vs-sync`, que siguen en esta sesión.
- **Pregunta y datos en el relevo** (`openspec/handoff-prompt.md`), escrito para Fable en cuanto apareció el bloqueo.

### 8.1 y 8.3: lo que espera a Fable

Encontrado al leer los cuatro temas antiguos antes de escribir, para dejar todas las preguntas juntas. Las dos son del mismo tipo que la de la 8.2: el tema antiguo usa algo que `proyecto-tienda.md` no tiene, y ese archivo dice que es pregunta para Fable 5.2.

- **8.1 `rutas-y-parametros`: el orden de las rutas.** El tema antiguo lo cuenta en `problem`, `bad`, `good` y un malentendido, con `/productos/destacados` y `/productos/{producto_id}`. La documentación de FastAPI lo cuenta con `/users/me` y `/users/{user_id}` (fuente abajo). La tabla de rutas de la tienda no tiene ninguna pareja con el mismo método en que un tramo fijo compita con un parámetro: `GET /v1/clientes/me` y `PATCH /v1/clientes/{id}` no compiten, porque el enrutador de Starlette trata la coincidencia de dirección con otro método como parcial y sigue buscando una completa. **Qué espera:** `problem`, `bad`, `good` y ese malentendido. **Qué se escribe ya:** el resto del tema, con las rutas de la tabla.
- **8.3 `errores-y-httpexception`: el error de negocio del manejador.** El concepto `exception-handler` se explicaba con `StockInsuficiente` traducida a 409. "Reglas de negocio" de la tienda solo tiene el descuento. La idea del stock aparece en `errores-problem-details` (REST) y en un ejercicio de `estructura-del-proyecto`, los dos sin reescribir; `proyecto-crear-pedido` no comprueba el stock. **Qué espera:** el paso del manejador y lo que habla de él (entrevista, malentendidos). **Qué se escribe ya:** la parte de `HTTPException`.
- **Fuentes de los datos de la pregunta** (consultadas el 2026-11-23). FastAPI, "Path Parameters" (https://fastapi.tiangolo.com/tutorial/path-params/, versión 0.165.0), apartado "Order matters": "Because path operations are evaluated in order, you need to make sure that the path for `/users/me` is declared before the one for `/users/{user_id}`"; si no, `/users/{user_id}` "would match also for `/users/me`, 'thinking' that it's receiving a parameter `user_id` with a value of `"me"`". Starlette, `starlette/routing.py` (https://raw.githubusercontent.com/encode/starlette/master/starlette/routing.py): `Route.matches` devuelve `Match.PARTIAL` si la dirección coincide y el método no (`if self.methods and scope["method"] not in self.methods`); `Router.app` atiende la primera `Match.FULL` y solo usa la parcial si no hay ninguna completa ("We use this in particular to deal with '405 Method Not Allowed'").
- **Orden de trabajo, decidido por Opus.** Primero `endpoints-async-vs-sync`, que no espera nada; después lo que no espera de `rutas-y-parametros` y de `errores-y-httpexception`. Si la resolución de Fable llega a `decisiones.md` durante la sesión, se aplica en ella. Cómo deshacerlo: no aplica, es orden de trabajo.

### 8.4 `python-blocks.py`: AnyIO, con Pydantic y httpx

- **Qué.** `anyio` entra en `DEL_ENTORNO` y en la comprobación `ENTORNO`, y el comentario inicial y la primera línea de la salida lo nombran. Un bloque que importa `anyio` se ejecuta con el intérprete del entorno de uv, como los de Pydantic y httpx.
- **Por qué.** El paso 2 de `endpoints-async-vs-sync` ejecuta `anyio.to_thread.run_sync`, que es lo que usa FastAPI para su threadpool. AnyIO ya está en el entorno sin añadir nada: llega con httpx (AnyIO 4.16.0 en `uv.lock`). No es una dependencia nueva de la tienda: FastAPI declara `anyio>=4.1.0` en su `pyproject.toml` y Starlette, `anyio>=4.0.0,<5` (fuentes abajo).
- **Cómo deshacerlo.** Quitar `anyio` de las dos líneas y del comentario.

### 8.4 `endpoints-async-vs-sync`: cómo se escribió

- **Forma.** Modelo 4 (mecanismo de un framework: quién ejecuta qué y cuándo). Pasos: 1. el mismo endpoint con `async def` y con `def`; 2. lo que hace FastAPI con cada uno, en una versión reducida y ejecutable de `run_endpoint_function` (`inspect.iscoroutinefunction` y `anyio.to_thread.run_sync`), que imprime el hilo de cada uno (`MainThread` y `AnyIO worker thread`); 3. dos peticiones a un `def` que espera con `time.sleep(1)`: 1 s; 4. la misma espera en un `async def`: 2 s, y con `await asyncio.sleep(1)`: 1 s; 5. de proyecto: `GET /v1/pedidos` de `inyeccion-con-depends` con `def`, porque la `Session` de SQLModel es síncrona, y la regla de la documentación de FastAPI para elegir.
- **Decidido por Opus: los pasos 2 a 4 simulan a FastAPI con AnyIO.** FastAPI no se puede ejecutar en el entorno, y lo que el tema explica es justo lo que hace por dentro. La función `atender` es la rama de `run_endpoint_function` (fuente abajo) sin el resto de FastAPI, y el texto la presenta como "una versión reducida". Así las salidas del paso 3 y del paso 4 son reales, no supuestas. `run_sync` se presenta enlazando `asyncio.to_thread()` de `hilos-procesos-y-gil`, que el lector ya vio. **Para que Fable lo revise:** el tema nombra AnyIO, una librería que ningún tema anterior presenta.
- **Paso de proyecto.** El endpoint de `inyeccion-con-depends` (paso 5), sin cambios en el código, para no inventar uno. Ningún endpoint de la tienda usa `async def`; el tema no lo afirma, solo dice por qué los que usan la sesión van con `def`. La frase sobre `get_session` (también va a un hilo) sale de la documentación de FastAPI sobre las dependencias.
- **Del contenido antiguo.** Se conserva, confirmado: la regla de la documentación (y "si no sabes, `def`"), el threadpool, que lo malo es bloquear dentro de `async def`, que `async` no siempre es más rápido, el límite de 40 hilos de AnyIO y el puente con Node. No se conserva: `AsyncSessionDep` y `GET /productos/{producto_id}` con `await session.get` (la tienda no tiene sesión asíncrona; `AsyncSession` queda en prosa); `GET /tasa-cambio` con `requests` y `GET /reporte` (rutas que no están en la tienda); `psycopg2_buscar` en `bad` y `good` (pasan a ser el endpoint de la tienda con `async def` y con `def`); el malentendido del cálculo pesado (lo cuenta `hilos-procesos-y-gil`, y aquí habría que explicar cómo el GIL afecta al event loop, que no se confirmó); y la frase del cálculo pesado "a una cola" de la entrevista.
- **El tercer malentendido** ("la siguiente espera a que se libere un hilo") se ejecutó: con el límite en un hilo, dos `run_sync(time.sleep, 1)` a la vez tardan 2 s.
- **Pregunta 14, ejercicio por ejercicio** (los dos idiomas; un solo ejercicio de clasificación con cinco items). Los nombres de los items se presentan en el texto del paso 5: `httpx.AsyncClient` "para consultar a un proveedor", `requests` ("según su documentación no ofrece ninguna forma de esperar sin bloquear"), la `Session` de SQLModel, que es "síncrona" (dicho qué es), `AsyncSession` con `asyncpg` (dicho qué es cada uno) y "si no sabes cuál es, `def`". Las dos categorías, en la definición y en los pasos 1 a 4. Solo cambia cada `why`. `exercises.ts`: los cinco items iguales a `HEAD` salvo `why`; los conceptos, iguales.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema. Lo de `python-blocks.py`, arriba.

### 8.4 Fuentes de `endpoints-async-vs-sync` (consultadas el 2026-11-23)

- **Ejecutado** en el entorno de 7.0 (CPython 3.14.7, AnyIO 4.16.0): los bloques de los pasos 2 a 4 en los dos idiomas, con la salida escrita; `anyio.to_thread.current_default_thread_limiter().total_tokens` da 40; y con el límite en 1, dos esperas de 1 s en hilos tardan 2 s.
- FastAPI, "Concurrency and async / await" (https://fastapi.tiangolo.com/async/, versión 0.165.0): "If you are using third party libraries that tell you to call them with `await` … declare your path operation functions with `async def`"; con una librería que "doesn't have support for using `await`, (this is currently the case for most database libraries), then declare your path operation functions as normally, with just `def`"; "If you just don't know, use normal `def`"; "You can mix `def` and `async def`"; una función `def` "is run in an external threadpool that is then awaited, instead of being called directly (as it would block the server)"; "The same applies for dependencies. If a dependency is a standard `def` function instead of `async def`, it is run in the external threadpool".
- FastAPI, `fastapi/routing.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/routing.py): `run_endpoint_function` hace `return await dependant.call(**values)` si `is_coroutine` y, si no, `return await run_in_threadpool(...)`. `fastapi/dependencies/models.py`: `_is_coroutine_callable` usa `inspect.iscoroutinefunction`.
- Starlette, `starlette/concurrency.py` (https://raw.githubusercontent.com/encode/starlette/master/starlette/concurrency.py): `run_in_threadpool` hace `return await anyio.to_thread.run_sync(func)`, sin limitador propio, así que usa el de AnyIO por defecto.
- FastAPI, `pyproject.toml` (https://raw.githubusercontent.com/fastapi/fastapi/master/pyproject.toml): `dependencies` incluye `"anyio>=4.1.0"`. Starlette, `pyproject.toml`: `"anyio>=4.0.0,<5"`.
- AnyIO, "Working with threads" (https://anyio.readthedocs.io/en/stable/threads.html, versión 4.16.0): blocking operations "would normally block the asynchronous event loop … The solution is to run such code in worker threads"; `to_thread.run_sync(time.sleep, 5)`; "The default AnyIO worker thread limiter has a value of 40, meaning that any calls to `to_thread.run_sync()` without an explicit limiter argument will cause a maximum of 40 threads to be spawned".
- Requests, "Advanced Usage", "Blocking Or Non-Blocking?" (https://requests.readthedocs.io/en/latest/user/advanced/, versión 2.34.2): "Requests does not provide any kind of non-blocking IO".
- SQLAlchemy, "Asynchronous I/O (asyncio)" (https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html): `create_async_engine("postgresql+asyncpg://…")`, `AsyncSession(engine)` y `result = await session.execute(stmt)`.
- asyncpg (https://magicstack.github.io/asyncpg/current/): "a database interface library designed specifically for PostgreSQL and Python/asyncio".
- SQLModel (https://sqlmodel.tiangolo.com/): "powered by Pydantic and SQLAlchemy". La `Session` síncrona con `def`: "Session with FastAPI Dependency", fuente de la 4.5.
- Node.js, "Don't Block the Event Loop (or the Worker Pool)" (https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop): "Node.js runs JavaScript code in the Event Loop (initialization and callbacks), and offers a Worker Pool to handle expensive tasks like file I/O"; "While a thread is blocked working on behalf of one client, it cannot handle requests from any other clients".
- Python: `inspect.iscoroutinefunction` y `threading.current_thread()`, ejecutados; el nombre del hilo principal es la salida real.
- La respuesta `{"id":42}` del paso 1, sin espacios: FastAPI, "Path Parameters" (`{"item_id":3}`), y la fuente de Starlette de la 4.5 (`separators=(",", ":")`).

### 8.5 Traducción de `endpoints-async-vs-sync`: encargo y revisión

- **Encargo.** Un subagente `repetidor`, lanzado en cuanto estuvo el español, mientras Opus seguía con `rutas-y-parametros`. Llevaba lo mismo que en la 6.3 y la 7.5: la definición de "traducir", la regla "no se inventa información" entera, `decoradores`, `hilos-procesos-y-gil`, `async-y-event-loop` e `inyeccion-con-depends` como referencias, las reglas del patrón de la 4.1 y la 4.7, qué se conserva del inglés antiguo (de `HEAD`, `25ccf4a`: `title`, `short`, `concepts` y, del ejercicio, `prompt`, `categories` y el `text` y la `category` de cada item) y cómo verificar con `python-blocks.py` en el entorno de uv y `content.ts`. Fijado en el encargo: `"listo"` pasa a `"done"`; los nombres de hilo no se traducen.
- **Revisión de Opus.** Leído el `en.md` entero frente al español: misma información, mismos pasos y bloques. Correcciones: "Two ideas will help you remember this" pasa a "It helps to recall two ideas"; la segunda frase de la definición, reordenada ("It runs an `async def` endpoint on the event loop, which works when…"); "the event loop stays stopped" pasa a "is stuck" (texto y comentario de `bad`); el resumen, "Choose by how the code inside waits"; y en el paso 5, "go with `def`" pasa a "are `def`" en el título y a "declare it with" en el texto.
- **Lo que señaló y se dejó así.** "he" para el mesero de la analogía, como en la 7.5. No encontró errores en el español.
- **Verificación.** `python-blocks.py` en el entorno sobre `en.md`: "TODO OK". `content.ts`: 49 temas, 164 nodos, 286 enlaces, paridad en verde.

### 8.1 `python-blocks.py`: respuestas HTTP después de un paso de FastAPI

- **Qué.** En `code:example`, si un paso anterior no se ejecutó por importar FastAPI (u otro paquete de `NO_EJECUTABLE`), un bloque que falla por `NameError` se da como "no ejecutable" aunque lleve salida escrita. Antes eso solo valía para los bloques sin salida.
- **Por qué.** Los pasos 2 a 4 de `rutas-y-parametros` usan el `app` del paso 1, como en el Modelo 4, y debajo llevan la respuesta HTTP (`# GET /v1/productos/42` y `# {"id":42}`), que no es una salida de Python y no se puede comparar. Repetir `from fastapi import FastAPI` y `app = FastAPI()` en cada paso alargaba los bloques sin enseñar nada. Fuera de `code:example` no cambia nada, y un bloque que termina en otro error, o que sí se ejecuta, se sigue comparando.
- **Cómo deshacerlo.** Quitar `framework` y volver a la condición `not exp`.

### 8.1 `rutas-y-parametros`: cómo se escribió (sin lo que espera a Fable)

- **Forma.** Modelo 4. Pasos: 1. una path operation (`@app.get` es un decorador con argumentos, enlazado); 2. parámetro de ruta, con el 422 de `int_parsing` en el texto; 3. parámetro de consulta, con su valor por defecto y la frase de `Header()`; 4. el cuerpo, con un `PedidoCrear` corto (sin las reglas de la tienda, enlazando la entrada) y `status_code=201`, y las tres reglas de la documentación para saber de dónde sale cada parámetro; 5. `Annotated` y `Path(gt=0)`, con `Query()` en una frase y el 422 de `greater_than`; 6. de proyecto: `app/productos/router.py` con `GET /v1/productos` (los nombres fijados en `funciones-y-parametros`) y `GET /v1/productos/{id}` con `Path(gt=0)` y `repository.buscar`, como `cache-http`, sin el caso 404.
- **Sin `bad` ni `good` hasta que responda Fable** (pregunta 2 del relevo): las dos secciones antiguas eran el orden de las rutas. Son opcionales en el modelo de contenido, así que el tema compila sin ellas; mientras tanto no se ve la pestaña con el ejemplo riesgoso. Tampoco el malentendido del orden ni su frase de la entrevista. El `problem` nuevo no trata del orden (qué pasaría sin el mecanismo), así que no depende de la respuesta.
- **Las respuestas HTTP** se escriben como en `inyeccion-con-depends` (petición y cuerpo en comentarios). Los errores 422 van en el texto, con el tipo y el mensaje reales (ejecutados con Pydantic, abajo), y no como un cuerpo recortado.
- **Del contenido antiguo.** Se conserva, confirmado: la definición (método + ruta + función), las tres reglas de dónde sale cada parámetro, `Annotated` con `Path` y `Query`, el 422, la analogía de la dirección de entrega (ahora con lo que es cada cosa), el puente con Express y los malentendidos del parámetro obligatorio y de la conversión del texto. No se conserva: `ProductoCrear`, `POST /productos`, `/productos/destacados` y `categoria` (no son de la tienda); `Query(ge=1, le=100)` en `limite` (cambiaría el `GET /v1/productos` fijado en `proyecto-tienda.md`; `Query()` queda en una frase); `async def` en los ejemplos (lo explica `endpoints-async-vs-sync`, y la tienda usa `def`); `?activo=true` (no es de la tienda); y el 307 de la barra final, que no se confirmó.
- **Corrección propia antes de traducir.** El puente decía "en FastAPI no hay un objeto petición del que leer", y sí lo hay (`Request`, que usa `cache-http`). Ahora dice "no lees los datos de un objeto petición", en los dos idiomas.
- **Pregunta 14, ejercicio por ejercicio** (los dos idiomas):
  1. "¿De dónde sale…?" (respuesta: la query string). **Enunciado reescrito**, como permite `content-map.md` sección 7: `/productos/{producto_id}` pasa a `/v1/productos/{id}`, `f` a `obtener_producto`, `categoria: str` a `pagina: int`, y `datos: ProductoCrear` a `pedido: PedidoCrear`. Ningún tema presenta `ProductoCrear` ni `categoria` (la tienda no tiene esos nombres). **Para que Fable lo revise:** el parámetro del que se pregunta cambia también de tipo, de `str` a `int`, porque el tema no presenta ningún parámetro de consulta de texto; lo preguntado (un tipo simple fuera de la ruta y sin valor por defecto) no cambia. Presentados en prosa: la ruta con `{id}` (paso 2), `obtener_producto` (paso 2), `pagina` (paso 3), `PedidoCrear` y `pedido` (paso 4); las opciones: la ruta, la query string y el cuerpo (*body*) (definición y pasos 2 a 4) y las cabeceras (paso 3, con `Header()`). `answer` sigue en 1; opciones sin cambios.
  2. "¿Qué código devuelve `GET /v1/productos/0`…?" (422). Enunciado: `/productos/0` pasa a `/v1/productos/0` y `producto_id` a `id`. `Annotated`, `Path` y `gt` en el paso 5, y 200, 400, 404 y 422 en su último párrafo. `answer` sigue en 3.
  `exercises.ts`: en los dos idiomas cambian `text` (`q`) y `why`, y nada más; los conceptos, iguales a `HEAD`.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 8.1 Fuentes de `rutas-y-parametros` (consultadas el 2026-11-23)

- **Ejecutado** en el entorno de 7.0 (Pydantic 2.14.4): `TypeAdapter(Annotated[int, Field(gt=0)]).validate_python("0")` da `greater_than`, "Input should be greater than 0", con `input` `'0'`; `TypeAdapter(int).validate_python("abc")` da `int_parsing`, "Input should be a valid integer, unable to parse string as an integer"; y el `PedidoCrear` corto del paso 4 acepta `{"lineas":[{"producto_id":42,"cantidad":2}]}` con una línea.
- FastAPI, "Path Parameters" (https://fastapi.tiangolo.com/tutorial/path-params/, versión 0.165.0): el valor del parámetro de ruta se pasa a la función con el mismo nombre; con `item_id: int`, `/items/3` da `{"item_id":3}` ("the value your function received … is 3, as a Python int, not a string"); `/items/foo` da el error `int_parsing` con ese mensaje.
- FastAPI, "Query Parameters" (https://fastapi.tiangolo.com/tutorial/query-params/): "When you declare other function parameters that are not part of the path parameters, they are automatically interpreted as 'query' parameters"; "The query is the set of key-value pairs that go after the `?` in a URL"; con valores por defecto son opcionales; "when you want to make a query parameter required, you can just not declare any default value", y sin él el error es `"type": "missing"`, `"msg": "Field required"`.
- FastAPI, "Request Body" (https://fastapi.tiangolo.com/tutorial/body/): "To declare a request body, you use Pydantic models"; FastAPI lee el cuerpo como JSON, lo convierte, lo valida y entrega el modelo; las tres reglas: "If the parameter is also declared in the path, it will be used as a path parameter. If the parameter is of a singular type (like `int`, `float`, `str`, `bool`, etc) it will be interpreted as a query parameter. If the parameter is declared to be of the type of a Pydantic model, it will be interpreted as a request body".
- FastAPI, "Path Parameters and Numeric Validations" (https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/): `from typing import Annotated` y `Path` de `fastapi`; "In the same way that you can declare more validations and metadata for query parameters with `Query`, you can declare the same type of validations … with `Path`"; `gt: greater than`.
- FastAPI, "Header Parameters" (https://fastapi.tiangolo.com/tutorial/header-params/): "To declare headers, you need to use `Header`, because otherwise the parameters would be interpreted as query parameters".
- Python, `typing.Annotated` (https://docs.python.org/3/library/typing.html#typing.Annotated, 3.15.2): "Special typing form to add context-specific metadata to an annotation".
- Express 5, objeto `req` (https://expressjs.com/en/5x/api/request/): `req.params` con los parámetros nombrados de la ruta (`/user/:name`); `req.query`, "a property for each query string parameter", y el aviso "all properties and values in this object are untrusted and should be validated before trusting"; `req.body`, "By default, it is undefined, and is populated when you use body-parsing middleware such as `express.json()`", con el mismo aviso.
- `status_code=201`, `APIRouter`, la respuesta JSON sin espacios y `repository.buscar`: fuentes de la 4.2, la 4.5 y la 4.6, y `cache-http`.

### 8.5 Traducción de `rutas-y-parametros`: encargo y revisión

- **Encargo.** Un subagente `repetidor`, como el de `endpoints-async-vs-sync`, con `inyeccion-con-depends` y `funciones-y-parametros` como referencias. Fijados en el encargo: los dos `q` ingleses con los nombres nuevos, sobre la redacción del inglés antiguo; sin `bad` ni `good`; y los mensajes y tipos de error de FastAPI y Pydantic sin traducir.
- **Revisión de Opus.** Leído entero frente al español: misma información, mismos pasos y bloques. Correcciones: "the union of" pasa a "the combination of"; en el tercer malentendido, "look at the type" pasa a "it looks at the type"; y el puente, con la corrección de arriba.
- **Verificación.** `python-blocks.py` en los dos idiomas: "TODO OK". `content.ts`: 49 temas, 164 nodos, 290 enlaces, paridad en verde.

### 8.3 `errores-y-httpexception`: cómo se escribió (sin lo que espera a Fable)

- **Forma.** Modelo 4. Pasos: 1. `raise HTTPException` con un diccionario `PEDIDOS` en lugar de la base de datos (como el `items` de la documentación), con la forma por posición `HTTPException(404, "…")` y que `detail` admite cualquier valor convertible a JSON; 2. lanzada desde una función auxiliar, corta también el endpoint (como `buscar_productos` de la entrada); 3. una excepción que nadie atrapa (`KeyError` por un `total` que el pedido no tiene: `proyecto-tienda.md` dice que el pedido no guarda total) da 500 `Internal Server Error`, con la frase que distingue 400, 422 y 503; 4. de proyecto: `GET /v1/pedidos/{id}` con 404 y 403, el mismo código del bloque del servidor de `codigos-de-estado`, con otros comentarios.
- **Lo que espera a Fable** (pregunta 3 del relevo): el paso del `exception handler` (irá antes del de proyecto, que pasará a ser el 5), la frase de la entrevista y los malentendidos que hablan de él, y la parte de la analogía y del puente que lo usan. La definición ya presenta el concepto en general (qué es y que se registra con `@app.exception_handler(...)`), sin ningún error de negocio, así que no depende de la respuesta.
- **Decidido por Opus.** `bad` y `good` son los del tema antiguo con la tienda: el error devuelto con 200 frente al `raise` con 404. No dependen de la pregunta.
- **El primer malentendido** (qué pasa con `return HTTPException(...)`) se confirmó leyendo el código de FastAPI (fuentes abajo): sin modelo de respuesta, `serialize_response` llama a `jsonable_encoder`, que no tiene un caso para una excepción, prueba `dict(obj)`, falla, y usa `vars(obj)`. Ejecutado con una copia del `__init__` de `starlette/exceptions.py`: `vars` da `{'status_code': 404, 'detail': 'Pedido no encontrado', 'headers': None}` y `dict(e)` lanza `TypeError`. **Para que Fable lo revise:** es la única afirmación del tema que sale de seguir el código de FastAPI y no de su documentación ni de una ejecución de FastAPI.
- **Del contenido antiguo.** Se conserva, confirmado: `raise HTTPException(status_code, detail)` y `{"detail": …}`, `raise` y no `return`, el 500 de lo no controlado, los 200 con error como el riesgoso, la analogía (ahora con lo que es cada cosa) y el puente con Express y `fetch`. No se conserva por ahora: `StockInsuficiente` y su manejador, y los tres malentendidos que hablaban de manejadores y excepciones de dominio (pregunta 3). No se conserva: `status.HTTP_404_NOT_FOUND` (se usa el número, como en `codigos-de-estado`); y "no exponer trazas internas en el `detail` de un 500", que se reformula como hecho confirmado (Starlette responde solo `Internal Server Error`).
- **Pregunta 14, ejercicio por ejercicio** (español; el inglés, en la traducción):
  1. "¿Qué recibe el cliente con `raise HTTPException(404, "Pedido no encontrado")`?" (404 y `{"detail": …}`). `HTTPException`, `detail` y la forma por posición: definición y paso 1. Las opciones: "200 con null" (analogía), `{"error": …}` (`problem` y `bad`). Sin cambios salvo `why`.
  2. "Un endpoint divide entre cero…" (500). Paso 3: la división entre cero (`ZeroDivisionError`) como ejemplo de lo que nadie atrapa, y la frase que presenta 400, 422 y 503. Sin cambios salvo `why`.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 8.3 Fuentes de `errores-y-httpexception` (consultadas el 2026-11-23)

- **Ejecutado** con `python3` 3.14.7: `vars()` de una copia del `HTTPException` de Starlette (arriba) y el `KeyError: 'total'` del paso 3.
- FastAPI, "Handling Errors" (https://fastapi.tiangolo.com/tutorial/handling-errors/, versión 0.165.0): "To return HTTP responses with errors to the client you use `HTTPException`"; "`HTTPException` is a normal Python exception with additional data relevant for APIs. Because it's a Python exception, you don't return it, you raise it"; desde una función auxiliar, "it won't run the rest of the code in the path operation function, it will terminate that request right away"; un id inexistente da 404 y `{"detail": "Item not found"}`; "you can pass any value that can be converted to JSON as the parameter `detail`, not only `str`. You could pass a `dict`, a `list`, etc."; y "You could add a custom exception handler with `@app.exception_handler()`" (para la definición).
- Starlette, `starlette/exceptions.py` (https://raw.githubusercontent.com/encode/starlette/master/starlette/exceptions.py): `HTTPException.__init__(self, status_code, detail=None, headers=None)`. FastAPI, `fastapi/exceptions.py`: su `HTTPException` hereda de ella y recibe `status_code`, `detail` y `headers` sin `*`, así que también se pasan por posición.
- Starlette, `starlette/middleware/errors.py` (https://raw.githubusercontent.com/encode/starlette/master/starlette/middleware/errors.py): sin `debug`, `error_response` devuelve `PlainTextResponse("Internal Server Error", status_code=500)`; y "We always continue to raise the exception. This allows servers to log the error".
- Uvicorn, `uvicorn/protocols/http/h11_impl.py` (https://raw.githubusercontent.com/encode/uvicorn/master/uvicorn/protocols/http/h11_impl.py): `self.logger.error("Exception in ASGI application\n", exc_info=exc)`; `uvicorn/config.py`: el registro `uvicorn.error` escribe en `ext://sys.stderr`, la terminal.
- FastAPI, `fastapi/routing.py` y `fastapi/encoders.py` (https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/encoders.py): sin campo de respuesta, `serialize_response` devuelve `jsonable_encoder(response_content)`; `jsonable_encoder` trata `BaseModel`, dataclasses, `Enum`, rutas, tipos simples, `dict`, listas y los tipos de `ENCODERS_BY_TYPE`, y si no, `data = dict(obj)` y, si falla, `data = vars(obj)`.
- Express, "Error Handling" (https://expressjs.com/en/guide/error-handling/): "If synchronous code throws an error, then Express will catch and process it"; el manejador por defecto: "The `res.statusCode` is set from `err.status` (or `err.statusCode`)".
- MDN, `fetch()` y `Response.ok`: fuentes de la 4.4 (solo rechaza por fallo de red; `ok` es un estado de 200 a 299).

### 8.5 Traducción de `errores-y-httpexception`: encargo y revisión

- **Encargo.** Un subagente `repetidor`, como los dos anteriores, con `codigos-de-estado` (su bloque del servidor es el paso 4) y los dos temas ya traducidos del grupo como referencias. Fijados en el encargo: `"Pedido no encontrado"` pasa a `"Order not found"` y `"No es tu pedido"` a `"Not your order"`, como en `codigos-de-estado`; `"pedido encontrado"` a `"order found"`; `Internal Server Error` y los nombres de las excepciones no se traducen.
- **Decidido por Opus: el ejercicio 1 en inglés usa `"Order not found"`.** El inglés antiguo dejaba `"Pedido no encontrado"` sin traducir en el enunciado y en las opciones 2 y 3, y el tema inglés ya no presenta ese texto, así que el ejercicio incumplía la pregunta 14. Se cambian `q` y esas dos opciones, como permite `content-map.md` sección 7 (el nombre sustituido en `q`, y en las opciones que lo repiten); `answer`, el número de opciones y su orden no cambian. Cómo deshacerlo: devolver `"Pedido no encontrado"` a esas tres líneas del `en.md`.
- **Revisión de Opus.** Leído entero frente al español: misma información, mismos pasos y bloques. Correcciones: el título del paso 2 ("so it also works from another function"), "a text" pasa a "a string" (paso 1 y tercer malentendido) y, en el resumen, "cuts the endpoint" pasa a "stops the endpoint".
- **Lo que señaló y se dejó así.** La ayuda de `exercises.ts` marca como "no aparece" la expresión entera `raise HTTPException(404, "…")` del ejercicio 1; cada parte sí está en prosa (`raise` y `HTTPException` en la definición y en el paso 1, la forma por posición en el paso 1).

### 8.1 Coherencia con `proyecto-crear-pedido`: el nombre `datos`

- **Qué.** El paso 4 de `rutas-y-parametros` llamaba `pedido` al parámetro del cuerpo de `crear_pedido`; la entrada lo llama `datos` (`def crear_pedido(datos: PedidoCrear, …)`). Ahora se llama `datos` en el paso 4 y en el enunciado del ejercicio 1, en los dos idiomas, que además es el nombre que usaba el ejercicio original (`datos: ProductoCrear`). Encontrado al hacer la comprobación de la 8.6.
- **Cómo deshacerlo.** Volver a `pedido` en esas cuatro líneas.

### 8.6 Verificación de lo hecho (sin `modelos-y-response-model`), 2026-11-23

**Una línea por pieza** (lista de comprobación de la guía, 14 preguntas):

- `endpoints-async-vs-sync`: lista pasada, 14 de 14. Fuentes: "8.4 Fuentes".
- `rutas-y-parametros`: lista pasada, 14 de 14, en lo escrito; faltan `bad`, `good` y el malentendido del orden (pregunta 2 del relevo). Fuentes: "8.1 Fuentes".
- `errores-y-httpexception`: lista pasada, 14 de 14, en lo escrito; falta el paso del `exception handler` y lo que habla de él (pregunta 3 del relevo). Fuentes: "8.3 Fuentes".
- `modelos-y-response-model`: sin empezar (pregunta 1 del relevo).

**Pregunta 14:** ejercicio por ejercicio en "8.4 … cómo se escribió", "8.1 … cómo se escribió" y "8.3 … cómo se escribió". No hay ejercicios "¿Qué imprime?" en estas piezas: los tres temas tienen preguntas de opción y de clasificación.

**Ejercicios frente a `25ccf4a`** (`exercises.ts` sobre los tres temas): en `endpoints-async-vs-sync`, los cinco items iguales salvo `why`; en `rutas-y-parametros`, los dos con `q` y `why` nuevos en los dos idiomas (enunciados reescritos, arriba); en `errores-y-httpexception`, los dos iguales salvo `why` en español, y en inglés el 1 con `q` y dos opciones cambiadas (8.5). Ningún PROBLEMA: `answer`, `prompt` y el número de opciones no cambian. Los conceptos tienen los mismos ids, nombres y alias en los dos idiomas.

**Bloques.** `python-blocks.py` con el entorno de uv sobre los seis archivos: "TODO OK", ningún bloque de más de 15 líneas. Se ejecutan y dan la salida escrita los pasos 2 a 4 de `endpoints-async-vs-sync`; los demás importan FastAPI o usan su `app`, y se confirmaron en las fuentes. Ninguno de los tres temas menciona Angular, NestJS ni RxJS fuera de los bloques de código.

**Entrada `proyecto-crear-pedido`.** `project-entry.ts`: "TODO OK", con siete temas reunidos (cinco de Python y dos de REST), orden 23, anterior `endpoints-async-vs-sync`. Coherente con los tres temas reescritos: mismas rutas (`POST /v1/pedidos`, `GET /v1/pedidos/{id}`), mismos nombres (`crear_pedido`, `datos`, `PedidoCrear`, `LineaCrear`, `SessionDep`, `ClienteActual`, `router`), `def` por la sesión síncrona, como dice `endpoints-async-vs-sync`, y el 404 lanzado desde `buscar_productos`, como en el paso 2 de `errores-y-httpexception`. La única diferencia era `datos` (arriba). Queda por comprobar contra `modelos-y-response-model`.

**Comprobaciones del proyecto.** `content.ts`: 49 temas, 164 nodos, 291 enlaces. `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 49 temas, 164 nodos, 291 enlaces → 101 archivos en src/generated/`). Ninguna prueba hubo que adaptarla.

**En el navegador** (el servidor de desarrollo del usuario, en el puerto 5173; no se arrancó otro):

- `endpoints-async-vs-sync`: pestañas Entender, En código, Practicar y En la entrevista; en "En código", los cinco pasos y ocho bloques (seis del paso a paso, `bad` y `good`).
- `rutas-y-parametros`: los seis pasos y seis bloques, sin `bad` ni `good`, como se espera.
- `errores-y-httpexception`, en español y en inglés: los cuatro pasos y seis bloques; en inglés, "Step 1." a "Step 4. In the project: …", y en Practice el ejercicio 1 con la opción `{"detail": "Order not found"}` da "✓ Correct" y su explicación.
- Sin errores en la consola. Captura fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/61a7fd93-77a8-46a4-9555-12569583b46c/tool-results/mcp-Claude_Browser-blob-1795552355049-mx1na5.jpg`.

## Resoluciones de Fable 5.2 con el usuario (2026-11-27, durante el grupo 8)

Sesión corta de specs para las tres preguntas del grupo 8. Fable explicó las tres con su recomendación (ampliar la tienda) y la alternativa (no ampliarla y contarlo más corto); el usuario respondió: "amplía la tienda en los tres casos". Aquí se deja qué se decidió y dónde quedó escrito. No son decisiones de Opus.

- **8.2, el email del cliente.** La tienda gana el registro de clientes, `POST /v1/clientes` (201, o 409 si el email ya existe), y los modelos `ClienteBase`, `ClienteCrear` y `ClientePublico`, con `email: EmailStr`. `email-validator` pasa a ser dependencia de la tienda y del entorno de verificación; la instala el usuario, guiado por Opus. Se descartó declarar el email como `str`: el tema perdería el caso que mejor explica para qué sirve un modelo de salida (entra una contraseña y no sale). Escrito en `proyecto-tienda.md` (modelos, tabla de rutas, regla 3, carpetas, "Los modelos de clientes y el registro" y una fila de detalles fijados) y en la tarea 8.2.
- **8.1, el orden de las rutas.** La tienda gana `GET /v1/clientes/{id}`, que devuelve solo los datos del propio cliente (403 para los de otro), junto a `GET /v1/clientes/me`. Es la pareja de la documentación de FastAPI y la ruta que menos inventa: `PATCH /v1/clientes/{id}` ya existía sobre el mismo recurso. Escrito en `proyecto-tienda.md` (tabla de rutas y una fila de detalles fijados) y en la tarea 8.1.
- **8.3, el error de negocio del manejador.** Regla nueva: una línea no puede pedir más unidades de las que hay; `POST /v1/pedidos` responde 409. `StockInsuficiente` y `comprobar_stock` viven en `app/pedidos/service.py` y el manejador, en `app/main.py`. Se descartó usar la cancelación de un pedido: el stock ya aparece como 409 en `errores-problem-details` y en un ejercicio de `estructura-del-proyecto`, y así los tres cuentan lo mismo. `proyecto-crear-pedido` no se cambia; `proyecto-api-completa` muestra el manejador. Escrito en `proyecto-tienda.md` (tabla de rutas, regla 2, carpetas, "La regla del stock y su manejador" y una fila de detalles fijados) y en las tareas 8.3 y 10.4.
- **La marca de la 4.11 queda resuelta.** El email repetido como ejemplo del 409 de `codigos-de-estado` es ahora una regla de la tienda (regla 3). El texto publicado no cambia.
- **Detalles que Fable fijó al escribir, siguiendo esa elección, y que el usuario aún no ha visto uno por uno.** Se le listaron al cerrar la sesión para que cambie el que quiera: los campos y las reglas de los tres modelos (los del tema anterior: `nombre` de 2 caracteres o más, `password` de 8 o más); que el registro no pide token y responde 201 sin `Location`; los emails de ejemplo (`ana@example.com`, `luis@example.com`); el texto del 409 del stock y su ejemplo (quedan 2 cafés, Ana pide 5); y que no se fija si crear un pedido descuenta el stock.
- **Lo que queda abierto a propósito.** El interior de `guardar_cliente` (el hash) y dónde se comprueba el email repetido se fijan cuando Fable cruce el grupo 9 con `proyecto-tienda.md`. Aviso para ese cruce: el tema antiguo de login llama `hashed_password` al campo que la tienda llama `password_hash`, y usa `password_hash` como nombre del objeto que calcula el hash. Y `errores-problem-details` (grupo 13) lanza hoy `ErrorDeNegocio(409, …)`, una excepción que lleva el código HTTP dentro, al contrario de lo que enseña `StockInsuficiente`.
- **Dato confirmado por Fable el 2026-11-27.** El extra `standard` de FastAPI incluye `email-validator >=2.0.0` (su `pyproject.toml`, rama `master`); la tienda instala `fastapi` sin extras, así que la librería se añade aparte.
- **Metodología.** Dos prácticas pasan a `openspec/metodologia-relevo-retomar.md` (versión 0.3): el implementador lee todo el grupo antes de escribir y junta sus preguntas en un solo relevo; y el definidor, antes del detalle de una pregunta, le dice al usuario en qué parte del plan va y a qué se refiere.

Siguen sin revisar por Fable las entradas que lista el relevo.

## Grupo 8, segunda sesión de Opus (2026-11-27)

**Antes de empezar:** rama `feature/contenido-claro`, último commit `25ccf4a`, `git status` igual al del relevo. `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y 14 avisos; `build` con 49 temas, 164 nodos y 291 enlaces. Igual que al cerrar la primera sesión.

### 8.2 `email-validator` en el entorno de verificación

- **Comando, tecleado por el usuario el 2026-11-27** (guiado, como en la 7.0), desde `scripts/check/entorno/`: `uv add 'pydantic[email]'`. Salida: `Resolved 14 packages`, `Installed 2 packages`: `dnspython==2.9.2` y `email-validator==2.4.0`. Pydantic sigue en 2.14.4.
- **Qué cambió.** `pyproject.toml`: `"pydantic>=2.14.4"` pasa a `"pydantic[email]>=2.14.4"`; `uv.lock` añade las dos librerías. `.venv` sigue fuera de Git. Comprobado después por Opus: `EmailStr` acepta `ana@example.com` y rechaza `ana.example.com` con `value is not a valid email address: An email address must have an @-sign.`
- **Decidido por Opus: el extra y no `uv add email-validator`.** Es el comando que enseña el tema, el de la documentación de Pydantic, así que el entorno queda como la tienda. Cómo deshacerlo: devolver `pyproject.toml` y `uv.lock` a `25ccf4a` y ejecutar `uv sync --project scripts/check/entorno`.
- **`python-blocks.py` no cambia.** `EmailStr` se importa de `pydantic`, que ya hace que el bloque se ejecute con el intérprete del entorno.
- **Las comillas del comando.** `proyecto-tienda.md` lo escribía con comillas dobles (`uv add "pydantic[email]"`) y pedía confirmarlo en la documentación de Pydantic; la documentación usa comillas simples (`uv add 'pydantic[email]'`), y el tema las copia. En zsh y bash las dos formas son iguales.
- **Fuentes** (consultadas el 2026-11-27). Pydantic, "Installation" (https://pydantic.dev/docs/validation/latest/get-started/install/, antes docs.pydantic.dev): en las dependencias opcionales, "`email`: Email validation provided by the email-validator package", con `pip install 'pydantic[email]'` y `uv add 'pydantic[email]'`. Pydantic, "Network Types" (https://pydantic.dev/docs/validation/latest/api/pydantic/networks/), `EmailStr`: "To use this type, you need to install the optional `email-validator` package".

### 8.2 `modelos-y-response-model`: cómo se escribió

- **Forma.** Modelo 4. Pasos: 1. el modelo de entrada `ClienteCrear`, plano, con `Field(min_length=…)`, `EmailStr` y la frase de `email-validator` y su comando; ejecutado, con el `ValidationError` del email sin `@`; 2. el modelo de salida `ClientePublico`, plano: `model_validate` sobre un diccionario que trae la contraseña, y `model_dump` sin ella; 3. la clase base `ClienteBase` y la herencia, ya con los tres modelos de "Los modelos de clientes y el registro"; 4. `response_model` en un endpoint mínimo de FastAPI que devuelve un diccionario con la contraseña, y la respuesta sin ella; el tipo de retorno, cuándo se usa cada uno y que manda `response_model`; 5. de proyecto: `app/clientes/router.py` con `POST /v1/clientes`.
- **`from_attributes`: confirmado, no hace falta parar.** El `validate` de los campos de FastAPI llama a `self._type_adapter.validate_python(value, from_attributes=True)` (`fastapi/_compat/v2.py`, FastAPI 0.165.0). Así que el modelo de salida no necesita `from_attributes` para que FastAPI valide un objeto de la base de datos, y `proyecto-crear-pedido` es correcta. Con Pydantic a solas sí hace falta (ejecutado, abajo). El tema conserva la idea como malentendido, corregido.
- **Decidido por Opus: `response_model=ClientePublico` en el paso de proyecto y en `good`, y no `-> ClientePublico`.** La función devuelve un `Cliente`, que no es un `ClientePublico`, y la documentación de FastAPI dice que en ese caso el editor marcaría el tipo de retorno como error y que se usa `response_model`. Es la misma forma que `proyecto-crear-pedido`. "Devuelve un `ClientePublico` con 201", como fija `proyecto-tienda.md`, se cumple: la respuesta es un `ClientePublico`. El tipo de retorno queda explicado en una frase del paso 4. Cómo deshacerlo: cambiar el decorador y la firma de esos dos bloques.
- **Datos de ejemplo elegidos por Opus.** La contraseña de ejemplo es `"clave-de-ejemplo"` (dieciséis caracteres; `proyecto-tienda.md` deja que la elija quien redacta). El `id` 1 de Ana sale solo en los pasos 2 a 4, como valor de ejemplo: la tienda no fija ids de clientes. **Para que Fable lo revise:** si un tema posterior necesita el id de un cliente, conviene fijarlo en "Detalles ya fijados".
- **`bad` y `good`.** `bad` es el registro sin modelo de salida: FastAPI convierte en JSON todos los campos del `Cliente`, también `password_hash`. `good` añade `response_model=ClientePublico`. Sustituyen a los del tema antiguo (el modelo de entrada usado como salida, que devolvía la contraseña): la lección es la misma, y la fuga del hash es el caso que el `problem` cuenta. Confirmado en el código de FastAPI (sin campo de respuesta, `jsonable_encoder`, que hace `model_dump(mode="json")` de un `BaseModel`) y en la documentación de SQLModel (un modelo de SQLModel es también un modelo de Pydantic).
- **Del contenido antiguo.** Se conserva, confirmado: la separación entrada, salida y lo que se guarda; la herencia desde una base; que la salida filtra; el 500 de una respuesta que no cumple; que los campos de más se ignoran y `extra="forbid"`; la analogía de la carta (ahora con qué es cada cosa); y el puente con los DTO. No se conserva: `ConfigDict(from_attributes=True)` en `ClientePublico` (no hace falta: arriba); `GET /clientes/{cliente_id}` con `response_model` y `session.get` (la ruta de la tienda es `GET /v1/clientes/{id}` y su cuerpo no está fijado: el tema solo la nombra en prosa); el comentario `hashed_password` (la tienda dice `password_hash`); y el campo `es_admin` del `problem`, que no es de la tienda.
- **Pregunta 14, ejercicio por ejercicio** (los dos idiomas):
  1. "¿Qué código de estado devuelve?" (500). **Enunciado reescrito**, como permite `content-map.md` sección 7: "El handler devuelve un dict" pasa a "El endpoint devuelve un diccionario", porque el tema no presenta la palabra *handler*. `ClientePublico` y su `id`: pasos 2 a 5. Las opciones: el 422 (paso 1 y primer malentendido), el 200, el 204 y el 500 (primer malentendido). `answer` sigue en 2; opciones sin cambios.
  2. "¿Qué hace FastAPI con los campos que no están en el modelo de salida?" (los filtra). Definición y paso 4, que dice también que no los cambia a `null` ni da error; el 422, en el paso 1. Sin cambios salvo `why`.
  `exercises.ts`: el 1 cambia `text`, el 2 es igual salvo `why`; los conceptos, iguales a `25ccf4a`.
- **El `summary`** se acortó a 139 caracteres: la compilación no admite más de 140.
- **Cómo deshacerlo.** Es redacción: se reescribe el tema.

### 8.2 Fuentes de `modelos-y-response-model` (consultadas el 2026-11-27)

- **Ejecutado** en el entorno (CPython 3.14.7, Pydantic 2.14.4, email-validator 2.4.0): los pasos 1 a 3 en los dos idiomas, con la salida escrita; con `password="1234"`, `string_too_short`, "String should have at least 8 characters"; un `"id": 99` de más en `ClienteCrear` se ignora; con `ConfigDict(extra="forbid")`, `extra_forbidden`, "Extra inputs are not permitted"; `ClientePublico.model_validate` de un objeto de otra clase falla con `model_type`, "Input should be a valid dictionary or instance of ClientePublico", y con `from_attributes=True` devuelve `nombre='Ana' email='ana@example.com' id=1`; un diccionario sin `id`, validado como lo hace FastAPI, da `missing`.
- FastAPI, "Response Model - Return Type" (https://fastapi.tiangolo.com/tutorial/response-model/): el tipo de retorno sirve para "**Validate** the returned data", y si no cumple "it will return a server error instead of returning incorrect data"; "It will **limit and filter** the output data to what is defined in the return type"; "`response_model` Parameter": "you could want to **return a dictionary** or a database object, but **declare it as a Pydantic model**", "tools and editors would complain with a (correct) error", "you can use the _path operation decorator_ parameter `response_model` instead of the return type"; "If you declare both a return type and a `response_model`, the `response_model` will take priority"; "FastAPI will take care of filtering out all the data that is not declared in the output model (using Pydantic)".
- FastAPI, código en `master`, `__version__ = "0.165.0"`: `fastapi/_compat/v2.py`, `ModelField.validate` con `validate_python(value, from_attributes=True)`; `fastapi/routing.py`, `serialize_response`: `field.validate(response_content, {}, loc=("response",))`, `raise ResponseValidationError(...)` si hay errores, y `return jsonable_encoder(response_content)` sin campo de respuesta; `fastapi/encoders.py`: para un `BaseModel`, `obj.model_dump(mode="json", …)`; `fastapi/exception_handlers.py` y `fastapi/applications.py`: solo hay manejadores por defecto para `HTTPException`, `RequestValidationError` (responde 422) y `WebSocketRequestValidationError`, ninguno para `ResponseValidationError`, que termina en el 500 de Starlette (fuentes de la 8.3, primera sesión).
- Pydantic, "Models" (https://pydantic.dev/docs/validation/latest/concepts/models/): "`model_validate()`: Validates the given object against the Pydantic model"; "`model_dump()`: Returns a dictionary of the model's fields and values"; "By default, Pydantic models won't error when you provide extra data, and these values will simply be ignored"; "`'forbid'`: Providing extra data is not permitted".
- SQLModel, "Features" (https://sqlmodel.tiangolo.com/features/): "Underneath, ✨ a SQLModel model is also a Pydantic model. ✨"
- OWASP, "Password Storage Cheat Sheet" (https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html): "hashing is a one-way function (i.e., it is impossible to "decrypt" a hash and obtain the original plaintext value)".
- TypeScript, "The Basics", "Erased Types" (https://www.typescriptlang.org/docs/handbook/2/basic-types.html): "Type annotations never change the runtime behavior of your program."
- Zod, "Defining schemas" (https://zod.dev/api, Zod 4): "By default, unrecognized keys are _stripped_ from the parsed result".
- El 201, `status_code`, `APIRouter` y la respuesta JSON sin espacios: fuentes de la 4.2, la 4.5 y la 8.1. El 409 del email repetido: regla 3 de `proyecto-tienda.md`, dicho solo en prosa.

### 8.1 El orden de las rutas: cómo se escribió

- **Qué se añadió** (los dos idiomas): `bad` declara primero `GET /v1/clientes/{id}` y después `GET /v1/clientes/me`; `good`, al revés; un cuarto malentendido ("FastAPI elige la ruta más concreta"); y una frase al final de la respuesta de entrevista. Código mínimo, sin `ClienteActual`: `/me` devuelve `{"nombre": "Ana"}` con un comentario que dice que en la tienda es el cliente que hace la petición.
- **Decidido por Opus: los nombres de las dos funciones**, `obtener_cliente` y `obtener_cliente_actual`, como `obtener_producto` y `obtener_pedido`; la tienda no los fija. **Para que Fable lo revise:** si `autenticacion-en-fastapi`, `proyecto-pedidos-con-login` o `proyecto-api-completa` muestran `app/clientes/router.py`, conviene fijarlos en "Detalles ya fijados" al cruzar el grupo 9.
- **La respuesta del caso malo va en la nota, no en el código.** Como en el paso 2 del tema, el 422 se cuenta en el texto con su tipo (`int_parsing`). En `bad` y `good`, una línea `# …` en la columna 0 sería, para `python-blocks.py`, una salida que comparar.
- **Cómo deshacerlo.** Es redacción: quitar las dos secciones, el malentendido y la frase.

### 8.1 Fuentes del orden de las rutas (consultadas el 2026-11-27)

- FastAPI, "Path Parameters" (https://fastapi.tiangolo.com/tutorial/path-params/), "Order matters": "Because _path operations_ are evaluated in order, you need to make sure that the path for `/users/me` is declared before the one for `/users/{user_id}`"; "Otherwise, the path for `/users/{user_id}` would match also for `/users/me`, "thinking" that it's receiving a parameter `user_id` with a value of `"me"`". El mismo apartado de validación muestra el error de `/items/foo` con `item_id: int`: `"type": "int_parsing"`, `"loc": ["path", "item_id"]`, "Input should be a valid integer, unable to parse string as an integer", sin clave `url`.
- Starlette, `starlette/convertors.py` (https://raw.githubusercontent.com/encode/starlette/master/starlette/convertors.py): `StringConvertor` con `regex = "[^/]+"`; `starlette/routing.py`, `compile_path`: `param_name, convertor_type = match.groups("str")`, así que un parámetro sin tipo en la ruta acepta cualquier texto sin `/`. Que el `int` se comprueba después, con la ruta elegida: la frase de la documentación de arriba y el enrutador de Starlette de la 8.1, primera sesión (`Route.matches`).

### 8.3 El paso del `exception handler`: cómo se escribió

- **Qué se añadió** (los dos idiomas): el paso 4, con los dos bloques de "La regla del stock y su manejador" (once líneas cada uno, en un solo paso, como permitía la tarea); el paso de proyecto pasa a ser el 5. Además, una frase en la analogía (el encargado de sala, el mismo para todas las mesas), una en el puente (el middleware de errores de Express), una en la respuesta de entrevista y un cuarto malentendido (el endpoint no llama al manejador). El `summary` no cambia: con el manejador pasaría de 140 caracteres.
- **La forma del manejador.** La documentación de FastAPI lo escribe con `async def`; se deja `def`, como lo fija `proyecto-tienda.md` y como el resto de la tienda: Starlette ejecuta en un hilo, con `run_in_threadpool`, un manejador que no es asíncrono (fuente abajo). `Request` se importa de `fastapi` y `JSONResponse` de `fastapi.responses`, como en la documentación. `app` no se define en el bloque: lo dice un comentario (convención 7).
- **Ejecutado** con `python3` 3.14.7 y un `Producto` de prueba con `id` 42 y `stock` 2: `comprobar_stock(cafe, 2)` devuelve `None`; `comprobar_stock(cafe, 5)` lanza `StockInsuficiente` con `producto_id` 42 y `disponible` 2, y el f-string del manejador da `Solo quedan 2 unidades del producto 42`. El cuerpo sin espacios, `{"detail":"Solo quedan 2 unidades del producto 42"}`: `JSONResponse` de Starlette (fuente de la 4.5).
- **En inglés,** el `detail` es `f"Only {exc.disponible} units left of product {exc.producto_id}"`, traducido como pide `proyecto-tienda.md`.
- **Del tema antiguo no se conservan** dos malentendidos sobre manejadores: "capturar `Exception` en el handler y esconder el error real", porque es un consejo, no un hecho de la fuente; y "lanzar `HTTPException` desde servicios", que ahora cuentan el paso 4 y la respuesta de entrevista.
- **Para que Fable lo revise:** la frase de la analogía y la del puente las añadió Opus para que cubran el manejador; la primera sesión las había dejado esperando a la resolución.
- **Cómo deshacerlo.** Es redacción: quitar el paso 4, renumerar el 5 y quitar las cuatro frases.

### 8.3 Fuentes del manejador (consultadas el 2026-11-27)

- FastAPI, "Handling Errors", "Install custom exception handlers" (https://fastapi.tiangolo.com/tutorial/handling-errors/): el ejemplo con `from fastapi import FastAPI, Request`, `from fastapi.responses import JSONResponse`, `@app.exception_handler(UnicornException)`, el manejador con `(request: Request, exc: UnicornException)` y `return JSONResponse(status_code=418, content={…})`; "if you request `/unicorns/yolo`, the _path operation_ will `raise` a `UnicornException`. But it will be handled by the `unicorn_exception_handler`."
- Starlette, `starlette/_exception_handler.py` (https://raw.githubusercontent.com/encode/starlette/master/starlette/_exception_handler.py, Starlette 1.10.0): `_lookup_exception_handler` recorre `type(exc).__mro__`; `if is_async_callable(handler): response = await handler(conn, exc)`, si no, `response = await run_in_threadpool(handler, conn, exc)`.
- Express, "Error Handling" (https://expressjs.com/en/guide/error-handling/, v5.x): "Define error-handling middleware functions in the same way as other middleware functions, except error-handling functions have four arguments instead of three: `(err, req, res, next)`."
- El 409 y lo que significa: `codigos-de-estado` y "La regla del stock y su manejador" de `proyecto-tienda.md`.

### 8.5 Traducciones de la segunda sesión: encargo y revisión

- **`modelos-y-response-model`, por un subagente `repetidor`,** lanzado en cuanto estuvo el español, mientras Opus seguía con `rutas-y-parametros`. Llevaba lo mismo que las tres traducciones de la primera sesión, con los otros tres temas del grupo como referencia principal. Fijado en el encargo: la contraseña de ejemplo, `Ana`, el email y los ids no se traducen, así que el código y las salidas quedan iguales en los dos idiomas; los mensajes de Pydantic tampoco; se conservan del inglés antiguo `title`, `short`, `concepts` y, de los ejercicios, `prompt`, `options`, `answer` y el `q` del 2; el `q` del 1, reescrito como en español.
- **Lo que señaló.** El `summary` español pasaba de 140 caracteres (corregido por Opus, arriba); el inglés lo condensó a 134, con el mismo contenido. Eligió "sign-up" para "el registro" en todo el tema.
- **Revisión de Opus.** Leído entero frente al español: misma información, mismos pasos y bloques. Una corrección: en el segundo malentendido, "the client cannot choose their `id`" pasa a "the customer", como llaman los demás temas ingleses al cliente de la tienda.
- **Lo añadido a `rutas-y-parametros` y a `errores-y-httpexception`** lo tradujo Opus, porque era poco. `python-blocks.py` y `content.ts` en verde (abajo).

### 8.6 Verificación del grupo (completa), 2026-11-27

**Una línea por pieza** (lista de comprobación de la guía, 14 preguntas):

- `endpoints-async-vs-sync`: sin cambios en esta sesión; lista pasada, 14 de 14 (primera sesión). Fuentes: "8.4 Fuentes".
- `rutas-y-parametros`: lista pasada, 14 de 14, ya completo. Fuentes: "8.1 Fuentes" y "8.1 Fuentes del orden de las rutas".
- `modelos-y-response-model`: lista pasada, 14 de 14. Fuentes: "8.2 Fuentes de `modelos-y-response-model`".
- `errores-y-httpexception`: lista pasada, 14 de 14, ya completo. Fuentes: "8.3 Fuentes" y "8.3 Fuentes del manejador".

**Pregunta 14:** ejercicio por ejercicio en "8.4 … cómo se escribió", "8.1 … cómo se escribió" (primera sesión), "8.2 … cómo se escribió" y "8.3 … cómo se escribió" (primera sesión). Lo añadido en esta sesión no cambia ningún ejercicio de `rutas-y-parametros` ni de `errores-y-httpexception`. No hay ejercicios "¿Qué imprime?" en estas piezas.

**Ejercicios frente a `25ccf4a`** (`exercises.ts` sobre los cuatro temas): "TODO OK". En `modelos-y-response-model`, el 1 cambia `text` en los dos idiomas (enunciado reescrito) y el 2 solo `why`; los otros tres, como en la primera sesión. `answer`, `prompt` y el número de opciones no cambian. Los conceptos tienen los mismos ids, nombres y alias.

**Bloques.** `python-blocks.py` con el entorno de uv sobre los ocho archivos: "TODO OK", ningún bloque de más de 15 líneas. Se ejecutan y dan la salida escrita los pasos 1 a 3 de `modelos-y-response-model` y los 2 a 4 de `endpoints-async-vs-sync`; los demás importan FastAPI o `app.`, o usan su `app` o su `router`, y se confirmaron en las fuentes. Ninguno de los cuatro temas menciona Angular, NestJS ni RxJS fuera de los bloques de código.

**Entrada `proyecto-crear-pedido`.** `project-entry.ts`: "TODO OK", siete temas reunidos (cinco de Python y dos de REST), orden 23. Coherente con `modelos-y-response-model`: `PedidoCrear` entra y `PedidoPublico` sale, con `response_model=PedidoPublico` en una función que devuelve el `Pedido` de la base de datos, que es justo el caso para el que el paso 4 recomienda `response_model`; `PedidoPublico` sin `from_attributes`, como explica el tercer malentendido; el parámetro del cuerpo se llama `datos`, como en el tema. Coherente con lo añadido a `errores-y-httpexception`: el tema dice que `comprobar_stock` se añade a su `crear_pedido`, y la entrada no lo muestra, como prevé `proyecto-tienda.md`. Nada la contradice.

**Comprobaciones del proyecto.** `content.ts`: 49 temas, 164 nodos, 295 enlaces. `typecheck` en verde; `test`, 327 pruebas en 16 archivos; `lint`, 0 errores y los mismos 14 avisos; `build` en verde (`[content] 49 temas, 164 nodos, 295 enlaces → 101 archivos en src/generated/`). Ninguna prueba hubo que adaptarla.

**En el navegador.** El puerto 5173 no respondía: Opus arrancó el servidor de desarrollo con `.claude/launch.json` y lo paró antes del `build`. En español y en inglés:

- `modelos-y-response-model`: pestañas Entender, En código, Practicar y En la entrevista (Understand, In code, Practice, In the interview); en "En código", los cinco pasos y siete bloques (cinco del paso a paso, `bad` y `good`). En Practicar, la opción "500" del ejercicio 1 da "✓ Correcto" y su explicación.
- `rutas-y-parametros`: los seis pasos y ocho bloques, ahora con `bad` y `good`.
- `errores-y-httpexception`: los cinco pasos, del 4 nuevo ("Un error propio de la tienda…", "An error of the store's own…") al 5 de proyecto, y ocho bloques.
- `endpoints-async-vs-sync` (en inglés): los cinco pasos y ocho bloques, sin cambios.
- Sin errores en la consola. Captura fuera del repositorio: `/Users/yotfil/.claude/projects/-Users-yotfil-Documents-Yotfil-TechForge-Learning-ai-engineer-ai-engineer-path/20788da4-8964-404d-b636-9b1afc9921c2/tool-results/mcp-Claude_Browser-blob-1795834414252-rn9le1.jpg`.

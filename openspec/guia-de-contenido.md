# Guía de redacción del contenido

Cómo se escribe cada tema de la app para que se entienda. Incluye las reglas, cuatro temas modelo completos y una lista de comprobación. Quien redacte o reescriba un tema (Opus o Sonnet) trabaja contra este documento.

## Estado

- **Acordado con el usuario el 2026-11-13:** el nivel de explicación (casi como para un junior), las seis reglas, el ejemplo de Decoradores como referencia de tono, el proyecto de ejemplo único y todas las decisiones de la sección [Decisiones tomadas](#decisiones-tomadas).
- **Acordado con el usuario el 2026-11-14, tras leer el piloto:** la sección [Los ejercicios](#los-ejercicios) y la pregunta 14 de la lista de comprobación. El usuario lo dijo así: en Practicar "algunos no los entiendo porque pregunta cosas que no se explicaron".
- **Se aplicó mediante el cambio de OpenSpec `contenido-claro`** (archivado en `openspec/changes/archive/2026-12-06-contenido-claro/`), que cambia el formato, reescribe los temas de HTTP y REST y de Python y FastAPI, y añade las entradas de proyecto.
- **Esta guía no autoriza por sí sola a reescribir `content/`.** Se reescribe siguiendo las tareas de ese cambio, o de los cambios de las pistas siguientes.
- Solo Fable 5.2 modifica esta guía, con el usuario.

## Para quién se escribe

Para alguien que programa, pero que ve este tema por primera vez o lo olvidó. El usuario lo dijo así: "las explicaciones deben ser casi como si fueran para un junior". También dijo qué no quiere: textos extensos que aburran.

El lector debe poder entender el tema leyendo de arriba abajo una sola vez, sin buscar ninguna palabra fuera de la app y sin ejecutar el código en la cabeza.

## Qué fallaba en el contenido migrado

El contenido de las guías originales es una chuleta: recuerda las cosas a quien ya las sabe. Estos son los fallos concretos, con el tema donde se ven:

| Fallo | Dónde se ve |
|---|---|
| Usa palabras que nunca explica | `decoradores`: "azúcar sintáctico", "wrapper", "firma", "función de orden superior" |
| Junta varias ideas en un solo bloque de código | `funciones-y-closures`: `*args`, lambda y closure en 15 líneas |
| El código no muestra qué imprime | casi todos los `code:example` |
| Los comentarios dicen qué falta, no por qué importa | `decoradores`, sección `bad`: `# falta return` |
| Los malentendidos son frases sueltas | `decoradores`: "Olvidar `@functools.wraps`" |
| La analogía no se conecta con el código | `inyeccion-con-depends`: el chef y los ingredientes, sin decir quién es quién |
| La definición lo dice todo en una frase | `inyeccion-con-depends`: árbol, caché por petición y `yield` en dos oraciones |

## Las seis reglas

### 1. Una idea por paso, de la más simple a la real

El ejemplo principal se construye en pasos numerados. Cada paso añade una sola cosa a lo anterior. El primero es tan simple que parece obvio; el último es el código que se escribe de verdad.

- Entre 3 y 5 pasos por concepto.
- Cada paso lleva un título que dice qué se aprende ("La arroba es un atajo para esa asignación"), una o dos frases si hacen falta, y un bloque de código.
- Lo avanzado (por ejemplo, un decorador con argumentos) va al final, marcado como paso avanzado. No se mezcla en el primer ejemplo.

### 2. Cada término se explica la primera vez que aparece

Si una palabra no la usaría alguien que no conoce el tema, se explica en la misma frase, con palabras llanas.

- Mal: "`@deco` es azúcar sintáctico de `f = deco(f)`".
- Bien: "La arroba es un atajo: `@avisar` encima de `def saludar` hace lo mismo que escribir `saludar = avisar(saludar)`".

Los términos que el lector necesita reconocer en una entrevista (wrapper, closure, ETag) se nombran, pero después de haber explicado la idea: primero qué es, luego cómo se llama.

Si el tema depende de un concepto que vive en otro tema, se enlaza con `[[id]]` y se resume en una frase, para que el lector pueda seguir sin salir.

**Dónde va el enlace en la frase** (decidido por el usuario el 2026-12-11, al revisar el cierre de la pista POO). La app muestra un enlace a un tema con su título completo, y uno a un concepto con el nombre del concepto; ninguno admite otro texto. Por eso:

- Un enlace a un tema va entre paréntesis, al final de la idea: "…porque solo hay un interesado ([[tareas-en-segundo-plano]])".
- Un enlace a un concepto va en lugar de la palabra solo si la frase usa el nombre exacto del concepto: "es un [[closure]]".
- Si la frase usa otra forma de la palabra, el enlace al concepto va entre paréntesis, detrás: "no se puede cambiar después de creado ([[inmutabilidad]])", donde la frase dice "inmutable"; "hereda de `typing.Protocol` ([[protocol]])".

**Lo que se enseña en un tema posterior** (decidido por el usuario el 2026-12-07, tras el piloto de la pista SQL). Una cláusula, una sentencia o una idea que tiene su propio tema más adelante solo se nombra si el paso la necesita, con esa frase que dice qué hace y con su enlace. Si el paso no la muestra en ninguno de sus bloques, la frase dice además que se explica, con su ejemplo, en un tema posterior de la pista (decidido tras la segunda lectura del piloto: nombrarla sin ejemplo y sin ese aviso confunde). Mientras ese tema no exista, la frase va sin enlace; cuando exista, esa misma frase lleva el enlace. No se cuenta un detalle, una excepción ni un caso límite suyo: eso va en su tema, con su ejemplo.

- Mal: "PostgreSQL acepta el alias también en `GROUP BY`, como excepción, pero no en `HAVING`", en un tema que no ha mostrado ni `GROUP BY` ni `HAVING`.
- Bien: "Después junta en grupos las filas que comparten un valor (`GROUP BY`) y descarta los grupos que no cumplen una condición (`HAVING`): se ven en [[group-by-y-having]]".

### 3. Código corto, ejecutable y con su salida

- Cada bloque se puede copiar y ejecutar tal cual, salvo que dependa de un servidor o una base de datos. En ese caso un comentario dice qué se da por hecho.
- 15 líneas como máximo por bloque. Si no cabe, es otro paso.
- Lo que imprime o devuelve va debajo, como comentario: `# hola`.
- Excepción (decidida por el usuario el 2026-11-17): un comando de terminal que instala algo o necesita la red (`pip install`, `uv add`, `uv sync`) no muestra su salida, porque cambia con la versión y con la máquina. Lleva un comentario que dice qué hace.
- Los nombres son del mundo real y están en español (`sumar`, `pedido`, `carrito`), no `f`, `x`, `foo`.
- Nada de `...` en lugar del cuerpo de una función si el lector necesita ver qué hace.

### 4. Los comentarios explican el porqué

Un comentario vale si responde a "¿por qué está esta línea?" o "¿qué pasaría sin ella?".

- Mal: `return resultado  # devuelve el resultado`
- Bien: `return resultado  # sin este return, quien llama recibe None`

Cuando el orden de ejecución no es evidente, los comentarios lo numeran (`# 1.`, `# 2.`…).

No se comenta cada línea: solo las que alguien nuevo no entendería.

### 5. Cada malentendido dice qué se cree, qué pasa y por qué

Formato fijo: la creencia entre comillas y en negrita, y después lo que ocurre de verdad, con la consecuencia.

- Mal: "Olvidar `@functools.wraps`."
- Bien: "**"`functools.wraps` es opcional."** Sin él, `sumar.__name__` devuelve `"envoltura"`, y Python ve los parámetros de la envoltura, `(*args, **kwargs)`, en lugar de `(a, b)`. FastAPI lee los parámetros de tu función para saber qué datos recibe el endpoint: sin `wraps`, los que encuentra no son los tuyos."

Tres o cuatro malentendidos por tema. Mejor tres bien explicados que seis en una línea.

### 6. El último paso lo sitúa en un proyecto real

El usuario lo pidió así: "ejemplos de la vida real en un proyecto cuando haga falta, no solo líneas de código suelto que no se entienden sin contexto".

Todo el contenido usa un mismo proyecto de ejemplo: la API de una tienda en línea, con productos, clientes, pedidos y pagos. Sus entidades, rutas, carpetas y datos están en `openspec/proyecto-tienda.md`. Esa ficha no pertenece a ningún cambio: cada pista la amplía con lo que necesita (decidido por el usuario el 2026-12-07; la copia que quedó en el archivo de `contenido-claro` es la foto de ese cierre y no se edita).

- Los primeros pasos pueden usar código mínimo y aislado, para mostrar una sola idea.
- El último paso muestra esa idea dentro de la tienda. Su primer renglón es un comentario con la ruta del archivo (`# app/pedidos/service.py`) y la frase que lo acompaña dice quién llama a ese código o cuándo se ejecuta.
- En un tema de HTTP y REST, el proyecto aparece en las rutas de la conversación por la red y en el bloque del servidor.
- Si el concepto no tiene un lugar natural en la tienda, no se fuerza: se omite el paso y se anota el motivo.

Ejemplo, para Decoradores:

```python
# app/pedidos/service.py
from app.core.registro import registrar   # el decorador de los pasos anteriores, con otro nombre

@registrar                                # cada cálculo de total queda en el log, sin tocar la función
def calcular_total(lineas: list[LineaPedido]) -> int:
    return sum(linea.cantidad * linea.precio_unitario for linea in lineas)
```

Esta función la llama el endpoint `POST /v1/pagos` cuando un cliente paga un pedido, para saber cuánto cobrar: lo que devuelve es el monto del pago.

Además, cada cierto número de temas hay una **entrada de proyecto**: una entrada propia en la lista de temas ("Proyecto: …") que muestra una funcionalidad completa de la tienda, parte por parte, y enlaza cada parte al tema donde se estudia. Su formato está en la sección [Entradas de proyecto](#entradas-de-proyecto).

## Regla previa a todas: no se inventa información

Pedida por el usuario el 2026-11-13: "bajo ninguna circunstancia debe inventar información, debe confirmar toda la información y, si no está seguro de alguna información, debe buscarla en internet y confirmar".

El lector estudia con este contenido para una entrevista: un dato falso es peor que un tema sin escribir.

- No se inventa nada: ni datos, ni nombres de funciones, parámetros, cabeceras o comandos, ni códigos de estado, ni versiones, ni la salida de un programa.
- Todo se confirma antes de escribirlo. El código ejecutable se ejecuta. Lo demás se comprueba en la documentación oficial de la librería o en la especificación (RFC, MDN).
- Ante cualquier duda, se busca en internet y se confirma en una fuente oficial y actual. Recordarlo no cuenta como confirmarlo.
- Lo que no se pueda confirmar no se escribe: se anota y se le pregunta a Fable 5.2.
- Esto incluye el contenido antiguo y los modelos de esta guía: si se reutilizan, se confirman igual.

## Cómo se escribe cada sección

| Sección | Qué debe lograr | Extensión |
|---|---|---|
| `definition` | Qué es y para qué sirve, sin jerga. Si hace falta una idea previa, se dice en un segundo párrafo. | 2 a 4 frases (salvo la lista de un tema de POO que reúne tres ideas o más: [Temas de POO](#temas-de-poo)) |
| `analogy` | Una situación cotidiana. Debe decir entre paréntesis qué parte de la analogía es qué parte del concepto. | 2 a 4 frases |
| `problem` | Qué pasa si no existe o si se usa mal, con un caso concreto. | 2 a 3 frases |
| `code:example` | El paso a paso de la regla 1, que termina con el paso de proyecto de la regla 6. | 3 a 5 pasos, más el de proyecto |
| `code:wire` | La conversación entre cliente y servidor, partida en momentos, cada uno con una frase que dice qué ocurre. | 2 a 4 momentos |
| `code:server` | El código del servidor, que es código de la tienda: empieza con un comentario con la ruta del archivo y lleva comentarios numerados que siguen el orden de ejecución. | 1 bloque |
| `bad` y `good` | El mismo código dos veces. La nota de `bad` dice qué sale mal y cuándo se nota; la de `good`, qué cambió. | 1 a 2 frases por nota |
| `bridge:typescript` | Una comparación con algo que el lector ya usa en TypeScript, y la diferencia que más confunde. | 2 a 4 frases |
| `interview` | Respuesta para decir en voz alta. Puede ser densa, pero solo con términos que el tema ya explicó. | 3 a 5 frases |
| `myths` | La regla 5. | 3 o 4 |

Además:

- Frases cortas. Una idea por frase.
- Se habla de tú al lector.
- Los ejercicios (`exercises`) no cambian de formato; cómo se escriben está en la sección siguiente.

### Los ejercicios

Los ejercicios de la pestaña Practicar comprueban lo que el tema enseñó. No enseñan nada nuevo ni dan nada por sabido.

1. **Un ejercicio solo pregunta lo que su tema explica en prosa.** Cuenta lo que está en Entender, en el texto de un paso o de un momento, en las notas de `bad` y `good` o en Malentendidos. No cuenta lo que solo aparece en la respuesta de entrevista ni lo que solo se ve dentro de un bloque de código.
2. **Todo nombre que use el enunciado o las opciones se presenta antes en una frase del tema**: una función, un alias, una cabecera, un código de estado, un comando. Que aparezca dentro de un bloque de código no basta: una frase tiene que decir qué es. Hay dos excepciones, solo en las opciones incorrectas: un código de estado o un método que tiene su propio tema en la pista (el 404 en un ejercicio de `autenticacion-autorizacion`), y un valor que no existe en el estándar y está ahí para descartarlo (el 419).
3. **El `why` sigue la regla 4**: explica por qué, no repite la respuesta.

Cuando un ejercicio no cumple el punto 1 o el 2, se arregla así. La respuesta correcta nunca cambia.

| Qué falta | Qué se hace | Ejemplo |
|---|---|---|
| Algo que es materia del tema | Se amplía el tema: una frase o un paso que lo explique, dentro de las extensiones de la tabla anterior. | `codigos-de-estado` preguntaba por el 202 y el 409 sin explicarlos: el tema los explica. `inyeccion-con-depends` preguntaba por `SessionDep` y `get_session`, que solo estaban en el código: una frase los presenta. |
| Un nombre accesorio, que no es materia del tema | Se reescribe el enunciado (`q`) y, si lo nombran, las opciones, con un nombre que el tema sí presenta. La opción correcta sigue siendo la misma y en la misma posición. | `decoradores` preguntaba a qué equivale `@cache`, que el tema no explica: la pregunta usa un decorador del tema. |

- Si ampliar el tema lo sacaría de sus extensiones, o no está claro si algo es materia del tema, es una pregunta para Fable 5.2.
- Un ejercicio no se quita ni se añade sin decidirlo con el usuario.
- En las pistas que se redactan desde cero, los ejercicios se escriben después del tema y contra su texto.

### Cómo se escriben los pasos en el archivo

Un paso es un encabezado de nivel 3 dentro de `code:example`, `code:wire` o `code:server`. Debajo lleva texto, bloques de código o ambos.

- Español: `### Paso 1. Título que dice qué se aprende`. Inglés: `### Step 1. …`.
- En la conversación por la red de un tema de HTTP y REST: `### Momento 1. …` y `### Moment 1. …`.
- El paso avanzado va al final y su título empieza por `### Avanzado. …` (`### Advanced. …`). Es un paso más, siempre visible.
- El paso de proyecto es el último paso numerado; su título empieza por "En el proyecto:" después del número (`### Paso 5. En el proyecto: registrar cada cálculo`; en inglés, "In the project:").
- Un paso o un momento que es un ejemplo fuera de la tienda (convención 9 de `openspec/proyecto-tienda.md`) termina su título con la marca ` {fuera}`, la misma en los dos idiomas: `### Paso 4. Si la tienda lo hiciera: \`CHECK\` {fuera}`. La marca no se ve: la app muestra en su lugar la etiqueta "No está en la tienda" ("Not in the store") y un borde de otro color en todo el paso. El título sigue diciendo con palabras que no es la tienda, y la frase que lo acompaña, qué hace la tienda en su lugar.

En los modelos de abajo los títulos aparecen en negrita por comodidad de lectura; en el archivo del tema son encabezados `###`.

### El inglés

Cada tema se escribe primero en español y después se traduce. La versión inglesa tiene la misma estructura, los mismos pasos y los mismos bloques. En el código se traducen los comentarios y los textos que el código imprime o devuelve al usuario; los nombres de variables, funciones, clases y rutas no se tocan.

## Temas de SQL

Acordado con el usuario el 2026-12-07, al definir el cambio `pista-sql`. Todo lo anterior vale igual; esto es lo propio de un tema cuyo código son consultas. El detalle está en `openspec/changes/archive/2026-12-09-pista-sql/design.md`, decisiones 8 y 10.

- **El resultado va debajo de la consulta**, en un bloque de texto, pegado tal como lo devolvió PostgreSQL: la tabla, su número de filas o el mensaje de error. Sustituye al comentario con la salida de la regla 3. Como es salida real, queda en inglés en los dos idiomas, y el texto del paso dice qué significa.
- **Los comentarios `--` de la consulta** siguen la regla 4 y sí se traducen.
- **El proyecto está en todos los pasos:** las consultas usan las tablas de la tienda, con sus nombres reales y las filas de ejemplo de `openspec/proyecto-tienda.md`. El paso "En el proyecto:" existe solo cuando la tienda tiene código de Python para esa idea.
- **Lo que la tienda no tiene** se muestra en un paso aparte cuyo título lo dice ("Si la tienda lo hiciera: …", "En otra base de datos: …") y termina con la marca ` {fuera}` ([cómo se escriben los pasos](#cómo-se-escriben-los-pasos-en-el-archivo)).
- **Una cláusula de un tema posterior** se nombra solo con una frase que diga qué hace y su enlace; si el paso no la muestra en un bloque, la frase dice también que se explica más adelante (regla 2).
- **Cuatro columnas como máximo** en el resultado de una consulta de ejemplo, salvo que el tema necesite más, para que se lea en el teléfono.
- **Sección `engines`, "En otros motores"**, opcional, en la pestaña En la entrevista: de 2 a 4 diferencias con MySQL, SQL Server u Oracle, de una o dos frases, confirmadas en la documentación de ese motor.
- **No se usan** `code:wire` ni `code:server`.
- **Si el ejemplo aparte ocupa varios pasos seguidos,** todos llevan la marca ` {fuera}`, no solo el primero (decidido por el usuario el 2026-12-08).
- **`bad` y `good` no llevan tablas inventadas:** no tienen título y no pueden llevar la marca. Cuando lo riesgoso no existe en la tienda, van en Python, como una variante del código publicado de la tienda frente al publicado, o en SQL sobre las cinco tablas. Y no repiten el ejemplo de un paso (decidido por el usuario el 2026-12-08).
- **Los temas modelo** de SQL son los dos del piloto de `pista-sql`, `select-y-orden-de-ejecucion` y `claves-y-constraints`, publicados en `content/sql/` y leídos por el usuario (tercera lectura favorable, 2026-12-07).

## Temas de POO

Acordado con el usuario el 2026-12-10, al definir el cambio `pista-poo`. Todo lo anterior vale igual; esto es lo propio de un tema de programación orientada a objetos. El detalle está en `openspec/changes/archive/2026-12-11-pista-poo/design.md`, decisiones 2 y 10.

- **La tienda no tiene clases de negocio:** está hecha con funciones y módulos, y la pista no la cambia. Un tema de POO tiene por eso tres clases de paso:
  - **Pasos con código mínimo y aislado**, con clases pequeñas del mundo de una tienda que la tienda no tiene (un carrito, un inventario, un notificador). Sin marca.
  - **El paso "En el proyecto:"**, que muestra dónde la tienda publicada ya usa la idea, aunque sea con una función. Qué código es está en `openspec/proyecto-tienda.md`, "La tienda en la pista POO".
  - **El paso "Si la tienda lo hiciera: …"**, con la marca ` {fuera}`, para una idea que la tienda no usa. Uno por tema como máximo, justo antes del paso de proyecto.
- **Regla de los nombres.** Fuera de un paso marcado y del paso de proyecto, ningún bloque define una clase con el nombre de una de la tienda (`Pedido`, `Producto`, `Cliente`, `Pago`…). Vale también para `bad` y `good`.
- **Las mismas clases aisladas de tema en tema**, cuando la idea lo permite, para que la pista se lea seguida.
- **"Mal" y "bien" dentro de un paso.** Un paso que necesita enseñar el código sin la idea y con ella lleva dos bloques seguidos, cada uno precedido de una frase que dice cuál es. `bad` y `good` son otra pareja, y no repiten la de un paso.
- **Cada bloque se ejecuta** y muestra su salida real; un error, la última línea real del traceback (regla 3).
- **Sin tablas:** las comparaciones del original (encapsulamiento frente a abstracción, clase abstracta frente a interfaz) van en la prosa de los pasos o como lista.
- **Otros lenguajes.** Lo que se pregunta en entrevista sobre Java, C# o TypeScript se cuenta en una frase, confirmada en la documentación de ese lenguaje.
- **Puente con TypeScript:** compara con el lenguaje (`class`, `private`, `interface`, `extends`), sin frameworks de frontend.
- **Opciones de los ejercicios** (2026-12-10, `design.md` de `pista-poo`, decisión 17). Una opción incorrecta que nombra una idea con tema propio en la pista y que el tema del ejercicio no presenta se cambia por otra que el tema sí presenta, con la misma respuesta correcta. El vocabulario de `clases-y-objetos` (clase, objeto, método, atributo, constructor) se da por sabido en toda la pista. Ningún caso ni opción usa el nombre de una clase de la tienda para algo que la tienda no tiene.
- **Títulos sin comillas invertidas:** la app las muestra tal cual en el lector, en los relacionados y en los botones. Vale para todas las pistas.
- **No se usan** `code:wire`, `code:server` ni `engines`.
- **Un tema que reúne varias ideas con nombre propio las explica ya en Entender** (decidido por el usuario el 2026-12-10, tras leer el piloto: en `solid`, "una frase que explique mejor el concepto" de cada letra). `definition` dice de cada idea qué es o qué pide y qué evita, con una sola frase en palabras llanas, antes del código. Con tres ideas o más (los cinco principios de SOLID, los cuatro pilares), en una lista de un punto por idea, sin subpuntos: es la única excepción a las 2 a 4 frases de `definition`. Con dos (dos patrones, o dos ideas que se comparan), en dos frases seguidas dentro de esa extensión. Una palabra que el tema define más abajo, en un paso, no aparece en esas frases sin decir ahí mismo qué es (regla 2).
- **En `solid`, la versión española lleva el nombre en inglés de cada principio entre paréntesis**, tras el nombre en español, para que se vea de dónde sale la letra: "**S**, responsabilidad única (*Single Responsibility*)". La versión inglesa no lo necesita. Pedido por el usuario el 2026-12-10.
- **El tema modelo** de POO es `clases-y-objetos`, publicado en `content/oop/` y leído por el usuario en el piloto (2026-12-10), que no le puso ninguna pega.

## Temas de Git

Acordado con el usuario el 2026-12-11, al definir el cambio `pista-git`. Todo lo anterior vale igual; esto es lo propio de un tema cuyo código son comandos de terminal. El detalle está en `openspec/changes/pista-git/design.md`, decisiones 2 a 6 y 8 (tras archivar, en `openspec/changes/archive/`).

- **El proyecto está en todos los pasos:** los comandos se ejecutan en una copia reducida del repositorio de la tienda, con una historia corta y fija hecha con código publicado (`openspec/proyecto-tienda.md`, "El repositorio de la tienda en la pista Git"). No hay paso "En el proyecto:". Quien teclea es el lector, como Carla; su compañero es Diego.
- **Un paso** lleva una o dos frases, un bloque `bash` con los comandos y, debajo, un bloque `text` con la salida real, tal como la dio Git. Sustituye al comentario con la salida de la regla 3. La salida queda en inglés en los dos idiomas, y la frase dice qué significa.
- **Un bloque `bash`** lleva como mucho un comando cuya salida se muestra, y es el último. Sus comentarios `#` siguen la regla 4 y se traducen.
- **El grafo dibujado.** Un paso que cambia la historia la dibuja antes y después, con una letra por commit, siempre la misma en toda la pista, en un bloque ` ```text grafo `. La marca no se ve. El dibujo no pasa de 38 caracteres de ancho y corresponde a lo que `git log --oneline --graph --all` muestra en ese punto.
- **La salida no se retoca.** Se acorta con una opción del comando (`-s`, `--oneline`, `--stat`). Si aun así pasa de 15 líneas, se corta por el final con una última línea `[...]`, y la frase dice que sigue.
- **Lo que no se puede ejecutar** (necesita la red de verdad, una cuenta de GitHub o una herramienta que no está instalada) va en un bloque ` ```bash sin-ejecutar `, sin salida, con un comentario que dice qué hace, y confirmado en su documentación.
- **Los mensajes de commit, los nombres de rama y los de archivo no se traducen:** son parte del repositorio. Las salidas son idénticas en los dos idiomas.
- **El término en inglés.** Git se dice en inglés en el trabajo (commit, merge, staging, stash): el texto español usa esos términos y los explica en palabras llanas la primera vez. Si usa una palabra española ("rama", "remoto"), pone la inglesa entre paréntesis la primera vez, porque es la del comando.
- **Lo que la tienda no tiene** se muestra en un paso aparte cuyo título lo dice ("En otro equipo: …", "En otro repositorio: …", "Si la tienda lo hiciera: …") y termina con la marca ` {fuera}`; si ocupa varios pasos seguidos, todos la llevan. Lo que se hace con Git puro dentro del repositorio de ejemplo (una rama, un tag, un merge, un accidente que el tema deshace) es la tienda y no lleva marca.
- **El rescate** de un tema ("Hice add de un archivo que no debía") es su último paso numerado, con el título "Si te pasa: …" ("If it happens to you: …").
- **Sección `team`, "En el equipo"**, opcional, en la pestaña En la entrevista: de 2 a 4 prácticas que acordaría un equipo, de una o dos frases, con el porqué. Lo que nombren de GitHub o de una herramienta se confirma en su documentación.
- **`bad` y `good`** son secuencias de comandos, cada una con su nota.
- **Sin tablas:** las comparaciones del original van como lista o en la prosa de los pasos.
- **No se usan** `code:wire`, `code:server`, `engines` ni `bridge:typescript`: Git es igual en cualquier lenguaje.
- **Un comando que abre un editor** (ratificado por el usuario el 2026-12-13; `reescribir-historia` es el ejemplo publicado) va en un bloque ` ```bash editor `. Antes de su salida lleva un bloque por cada vez que Git abre el editor: ` ```text editor `, lo que el editor muestra al abrirse (se corta con `[...]`), y ` ```text editado `, lo que el lector deja escrito al guardar. Un `editado` detrás de un `editor` es la misma vez; una vez sin `editado` es guardar y cerrar sin tocar nada. Las marcas no se ven. El comprobador abre un editor de prueba, compara lo mostrado y cuenta las veces.
- **Lo que cambia en cada ejecución** (los hilos y la velocidad de `git push` y `git fetch`) se muestra tal como salió y la frase dice que depende de la máquina; el comprobador no cuenta esos dos datos.
- **El contenido de un archivo que el lector crea en un bloque** (un heredoc) es parte del repositorio, como un mensaje de commit: no se traduce, tampoco sus comentarios ni el texto de un `echo`, porque cambiaría el hash del commit y la salida. Lo que haya que explicar de ese archivo va en la frase del paso.
- **Un bloque `text` que no es salida de Git** (el dibujo de las ramas de otro equipo, una lista de pull requests en `bad` y `good`) va sin palabras en español: solo nombres de rama, versiones y mensajes de commit, porque los bloques `text` son idénticos en los dos idiomas.
- **En una entrada de proyecto de Git,** cada parte es una sesión de terminal sobre el repositorio de la tienda: su primer bloque empieza con un comentario que dice dónde se ejecuta y en qué estado (`# en tienda-api/, en la rama main`) y cada bloque lleva debajo su salida real. Es la excepción a la regla de una sola parte que el lector ejecuta a mano. Ratificado por el usuario el 2026-12-13, con las dos entradas ya publicadas: una parte puede llevar varios bloques `bash`, uno por cada comando cuya salida se muestra, con una frase corta entre ellos donde haga falta; la nota de una parte puede llegar a cuatro frases cortas; y en una entrada que reúne accidentes (`proyecto-kit-de-rescate`) cada parte arranca de su propio estado, con el accidente ya hecho, y su comentario inicial dice qué acaba de pasar.
- **Un tema que reúne varias ideas con nombre propio** las explica ya en Entender, como en POO: con tres o más, en lista; con dos, en dos frases seguidas.
- **El tema modelo** de Git es `tres-areas`, publicado en `content/git/` y leído por el usuario en el piloto (2026-12-12), con las siete preguntas favorables. Para un comando que abre un editor, `reescribir-historia`; para una entrada de proyecto, `proyecto-un-cambio-de-la-rama-al-merge`.

## Entradas de proyecto

Una entrada de proyecto no explica un concepto: muestra varios temas trabajando juntos en la tienda. No tiene definición, analogía, entrevista ni malentendidos. Tiene dos secciones:

| Sección | Qué debe lograr | Extensión |
|---|---|---|
| `context` | Qué funcionalidad es, quién la usa y qué archivos se van a ver. Sin código. | 3 a 5 frases |
| `walkthrough` | El código real, dividido en partes (`### Parte 1. …`, `### Part 1. …`). Cada parte es un bloque de código que empieza con un comentario con la ruta del archivo, y una nota que explica qué hace y enlaza con `[[id]]` el tema donde se estudia. | 3 a 6 partes, bloques de 25 líneas como máximo, notas de 1 a 3 frases |

- Todo el código es de la tienda; aquí no hay pasos con código aislado.
- Excepción a la ruta del archivo (decidida por el usuario el 2026-11-17): una parte que no es un archivo de la tienda, sino algo que el lector ejecuta a mano para ver el resultado, empieza con un comentario que dice dónde se ejecuta (`# en la consola de Python, abierta en la carpeta tienda-api/`). Una entrada tiene como máximo una parte así, y es la última. En la pista Git todas las partes son así ([Temas de Git](#temas-de-git)).
- Cada tema que la entrada declara reunir aparece enlazado al menos una vez.
- La nota no vuelve a explicar el concepto: dice qué hace esa parte y envía al tema.
- Las reglas 2, 3 y 4 se aplican igual: términos explicados o enlazados, código corto y comentarios que dicen el porqué.

Ejemplo de una parte:

**Parte 2. Recibir y validar los datos del pedido**

```python
# app/pedidos/schemas.py
from pydantic import BaseModel, Field

class LineaCrear(BaseModel):
    producto_id: int
    cantidad: int = Field(gt=0)        # un pedido con 0 unidades no tiene sentido: se rechaza solo

class PedidoCrear(BaseModel):
    lineas: list[LineaCrear] = Field(min_length=1)   # al menos un producto
```

FastAPI compara lo que envía el cliente con `PedidoCrear` antes de ejecutar el endpoint. Si falta un campo o la cantidad es 0, responde 422 sin que escribas una sola comprobación. Cómo funcionan estos modelos está en [[modelos-y-response-model]], y por qué el código es 422 y no 400, en [[codigos-de-estado]].

## Temas modelo

Cuatro temas completos, de cuatro tipos distintos, y los temas modelo de SQL, de POO y de Git, que no se copian aquí: valen tal como están publicados (los dos de SQL, añadidos el 2026-12-08; el de POO, el 2026-12-10; el de Git, el 2026-12-13). Un tema nuevo se escribe imitando el que más se le parezca.

| Modelo | Tipo | Sirve de referencia para |
|---|---|---|
| 1. Decoradores | Concepto del lenguaje que se construye por capas | Python (lenguaje) |
| 2. Closures | Concepto que hoy comparte tema con otros tres | Temas con varios conceptos |
| 3. Caché HTTP | Protocolo: lo importante es la conversación por la red | REST |
| 4. Inyección con `Depends` | Mecanismo de un framework: lo importante es quién llama a quién y cuándo | FastAPI, SQL con ORM |
| `select-y-orden-de-ejecucion` (publicado en `content/sql/`) | Consulta de SQL: la consulta, su resultado real debajo y qué significa | SQL: temas de consultas |
| `claves-y-constraints` (publicado en `content/sql/`) | Diseño de tablas: la restricción, el error real, el ejemplo fuera de la tienda y el paso de proyecto | SQL: temas de diseño, índices y transacciones |
| `clases-y-objetos` (publicado en `content/oop/`) | Tema de POO: pasos con clases aisladas que la tienda no tiene, el paso de proyecto con código publicado y el puente con TypeScript | POO |
| `tres-areas` (publicado en `content/git/`) | Tema de Git: la frase, el grafo dibujado, el comando y su salida real, el rescate "Si te pasa" y la sección "En el equipo" | Git |

Los modelos muestran las secciones Entender, En código y Malentendidos. Las secciones `bridge:typescript`, `interview`, `bad` y `good` siguen la tabla anterior. Los modelos se escribieron antes de acordar la regla 6: a cada uno le falta su paso de proyecto, que se añade al reescribir el tema.

Los cuatro temas ya están publicados en `content/` (`decoradores`, `closures-y-lambdas`, `cache-http` e `inyeccion-con-depends`), completos y con cada dato confirmado en su fuente. Si un modelo y su tema publicado difieren, vale el tema publicado. El 2026-11-14 se corrigieron aquí los datos que esa confirmación encontró mal: el 304 del Modelo 3, que no repetía `Cache-Control`; la etiqueta `(disk cache)`, que no se pudo confirmar; lo que FastAPI lee de una función sin `functools.wraps`; y cuándo se ejecuta el código que sigue al `yield` de una dependencia.

---

### Modelo 1: Decoradores

#### definition

Un decorador es una función que **envuelve** a otra para hacer algo antes o después de ella, sin cambiar su código. Sirve para no repetir lo mismo (medir tiempo, escribir logs, comprobar permisos) en veinte funciones.

Solo necesitas una idea previa: en Python una función es un valor como cualquier otro. Se puede guardar en una variable, pasar como argumento y devolver desde otra función.

#### analogy

Un guardia en la puerta de una oficina. Tú vas a hablar con la contadora (la función original). El guardia (el decorador) te pide el carnet antes de entrar y anota la hora cuando sales. La contadora trabaja igual que siempre y no sabe que el guardia existe.

#### problem

Sin decoradores, el código de logs o de permisos se copia al principio de cada función, y el día que cambia hay que cambiarlo en todas. Con un decorador se escribe una vez y se aplica con una línea.

#### code:example

**Paso 1. Una función se puede pasar a otra función**

```python
def saludar():
    print("hola")

def ejecutar_dos_veces(func):   # func es una función, no su resultado
    func()
    func()

ejecutar_dos_veces(saludar)     # sin paréntesis: paso la función, no la llamo
# hola
# hola
```

**Paso 2. Un decorador hecho a mano**

`avisar` recibe una función y devuelve otra nueva que la llama por dentro. A esa función nueva se le suele llamar *wrapper* (envoltura).

```python
def avisar(func):            # 1. recibe la función original
    def envoltura():         # 2. crea una función nueva alrededor de ella
        print("antes")
        func()               # 3. llama a la original
        print("después")
    return envoltura         # 4. devuelve la nueva, sin ejecutarla

saludar = avisar(saludar)    # el nombre "saludar" ahora apunta a la envoltura
saludar()
# antes
# hola
# después
```

**Paso 3. La arroba es un atajo para esa última asignación**

```python
@avisar                      # igual que escribir: saludar = avisar(saludar)
def saludar():
    print("hola")
```

**Paso 4. La versión que se usa de verdad**

A la versión anterior le faltan tres cosas: aceptar argumentos, devolver el resultado y conservar el nombre de la función original.

```python
import functools

def avisar(func):
    @functools.wraps(func)                 # la envoltura conserva el nombre y los parámetros de func
    def envoltura(*args, **kwargs):        # acepta cualquier argumento...
        print(f"llamando a {func.__name__}")
        resultado = func(*args, **kwargs)  # ...y se lo pasa tal cual a la original
        return resultado                   # sin este return, quien llama recibe None
    return envoltura

@avisar
def sumar(a, b):
    return a + b

print(sumar(2, 3))
# llamando a sumar
# 5
```

**Paso avanzado. Un decorador que recibe argumentos**

Para escribir `@reintentar(3)` hace falta una capa más: `reintentar(3)` se ejecuta primero y devuelve el decorador de verdad.

```python
import functools

def reintentar(veces):                       # 1. recibe el argumento
    def decorador(func):                     # 2. este es el decorador de los pasos anteriores
        @functools.wraps(func)
        def envoltura(*args, **kwargs):
            for intento in range(veces):
                try:
                    return func(*args, **kwargs)   # si sale bien, termina aquí
                except ConnectionError:
                    if intento == veces - 1:       # era el último intento:
                        raise                      # deja salir el error
        return envoltura
    return decorador

@reintentar(3)               # igual que: consultar = reintentar(3)(consultar)
def consultar():
    ...                      # aquí iría una llamada a la red que puede fallar
```

#### myths

- **"El decorador se ejecuta cada vez que llamo a la función."** No: `avisar` se ejecuta una sola vez, cuando Python lee el `def`. Lo que se ejecuta en cada llamada es `envoltura`.
- **"`functools.wraps` es opcional."** Sin él, `sumar.__name__` devuelve `"envoltura"`, y Python ve los parámetros de la envoltura, `(*args, **kwargs)`, en lugar de `(a, b)`. FastAPI lee los parámetros de tu función para saber qué datos recibe el endpoint: sin `wraps`, los que encuentra no son los tuyos.
- **"`@avisar` y `@avisar()` son lo mismo."** El segundo llama primero a `avisar` y usa lo que devuelva como decorador. Solo funciona si el decorador fue escrito para recibir argumentos, como el del paso avanzado.

---

### Modelo 2: Closures

Hoy este concepto vive dentro de `funciones-y-closures`, junto con `*args`/`**kwargs`, lambdas y el valor por defecto mutable. Este modelo muestra cómo se explica **un** concepto de un tema que tiene varios: con su propia definición corta, su analogía y sus pasos. El usuario decidió partir ese tema en dos: `funciones-y-parametros` y `closures-y-lambdas`.

#### definition

Un closure es una función que **recuerda variables del lugar donde fue creada**, aunque ese lugar ya haya terminado de ejecutarse.

Aparece cuando defines una función dentro de otra y la de dentro usa una variable de la de fuera.

#### analogy

Una mochila. Cuando la función de dentro sale de la función de fuera, se lleva en la mochila las variables de fuera que usa. Cada vez que la llamas, abre la mochila y las encuentra tal como las dejó.

#### problem

Sin closures, para que una función recuerde algo entre llamadas (un contador, una configuración) necesitas una variable global o una clase. Con un closure, ese dato queda guardado dentro de la función y nadie más lo puede tocar.

#### code:example

**Paso 1. Una función de dentro puede leer variables de la de fuera**

```python
def crear_saludo(nombre):
    def saludar():
        print(f"hola, {nombre}")   # nombre no es de saludar: es de crear_saludo
    return saludar                 # devuelvo la función, sin llamarla

saludo_ana = crear_saludo("Ana")   # crear_saludo ya terminó...
saludo_ana()                       # ...pero saludar todavía recuerda "Ana"
# hola, Ana
```

**Paso 2. Cada closure tiene su propia mochila**

```python
saludo_ana = crear_saludo("Ana")
saludo_luis = crear_saludo("Luis")

saludo_ana()
# hola, Ana
saludo_luis()      # no se mezclan: cada llamada a crear_saludo creó su propio nombre
# hola, Luis
```

**Paso 3. Para cambiar la variable recordada hace falta `nonlocal`**

Leer la variable de fuera funciona sin más. Asignarle un valor nuevo, no: Python cree que estás creando una variable local distinta. `nonlocal` le dice "me refiero a la de fuera".

```python
def crear_contador():
    total = 0
    def siguiente():
        nonlocal total     # sin esta línea: UnboundLocalError en la línea de abajo
        total += 1         # cambia el total de crear_contador, no uno nuevo
        return total
    return siguiente

contar = crear_contador()
print(contar())
# 1
print(contar())            # el total se conservó entre llamadas
# 2
```

**Paso 4. La trampa del bucle**

El closure recuerda la **variable**, no el valor que tenía cuando se creó. Si la variable cambia después, el closure ve el valor nuevo.

```python
funciones = []
for numero in range(3):
    funciones.append(lambda: numero)   # las tres recuerdan la misma variable "numero"

print([f() for f in funciones])        # al llamarlas, el bucle ya terminó y numero vale 2
# [2, 2, 2]

funciones = []
for numero in range(3):
    funciones.append(lambda n=numero: n)   # n=numero copia el valor en ese momento

print([f() for f in funciones])
# [0, 1, 2]
```

#### myths

- **"El closure guarda una copia del valor."** Guarda la variable. Por eso en el paso 4 las tres funciones devuelven 2: todas miran la misma variable, que al final vale 2.
- **"Puedo modificar la variable de fuera sin más."** Puedes leerla. En cuanto escribes `total += 1` sin `nonlocal`, Python trata `total` como variable local, ve que no tiene valor y lanza `UnboundLocalError`.
- **"Un closure es algo raro que casi no se usa."** Todo decorador es un closure: la envoltura recuerda `func`, que es una variable de la función de fuera. Ver [[decoradores]].

---

### Modelo 3: Caché HTTP

En un tema de protocolo, el ejemplo principal no es código que se ejecuta sino una conversación entre el navegador y el servidor. Se parte en momentos y cada uno dice quién habla y qué decide.

#### definition

El caché HTTP permite que el navegador **guarde una respuesta y la reutilice**, en lugar de pedirla otra vez al servidor.

El servidor lo controla con dos cabeceras de la respuesta. `Cache-Control` dice si se puede guardar, quién puede guardarla y durante cuánto tiempo. `ETag` es un identificador de la versión del contenido: si el contenido cambia, el `ETag` cambia.

#### analogy

El menú del día de un restaurante, escrito en un tablero que dice "válido hasta las 3 p. m." (`max-age`). Antes de las 3 no le preguntas nada al mesero: ya lo leíste. Después de las 3 preguntas "¿sigue siendo el menú número 7?" (`If-None-Match` con el `ETag`). Si te responde "sí, el mismo" (`304`), no te lo vuelve a leer entero.

#### problem

Sin caché, cada visita descarga otra vez el mismo catálogo, aunque no haya cambiado: más espera para el usuario y más trabajo para el servidor.

Mal usado es peligroso. Si marcas como `public` una respuesta con datos personales, un servidor intermedio puede guardarla y entregarle a Pedro los pedidos de Ana.

#### code:wire

**Momento 1. Primera petición: el servidor responde y da permiso para guardar**

```http
GET /v1/productos/42 HTTP/1.1

HTTP/1.1 200 OK
Cache-Control: public, max-age=60    # cualquiera puede guardarla, durante 60 segundos
ETag: "a1b2c3"                       # identificador de esta versión del producto
{"id":42,"precio":38000}
```

**Momento 2. A los 30 segundos: no hay petición**

El navegador necesita el producto otra vez. Aún no pasaron los 60 segundos, así que usa su copia y **no envía nada al servidor**.

**Momento 3. A los 2 minutos: la copia caducó y el navegador pregunta si sigue valiendo**

```http
GET /v1/productos/42 HTTP/1.1
If-None-Match: "a1b2c3"              # "tengo la versión a1b2c3, ¿sigue siendo la actual?"

HTTP/1.1 304 Not Modified            # "sí, no cambió"
Cache-Control: public, max-age=60    # el 304 repite las cabeceras de caché del 200
ETag: "a1b2c3"
                                     # sin cuerpo: el navegador reutiliza su copia
```

Con las cabeceras del 304, el navegador renueva su copia: vuelve a valer 60 segundos. Si el producto hubiera cambiado, el servidor respondería `200 OK` con el producto nuevo y un `ETag` distinto, como en el momento 1.

#### code:server

```python
# app/productos/router.py
import hashlib, json
from fastapi import Request, Response

@router.get("/v1/productos/{id}")
def obtener_producto(id: int, request: Request, response: Response):
    producto = repository.buscar(id)   # se da por hecho: el producto como dict (sin el caso 404)
    # 1. El ETag es una huella del contenido: si el producto cambia, la huella cambia.
    etag = '"' + hashlib.md5(json.dumps(producto).encode()).hexdigest() + '"'   # entre comillas dobles
    cache = {"ETag": etag, "Cache-Control": "public, max-age=60"}
    # 2. ¿El navegador ya tiene esta versión? If-None-Match puede traer varias, separadas por comas.
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=cache)   # sin cuerpo, pero con sus cabeceras
    response.headers.update(cache)   # 3. si no la tiene, o cambió: el producto con sus cabeceras
    return producto
```

Este bloque es el del tema `cache-http` ya publicado, que se confirmó en la RFC 9110 (secciones 13.1.2 y 15.4.5): el 304 repite `Cache-Control` y `ETag`, porque el estándar lo exige.

#### bad

```http
GET /v1/clientes/me
Cache-Control: public, max-age=3600
```

`public` permite que la guarden servidores intermedios (un CDN, por ejemplo), que atienden a muchos usuarios. Durante una hora, quien pida `/v1/clientes/me` puede recibir los datos del primer cliente que la pidió.

#### good

```http
GET /v1/clientes/me
Cache-Control: private, no-cache
```

`private`: solo la guarda el navegador de ese usuario. `no-cache`: antes de reutilizarla, pregunta al servidor si sigue valiendo.

#### myths

- **"`no-cache` significa que no se guarda."** Sí se guarda. Significa "pregunta al servidor antes de usar la copia", como en el momento 3. La que prohíbe guardar es `no-store`.
- **"Solo el navegador guarda respuestas."** También las guardan los servidores que hay en el camino: CDN y proxies. Por eso `public` y `private` importan.
- **"Un 304 es un error."** Es la respuesta buena: quiere decir que tu copia sigue valiendo y que te ahorraste descargarla otra vez.

---

### Modelo 4: Inyección con `Depends`

En un tema de framework, lo que cuesta entender es lo que el framework hace sin que lo veas. Los pasos lo hacen visible: quién llama a quién y en qué momento.

#### definition

`Depends` sirve para decirle a FastAPI: "antes de ejecutar mi endpoint, ejecuta esta otra función y pásame lo que devuelva".

Esa otra función se llama **dependencia**. Se usa para lo que muchos endpoints necesitan por igual: abrir la conexión a la base de datos, leer el usuario del token o calcular la paginación.

#### analogy

Un cirujano y su instrumentista. El cirujano (tu endpoint) no va al almacén a buscar el bisturí ni lo esteriliza al terminar. El instrumentista (FastAPI) lo prepara antes de la operación, se lo pone en la mano y lo recoge al final. El cirujano solo dice qué necesita.

#### problem

Sin dependencias, cada endpoint repite las mismas líneas para abrir la sesión de base de datos o leer el token. Y en los tests no puedes cambiar la base de datos real por una de prueba, porque está escrita dentro de cada endpoint.

#### code:example

**Paso 1. Una dependencia es una función normal**

```python
from fastapi import Depends, FastAPI

app = FastAPI()

def paginacion(pagina: int = 1, tamano: int = 20) -> dict:
    # FastAPI saca pagina y tamano de la URL: /pedidos?pagina=2&tamano=10
    return {"offset": (pagina - 1) * tamano, "limit": tamano}

@app.get("/pedidos")
def listar_pedidos(pag: dict = Depends(paginacion)):   # sin paréntesis: le doy la función
    return pag    # FastAPI ya llamó a paginacion y dejó aquí su resultado

# GET /pedidos?pagina=2&tamano=10
# {"offset": 10, "limit": 10}
```

En cada petición el orden es: llega la petición, FastAPI ejecuta `paginacion`, y después ejecuta `listar_pedidos` con ese resultado.

**Paso 2. Una dependencia que abre algo y lo cierra al final**

Con `yield` en lugar de `return`, la función se queda en pausa mientras el endpoint trabaja y continúa cuando termina. Así se cierran recursos sin que el endpoint se entere.

```python
from sqlmodel import Session

def get_session():
    with Session(engine) as session:   # 1. abre la sesión (engine: la conexión ya configurada)
        yield session                  # 2. se la entrega al endpoint y espera
                                       # 3. cuando la respuesta ya salió, el with cierra la sesión

@app.get("/pedidos")
def listar_pedidos(session: Session = Depends(get_session)):
    return session.exec(select(Pedido)).all()   # usa la sesión; no la abre ni la cierra
```

**Paso 3. Un nombre corto para no repetir `Depends(...)`**

`Annotated` junta el tipo y la dependencia en un solo nombre que puedes reutilizar.

```python
from typing import Annotated

SessionDep = Annotated[Session, Depends(get_session)]   # "una Session que sale de get_session"

@app.get("/pedidos")
def listar_pedidos(session: SessionDep):     # igual que el paso 2, más corto
    return session.exec(select(Pedido)).all()

@app.get("/clientes")
def listar_clientes(session: SessionDep):    # se reutiliza en todos los endpoints
    return session.exec(select(Cliente)).all()
```

**Paso 4. En los tests se cambia la dependencia por otra**

```python
def get_session_de_prueba():
    with Session(engine_de_prueba) as session:   # una base de datos aparte, solo para tests
        yield session

# "cada vez que alguien pida get_session, usa esta otra función"
app.dependency_overrides[get_session] = get_session_de_prueba
```

Los endpoints no cambian ni una línea: siguen pidiendo `SessionDep` y reciben la sesión de prueba.

#### myths

- **"`Depends(get_session())` y `Depends(get_session)` son lo mismo."** Con paréntesis ejecutas la función tú, una sola vez al arrancar, y le pasas el resultado. FastAPI necesita la función sin llamar, para ejecutarla él en cada petición.
- **"La dependencia se crea una vez y se comparte."** Se ejecuta de nuevo en cada petición: cada petición recibe su propia sesión. Solo dentro de una misma petición, si dos piezas piden la misma dependencia, FastAPI la ejecuta una vez y les da el mismo resultado.
- **"Es magia del framework."** Es una función normal que FastAPI llama antes que la tuya. Puedes ponerle un `print` y verás que se ejecuta primero.

---

## Lista de comprobación de un tema

Antes de dar un tema por terminado, quien lo redacta comprueba cada punto. Si alguno es "no", el tema no está listo.

1. ¿La definición se entiende sin conocer ninguna otra palabra del tema?
2. ¿Cada término técnico está explicado la primera vez que aparece?
3. ¿La analogía dice qué parte corresponde a qué parte del concepto?
4. ¿El primer paso del ejemplo es más simple que el código real?
5. ¿Cada paso añade una sola idea?
6. ¿Ningún bloque pasa de 15 líneas?
7. ¿Cada bloque que imprime o devuelve algo muestra el resultado debajo? (Salvo los comandos que instalan o necesitan la red: regla 3.)
8. ¿Los comentarios explican el porqué, y no repiten lo que dice la línea?
9. ¿Cada malentendido dice qué se cree, qué pasa de verdad y por qué?
10. ¿La respuesta de entrevista usa solo términos que el tema ya explicó?
11. ¿Sigue siendo corto? Si una frase se puede quitar sin que se entienda menos, se quita.
12. ¿Todo lo que afirma el tema está confirmado, ejecutándolo o en su fuente oficial, y nada se escribió de memoria o por suposición?
13. ¿El último paso muestra el concepto dentro de la tienda, con la ruta del archivo y quién lo llama? (O, si no tiene lugar natural en la tienda, ¿está anotado el motivo?)
14. ¿Cada ejercicio pregunta solo lo que el tema explica en prosa, y cada nombre que usan su enunciado y sus opciones está presentado antes en una frase del tema, no solo dentro de un bloque de código?
15. ¿Cada cláusula o idea de un tema posterior que el tema nombra lleva una frase que dice qué hace y su enlace, y ningún detalle ni excepción suya? Si el paso no la muestra en un bloque, ¿dice la frase que se explica en un tema posterior? ¿Y cada ejemplo fuera de la tienda lleva la marca ` {fuera}` en su título?

Quien redacta ejecuta cada bloque de Python ejecutable y pega la salida real, no la que supone, y anota las fuentes de lo que no pudo ejecutar.

## Decisiones tomadas

Tomadas por el usuario el 2026-11-13, salvo la de los ejercicios, del 2026-11-14. El detalle técnico de cada una está en `design.md` del cambio `contenido-claro`.

| Decisión | Qué se decidió |
|---|---|
| Texto entre los bloques de código | Sí. Las secciones de código admiten pasos con título y texto. |
| Comentarios de código por idioma | Se traducen. La compilación comprueba que ambos idiomas tienen los mismos bloques y pasos. |
| Temas con varios conceptos | Caso por caso. Se parten ocho temas de Python; el resto quedan enteros. |
| Alcance de la reescritura | Los 41 temas, dentro de `contenido-claro`, con un piloto de siete piezas que el usuario lee antes de seguir. |
| Pistas que faltan (SQL, POO, Git) | Se redactan directamente con esta guía, usando la guía original solo como fuente de temas y datos. No se migran tal cual. |
| Verificación | Quien redacta ejecuta el código ejecutable y pasa la lista de comprobación. El usuario lee solo el piloto. |
| Paso avanzado | Un paso más al final, con el título "Avanzado", siempre visible. |
| Ejemplos de proyecto real | Un solo proyecto, la tienda en línea. Último paso de cada tema en el proyecto (regla 6) y entradas de proyecto cada cierto número de temas. |
| Dónde van las entradas de proyecto | Cinco en la pista Python y FastAPI; ninguna en HTTP y REST, que explica el protocolo y cuyo código real es la API. En las pistas siguientes se decide al definir cada una. |
| Salida de los comandos (2026-11-17) | Los comandos que instalan o necesitan la red no muestran su salida; llevan un comentario que dice qué hacen. |
| Parte que se ejecuta a mano (2026-11-17) | Una entrada de proyecto puede cerrar con una parte que no es un archivo de la tienda, si empieza diciendo dónde se ejecuta. |
| Ejercicios | Solo preguntan lo que el tema explica en prosa, con nombres ya presentados. Si no, se amplía el tema o se reescribe el enunciado; la respuesta no cambia. |
| Menciones a temas posteriores (2026-12-07) | Solo con una frase que diga qué hace y su enlace; sus detalles y excepciones van en su tema, con ejemplo. Si el paso no la muestra en un bloque, la frase dice que se explica en un tema posterior. |
| Marca del ejemplo fuera de la tienda (2026-12-07) | El título del paso termina en ` {fuera}`; la app muestra la etiqueta "No está en la tienda" (hasta la segunda lectura del piloto, "Fuera de la tienda") y un borde de otro color. Vale para todas las pistas. |
| Pista SQL (2026-12-07) | 16 temas y 2 entradas de proyecto; usa las tablas de la tienda sin cambiarla; resultado real bajo cada consulta; sección "En otros motores". Ver [Temas de SQL](#temas-de-sql). |
| Varias ideas en un tema de POO (2026-12-10) | Un tema que reúne varias ideas con nombre propio explica cada una con una frase ya en Entender; con tres o más, en lista. En `solid`, en español, con el nombre en inglés entre paréntesis. Ver [Temas de POO](#temas-de-poo). |
| Pista POO (2026-12-10) | 14 temas y 2 entradas de proyecto; la tienda no cambia y sigue hecha con funciones; pasos con clases aisladas, paso de proyecto y paso "Si la tienda lo hiciera"; la marca del ejemplo fuera de la tienda pasa a un borde discontinuo de color neutro en todas las pistas. Ver [Temas de POO](#temas-de-poo). |
| Dónde va un enlace en la frase (2026-12-11) | A un tema, entre paréntesis. A un concepto, en lugar de la palabra solo si la frase usa su nombre exacto; si usa otra forma ("inmutable" frente a "inmutabilidad"), entre paréntesis, detrás. Ver la regla 2. |
| Pista Git (2026-12-11) | 19 temas y 2 entradas de proyecto; los comandos se ejecutan en una copia reducida del repositorio de la tienda; salida real bajo cada comando; grafo dibujado con letras; sección "En el equipo"; sin puente con TypeScript. Ver [Temas de Git](#temas-de-git). |

## Para quien retome esto

- **Opus:** el trabajo está en el `tasks.md` del cambio en curso (`openspec list --json`). Cada tema se escribe imitando el modelo de su tipo y se pasa por la lista de comprobación. Si una regla de esta guía no encaja en un tema, no la adaptes: es una pregunta para Fable 5.2.
- **Fable, al definir una pista nueva:** el `content-map.md` de la pista nace con esta guía. Decide con el usuario qué temas llevan entrada de proyecto y amplía `openspec/proyecto-tienda.md` con lo que la pista necesite (por ejemplo, las tablas y consultas de la tienda en SQL).

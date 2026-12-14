# Contenido de la aplicación

Todo lo que se estudia en la app vive en esta carpeta. Al compilar (`npm run content`, que también se ejecuta solo antes de `npm run dev` y `npm run build`), el contenido se valida y se genera en `src/generated/` el grafo del cerebro, el índice del buscador y un archivo por tema e idioma. **Añadir un tema no exige tocar código**: aparece solo en el cerebro, en el buscador y en el sidebar.

Este documento explica el formato: qué archivos hay y qué comprueba la compilación. **Cómo se escribe** un tema (nivel de las explicaciones, pasos, código comentado, proyecto de ejemplo, ejercicios) lo fija la guía de redacción, [`openspec/guia-de-contenido.md`](../openspec/guia-de-contenido.md), que es la norma para todo el contenido. `content/` es la única fuente: se edita a mano.

## Estructura

```
content/
  tracks.yaml                 # las pistas
  <pista>/
    <tema>/
      meta.yaml               # lo que NO se traduce
      es.md                   # español
      en.md                   # inglés
```

- La carpeta de la pista se llama igual que su `id` en `tracks.yaml`.
- La carpeta del tema se llama igual que su `id` en `meta.yaml`.
- Los identificadores (pistas, temas y conceptos) usan minúsculas, dígitos y guiones (`idempotencia-en-la-practica`), son estables y no dependen del idioma. Un mismo id no puede repetirse entre pistas, temas y conceptos.

## `tracks.yaml`

```yaml
- id: rest
  abbr: RE              # dos letras mayúsculas: es el icono de la pista
  color: "#22d3ee"
  order: 1
  name: { es: HTTP y REST, en: HTTP & REST }
```

Una pista declarada sin temas se muestra como "Próximamente".

### Grupos de temas (opcional)

Una pista puede repartir sus temas en grupos con nombre. En el sidebar expandido y en la hoja de temas del teléfono, cada grupo aparece como un subtítulo encima de sus temas. Los grupos no son nodos del cerebro, no aparecen en el buscador, no tienen dirección propia y no cambian los botones anterior y siguiente, que recorren la pista por `order`.

```yaml
- id: python
  abbr: PY
  color: "#4ade80"
  order: 2
  name: { es: Python y FastAPI, en: Python & FastAPI }
  groups:                     # en el orden en que se muestran
    - { id: lenguaje, name: { es: Python, en: Python } }
    - { id: fastapi, name: { es: FastAPI, en: FastAPI } }
```

Reglas (la compilación falla y nombra el tema o el grupo):

- Si la pista declara `groups`, cada tema indica el suyo con `group` en `meta.yaml`; si no los declara, ningún tema puede indicar `group`.
- `group` debe ser uno de los ids de `groups` de su pista.
- Los temas de un mismo grupo son consecutivos según `order`.
- Los grupos aparecen, según `order`, en el mismo orden en que la pista los declara.

## `meta.yaml`

```yaml
id: idempotencia-en-la-practica
track: rest
order: 17                   # posición dentro de la pista
freq: often                 # always | often | sometimes
concepts:                   # conceptos cuyo hogar es este tema
  - clave-de-idempotencia
  - reintentos
related:                    # ids de otros temas o conceptos (opcional)
  - idempotencia
  - rate-limiting
demo: token-bucket          # opcional: solo ids con componente en src/demos/registry.ts
group: fastapi              # solo en pistas con grupos, y entonces obligatorio
```

**Concepto único:** cada concepto tiene un solo tema hogar (aparece en `concepts` de un solo tema). Si otro tema lo necesita, lo enlaza en `related` o con `[[id]]` en el texto; no lo vuelve a declarar.

Una carpeta de tema puede ser también una **entrada de proyecto** (`kind: project`): ver [Entradas de proyecto](#entradas-de-proyecto).

## `es.md` y `en.md`

Frontmatter en YAML y, debajo, el cuerpo en Markdown dividido en secciones con encabezados de nivel 2 cuyas **claves van en inglés y no se traducen**:

```markdown
---
title: Idempotencia en la práctica: claves y pagos duplicados
short: Idempotencia en la práctica   # opcional: 32 caracteres como máximo, sin HTML
summary: Una sola oración, sin HTML, de 140 caracteres como máximo.
concepts:
  clave-de-idempotencia:
    name: clave de idempotencia
    aliases: [idempotency key, Idempotency-Key]   # incluye el nombre en el otro idioma
  reintentos:
    name: reintentos
    aliases: [retries]
exercises:                  # opcional; puede faltar o ir vacío
  - type: choice
    prompt: ¿Qué método o respuesta corresponde?
    items:
      - q: Enunciado del ejercicio
        options: [GET, POST, PUT, PATCH]
        answer: 3           # índice de la opción correcta, desde 0
        why: Explicación que se muestra al responder.
  - type: choice
    prompt: ¿Qué imprime este código?
    items:
      - q: ¿Qué imprime?
        code: |             # opcional: código sin valla, se muestra resaltado en Python
          print(type(1 + 1.0))
        options: [int, float, str, error]
        answer: 1
        why: El int se promueve a float.
  - type: choice
    prompt: ¿Qué devuelve esta consulta?
    items:
      - q: ¿Cuántas filas devuelve?
        code: |
          SELECT id FROM cliente WHERE id > 2;
        lang: sql           # opcional: lenguaje del código, con los nombres de una valla; sin él, Python
        options: ['1', '2', '3', '4']
        answer: 1
        why: Los clientes 3 y 4.
  - type: classify
    prompt: ¿Qué método HTTP corresponde?
    categories: [GET, POST, PUT, PATCH, DELETE]   # 2 o más, distintas
    items:
      - text: Cambiar solo el teléfono de un cliente
        category: PATCH     # debe ser una de categories
        why: Modificación parcial.
  - type: verdict
    prompt: Revisa este diseño: ¿cada endpoint está bien o tiene un error?
    items:
      - statement: POST /v1/crearPedido
        ok: false
        why: Verbo en la URL. Debería ser POST /v1/pedidos.
---

## definition

Texto en Markdown. Se puede enlazar otro tema o concepto con [[rate-limiting]].

## analogy

## problem
...
```

El título corto (`short`) es opcional. Si un idioma lo tiene, el otro también. Se usa en las filas del sidebar, en la hoja de temas del teléfono y como nombre del tema en el cerebro; el lector, el buscador, los relacionados, los enlaces y los botones anterior y siguiente muestran siempre `title`. El buscador no indexa `short`.

### Ejercicios

Tres tipos de grupo, cada uno con su `prompt` (enunciado del grupo). En los tres, la app marca si la respuesta es correcta y muestra `why`, sin guardar nada.

- `choice`: opción múltiple. Cada ítem tiene `q`, `options`, `answer` (índice desde 0) y `why`, y puede llevar `code`, un bloque que se muestra resaltado entre el enunciado y las opciones. El código se resalta en Python, salvo que `lang` declare otro lenguaje con los mismos nombres que una valla (`sql`, `text`…). Los dos idiomas deben resolver al mismo lenguaje: `sql` en uno y nada en el otro es un error de compilación que nombra el tema.
- `verdict`: el usuario juzga si `statement` está bien (`ok: true`) o tiene un error (`ok: false`).
- `classify`: el usuario asigna cada caso a una categoría. El grupo tiene `categories` (2 o más, distintas) e `items`, cada uno con `text`, `category` (una de `categories`) y `why`. Cada caso se muestra con un botón por categoría y se responde por separado.

### Claves de sección

| Clave | Obligatoria | Pestaña | Contenido |
|---|---|---|---|
| `definition` | sí | Entender | definición (sin rótulo, párrafo inicial) |
| `analogy` | sí | Entender | analogía |
| `problem` | sí | Entender | qué problema resuelve |
| `code:example` | no | En código | ejemplo principal ("Paso a paso"): al menos dos [pasos con título](#pasos-con-título), con bloques de código y texto entre ellos |
| `code:wire` | no | En código | la petición tal como viaja por la red |
| `code:server` | no | En código | el ejemplo del lado del servidor (FastAPI) |
| `bad` y `good` | no, pero van juntas | En código | ejemplo riesgoso y ejemplo correcto; cada uno puede llevar, debajo del código, un párrafo con una nota que lo explica |
| `bridge:typescript` | no | En código | puente con el frontend (TypeScript) |
| `interview` | sí | En la entrevista | respuesta modelo para decir en voz alta |
| `myths` | sí | En la entrevista | malentendidos comunes, como lista |
| `engines` | no | En la entrevista | "En otros motores": diferencias con otros motores de base de datos, como lista (pista SQL) |
| `team` | no | En la entrevista | "En el equipo": de 2 a 4 prácticas que acordaría un equipo, como lista (pista Git) |

- El orden de las secciones dentro de cada pestaña es el de la tabla.
- Los bloques de código van entre vallas de tres comillas invertidas. Lenguaje de resaltado:
  - Si la valla declara un lenguaje (` ```python `), ese lenguaje manda, en cualquier sección. Admitidos: `python` (`py`), `http`, `json`, `bash` (`sh`), `typescript` (`ts`), `sql` y `text` (`txt`), que se muestra con la tipografía y el fondo de código pero sin colores. Cualquier otro lenguaje en la valla es un error de compilación que nombra el archivo y el lenguaje.
  - Solo cuenta la primera palabra de la valla. Lo que va después es una marca para los scripts de verificación, que el lector no ve: ` ```sql sin-ejecutar ` (ver [Temas de SQL](#temas-de-sql)), ` ```bash sin-ejecutar `, ` ```text grafo ` y las del editor, ` ```bash editor `, ` ```text editor ` y ` ```text editado ` (ver [Temas de Git](#temas-de-git)).
  - Si no lo declara: en `code:server`, Python; en `code:wire`, `bad` y `good`, Python si el bloque contiene `def `, `@app.` o `import `, y HTTP en otro caso; en el resto, HTTP.
  - En `code:example` (y en `walkthrough` de una entrada de proyecto) cada valla debe declarar su lenguaje; si no, la compilación falla.
- La nota de `bad` o `good` es Markdown normal tras el bloque de código:

  ````markdown
  ## bad

  ```python
  def agregar(item, carrito=[]): ...
  ```

  La lista por defecto se crea una sola vez y se comparte entre llamadas.
  ````
- Los rótulos visibles ("Analogía", "Así viaja por la red"…) salen de `src/locales/*.json`, no del contenido.
- La pestaña Practicar solo aparece si el tema tiene ejercicios o una demo.

### Pasos con título

En `code:example`, `code:wire` y `code:server` (y en las dos secciones de una entrada de proyecto), un encabezado de nivel 3 es el título de un paso. Debajo puede llevar texto, uno o más bloques de código y más texto. El lector lo muestra como un subtítulo encima de su contenido.

````markdown
## code:example

### Paso 1. Una función se puede pasar a otra función

Texto opcional antes del bloque.

```python
def saludar():
    print("hola")
```

Texto opcional después del bloque.

### Paso 2. Un decorador hecho a mano
````

- El título se escribe completo, con su número: `Paso 1.` y `Step 1.`; en la conversación por la red de un tema de HTTP y REST, `Momento 1.` y `Moment 1.`; en una entrada de proyecto, `Parte 1.` y `Part 1.`. La compilación no numera ni comprueba la numeración.
- El paso de proyecto lleva "En el proyecto:" tras el número (`### Paso 5. En el proyecto: …`; en inglés, "In the project:"). Un paso avanzado va al final y empieza por `Avanzado.` (`Advanced.`) en lugar del número.
- `code:example` necesita **al menos dos pasos**; si tiene menos, la compilación falla y nombra el archivo. `code:wire` y `code:server` no tienen mínimo.
- Un `###` dentro de un bloque de código no es un título de paso. En cualquier otra sección, un `###` es un error de compilación que nombra el archivo y la sección.
- **Paso fuera de la tienda.** Un paso o un momento que es un ejemplo fuera del proyecto de ejemplo (convención 9 de [`openspec/proyecto-tienda.md`](../openspec/proyecto-tienda.md)) termina su título con la marca ` {fuera}`, separada por un espacio: `### Paso 4. Si la tienda lo hiciera: \`CHECK\` {fuera}`. La compilación quita la marca del título y deja el paso entero, del título al paso siguiente, dentro de un bloque señalado; el lector le pone la etiqueta "No está en la tienda" ("Not in the store") y un borde lateral de otro color. Vale en cualquier sección que admite pasos. Un título que termine con otra palabra entre llaves (` {aparte}`) es un error de compilación que nombra el archivo. El título sigue diciendo con palabras que no es la tienda.

### Paridad entre idiomas

`es.md` y `en.md` deben tener las mismas secciones, los mismos conceptos y los mismos ejercicios (mismo número de grupos e ítems, y las mismas respuestas; en `classify`, el mismo número de categorías y, en cada caso, la categoría correcta en la misma posición). Si un idioma tiene `short`, el otro también.

**Paridad de código.** En cada sección, los dos idiomas tienen el mismo número de bloques de código, en el mismo orden y con el mismo lenguaje resuelto, y el mismo número de títulos de paso, con la marca ` {fuera}` en los mismos pasos; si no, la compilación falla y nombra el tema y la sección. No se comprueba que el código sea idéntico: por convención, entre idiomas solo cambian los comentarios y los textos que el código imprime o devuelve al usuario, que van traducidos; los nombres de variables, funciones, clases y rutas son los mismos.

## Temas de SQL

Lo propio de la pista SQL; el resto de este documento vale igual. La redacción sigue `openspec/guia-de-contenido.md`, sección "Temas de SQL".

- **El resultado va debajo de la consulta.** Tras cada bloque ` ```sql ` va un bloque ` ```text ` con lo que devolvió PostgreSQL 17, en el formato de `psql`: la tabla con su última línea, `(N rows)`, el mensaje de error (`ERROR:` y `DETAIL:`) o la etiqueta de una sentencia que no devuelve filas (`INSERT 0 1`, `BEGIN`). Es salida real: queda en inglés en los dos idiomas, y los dos idiomas llevan el mismo resultado. Los comentarios `--` de la consulta sí se traducen; una consulta que da un error de sintaxis o de columna no lleva comentarios, porque PostgreSQL muestra la línea del error tal como se escribió.
- **Las tablas son las de la tienda** (`cliente`, `producto`, `pedido`, `lineapedido` y `pago`) con las filas de `scripts/check/sql/datos.sql`. Su forma está en `scripts/check/sql/esquema.sql`, que sale de la migración de la tienda.
- **Un bloque que no se ejecuta** (un fragmento, un `CREATE TABLE` que ya existe, una consulta que necesita dos conexiones) lleva `sin-ejecutar` en la valla: ` ```sql sin-ejecutar `. El bloque ` ```text ` que lo sigue, si lo hay, no se compara.
- **Comprobación.** `scripts/check/sql/verificar.ts` ejecuta los bloques ` ```sql ` de cada tema, en orden y en una sola sesión, sobre una base recién creada con `esquema.sql` y `datos.sql`, y compara cada resultado con el bloque ` ```text ` que lo sigue. Cada tema y cada idioma empiezan con la base limpia: lo que un tema cambia no hay que deshacerlo. No entra en `npm test`, porque necesita Docker. Desde la raíz del repositorio:

  ```bash
  docker compose -f scripts/check/sql/compose.yaml up -d   # PostgreSQL 17, en el puerto 5433
  npx tsx scripts/check/sql/verificar.ts                    # todas las piezas de content/sql/
  npx tsx scripts/check/sql/verificar.ts <id> --salida      # una pieza, y lo que devolvió cada bloque
  npx tsx scripts/check/sql/verificar.ts <id> --ejercicios  # además, lo que devuelve el código SQL de cada ejercicio
  ```

  Termina con código 1 si un resultado no coincide, si un bloque sin resultado escrito da un error o si los dos idiomas no tienen los mismos bloques y resultados.
- **El código de Python de un tema de SQL** (los pasos de proyecto, y los de `inyeccion-sql` y `n-mas-1-y-orm`) no lo ejecuta `verificar.ts`: se ejecuta a mano contra el mismo contenedor, con el entorno de `scripts/check/entorno/` (`uv run --project scripts/check/entorno python <archivo>`). Lo que se pega de un registro (el de SQLAlchemy con `echo=True`, o el de PostgreSQL con `log_statement`) va en un bloque ` ```text ` después del de Python, que el script no compara, y el texto dice qué líneas se dejaron fuera.

## Temas de POO

Lo propio de la pista POO (`content/oop/`); el resto de este documento vale igual. La redacción sigue `openspec/guia-de-contenido.md`, sección "Temas de POO". El tema que fija el patrón es `clases-y-objetos`.

- **Tres clases de paso.** La tienda está hecha con funciones y módulos, y la pista no la cambia:
  - **Pasos con código aislado**, con clases pequeñas que la tienda no tiene (`Carrito`, `Factura`, `Inventario`…). Sin marca.
  - **El paso de proyecto** (`### Paso N. En el proyecto: …`), el último numerado, con código ya publicado de la tienda copiado de su tema, que empieza con el comentario de la ruta del archivo.
  - **El paso "Si la tienda lo hiciera: …"**, con la marca ` {fuera}`, para una idea que la tienda no usa. Uno por tema como máximo, justo antes del paso de proyecto.
- **Regla de los nombres.** Fuera de un paso marcado ` {fuera}` y del paso de proyecto, ningún bloque (tampoco `bad`, `good` ni el código de un ejercicio) define una clase con el nombre de una de la tienda: `Producto`, `Cliente`, `Pedido`, `LineaPedido`, `Pago`, `Settings`, `StockInsuficiente`, `EmailYaRegistrado` ni sus modelos de entrada y salida. Lo comprueba `scripts/content/pista-poo-completa.test.ts`, que fija además las 16 piezas de la pista, sus tres grupos, el hogar de cada concepto y los enlaces desde la pista Python.
- **Secciones:** las de un tema de Python, sin `code:wire`, `code:server` ni `engines`.
- **Comprobación.** `scripts/check/python-blocks.py` ejecuta cada bloque de Python de un tema y compara su salida con la escrita debajo (`# …`); de un error, solo la última línea del traceback, y una dirección de memoria se escribe `0x...`. En `code:example` los bloques se acumulan: un paso ve las clases y los objetos de los anteriores. No entra en `npm test`. Desde la raíz del repositorio, con el entorno de uv de `scripts/check/entorno/`:

  ```bash
  uv run --project scripts/check/entorno python scripts/check/python-blocks.py content/oop/<tema>/es.md content/oop/<tema>/en.md
  ```

  Termina con código 1 si una salida no coincide o un bloque pasa de 15 líneas. Un comentario en la columna 0 de un bloque se lee como salida: lo que no es salida va al final de una línea de código o en el texto. Un ejemplo de varios archivos se escribe como en la pista Python: cada archivo en un bloque cuya primera línea es su ruta (`# config.py`), y la ejecución en un bloque `bash` (`python3 main.py`) con su salida debajo.

## Temas de Git

Lo propio de la pista Git (`content/git/`); el resto de este documento vale igual. La redacción sigue `openspec/guia-de-contenido.md`, sección "Temas de Git". El tema que fija el patrón es `tres-areas`.

- **El repositorio de ejemplo.** Todos los comandos se ejecutan en una copia reducida del repositorio de la tienda, `tienda-api`, con una historia fija de seis commits hechos con código publicado: A, B y E en `main`; C y D en la rama `descuento`; y F, de Diego, en `main`, solo en algunos estados. Quien teclea es el lector, como Carla. Está definido en `scripts/check/git/historia.ts`, y lo que contiene, en `openspec/proyecto-tienda.md` ("El repositorio de la tienda en la pista Git"). No hay paso "En el proyecto:".
- **Un paso** lleva una o dos frases, el grafo dibujado de antes y de después si el paso cambia la historia, un bloque ` ```bash ` con los comandos y, debajo, un bloque ` ```text ` con la salida real, tal como la dio Git. Un bloque `bash` lleva como mucho un comando que imprime algo, y es el último: si dos imprimen, se parte en dos bloques. La salida no se retoca: se acorta con una opción del comando (`-s`, `--oneline`, `--stat`) y, si aun así pasa de 15 líneas, se corta por el final con una última línea `[...]`.
- **Sin traducir.** Los comandos, los mensajes de commit, los nombres de rama y de archivo, los hashes y las salidas son iguales en los dos idiomas; se traducen el texto y los comentarios `#`.
- **Marcas**, tras el lenguaje de la valla:
  - ` ```bash sin-ejecutar `: lo que necesita la red de verdad, una cuenta de GitHub o una herramienta que no está instalada. No lleva salida debajo, y un comentario dice qué hace.
  - ` ```bash editor `: un comando que abre un editor (`git rebase -i`, un `reword`). Lo siguen, antes de su salida, un bloque por cada vez que Git abre el editor: ` ```text editor `, lo que el editor muestra al abrirse (se puede cortar por el final con `[...]`), y ` ```text editado `, lo que el lector deja escrito al guardar. Un `editado` detrás de un `editor` es la misma vez; si va solo, es una vez cuyo contenido al abrirse no se muestra. Una vez sin `editado` es guardar y cerrar sin tocar nada. Un comando que abre un editor sin esta marca falla a la vista en el comprobador.
  - ` ```text grafo `: el dibujo de la historia. Una letra por commit (la misma en toda la pista), unidos por `---`, las ramas en diagonal con `/` y `\`, el nombre de cada rama a la derecha de su punta y `← HEAD` junto a la rama en la que estás. Varios nombres en la misma punta, separados por comas o en la línea de abajo, solos. Como mucho 38 caracteres de ancho.
- **Secciones:** sin `code:wire`, `code:server`, `engines` ni `bridge:typescript`; con `team` cuando el tema tiene prácticas de equipo.
- **Comprobación.** `scripts/check/git/verificar.ts` monta el repositorio de ejemplo en una carpeta temporal, ejecuta en orden los bloques `bash` de cada sección dentro de una pseudoterminal de 80 columnas (como la del lector: así salen las etiquetas `(HEAD -> main)` de `git log`) y compara lo que queda en la pantalla con el bloque `text` que sigue. En un bloque `bash editor`, Git abre `scripts/check/git/editor.py` en lugar del editor del lector: copia lo que Git le pasa, para compararlo con cada `text editor`, y escribe cada `text editado`. Dos datos de `git push` y `git fetch` cambian en cada ejecución sin que cambie el contenido, los hilos de `Delta compression using up to N threads` y la velocidad de envío (`… | 1.15 MiB/s`): el texto muestra lo que salió en la máquina con la que se escribió la pista, su frase dice que varían, y al comparar no cuentan. Comprueba también cada grafo contra el repositorio en ese punto (letras, padres, ramas y HEAD), y que los dos idiomas tienen los mismos comandos, salidas y grafos. Autor, fechas, idioma y largo de los hashes son fijos, así que los hashes salen iguales en cada ejecución; no lee ni toca la configuración de Git de la máquina, y borra su carpeta al terminar. Cada pieza declara en `scripts/check/git/piezas/<id>.ts` su estado de partida (`base`, `conflicto`, `remoto` o `vacio`), lo que el lector ya hizo antes de empezar (`preparar`) o antes de un paso (`antes`), y la letra de los commits que crea. Un estado propio de una sola pieza se monta en su `preparar` sobre uno de los cuatro (así se hace `largo`, la historia larga de `bisect-blame-y-log`). Cada sección (`code:example`, `bad`, `good`, `walkthrough`) empieza en un montaje nuevo, que borra todo lo de la carpeta temporal, también lo que un paso crea al lado del repositorio (un clon); dentro de una sección, `r.montar(...)` en `antes` vuelve a empezar desde un estado. No entra en `npm test`; necesita `git` y `python3`. Desde la raíz del repositorio:

  ```bash
  npx tsx scripts/check/git/verificar.ts                 # todas las piezas de content/git/
  npx tsx scripts/check/git/verificar.ts <id> --salida   # una pieza, y lo que dio cada bloque
  npx tsx scripts/check/git/verificar.ts <id> --grafos   # en cada grafo, git log --graph con la letra de cada commit
  ```

  Termina con código 1 si una salida o un grafo no coinciden, si un bloque sin salida escrita imprime algo o falla, o si los dos idiomas difieren. Las salidas de la pista se obtuvieron con Git 2.54.0.
- **Entradas de proyecto de Git.** Cada parte de `walkthrough` es una sesión de terminal sobre el repositorio de ejemplo: su primer bloque `bash` empieza con un comentario que dice dónde se ejecuta y en qué estado (`# en tienda-api/, en la rama main`), y puede llevar varios bloques, uno por comando que imprime, cada uno con su salida debajo. `walkthrough` es una sola sección para el comprobador: las partes siguen la misma sesión, salvo que la pieza vuelva a montar un estado en `antes` (`parte-N`), como hace `proyecto-kit-de-rescate`, cuyas partes empiezan cada una con su accidente ya hecho.

## Entradas de proyecto

Una entrada de proyecto muestra, parte por parte, una funcionalidad completa del proyecto de ejemplo (la tienda) y enlaza el tema donde se estudia cada parte. Es una carpeta más de la pista, con su `meta.yaml`, `es.md` y `en.md`, y `kind: project`:

```yaml
id: proyecto-crear-pedido
track: python
order: 23
group: fastapi
kind: project
covers:                 # temas que reúne, de cualquier pista
  - rutas-y-parametros
  - modelos-y-response-model
  - codigos-de-estado
```

- `covers` es obligatorio, con al menos dos temas distintos. Cada uno debe existir y no puede ser un concepto, otra entrada de proyecto ni la propia entrada.
- No puede declarar `freq`, `concepts`, `related` ni `demo`. Su `es.md` y su `en.md` llevan `title`, `summary` y, si se quiere, `short`, pero no `concepts` ni `exercises`.
- Su cuerpo tiene exactamente dos secciones, las dos obligatorias, y ninguna de las de un tema:

| Clave | Rótulo | Contenido |
|---|---|---|
| `context` | Qué vamos a construir | Qué funcionalidad es, quién la usa y qué archivos se van a ver. Sin código. |
| `walkthrough` | El código, parte por parte | Partes con título (`### Parte N. …`), cada una con un bloque de código que declara su lenguaje y empieza con un comentario con la ruta del archivo, y una nota que enlaza con `[[id]]` el tema donde se estudia. |

- Cada tema de `covers` debe aparecer enlazado con `[[id]]` en `walkthrough`, en los dos idiomas; si falta alguno, la compilación falla y lo nombra.
- La paridad de código entre idiomas se aplica igual.
- En la app se abre en el mismo panel que un tema, sin pestañas: `context`, `walkthrough` y la lista "Temas que reúne este proyecto". En el sidebar aparece en la posición de su `order`, sin marca de frecuencia; en el cerebro es un nodo de su pista unido a cada tema de `covers`; el buscador lo indexa como un tema.

## Pasos para añadir un tema

1. Crea la carpeta `content/<pista>/<id-del-tema>/`.
2. Escribe `meta.yaml` con `id`, `track`, `order`, `freq`, `group` si la pista tiene grupos y, si los tiene, `concepts`, `related` y `demo`.
3. Escribe `es.md` y `en.md` con el frontmatter (`title`, `summary`, `short` si quieres un título corto, el nombre y los alias de cada concepto de `meta.yaml`, y `exercises` si hay) y al menos las cinco secciones obligatorias.
4. Ejecuta `npm run content`. Si algo no cuadra, la compilación falla con un mensaje que nombra el archivo o el tema y el identificador. Con `npm run dev` en marcha no hace falta ejecutarlo: se relanza solo al guardar.
5. Abre la app: el tema aparece como nodo en el cerebro, como resultado en el buscador y como ítem bajo su pista en el sidebar.

## Pasos para añadir una pista

1. Añade la pista a `tracks.yaml` con `id`, `abbr`, `color`, `order` y `name` en ambos idiomas y, si sus temas se reparten en grupos, `groups`.
2. Ejecuta `npm run content`: la pista aparece como "Próximamente" en el sidebar, la barra inferior del teléfono y el cerebro.
3. Crea la carpeta `content/<id-de-la-pista>/` y añade sus temas con los pasos anteriores. En cuanto tenga un tema deja de ser "Próximamente".

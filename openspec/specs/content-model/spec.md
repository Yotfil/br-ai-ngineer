# content-model Specification

## Purpose
Define cómo se organiza el material de estudio en pistas, temas y conceptos, y garantiza que cada concepto exista una sola vez y que todo contenido nuevo aparezca automáticamente en la aplicación.

## Requirements

### Requirement: Jerarquía de pista, tema y concepto
El contenido SHALL organizarse en tres niveles: pistas, temas que pertenecen a una pista, y conceptos que pertenecen a un tema. Cada elemento SHALL tener un identificador estable e independiente del idioma.

#### Scenario: Tema con sus conceptos
- **WHEN** se consulta el tema "Idempotencia en la práctica: claves y pagos duplicados" de la pista HTTP y REST
- **THEN** el sistema lo presenta bajo esa pista, con sus conceptos asociados: la clave de idempotencia y los reintentos

### Requirement: Estructura fija de un tema
Cada tema SHALL ofrecer un título, un resumen de una línea, una frecuencia de aparición en entrevistas y las secciones definición, analogía, problema que resuelve, respuesta de entrevista y malentendidos. SHALL poder ofrecer además, de forma opcional: la petición tal como viaja por la red, el ejemplo del lado del servidor, el par de ejemplo riesgoso y ejemplo correcto, y el puente con otra tecnología. El ejemplo riesgoso y el correcto SHALL ir siempre juntos.

#### Scenario: Tema sin puente
- **WHEN** un tema no incluye puente con TypeScript
- **THEN** el tema se muestra completo y sin un bloque de puente vacío

#### Scenario: Tema descriptivo sin ejemplo riesgoso y correcto
- **WHEN** un tema no incluye el par de ejemplo riesgoso y correcto
- **THEN** el tema se compila y se muestra sin ese bloque

#### Scenario: Ejemplo riesgoso sin su par
- **WHEN** se compila el contenido y un tema tiene ejemplo riesgoso pero no ejemplo correcto
- **THEN** la compilación falla y el mensaje nombra el tema y la sección ausente

#### Scenario: Tema al que le falta una sección obligatoria
- **WHEN** se compila el contenido y a un tema le falta la definición
- **THEN** la compilación falla y el mensaje nombra el tema y la sección ausente

### Requirement: Pistas declaradas sin contenido
El contenido SHALL poder declarar una pista que todavía no tiene temas. Cada pista SHALL tener un nombre por idioma, un color y una abreviatura de dos letras que la identifica visualmente.

#### Scenario: Pista sin temas
- **WHEN** se compila el contenido con una pista declarada que no tiene temas
- **THEN** la compilación termina bien y la pista queda disponible para mostrarse como "Próximamente"

### Requirement: Concepto único
Cada concepto SHALL tener exactamente un tema hogar. Cuando otro tema necesite ese concepto, SHALL enlazarlo en lugar de volver a explicarlo.

#### Scenario: Concepto declarado en dos temas
- **WHEN** se compila el contenido y el mismo identificador de concepto aparece como propio de dos temas
- **THEN** la compilación falla y el mensaje nombra el concepto y ambos temas

#### Scenario: Concepto usado desde otro tema
- **WHEN** un tema declara como relacionado un concepto cuyo hogar es otro tema
- **THEN** ambos temas quedan conectados y el concepto sigue apareciendo una sola vez

### Requirement: Relaciones explícitas validadas
Los temas SHALL poder declarar relaciones con otros temas o conceptos, tanto en sus metadatos como mediante enlaces dentro del texto. Toda relación SHALL apuntar a un elemento existente. Un enlace dentro del texto SHALL crear además una conexión entre ambos en el cerebro.

#### Scenario: Relación rota
- **WHEN** se compila el contenido y un tema declara como relacionado un identificador que no existe
- **THEN** la compilación falla y el mensaje nombra el tema y el identificador

#### Scenario: Enlace en el texto crea conexión
- **WHEN** el texto de un tema enlaza a otro tema que no figura entre sus relacionados
- **THEN** ambos temas aparecen conectados en el cerebro

### Requirement: El contenido nuevo aparece sin cambios de código
Al añadir un tema válido al contenido, el sistema SHALL incluirlo en el cerebro, el buscador y el sidebar tras recompilar, sin modificar código de la aplicación.

#### Scenario: Tema añadido
- **WHEN** se añade un tema nuevo con sus dos idiomas y se recompila
- **THEN** el tema aparece como nodo en el cerebro, como resultado en el buscador y como ítem bajo su pista en el sidebar

### Requirement: Pista HTTP y REST completa
El sistema SHALL incluir los 20 temas de la guía original de HTTP y REST, cada uno con las secciones y los ejercicios que tenga en la guía, en español e inglés.

#### Scenario: Cobertura de la guía original
- **WHEN** se lista la pista HTTP y REST
- **THEN** aparecen 20 temas, en el mismo orden que en la guía original

### Requirement: Ejercicios con respuesta inmediata
Un tema SHALL poder tener cero o más grupos de ejercicios, cada grupo con un enunciado. Los ejercicios SHALL ser de tres tipos: de opción múltiple; de veredicto, donde el usuario juzga si una afirmación o un diseño está bien o tiene un error; y de clasificación, donde el usuario asigna cada caso a una de las categorías del grupo. Una pregunta de opción múltiple SHALL poder incluir un bloque de código y declarar su lenguaje; si no lo declara, el bloque SHALL resaltarse como Python. En los tres tipos, el sistema SHALL indicar si la respuesta elegida es correcta y mostrar la explicación, sin guardar el resultado.

#### Scenario: Respuesta incorrecta en opción múltiple
- **WHEN** el usuario elige una opción incorrecta en un ejercicio de opción múltiple
- **THEN** la opción se marca como incorrecta y se muestra la explicación

#### Scenario: Opción múltiple con código
- **WHEN** el usuario abre un ejercicio "¿Qué imprime este código?" del tema "Tipado dinámico y type hints"
- **THEN** ve el enunciado, el bloque de código resaltado y, debajo, las opciones

#### Scenario: Opción múltiple con código SQL
- **WHEN** el usuario abre un ejercicio "¿Qué devuelve esta consulta?" de un tema de la pista SQL cuyo código declara SQL como lenguaje
- **THEN** ve el enunciado, la consulta resaltada como SQL y, debajo, las opciones

#### Scenario: Lenguaje del código distinto entre idiomas
- **WHEN** se compila el contenido y el código de un ejercicio declara SQL en español y no declara lenguaje en inglés
- **THEN** la compilación falla y el mensaje nombra el tema

#### Scenario: Ejercicio de veredicto
- **WHEN** en el tema "Diseño de una API REST" el usuario marca "Está bien" en un endpoint que tiene un error
- **THEN** la respuesta se marca como incorrecta y se muestra la explicación del error

#### Scenario: Ejercicio de clasificación
- **WHEN** en el tema "Estructuras de datos: list, tuple, dict y set" el usuario asigna "Emails únicos que ya recibieron la promo" a la categoría "list"
- **THEN** la respuesta se marca como incorrecta y se muestra la explicación

#### Scenario: Categoría inexistente
- **WHEN** se compila el contenido y un caso de un ejercicio de clasificación tiene como respuesta una categoría que su grupo no lista
- **THEN** la compilación falla y el mensaje nombra el tema

#### Scenario: Enunciado del grupo
- **WHEN** el usuario ve un grupo de ejercicios
- **THEN** el grupo aparece encabezado por su enunciado

#### Scenario: Tema sin ejercicios
- **WHEN** se compila un tema que no tiene ningún grupo de ejercicios
- **THEN** la compilación termina bien

#### Scenario: Volver al tema
- **WHEN** el usuario responde un ejercicio, sale del tema y vuelve a abrirlo
- **THEN** el ejercicio aparece sin responder

### Requirement: Grupos de temas dentro de una pista
Una pista SHALL poder declarar grupos con nombre por idioma, y cada uno de sus temas SHALL pertenecer entonces a exactamente uno de ellos. Los temas de un grupo SHALL ser consecutivos en el orden de la pista, y los grupos SHALL seguir el orden en que la pista los declara. Una pista sin grupos SHALL seguir funcionando como una lista única.

#### Scenario: Pista con grupos
- **WHEN** se compila la pista Python y FastAPI, que declara los grupos "Python" y "FastAPI"
- **THEN** cada uno de sus temas queda asociado a uno de los dos grupos y la compilación termina bien

#### Scenario: Tema sin grupo en una pista con grupos
- **WHEN** se compila el contenido y un tema de una pista con grupos no indica su grupo
- **THEN** la compilación falla y el mensaje nombra el tema

#### Scenario: Grupo inexistente
- **WHEN** se compila el contenido y un tema indica un grupo que su pista no declara
- **THEN** la compilación falla y el mensaje nombra el tema y el grupo

#### Scenario: Grupo partido
- **WHEN** se compila el contenido y los temas de un mismo grupo no son consecutivos en el orden de la pista
- **THEN** la compilación falla y el mensaje nombra el grupo

#### Scenario: Pista sin grupos
- **WHEN** se compila la pista HTTP y REST, que no declara grupos
- **THEN** la compilación termina bien y sus temas no tienen grupo

### Requirement: Título corto opcional
Un tema SHALL poder declarar, además de su título, un título corto de 32 caracteres como máximo por idioma. Si lo declara en un idioma, SHALL declararlo en el otro.

#### Scenario: Tema con título corto
- **WHEN** se compila el tema "Concurrencia: async/await, event loop, hilos, procesos y GIL" con el título corto "async, hilos y GIL"
- **THEN** el tema queda disponible con ambos títulos

#### Scenario: Tema sin título corto
- **WHEN** se compila un tema que no declara título corto
- **THEN** la compilación termina bien

#### Scenario: Título corto en un solo idioma
- **WHEN** se compila el contenido y un tema tiene título corto en español pero no en inglés
- **THEN** la compilación falla y el mensaje nombra el tema y el idioma ausente

#### Scenario: Título corto demasiado largo
- **WHEN** se compila el contenido y el título corto de un tema supera 32 caracteres
- **THEN** la compilación falla y el mensaje nombra el tema

### Requirement: Ejemplo principal opcional
Un tema SHALL poder ofrecer un ejemplo principal de código, formado por uno o más bloques, cada uno con su lenguaje declarado, que pueden ir acompañados de texto y de títulos de paso.

#### Scenario: Ejemplo con dos bloques
- **WHEN** se compila un tema cuyo ejemplo principal tiene un bloque de texto sin resaltar seguido de un bloque de Python
- **THEN** el tema conserva ambos bloques, en ese orden y cada uno con su lenguaje

#### Scenario: Texto entre los bloques
- **WHEN** se compila un tema cuyo ejemplo principal tiene una frase entre dos bloques de código
- **THEN** la compilación termina bien y el tema conserva la frase entre ambos bloques

#### Scenario: Ejemplo principal sin código
- **WHEN** se compila el contenido y el ejemplo principal de un tema solo tiene texto
- **THEN** la compilación falla y el mensaje nombra el tema

#### Scenario: Bloque sin lenguaje en el ejemplo principal
- **WHEN** se compila el contenido y un bloque del ejemplo principal no declara lenguaje
- **THEN** la compilación falla y el mensaje nombra el tema

#### Scenario: Tema sin ejemplo principal
- **WHEN** se compila un tema de HTTP y REST, que no tiene ejemplo principal
- **THEN** la compilación termina bien

### Requirement: Lenguaje declarado por bloque de código
Cuando un bloque de código declara su lenguaje, el sistema SHALL resaltarlo con ese lenguaje en cualquier sección. El sistema SHALL admitir SQL entre los lenguajes declarables. El sistema SHALL admitir un lenguaje de texto sin resaltar. Los bloques que no declaran lenguaje SHALL conservar el resaltado que tenían.

#### Scenario: Python de una línea
- **WHEN** un ejemplo riesgoso contiene un bloque declarado como Python que no incluye `def`, `import` ni un decorador de ruta
- **THEN** el bloque se resalta como Python

#### Scenario: Texto sin resaltar
- **WHEN** un bloque se declara como texto
- **THEN** se muestra con la tipografía y el fondo de código, sin colores de resaltado

#### Scenario: Bloque de SQL
- **WHEN** un bloque se declara como SQL y contiene una consulta con palabras clave, una cadena entre comillas simples y un comentario que empieza por dos guiones
- **THEN** las palabras clave, la cadena y el comentario se muestran cada uno con su color, y las palabras clave se reconocen tanto en mayúsculas como en minúsculas

#### Scenario: Lenguaje no admitido
- **WHEN** se compila el contenido y un bloque de código declara un lenguaje que el sistema no admite
- **THEN** la compilación falla y el mensaje nombra el archivo y el lenguaje

#### Scenario: La pista REST no cambia
- **WHEN** se compila el contenido de HTTP y REST después de este cambio
- **THEN** cada bloque de código de sus temas se resalta con el mismo lenguaje que antes

### Requirement: Nota en el ejemplo riesgoso y en el correcto
El ejemplo riesgoso y el ejemplo correcto de un tema SHALL poder llevar, cada uno, una nota de texto que explica el código.

#### Scenario: Ejemplos con nota
- **WHEN** se compila un tema cuyo ejemplo riesgoso y cuyo ejemplo correcto llevan una nota
- **THEN** cada ejemplo conserva su código y su nota

### Requirement: Pista Python y FastAPI completa
El sistema SHALL incluir la pista Python y FastAPI con 29 temas y 5 entradas de proyecto, en español e inglés, organizados en los grupos "Python" (15 temas y 2 entradas de proyecto) y "FastAPI" (14 temas y 3 entradas de proyecto). El tema de la guía original "HTTP por dentro y principios REST" no SHALL formar parte de esta pista, porque su contenido pertenece a la pista HTTP y REST. Los conceptos cuyo hogar es un tema de HTTP y REST no SHALL declararse de nuevo en esta pista. Los conceptos de la pista SHALL ser los mismos que antes de repartir sus temas, cada uno con un único tema hogar.

#### Scenario: Cobertura de la guía
- **WHEN** se lista la pista Python y FastAPI
- **THEN** aparecen 34 entradas con orden consecutivo de 1 a 34: 17 en el grupo "Python" y 17 en el grupo "FastAPI"

#### Scenario: Temas repartidos
- **WHEN** se busca en la pista el tema "Funciones: *args, **kwargs, defaults, lambdas y closures"
- **THEN** no existe, y en su lugar están los temas "Funciones: parámetros, *args, **kwargs y valores por defecto" y "Closures y lambdas"

#### Scenario: Los conceptos se conservan
- **WHEN** se compara la lista de conceptos de la pista antes y después de repartir sus temas
- **THEN** contiene los mismos identificadores, con los mismos nombres y alias, y el concepto "closure" tiene como hogar el tema "Closures y lambdas"

#### Scenario: Entradas de proyecto de la pista
- **WHEN** se lista la pista Python y FastAPI
- **THEN** la entrada "Proyecto: calcular el total de un pedido" aparece justo después del tema "Decoradores", y la entrada "Proyecto: la API completa, de las carpetas al contenedor" es la última de la pista

#### Scenario: Tema duplicado no migrado
- **WHEN** se busca en la pista Python y FastAPI un tema titulado "HTTP por dentro y principios REST"
- **THEN** no existe

#### Scenario: Concepto compartido con REST
- **WHEN** se consulta el tema "Autenticación en FastAPI: OAuth2, JWT y hashing de contraseñas"
- **THEN** sus conceptos propios son el hashing de contraseñas y el flujo de contraseña de OAuth2, y aparece relacionado con el concepto JWT, cuyo hogar sigue siendo un tema de HTTP y REST

#### Scenario: Ejercicios trasladados
- **WHEN** se consulta el tema "Códigos de estado y sus confusiones clásicas" de HTTP y REST
- **THEN** tiene siete ejercicios, y los dos casos que la guía de Python tenía en su tema de HTTP (el pedido de otro cliente y el email ya registrado) aparecen una sola vez cada uno, sin repetirse

#### Scenario: La pista deja de estar pendiente
- **WHEN** se compila el contenido
- **THEN** la pista Python y FastAPI ya no figura como pista sin temas

#### Scenario: La pista HTTP y REST no lleva entradas de proyecto
- **WHEN** se lista la pista HTTP y REST
- **THEN** aparecen sus 20 temas y ninguna entrada de proyecto

#### Scenario: Sin menciones a frameworks de frontend
- **WHEN** se revisa el texto de los 29 temas y las 5 entradas de proyecto en ambos idiomas
- **THEN** ningún texto fuera de los bloques de código menciona Angular, NestJS ni RxJS

### Requirement: Pasos con título en las secciones de código
Las secciones de código de un tema (el ejemplo principal, la petición tal como viaja por la red y el ejemplo del lado del servidor) SHALL poder dividirse en pasos, cada uno con un título y, debajo, texto y bloques de código en cualquier orden. Un título de paso SHALL admitirse solo en esas secciones y en las de una entrada de proyecto.

#### Scenario: Ejemplo principal con pasos
- **WHEN** se compila el tema "Decoradores", cuyo ejemplo principal tiene cuatro pasos numerados y un paso avanzado, cada uno con su título, una frase y un bloque de Python
- **THEN** el tema conserva los cinco títulos, los textos y los bloques, en ese orden

#### Scenario: Conversación por la red con momentos
- **WHEN** se compila el tema "Caché HTTP: Cache-Control, ETag y 304", cuya petición por la red tiene tres momentos y el segundo no lleva bloque de código
- **THEN** el tema conserva los tres títulos y el texto del segundo momento

#### Scenario: Título de paso en una sección que no lo admite
- **WHEN** se compila el contenido y la definición de un tema contiene un título de paso
- **THEN** la compilación falla y el mensaje nombra el archivo y la sección

### Requirement: Mínimo de pasos en el ejemplo principal
Cuando un tema tiene ejemplo principal, este SHALL estar dividido en al menos dos pasos con título.

#### Scenario: Ejemplo principal sin pasos
- **WHEN** se compila el contenido y el ejemplo principal de un tema es un único bloque de código sin títulos de paso
- **THEN** la compilación falla y el mensaje nombra el tema

#### Scenario: Todos los temas con ejemplo principal lo cumplen
- **WHEN** se compila el contenido completo
- **THEN** la compilación termina bien y cada ejemplo principal tiene dos pasos o más

### Requirement: Paridad de código entre idiomas
En cada sección de un tema o de una entrada de proyecto, las versiones en español y en inglés SHALL tener el mismo número de bloques de código, en el mismo orden y con el mismo lenguaje, y el mismo número de títulos de paso. El texto de los comentarios del código SHALL poder ser distinto en cada idioma.

#### Scenario: Comentarios traducidos
- **WHEN** se compila un tema cuyo ejemplo principal tiene en español y en inglés los mismos tres bloques de Python, con los comentarios en el idioma de cada versión
- **THEN** la compilación termina bien

#### Scenario: Falta un bloque en un idioma
- **WHEN** se compila el contenido y el ejemplo principal de un tema tiene cuatro bloques de código en español y tres en inglés
- **THEN** la compilación falla y el mensaje nombra el tema y la sección

#### Scenario: Lenguaje distinto
- **WHEN** se compila el contenido y el segundo bloque de una sección es Python en español y texto sin resaltar en inglés
- **THEN** la compilación falla y el mensaje nombra el tema y la sección

#### Scenario: Falta un paso en un idioma
- **WHEN** se compila el contenido y una sección tiene cinco títulos de paso en español y cuatro en inglés
- **THEN** la compilación falla y el mensaje nombra el tema y la sección

### Requirement: Entradas de proyecto
El contenido SHALL poder incluir, dentro de una pista, entradas de proyecto: entradas que muestran una funcionalidad del proyecto de ejemplo y declaran los temas que reúnen, de la misma pista o de otra. Una entrada de proyecto SHALL tener título y resumen por idioma, una sección que explica qué se construye y una sección con el código dividido en partes con título. No SHALL declarar conceptos, frecuencia, ejercicios ni demo. Cada tema que reúne SHALL existir, no SHALL ser otra entrada de proyecto y SHALL estar enlazado desde el texto del recorrido en ambos idiomas.

#### Scenario: Entrada de proyecto válida
- **WHEN** se compila la entrada "Proyecto: el endpoint de crear un pedido", que reúne cinco temas de Python y FastAPI y dos de HTTP y REST
- **THEN** la compilación termina bien y la entrada queda disponible con su contexto, su recorrido y la lista de los siete temas en el orden declarado

#### Scenario: Aparece sin cambios de código
- **WHEN** se añade una entrada de proyecto válida a una pista y se recompila
- **THEN** aparece en el cerebro, en el buscador y en la lista de temas de su pista, en la posición de su orden

#### Scenario: Tema reunido inexistente
- **WHEN** se compila el contenido y una entrada de proyecto declara que reúne un identificador que no corresponde a ningún tema
- **THEN** la compilación falla y el mensaje nombra la entrada y el identificador

#### Scenario: Reúne un concepto
- **WHEN** se compila el contenido y una entrada de proyecto declara que reúne un identificador que es un concepto
- **THEN** la compilación falla y el mensaje nombra la entrada y el identificador

#### Scenario: Tema reunido sin enlazar
- **WHEN** se compila el contenido y el recorrido de una entrada de proyecto no enlaza uno de los temas que declara reunir
- **THEN** la compilación falla y el mensaje nombra la entrada, el idioma y el tema

#### Scenario: Entrada de proyecto con conceptos
- **WHEN** se compila el contenido y una entrada de proyecto declara un concepto propio
- **THEN** la compilación falla y el mensaje nombra la entrada

#### Scenario: Falta una sección
- **WHEN** se compila el contenido y a una entrada de proyecto le falta la sección que explica qué se construye
- **THEN** la compilación falla y el mensaje nombra la entrada y la sección ausente

#### Scenario: Sección de tema en una entrada de proyecto
- **WHEN** se compila el contenido y una entrada de proyecto incluye una sección de analogía
- **THEN** la compilación falla y el mensaje nombra el archivo y la sección

#### Scenario: Un tema normal no cambia
- **WHEN** se compila un tema que no se declara entrada de proyecto
- **THEN** se le exigen las secciones de siempre y no puede declarar temas reunidos

### Requirement: Pista SQL completa
El sistema SHALL incluir la pista SQL con 16 temas y 2 entradas de proyecto, en español e inglés, organizados en los grupos "Consultas" (8 temas y 1 entrada de proyecto), "Diseño de tablas" (3 temas y 1 entrada de proyecto), "Índices y transacciones" (3 temas) y "SQL en la aplicación" (2 temas). Los ejemplos de la pista SHALL usar las tablas del proyecto de ejemplo con sus nombres reales. Los conceptos cuyo hogar es un tema de otra pista no SHALL declararse de nuevo en esta. El problema N+1, la transacción y las consultas parametrizadas SHALL tener su hogar en esta pista.

#### Scenario: Cobertura de la pista
- **WHEN** se lista la pista SQL
- **THEN** aparecen 18 entradas con orden consecutivo de 1 a 18: 9 en "Consultas", 4 en "Diseño de tablas", 3 en "Índices y transacciones" y 2 en "SQL en la aplicación"

#### Scenario: Comparaciones repartidas
- **WHEN** se busca en la pista un tema titulado "Comparaciones clásicas de entrevista"
- **THEN** no existe, y la diferencia entre DELETE, TRUNCATE y DROP se explica en el tema de modificar datos, y la diferencia entre UNION y UNION ALL, en el tema de CTEs y UNION

#### Scenario: Temas partidos
- **WHEN** se lista el grupo "Índices y transacciones"
- **THEN** aparecen por separado el tema de transacciones y ACID y el tema de aislamiento y concurrencia

#### Scenario: Entradas de proyecto de la pista
- **WHEN** se lista la pista SQL
- **THEN** la entrada "Proyecto: informe de ventas" es la última del grupo "Consultas" y la entrada "Proyecto: el esquema de la tienda" es la última del grupo "Diseño de tablas"

#### Scenario: Tablas del proyecto de ejemplo
- **WHEN** se revisan los bloques de SQL de la pista que no están en un paso marcado como ejemplo aparte
- **THEN** las únicas tablas que nombran son `cliente`, `producto`, `pedido`, `lineapedido` y `pago`

#### Scenario: Hogar del problema N+1
- **WHEN** se consulta el tema "Base de datos: ORM, SQLModel y sesiones" de la pista Python y FastAPI
- **THEN** aparece relacionado con el concepto del problema N+1, cuyo hogar es un tema de la pista SQL, y su texto lo enlaza

#### Scenario: Hogar de la inyección SQL
- **WHEN** se consulta el tema de seguridad de una API de la pista HTTP y REST
- **THEN** aparece relacionado con el tema de inyección SQL de la pista SQL, y su texto lo enlaza

#### Scenario: Concepto compartido con Python
- **WHEN** se consulta el tema del problema N+1 de la pista SQL
- **THEN** aparece relacionado con el concepto ORM, cuyo hogar sigue siendo un tema de Python y FastAPI, y no lo declara como propio

#### Scenario: La pista deja de estar pendiente
- **WHEN** se compila el contenido
- **THEN** la pista SQL no figura como pista sin temas

#### Scenario: Sin menciones a frameworks de frontend
- **WHEN** se revisa el texto de los 16 temas y las 2 entradas de proyecto en ambos idiomas
- **THEN** ningún texto fuera de los bloques de código menciona Angular, NgRx ni RxJS

### Requirement: Diferencias con otros motores
Un tema SHALL poder ofrecer, de forma opcional, una sección con las diferencias entre el motor que enseña y otros motores de base de datos, presentada como una lista. Si un idioma del tema la tiene, el otro SHALL tenerla también.

#### Scenario: Tema con diferencias entre motores
- **WHEN** se compila un tema de la pista SQL que incluye la sección de otros motores con tres elementos
- **THEN** el tema conserva los tres elementos, en ese orden

#### Scenario: Tema sin la sección
- **WHEN** se compila un tema de HTTP y REST, que no incluye la sección de otros motores
- **THEN** la compilación termina bien y el tema no cambia

#### Scenario: Sección en un solo idioma
- **WHEN** se compila el contenido y un tema tiene la sección de otros motores en español pero no en inglés
- **THEN** la compilación falla y el mensaje nombra el tema y la sección

### Requirement: Paso marcado como ejemplo fuera de la tienda
Un título de paso SHALL poder terminar con la marca ` {fuera}`, que declara que ese paso es un ejemplo fuera del proyecto de ejemplo. La compilación SHALL quitar la marca del título que se muestra y conservar el paso señalado. Las versiones en español y en inglés de una sección SHALL marcar los mismos pasos. Un título de paso que termine con otra palabra entre llaves SHALL rechazarse. La salida compilada de un tema sin pasos marcados no SHALL cambiar.

#### Scenario: Paso marcado
- **WHEN** se compila el tema "Claves primarias, foráneas y constraints", cuyo cuarto paso tiene el título "Paso 4. Si la tienda lo hiciera: `CHECK`" seguido de la marca
- **THEN** el título compilado es "Paso 4. Si la tienda lo hiciera: `CHECK`", sin la marca, y ese paso queda señalado como ejemplo fuera de la tienda

#### Scenario: Paso sin marca
- **WHEN** se compila ese mismo tema
- **THEN** sus pasos 1, 2, 3 y 6 no quedan señalados

#### Scenario: Marca distinta entre idiomas
- **WHEN** se compila el contenido y un paso lleva la marca en español y no la lleva en inglés
- **THEN** la compilación falla y el mensaje nombra el tema y la sección

#### Scenario: Marca desconocida
- **WHEN** se compila el contenido y un título de paso termina en ` {aparte}`
- **THEN** la compilación falla y el mensaje nombra el archivo

#### Scenario: Temas sin marca
- **WHEN** se compila la pista Python y FastAPI, que no tiene ningún paso marcado
- **THEN** su salida compilada es idéntica a la de antes de este cambio

#### Scenario: Momentos publicados de HTTP y REST
- **WHEN** se compila la pista HTTP y REST
- **THEN** quedan señalados once momentos: el 4 de "http-sin-estado", el 4 de "autenticacion-autorizacion", el 4 de "seguridad-api", el 4 de "diseno-api-rest", el 1 y el 3 de "rest-richardson", el 2 y el 3 de "rate-limiting" y el 2, el 3 y el 4 de "rest-vs-alternativas", en los dos idiomas, y ningún otro

### Requirement: Pista POO completa
El sistema SHALL incluir la pista POO con 14 temas y 2 entradas de proyecto, en español e inglés, organizados en los grupos "Clases y pilares" (6 temas y 1 entrada de proyecto), "Diseño de clases" (6 temas y 1 entrada de proyecto) y "Patrones de diseño" (2 temas). Los conceptos cuyo hogar es un tema de otra pista no SHALL declararse de nuevo en esta. El principio de inyección de dependencias y la inmutabilidad como decisión de diseño SHALL tener su hogar en esta pista. Fuera de un paso marcado como ejemplo fuera de la tienda y del paso de proyecto, ningún bloque de código de la pista SHALL definir una clase con el nombre de una clase del proyecto de ejemplo.

#### Scenario: Cobertura de la pista
- **WHEN** se lista la pista POO
- **THEN** aparecen 16 entradas con orden consecutivo de 1 a 16: 7 en "Clases y pilares", 7 en "Diseño de clases" y 2 en "Patrones de diseño"

#### Scenario: Tema de herencia
- **WHEN** se lista el grupo "Clases y pilares"
- **THEN** aparece un tema de herencia, distinto del tema de los cuatro pilares y anterior a él

#### Scenario: Patrones partidos
- **WHEN** se lista el grupo "Patrones de diseño"
- **THEN** aparecen por separado el tema de Strategy y Factory y el tema de Observer y Singleton

#### Scenario: Entradas de proyecto de la pista
- **WHEN** se lista la pista POO
- **THEN** la entrada "Proyecto: las clases de la tienda" es la última del grupo "Clases y pilares" y la entrada "Proyecto: la regla del stock, pieza por pieza" es la última del grupo "Diseño de clases"

#### Scenario: Clases del proyecto de ejemplo
- **WHEN** se revisan los bloques de código de la pista que no están en un paso marcado como ejemplo fuera de la tienda ni en un paso de proyecto ni en una entrada de proyecto
- **THEN** ninguno define una clase llamada `Producto`, `Cliente`, `Pedido`, `LineaPedido`, `Pago`, `Settings`, `StockInsuficiente` o `EmailYaRegistrado`

#### Scenario: Hogar de la inyección de dependencias
- **WHEN** se consulta el tema "Inyección de dependencias con Depends" de la pista Python y FastAPI
- **THEN** aparece relacionado con el tema de inyección de dependencias de la pista POO, y su texto lo enlaza

#### Scenario: Hogar de la inmutabilidad
- **WHEN** se consulta el tema de identidad, copias y mutabilidad de la pista Python y FastAPI
- **THEN** aparece relacionado con el concepto de inmutabilidad, cuyo hogar es un tema de la pista POO

#### Scenario: Concepto compartido con Python
- **WHEN** se consulta el tema de inmutabilidad de la pista POO
- **THEN** aparece relacionado con los conceptos de dataclass y de mutabilidad, cuyo hogar sigue siendo un tema de Python y FastAPI, y no los declara como propios

#### Scenario: Argumento por defecto mutable
- **WHEN** se busca en la pista POO un concepto propio para el argumento por defecto mutable
- **THEN** no existe, y el tema de inmutabilidad enlaza el concepto de la pista Python y FastAPI

#### Scenario: La pista deja de estar pendiente
- **WHEN** se compila el contenido
- **THEN** la pista POO no figura como pista sin temas

#### Scenario: Sin menciones a frameworks de frontend
- **WHEN** se revisa el texto de los 14 temas y las 2 entradas de proyecto en ambos idiomas
- **THEN** ningún texto fuera de los bloques de código menciona Angular, NgRx ni RxJS

### Requirement: Pista Git completa
El sistema SHALL incluir la pista Git con 19 temas y 2 entradas de proyecto, en español e inglés, organizados en los grupos "Modelo interno" (3 temas), "Integrar cambios" (4 temas), "Deshacer y reescribir" (3 temas), "Remotos y equipo" (4 temas y 1 entrada de proyecto) y "Herramientas" (5 temas y 1 entrada de proyecto). Los ejemplos de la pista SHALL ocurrir en el repositorio del proyecto de ejemplo, y lo que ese repositorio no tiene SHALL ir en pasos marcados como ejemplo fuera de la tienda. Un bloque de texto SHALL poder marcarse como grafo dibujado; la marca no SHALL mostrarse al lector. Los conceptos cuyo hogar es un tema de otra pista no SHALL declararse de nuevo en esta.

#### Scenario: Cobertura de la pista
- **WHEN** se lista la pista Git
- **THEN** aparecen 21 entradas con orden consecutivo de 1 a 21: 3 en "Modelo interno", 4 en "Integrar cambios", 3 en "Deshacer y reescribir", 5 en "Remotos y equipo" y 6 en "Herramientas"

#### Scenario: Entradas de proyecto de la pista
- **WHEN** se lista la pista Git
- **THEN** la entrada "Proyecto: un cambio de la tienda, de la rama al merge" es la última del grupo "Remotos y equipo" y la entrada "Proyecto: kit de rescate" es la última de la pista

#### Scenario: Grafo dibujado
- **WHEN** se compila un tema que tiene un bloque de texto marcado como grafo
- **THEN** el bloque se conserva como texto, sin cambios, y la marca no forma parte de lo que se muestra

#### Scenario: Mismos comandos en los dos idiomas
- **WHEN** se comparan los bloques de salida de un tema de la pista en español y en inglés
- **THEN** son idénticos: los mensajes de commit, los nombres de rama y los nombres de archivo no se traducen

#### Scenario: Ejemplo fuera de la tienda
- **WHEN** se revisa el tema de estrategias de ramas
- **THEN** los pasos que muestran Git Flow y trunk-based development llevan la marca de ejemplo fuera de la tienda, y el paso de GitHub Flow no la lleva

#### Scenario: Concepto con el mismo nombre en otra pista
- **WHEN** se busca "commit" en la aplicación
- **THEN** aparecen por separado el concepto de la pista Git y el de la pista SQL, cada uno con el color de su pista y un nombre que los distingue

#### Scenario: Hogar de .gitignore
- **WHEN** se consulta el tema "Estructura de un proyecto real" de la pista Python y FastAPI
- **THEN** aparece relacionado con el tema de .gitignore y secretos de la pista Git, y su texto lo enlaza

#### Scenario: Concepto compartido con Python
- **WHEN** se consulta el tema de .gitignore y secretos de la pista Git
- **THEN** aparece relacionado con el concepto de la configuración de la aplicación, cuyo hogar sigue siendo un tema de Python y FastAPI, y no lo declara como propio

#### Scenario: La pista deja de estar pendiente
- **WHEN** se compila el contenido
- **THEN** ninguna pista figura como pista sin temas

#### Scenario: Sin menciones a frameworks de frontend
- **WHEN** se revisa el texto de los 19 temas y las 2 entradas de proyecto en ambos idiomas
- **THEN** ningún texto fuera de los bloques de código menciona Angular, NgRx ni RxJS

### Requirement: Prácticas de equipo
Un tema SHALL poder ofrecer, de forma opcional, una sección con las prácticas que un equipo acordaría sobre ese tema, presentada como una lista. Si un idioma del tema la tiene, el otro SHALL tenerla también.

#### Scenario: Tema con prácticas de equipo
- **WHEN** se compila un tema de la pista Git que incluye la sección de prácticas de equipo con tres elementos
- **THEN** el tema conserva los tres elementos, en ese orden

#### Scenario: Tema sin la sección
- **WHEN** se compila un tema de HTTP y REST, que no incluye la sección de prácticas de equipo
- **THEN** la compilación termina bien y el tema no cambia

#### Scenario: Sección en un solo idioma
- **WHEN** se compila el contenido y un tema tiene la sección de prácticas de equipo en español pero no en inglés
- **THEN** la compilación falla y el mensaje nombra el tema y la sección

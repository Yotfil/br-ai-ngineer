# Spec Delta

## ADDED Requirements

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
- **THEN** la pista SQL ya no figura como pista sin temas, y Git y POO siguen figurando como pistas sin temas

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

## MODIFIED Requirements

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

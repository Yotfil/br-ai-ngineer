# Spec Delta

## ADDED Requirements

### Requirement: Etiqueta del ejemplo fuera de la tienda
Cuando un paso de una sección de código está marcado como ejemplo fuera de la tienda, la pestaña En código SHALL mostrar junto a su título la etiqueta "No está en la tienda" y SHALL distinguir el paso entero, desde su título hasta el paso siguiente, con un borde lateral de un color distinto del de los demás pasos. Los pasos sin marca SHALL verse como antes. La etiqueta SHALL leerse completa en teléfono.

#### Scenario: Paso fuera de la tienda
- **WHEN** el usuario abre la pestaña En código del tema "Claves primarias, foráneas y constraints"
- **THEN** los pasos 4 y 5 muestran la etiqueta "No está en la tienda" junto a su título y un borde lateral que abarca su texto y sus bloques de código, y los pasos 1, 2, 3 y 6 no la muestran

#### Scenario: Momento publicado de HTTP y REST
- **WHEN** el usuario abre la pestaña En código del tema "rest-vs-alternativas"
- **THEN** el momento 1 no lleva etiqueta y los momentos 2, 3 y 4 muestran "No está en la tienda"

#### Scenario: Etiqueta en inglés
- **WHEN** el usuario tiene la aplicación en inglés y abre un tema con un paso marcado
- **THEN** la etiqueta es "Not in the store"

#### Scenario: Teléfono
- **WHEN** el usuario lee en un teléfono un paso marcado
- **THEN** la etiqueta se lee completa, el título no se recorta y el borde no reduce el ancho del código hasta obligar a un desplazamiento que antes no hacía falta

#### Scenario: Tema sin pasos marcados
- **WHEN** el usuario abre la pestaña En código del tema "Decoradores"
- **THEN** ningún paso muestra la etiqueta ni el borde

## MODIFIED Requirements

### Requirement: Pestaña de entrevista en cada tema
Todo tema SHALL incluir la pestaña En la entrevista, con una respuesta modelo redactada para decirse en voz alta y los malentendidos comunes sobre el tema con su corrección, presentados como consejos para superar la entrevista. Cuando el tema tiene diferencias con otros motores, la pestaña SHALL mostrarlas después de los malentendidos, bajo el rótulo "En otros motores"; cuando no las tiene, no SHALL mostrar ese rótulo ni un espacio vacío.

#### Scenario: Preparar la respuesta
- **WHEN** el usuario abre la pestaña En la entrevista de un tema
- **THEN** ve primero la respuesta modelo destacada y, debajo, los malentendidos comunes con su corrección

#### Scenario: Todos los temas la tienen
- **WHEN** se recorren los 20 temas de HTTP y REST
- **THEN** cada uno ofrece la pestaña En la entrevista con contenido

#### Scenario: Tema con diferencias entre motores
- **WHEN** el usuario abre la pestaña En la entrevista de un tema de la pista SQL que tiene diferencias con otros motores
- **THEN** ve, después de los malentendidos, el rótulo "En otros motores" y la lista de diferencias

#### Scenario: Tema sin diferencias entre motores
- **WHEN** el usuario abre la pestaña En la entrevista de un tema de HTTP y REST
- **THEN** no aparece el rótulo "En otros motores"

#### Scenario: Rótulo en inglés
- **WHEN** el usuario tiene la aplicación en inglés y abre la pestaña de entrevista de un tema con diferencias entre motores
- **THEN** el rótulo es "In other engines"

# Spec Delta

## MODIFIED Requirements

### Requirement: Etiqueta del ejemplo fuera de la tienda
Cuando un paso de una sección de código está marcado como ejemplo fuera de la tienda, la pestaña En código SHALL mostrar junto a su título la etiqueta "No está en la tienda" y SHALL distinguir el paso entero, desde su título hasta el paso siguiente, con un borde lateral discontinuo de un color neutro, que no es el color de ninguna pista. La etiqueta SHALL usar ese mismo color neutro. El borde y la etiqueta SHALL verse igual en todas las pistas. Los pasos sin marca SHALL verse como antes. La etiqueta SHALL leerse completa en teléfono.

#### Scenario: Paso fuera de la tienda
- **WHEN** el usuario abre la pestaña En código del tema "Claves primarias, foráneas y constraints"
- **THEN** los pasos 4 y 5 muestran la etiqueta "No está en la tienda" junto a su título y un borde lateral discontinuo que abarca su texto y sus bloques de código, y los pasos 1, 2, 3 y 6 no la muestran

#### Scenario: Momento publicado de HTTP y REST
- **WHEN** el usuario abre la pestaña En código del tema "rest-vs-alternativas"
- **THEN** el momento 1 no lleva etiqueta y los momentos 2, 3 y 4 muestran "No está en la tienda"

#### Scenario: Paso marcado en un tema de POO
- **WHEN** el usuario abre la pestaña En código de un tema de la pista POO que tiene un paso marcado
- **THEN** el borde del paso marcado es discontinuo y de color neutro, y se distingue de la raya de los títulos de los demás pasos, que lleva el color de la pista POO

#### Scenario: Mismo aspecto en todas las pistas
- **WHEN** el usuario compara un paso marcado de un tema de SQL con uno de un tema de HTTP y REST
- **THEN** el borde y la etiqueta tienen el mismo color y el mismo trazo en los dos

#### Scenario: Etiqueta en inglés
- **WHEN** el usuario tiene la aplicación en inglés y abre un tema con un paso marcado
- **THEN** la etiqueta es "Not in the store"

#### Scenario: Teléfono
- **WHEN** el usuario lee en un teléfono un paso marcado
- **THEN** la etiqueta se lee completa, el título no se recorta y el borde no reduce el ancho del código hasta obligar a un desplazamiento que antes no hacía falta

#### Scenario: Tema sin pasos marcados
- **WHEN** el usuario abre la pestaña En código del tema "Decoradores"
- **THEN** ningún paso muestra la etiqueta ni el borde

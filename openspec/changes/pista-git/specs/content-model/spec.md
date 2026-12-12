# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

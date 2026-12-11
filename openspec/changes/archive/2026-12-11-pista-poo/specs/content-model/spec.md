# Spec Delta

## ADDED Requirements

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
- **THEN** la pista POO ya no figura como pista sin temas, y Git sigue figurando como pista sin temas

#### Scenario: Sin menciones a frameworks de frontend
- **WHEN** se revisa el texto de los 14 temas y las 2 entradas de proyecto en ambos idiomas
- **THEN** ningún texto fuera de los bloques de código menciona Angular, NgRx ni RxJS

## MODIFIED Requirements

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

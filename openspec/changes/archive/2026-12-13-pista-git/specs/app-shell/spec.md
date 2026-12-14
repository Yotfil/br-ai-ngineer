# Spec Delta

## MODIFIED Requirements

### Requirement: Pestaña de entrevista en cada tema
Todo tema SHALL incluir la pestaña En la entrevista, con una respuesta modelo redactada para decirse en voz alta y los malentendidos comunes sobre el tema con su corrección, presentados como consejos para superar la entrevista. Cuando el tema tiene diferencias con otros motores, la pestaña SHALL mostrarlas después de los malentendidos, bajo el rótulo "En otros motores"; cuando no las tiene, no SHALL mostrar ese rótulo ni un espacio vacío. Cuando el tema tiene prácticas de equipo, la pestaña SHALL mostrarlas después de los malentendidos, bajo el rótulo "En el equipo"; cuando no las tiene, no SHALL mostrar ese rótulo ni un espacio vacío.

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

#### Scenario: Tema con prácticas de equipo
- **WHEN** el usuario abre la pestaña En la entrevista de un tema de la pista Git que tiene prácticas de equipo
- **THEN** ve, después de los malentendidos, el rótulo "En el equipo" y la lista de prácticas

#### Scenario: Tema sin prácticas de equipo
- **WHEN** el usuario abre la pestaña En la entrevista de un tema de la pista SQL
- **THEN** no aparece el rótulo "En el equipo"

#### Scenario: Rótulo de equipo en inglés
- **WHEN** el usuario tiene la aplicación en inglés y abre la pestaña de entrevista de un tema con prácticas de equipo
- **THEN** el rótulo es "On a team"

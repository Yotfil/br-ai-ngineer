# Spec Delta

## MODIFIED Requirements

### Requirement: Dos pistas con contenido conectadas
Cuando un tema de una pista se relaciona con un tema o concepto de otra, el cerebro SHALL mostrar la conexión entre ambos, de modo que las pistas con contenido queden unidas por sus conceptos compartidos.

#### Scenario: Enlace entre Python y REST
- **WHEN** el usuario pasa el cursor sobre el nodo del tema "Autenticación en FastAPI: OAuth2, JWT y hashing de contraseñas"
- **THEN** entre sus vecinos resaltados está el concepto JWT, con el color de la pista HTTP y REST

#### Scenario: Enlace entre Python y SQL
- **WHEN** el usuario pasa el cursor sobre el nodo del tema "Base de datos: ORM, SQLModel y sesiones"
- **THEN** entre sus vecinos resaltados está el concepto del problema N+1, con el color de la pista SQL

#### Scenario: Enlace entre Python y POO
- **WHEN** el usuario pasa el cursor sobre el nodo del tema "Inyección de dependencias con Depends"
- **THEN** entre sus vecinos resaltados está el tema "Inyección de dependencias", con el color de la pista POO

#### Scenario: Enlace entre Python y Git
- **WHEN** el usuario pasa el cursor sobre el nodo del tema "Estructura de un proyecto real"
- **THEN** entre sus vecinos resaltados está el tema ".gitignore, archivos ya rastreados y secretos subidos por error", con el color de la pista Git

#### Scenario: La pista Python ya tiene contenido
- **WHEN** el usuario abre la aplicación
- **THEN** el nodo de la pista Python y FastAPI aparece con su color pleno y rodeado de sus temas

#### Scenario: La pista SQL ya tiene contenido
- **WHEN** el usuario abre la aplicación
- **THEN** el nodo de la pista SQL aparece con su color pleno y rodeado de sus temas

#### Scenario: La pista POO ya tiene contenido
- **WHEN** el usuario abre la aplicación
- **THEN** el nodo de la pista POO aparece con su color pleno y rodeado de sus temas

#### Scenario: La pista Git ya tiene contenido
- **WHEN** el usuario abre la aplicación
- **THEN** el nodo de la pista Git aparece con su color pleno y rodeado de sus temas, y ninguna pista aparece atenuada

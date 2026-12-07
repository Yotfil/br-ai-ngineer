# Spec Delta

## ADDED Requirements

### Requirement: Versión identificable en lo publicado
Cada compilación publicada, de producción o de vista previa, SHALL llevar dentro el número de versión declarado en el repositorio, el commit del que se compiló, la rama y la fecha de compilación, sin ajustes nuevos en el panel del hosting. El número de versión del repositorio SHALL coincidir, en el commit que cierra cada cambio, con el del tag que ese cambio llevará en `main`. La documentación del repositorio SHALL decir cómo comprobar que producción sirve el último commit de `main`.

#### Scenario: Producción tras integrar en main
- **WHEN** se integra `develop` en `main` y termina la compilación
- **THEN** la aplicación de producción muestra el commit corto de ese merge, que es el commit sobre el que se crea el tag

#### Scenario: Vista previa
- **WHEN** se hace push a una rama `feature/*` y termina la compilación
- **THEN** la vista previa muestra el nombre de esa rama y el commit corto del push, y producción sigue mostrando su versión anterior

#### Scenario: Número de versión de este cambio
- **WHEN** se lee `package.json` en el commit que cierra este cambio
- **THEN** su versión es "0.2.4"

#### Scenario: Comprobar que producción está al día
- **WHEN** alguien lee la sección de despliegue de la documentación
- **THEN** encuentra que el commit de la línea de versión de producción debe ser el último de `main`, y qué significa que no lo sea

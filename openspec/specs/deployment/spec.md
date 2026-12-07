# deployment Specification

## Purpose
Publica la aplicación sola a partir de lo que está en el repositorio: producción desde `main` y una vista previa de cada otra rama para probarla en un teléfono antes de integrar, con direcciones que se pueden abrir directamente y archivos que el navegador no vuelve a descargar sin necesidad.

## Requirements

### Requirement: Publicación de producción desde main
La versión de producción de la aplicación SHALL publicarse sola con cada push a la rama `main`, sin pasos manuales, a partir de la configuración que está en el repositorio. Un push a cualquier otra rama no SHALL cambiar la versión de producción.

#### Scenario: Integrar en main
- **WHEN** se integra un cambio en `main`
- **THEN** al terminar la compilación, la dirección de producción sirve la versión nueva

#### Scenario: Push a otra rama
- **WHEN** se hace push a `develop` o a una rama `feature/*`
- **THEN** la dirección de producción sigue sirviendo la misma versión que antes

#### Scenario: Compilación fallida
- **WHEN** la compilación de un push a `main` falla
- **THEN** la dirección de producción sigue sirviendo la última versión publicada

### Requirement: Vista previa de las demás ramas
Cada push a una rama distinta de `main` SHALL generar una vista previa de la aplicación con dirección propia, accesible desde un teléfono, que no afecta a producción.

#### Scenario: Rama de un cambio
- **WHEN** se hace push a una rama `feature/*`
- **THEN** al terminar la compilación existe una dirección de vista previa que sirve la aplicación compilada desde esa rama

#### Scenario: Probar en un teléfono
- **WHEN** el usuario abre en su teléfono la dirección de vista previa de una rama
- **THEN** ve la aplicación de esa rama, y en el navegador todas sus direcciones funcionan igual que en producción

### Requirement: Direcciones compartibles servidas por el hosting
Cualquier dirección de la aplicación SHALL poder abrirse directamente en un navegador, en producción y en las vistas previas: el hosting SHALL responder con la aplicación a la navegación a las direcciones de idioma, pista y tema, y la aplicación SHALL mostrar lo que corresponda a esa dirección.

#### Scenario: Abrir un enlace a un tema
- **WHEN** alguien abre directamente la dirección de un tema en producción, sin pasar por la página inicial
- **THEN** la aplicación carga y muestra ese tema

#### Scenario: Abrir un enlace a un tema en una vista previa
- **WHEN** alguien abre en un navegador la dirección de un tema en la vista previa de una rama, sin pasar por la página inicial
- **THEN** la aplicación carga y muestra ese tema

#### Scenario: Recargar con un tema abierto
- **WHEN** el usuario recarga la página con un tema abierto
- **THEN** la aplicación vuelve a mostrar ese tema

### Requirement: Caché de los archivos estáticos
Los archivos cuyo nombre lleva una huella de su contenido SHALL servirse con caché de larga duración e inmutable, de modo que el navegador no los vuelva a pedir en visitas posteriores. La página principal SHALL revalidarse en cada visita, de modo que una versión nueva se vea en la siguiente carga. Los archivos de texto SHALL servirse comprimidos.

#### Scenario: Archivo con huella
- **WHEN** el navegador pide un archivo de `/assets/`
- **THEN** la respuesta lleva una cabecera de caché de un año e inmutable

#### Scenario: Página principal
- **WHEN** el navegador pide la página principal o la dirección de un tema
- **THEN** la respuesta indica que debe revalidarse antes de reutilizarse

#### Scenario: Segunda visita
- **WHEN** el usuario vuelve a abrir la aplicación sin que se haya publicado una versión nueva
- **THEN** el navegador reutiliza los archivos con huella sin pedirlos de nuevo

### Requirement: Despliegue documentado y reproducible
La configuración que determina qué se publica y cómo SHALL estar en el repositorio. Los ajustes que solo pueden hacerse en el panel del hosting SHALL estar documentados en el repositorio con sus valores.

#### Scenario: Consultar cómo se publica
- **WHEN** alguien lee la documentación del repositorio
- **THEN** encuentra qué rama publica producción, qué ramas generan vista previa, qué archivos lo configuran y qué ajustes del panel deben mantenerse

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

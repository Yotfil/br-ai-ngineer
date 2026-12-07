# Spec Delta

## ADDED Requirements

### Requirement: Versión visible
La aplicación SHALL mostrar una línea de versión con el número de versión, el commit corto del que se compiló y la fecha de compilación. En tableta y escritorio SHALL estar al pie del sidebar expandido; en teléfono, al pie de la hoja de temas. Cuando la aplicación se compiló desde una rama distinta de `main`, la línea SHALL mostrar además el nombre de esa rama. Cuando no hay datos del commit, SHALL mostrar el número de versión y la palabra "local". La fecha SHALL mostrarse con el formato del idioma de la aplicación. La línea no SHALL ocultar ni desplazar ningún tema de las listas.

#### Scenario: Producción en escritorio
- **WHEN** el usuario abre la aplicación de producción en escritorio, compilada desde `main` con la versión 0.2.4, el commit `b62b587…` y el 7 de diciembre de 2026
- **THEN** al pie del sidebar lee "v0.2.4 · b62b587 · 7 dic 2026"

#### Scenario: Vista previa de una rama
- **WHEN** el usuario abre la vista previa de la rama `feature/pista-sql`, compilada del commit `506ffa9…`
- **THEN** la línea muestra, entre el número de versión y el commit, el nombre "feature/pista-sql"

#### Scenario: Teléfono
- **WHEN** en teléfono el usuario despliega la hoja de temas de una pista
- **THEN** ve la línea de versión al pie de la hoja, completa y sin tapar ningún tema

#### Scenario: Sidebar contraído
- **WHEN** el usuario contrae el sidebar a iconos
- **THEN** la línea de versión no se muestra, y vuelve a mostrarse al expandirlo

#### Scenario: Idioma inglés
- **WHEN** el usuario tiene la aplicación en inglés
- **THEN** la fecha de la línea se lee "Dec 7, 2026" y el resto de la línea no cambia

#### Scenario: Compilación sin datos del commit
- **WHEN** la aplicación se compiló sin variables de compilación del hosting y sin Git
- **THEN** la línea muestra el número de versión y la palabra "local", y la compilación no falla

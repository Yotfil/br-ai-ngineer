Este prompt es para **Fable 5.2**. Te toca **definir la pista POO**, el punto 4 de `plan-de-cambios`, con el usuario. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto:

- `reglas-fable-specs-opus-implementa.md`. La regla de grupos grandes y margen `[por ratificar]` ya vale para todos los cambios.
- `plan-de-cambios.md`, sobre todo "How to apply — cómo arranca Fable la definición de una pista" y la tabla de compromisos pendientes.
- `contenido-nivel-junior.md` y `explicaciones-sin-numeros-de-tarea.md`.

Lee también `openspec/guia-de-contenido.md`, `openspec/proyecto-tienda.md` y `openspec/git-workflow.md`.

Trabajas solo sobre `openspec/**` y la memoria, y no ejecutas comandos de Git que modifiquen el repositorio. Propones con recomendación; no decides sola.

## Dónde estamos (2026-12-10)

- `pista-sql` está **cerrado**:
  - archivado el 2026-12-09 en `openspec/changes/archive/2026-12-09-pista-sql/`;
  - fusionado en `develop` (PR #24, merge `ca9a0f2`) y en `main` (PR #25, merge `e0a34c7`);
  - con el tag **`v0.3.0`** sobre `e0a34c7`, ya en GitHub.
- `main` solo tiene de más los merge commits de los PR a `main`; no trae cambios propios.
- No hay ningún cambio de OpenSpec activo (`openspec list --json`). Specs principales: 6 de 6 válidas con `openspec validate --specs --strict`.
- Sin comprobar: la compilación de producción de `e0a34c7`, que estaba en curso al subir el tag. Si ya terminó, el pie de la app en producción dice `v0.3.0 · e0a34c7`.

**Antes de escribir nada**, comprueba la rama con `git branch --show-current`: debe ser `feature/pista-poo`. Opus la creó el 2026-12-10 desde `develop` (`ca9a0f2`), a petición del usuario. Su primer commit anota `e0a34c7` en la tabla de versiones de `openspec/git-workflow.md` y trae este relevo; la rama está solo en local, sin push.

Mira también `git status --short`: lo esperado es solo `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.

El nombre del cambio, `pista-poo`, lo aprobó el usuario al pedir la rama. Su versión será `v0.4.0`: el último commit del cambio sube `version` en `package.json` a `0.4.0`.

## Lo que la pista POO debe llevar (de `plan-de-cambios`)

- **Fuente:** `legacy/POO en Python para entrevistas.html`, con 12 temas. Es la única guía en HTML estático, no en datos JS: cruza sus campos con el modelo de contenido antes de cerrar las specs.
- **Redacción:** se redacta directamente con la guía de contenido, usando la guía original solo como fuente de temas y datos. Usa la tienda (`openspec/proyecto-tienda.md`), y tú decides con el usuario qué entradas de proyecto lleva.
- **Compromisos de la tabla que le tocan a POO:**
  - **Inyección de dependencias.** El hogar del principio es el tema de POO "Inyección de dependencias". Hay que enlazarlo desde los temas de Python `inyeccion-con-depends` y `pytest-y-testclient`, y relacionarlo con la inversión de dependencias (SOLID).
  - **Inmutabilidad como decisión de diseño.** POO conserva solo esto; la mutabilidad, las copias e `is` frente a `==` ya viven en Python (`identidad-copias-mutabilidad`). Hay que enlazar los dos.
  - **Dataclasses.** El hogar está en Python (`dataclasses-y-pydantic`). POO enlaza, por ejemplo desde `frozen dataclass`, y no lo redeclara.
  - **Color de la marca ` {fuera}`.** Hoy el borde y la etiqueta son violeta (`--violet`), que es el color de la pista POO (`--track-oop`). En POO, el borde de un paso fuera de la tienda y la raya de los títulos normales coincidirían. Hay que decidir con el usuario otro color para POO o para todas las pistas. El detalle está en `openspec/changes/archive/2026-12-09-pista-sql/decisiones.md`, entrada 1.14.
- **Lo aprendido en `pista-sql` para fijar fichas** está en la lista "How to apply" de `plan-de-cambios`. Destacan cuatro cosas:
  - Contar los elementos de cada ficha contra los mínimos del formato.
  - Buscar en lo publicado el código que la ficha pide mostrar.
  - Decir en la ficha si una mención a un tema posterior lleva ejemplo, enlace o nada.
  - Decir cuántos pasos seguidos ocupa un ejemplo aparte y dónde van `bad` y `good`.

  La metodología (`openspec/metodologia-relevo-retomar.md`, práctica 18) lo recoge también.
- La regla de no inventar información va al inicio del `tasks.md` de la pista, y cada tarea se etiqueta `[opus]` o `[sonnet: como N.M]`.

## Restos de la integración

- Las ramas `feature/pista-sql` y `feature/version-visible` siguen en GitHub y en local, junto con otras ramas ya fusionadas; el usuario puede borrarlas.

Este prompt es para **Fable 5.2**. Te toca **definir la pista Git**, el punto 5 de `plan-de-cambios`, con el usuario. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto:

- `reglas-fable-specs-opus-implementa.md`. La regla de grupos grandes y margen `[por ratificar]` vale para todos los cambios.
- `plan-de-cambios.md`, sobre todo "How to apply — cómo arranca Fable la definición de una pista" y la tabla de compromisos pendientes.
- `contenido-nivel-junior.md` y `explicaciones-sin-numeros-de-tarea.md`.

Lee también `openspec/guia-de-contenido.md`, `openspec/proyecto-tienda.md` y `openspec/git-workflow.md`.

Trabajas solo sobre `openspec/**` y la memoria, y no ejecutas comandos de Git que modifiquen el repositorio. Propones con recomendación; no decides sola.

## Dónde estamos (2026-12-11)

- `pista-poo` está **cerrado**:
  - archivado el 2026-12-11 en `openspec/changes/archive/2026-12-11-pista-poo/`;
  - fusionado en `develop` (PR #26, merge `320c04f`, y PR #27, merge `a640f27`) y en `main` (PR #28, merge `1c6a9e8`);
  - con el tag **`v0.4.0`** sobre `1c6a9e8`, ya en GitHub;
  - en producción: su línea de versión dice `v0.4.0 · 1c6a9e8 · 11 dic 2026` (comprobado por Opus el mismo día).
- `main` solo tiene de más los merge commits de los PR a `main`; no trae cambios propios.
- No hay ningún cambio de OpenSpec activo (`openspec list --json`). Specs principales: 6 de 6 válidas con `openspec validate --specs --strict`.

**Antes de escribir nada**, comprueba la rama con `git branch --show-current`: debe ser `feature/pista-git`. Opus la creó el 2026-12-11 desde `develop` (`a640f27`), a petición del usuario. Su primer commit anota `1c6a9e8` en la tabla de versiones de `openspec/git-workflow.md` y trae este relevo; la rama está solo en local, sin push.

Mira también `git status --short`: lo esperado es solo `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.

El nombre del cambio, `pista-git`, lo aprobó el usuario al pedir la rama. Su versión será `v0.5.0`: el último commit del cambio sube `version` en `package.json` a `0.5.0`.

## Lo que la pista Git debe llevar (de `plan-de-cambios`)

- **Fuente:** `legacy/Git a fondo.html`, con 19 temas según el plan, que dice además que tiene los laboratorios interactivos más complejos. Cruza sus campos con el modelo de contenido antes de cerrar las specs, y cuenta los temas, las demos y los laboratorios con `grep`, no a ojo.
- **Redacción:** se redacta directamente con la guía de contenido, usando la guía original solo como fuente de temas y datos. Usa la tienda (`openspec/proyecto-tienda.md`), y tú decides con el usuario qué entradas de proyecto lleva.
- **Laboratorios y demos:** el punto 6 del plan reúne las demos de todas las pistas, y ni SQL ni POO migraron las suyas. Decide con el usuario si los laboratorios de Git siguen esa regla y, si quedan fuera, añade su fila a la tabla de compromisos, como las de SQL y POO. Lo mismo con el simulacro final de la guía, si lo tiene (punto 7).
- **Compromisos de la tabla:** ninguna fila le toca hoy a Git, pero se revisa igual al definirla.
- **Lo que hoy da la pista Git por vacía:** el escenario "La pista POO ya tiene contenido" de `openspec/specs/concept-graph/spec.md` termina en "y la pista Git sigue atenuada y sin hijos", y hay pruebas en `scripts/content/` que nombran la pista `git`. Una spec `MODIFIED` obliga a copiar el requisito entero; busca los escenarios y las pruebas que haya que cambiar, como se hizo en `pista-poo` (su `design.md`, decisión 13).
- **Cómo se comprueba el código:** en `scripts/check/` están `python-blocks.py` (Python) y `sql/verificar.ts` (PostgreSQL en Docker); para Git no hay comprobador. Decide con el usuario cómo se ejecutan y se fijan las salidas de los comandos de Git antes de que Opus escriba.
- **Lo aprendido en SQL y POO para fijar fichas** está en la lista "How to apply" de `plan-de-cambios`; varias entradas dicen expresamente que valen para Git. Destacan:
  - qué crea `uv init` con uv 0.13.9 (un proyecto empaquetado, con `.git` y `.gitignore`);
  - mirar de qué está hecho lo publicado antes de proponer cómo usa la pista la tienda, y buscar en `content/` cada término de la pista nueva;
  - ejecutar en el scratchpad lo que la ficha fija y poner la tabla en el mapa de contenido;
  - leer las opciones y los casos de los ejercicios del original, no solo contarlos;
  - decir en la ficha la forma de `bad` y `good` cuando el tema enseña dos, y qué ajustes van sin marca;
  - dónde va un enlace en la frase (ya en la guía, regla 2).
- La regla de no inventar información va al inicio del `tasks.md` de la pista, y cada tarea se etiqueta `[opus]` o `[sonnet: como N.M]`.

## Restos de la integración

- Las ramas `feature/pista-poo` y `feature/pista-sql` siguen en local, y en GitHub siguen esas dos y otras seis ya fusionadas (`chore/flujo-git`, `chore/sistema-de-modelos`, `feature/contenido-claro`, `feature/despliegue-automatico`, `feature/rendimiento-movil` y `feature/version-visible`); el usuario puede borrarlas.

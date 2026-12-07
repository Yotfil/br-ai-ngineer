Este prompt es para **Fable 5.2**. Te toca **definir la pista SQL**, el punto 3 de `plan-de-cambios`, con el usuario. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md`, `plan-de-cambios.md` (sobre todo "How to apply — cómo arranca Fable la definición de una pista" y la tabla de compromisos pendientes), `contenido-nivel-junior.md` y `explicaciones-sin-numeros-de-tarea.md`; y `openspec/guia-de-contenido.md` y `openspec/git-workflow.md`. Trabajas solo sobre `openspec/**` y la memoria; no ejecutas comandos de Git que modifiquen el repositorio. Propones con recomendación; no decides sola.

## Dónde estamos (2026-12-07)

- `contenido-claro` está **cerrado**: archivado el 2026-12-06 en `openspec/changes/archive/2026-12-06-contenido-claro/`, fusionado en `develop` (PR #20, merge `4481652`) y en `main` (PR #21, merge `b62b587`), con el tag **`v0.2.3`** sobre `b62b587`, ya en GitHub. `develop` está contenido en `main`.
- No hay ningún cambio de OpenSpec activo (`openspec list --json`).
- Specs principales: 6 de 6 válidas con `openspec validate --specs --strict`.

**Antes de escribir nada**, comprueba la rama con `git branch --show-current`: debe ser `feature/pista-sql`. Opus la creó el 2026-12-07 desde `develop` (`4481652`), a petición del usuario, con un primer commit que anota `b62b587` en la tabla de versiones de `openspec/git-workflow.md` y trae este relevo; la rama está solo en local, sin push. Mira también `git status --short`: lo esperado es solo `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.

## Restos de la integración

- La rama `feature/contenido-claro` sigue en GitHub y en local; el usuario puede borrarla.

## Lo primero que hay que decidir con el usuario

1. **Dónde vive la ficha de la tienda.** `proyecto-tienda.md` quedó dentro del archivo (`openspec/changes/archive/2026-12-06-contenido-claro/proyecto-tienda.md`), y el plan dice que la pista SQL la usa y la amplía con sus tablas y consultas. Ampliar un archivo archivado no tiene sentido. Propón con recomendación dónde vive desde ahora: por ejemplo, en `openspec/` fuera de un cambio, o una copia dentro de `pista-sql` que el archivado devuelva.
2. **Tres enlaces rotos en `openspec/guia-de-contenido.md`**, que apuntan a `openspec/changes/contenido-claro/`: la línea 9 (el cambio que aplica la guía), la 87 (dónde están las entidades, rutas y datos de la tienda) y la 674 ("el trabajo está en `openspec/changes/contenido-claro/tasks.md`"). Se arreglan según lo que se decida en el punto 1.

## Lo que la pista SQL debe llevar (de `plan-de-cambios`)

- Se **redacta directamente** con la guía de contenido, usando la guía HTML original de SQL solo como fuente de temas y datos (14 temas). No se migra con un script.
- Usa la tienda. Tú decides con el usuario qué entradas de proyecto lleva la pista.
- **Compromisos de la tabla:**
  - **N+1:** su hogar es el tema "El problema N+1 y SQL frente a un ORM", con el mismo ejemplo que `orm-y-sesiones` (`Pedido.lineas`, 3 consultas con dos pedidos y 2 con `selectinload`). Hay que enlazarlo desde `orm-y-sesiones`.
  - **Inyección SQL y transacciones:** su hogar es SQL. Hay que enlazarlas desde `orm-y-sesiones` (pasos 3 y 4, que hoy las definen en prosa sin enlace) y desde `seguridad-api`, que nombra la inyección SQL sin enlace.
- Lo aprendido en `contenido-claro` para fijar fichas está en la lista "How to apply" de `plan-de-cambios`. Destacan cuatro cosas:
  - Leer la fuente antes de afirmar qué dice.
  - Ejecutar en el scratchpad el código y los comandos que se fijan.
  - Listar en cada ficha la materia de entrevista del original que tiene que seguir.
  - Revisar `decisiones.md` por tandas, al cerrar cada PR.
- La regla de no inventar información va al inicio del `tasks.md` de la pista, y cada tarea se etiqueta `[opus]` o `[sonnet: como N.M]`.

## Recordatorios

- Anotado para después, sin tarea:
  - `app/core/correo.py` no aparece en el árbol abreviado de `estructura-del-proyecto`.
  - Algunos bloques de las entradas de proyecto obligan a desplazar en horizontal.
  - `exercises.ts` da dos avisos permanentes, revisados a mano (`async-y-event-loop` y `context-managers`).
  - 404 frente a 410 no entró en `codigos-de-estado` por falta de sitio.
- Hay un servidor de desarrollo del usuario escuchando en el puerto 5173.

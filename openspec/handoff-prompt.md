Este prompt es para **Opus 5.5**. El cambio `contenido-claro` está **archivado** (2026-12-06, en `openspec/changes/archive/2026-12-06-contenido-claro/`), en la rama `feature/contenido-claro`, **sin commit**. Te toca integrarlo: commit, PR a `develop`, PR a `main` y tag `v0.2.3`, los pasos 5 a 7 del ciclo de `openspec/git-workflow.md`. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto `reglas-fable-specs-opus-implementa.md`, `plan-de-cambios.md` y `explicaciones-sin-numeros-de-tarea.md`, y `openspec/git-workflow.md`. Commits, push, PR, ramas y tags, solo si el usuario los pide en esta sesión, uno por uno. Los merges los hace el usuario en GitHub. Nunca push a `main` ni a `develop`.

**Antes de nada.** `git branch --show-current` debe dar `feature/contenido-claro`, con último commit `783fb81` (uno por delante de `origin`, sin push). `git status --short` debe mostrar, sin commit: modificados `content/rest/autenticacion-autorizacion/es.md` y `en.md`, `openspec/handoff-prompt.md` y las tres specs principales (`openspec/specs/app-shell/spec.md`, `concept-graph/spec.md` y `content-model/spec.md`); borrados los diez archivos de `openspec/changes/contenido-claro/`; y sin seguimiento `openspec/changes/archive/2026-12-06-contenido-claro/` y `openspec/aprendizaje-mcp-playwright.md`. Este último es del usuario: no se toca ni entra en ningún commit. Cualquier otra diferencia: detente y díselo al usuario.

## Estado al archivar (2026-12-06)

- Antes de archivar: `npm run typecheck` en verde; `npm test`, 339 pruebas en 16 archivos; `npm run build`, 54 temas, 169 nodos y 398 enlaces. Lint, la sesión anterior: 0 errores y 14 avisos.
- `openspec archive contenido-claro --yes`: `app-shell` +3, `concept-graph` +1, `content-model` +4 y ~2 (los dos modificados conservan todos los escenarios de la delta). `openspec validate --specs --strict`: 6 de 6 válidas, sin texto de relleno. `openspec list --json`: ningún cambio activo.
- Las dos decisiones no críticas de la última sesión del grupo 15 las aceptó el usuario al pedir el archivado (anotado al final de `decisiones.md`, ya en el archivo).

## Qué hacer, en orden (cada paso de Git, solo si el usuario lo pide)

1. **Commit** de todo lo que hay sin commit, salvo `openspec/aprendizaje-mcp-playwright.md`: añadir con `git add -A` y quitar ese archivo, o nombrar las rutas. Conventional Commits en español. El usuario puede preferir dos commits (primero la frase del tema y el relevo; después el archivado y las specs): pregúntaselo.
2. **Push** de `feature/contenido-claro` y **el último PR por tandas a `develop`, con merge commit** (no squash). Incluye `7ff957d`, `783fb81` y lo nuevo, que aún no tienen PR. Tras el merge, la rama `feature/contenido-claro` se puede borrar.
3. **PR de `develop` a `main`, con merge commit.**
4. **Tag `v0.2.3`** sobre ese merge commit en `main`, y push del tag.
5. **El hash de `v0.2.3` en la tabla de versiones** de `openspec/git-workflow.md`. No se puede commitear en `develop` ni en `main`: con `v0.2.2` se anotó en un commit posterior de otra rama. Pregúntale al usuario dónde: en la rama de la pista SQL, cuando exista, o en una `chore/*`.
6. **Relevo para Fable.** Lo siguiente del plan es que **Fable** defina la pista SQL (punto 3 de `plan-de-cambios`). La rama `feature/pista-sql` nace de `develop` actualizado; Fable no crea ramas, así que, si el usuario quiere, la creas tú antes de cerrar. El relevo para Fable debe llevar los dos puntos de "Para Fable" de abajo.

## Para Fable, al definir la pista SQL

- **La ficha de la tienda quedó en el archivo.** `proyecto-tienda.md` vive ahora en `openspec/changes/archive/2026-12-06-contenido-claro/`, y el plan dice que la pista SQL la usa y la amplía. Decidir con el usuario dónde vive desde ahora (por ejemplo, en `openspec/` fuera de un cambio) antes de ampliarla.
- **`openspec/guia-de-contenido.md` apunta a la carpeta antigua** del cambio en tres sitios: la línea 9 (el cambio que la aplica), la 87 (dónde están las entidades, rutas y datos de la tienda) y la 674 ("el trabajo está en `openspec/changes/contenido-claro/tasks.md`"). Opus no las tocó: dependen de dónde quede la ficha.
- Compromisos de la pista SQL: la tabla de `plan-de-cambios` (N+1 con `Pedido.lineas`; inyección SQL y transacciones, con los enlaces desde `orm-y-sesiones` y `seguridad-api`).

## Recordatorios

- Anotado para después, sin tarea: `app/core/correo.py` no aparece en el árbol abreviado de `estructura-del-proyecto`; algunos bloques de las entradas de proyecto obligan a desplazar en horizontal; `exercises.ts` da dos avisos permanentes revisados a mano (`async-y-event-loop` y `context-managers`); 404 frente a 410 no entró en `codigos-de-estado` por falta de sitio.
- Hay un servidor de desarrollo del usuario escuchando en el puerto 5173: si hace falta mirar la app, se navega a él.

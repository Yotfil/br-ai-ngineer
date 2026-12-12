Este prompt es para **Opus 5.5**. Te toca el **grupo 1 de `pista-git`**: el comprobador de Git, la sección nueva "En el equipo" y el piloto de dos temas. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto:

- `reglas-fable-specs-opus-implementa.md`. La regla de grupos grandes y margen `[por ratificar]` vale para este cambio.
- `plan-de-cambios.md`, el punto 5 y las entradas de "How to apply" que dicen que valen para Git.
- `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md`, `verificar-en-el-navegador.md` y `aprender-tecleando-guiado-por-opus.md`.

Lee también `openspec/git-workflow.md` y, del cambio `pista-git`: `proposal.md`, `design.md`, `content-map.md` y `tasks.md`. Y `openspec/guia-de-contenido.md` ("Temas de Git") y `openspec/proyecto-tienda.md` ("El repositorio de la tienda en la pista Git").

Una sesión, un grupo: el 1. No sigas con el 2 aunque te sobre contexto.

## Dónde estamos (2026-12-11)

- Fable definió `pista-git` con el usuario ("Todo como recomiendas", ocho decisiones). **Todo está sin commit:** la carpeta `openspec/changes/pista-git/`, la sección "Temas de Git" de la guía, la sección "El repositorio de la tienda en la pista Git" de la ficha y este relevo.
- `openspec validate pista-git --strict` da el cambio por válido. 0 de 40 tareas.
- La rama es `feature/pista-git`, solo en local, sin push. Compruébala con `git branch --show-current` antes de escribir nada.
- `git status --short` debe mostrar, además de lo anterior, `openspec/aprendizaje-mcp-playwright.md` sin seguimiento: es del usuario y no se toca ni entra en ningún commit.

**Lo primero, pregúntale al usuario** si quiere un commit `docs` con lo que dejó Fable antes de empezar ("docs: definición de pista-git"). Solo lo haces si lo pide.

## Lo que tienes que saber antes de empezar

- **Nada de esto toca el repositorio del proyecto.** El comprobador trabaja en una carpeta temporal y no lee ni escribe la configuración de Git del usuario (`design.md`, decisión 4, punto 8). Compruébalo con `git status` y `git config --global --list` antes y después.
- **La historia de ejemplo** (commits A a F, estados `base`, `conflicto`, `remoto`, `vacio`) está en la ficha de la tienda. Fable la ejecutó con un script de prueba, que no está en el repositorio: la escribes tú. Sus hashes fueron `bce4b0e`, `b3c6970`, `d065f90`, `3dc7ef7`, `b97e202` y `b2798a9`; los tuyos serán otros si un byte difiere, y no pasa nada: anótalos.
- **Lo que Fable comprobó ejecutando** está en `content-map.md`, "Lo que Fable ejecutó". Vuelve a obtenerlo.
- **La sección `team`** se hace como se hizo `engines` en `pista-sql`: busca `engines` en `src/` y en `scripts/content/`.
- **`text grafo` y `bash sin-ejecutar`** usan la regla ya existente de que solo cuenta la primera palabra de la valla (`scripts/content/markdown.ts`, `codeLanguage`). Comprueba que la validación de `sections.ts` y la paridad entre idiomas no las rechazan.
- **Pruebas que cambian:** `design.md`, decisión 13. `src/test/app.test.tsx` usa la pista Git real como ejemplo de "Próximamente" y `/es/git/rebase` como tema que no existe; ahora existirá.
- **`merge` se escribe antes que `ramas-y-head`:** lleva frases sin enlace y una lista de pendientes en `decisiones.md`.

## Al terminar

Resumen de cierre, la parada del piloto con sus siete preguntas (`design.md`, decisión 9) y `/relevo`. Si las siete son favorables, el relevo es para Opus, grupo 2. Si alguna no lo es, para Fable.

## Pendiente de Fable, sin bloquear

- Añadir `tres-areas` a la tabla de temas modelo de la guía cuando el usuario haya leído el piloto.
- Revisar la bitácora por tandas, al cerrar cada grupo o cada dos.

## Restos de la integración

- Las ramas `feature/pista-poo` y `feature/pista-sql` siguen en local, y en GitHub siguen esas dos y otras seis ya fusionadas; el usuario puede borrarlas.

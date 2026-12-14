# Proyecto en pausa desde el 2026-12-13

El usuario pausó el proyecto el 2026-12-13, con sus palabras: "por ahora deja el proyecto en pausa […] suficiente para estudiar por ahora". No hay ningún cambio de OpenSpec en curso ni trabajo a medias. Este archivo dice en qué estado quedó todo y cómo retomarlo. Respóndeme en español.

## Qué está publicado

- Producción (Cloudflare Workers, Worker `br-ai-ngineer`) sirve la versión **`v0.5.0`**, sobre el merge `1d0d087` de `main`.
- Contenido: cinco pistas completas en español e inglés, reescritas a nivel junior, con sus entradas de proyecto sobre la tienda: HTTP y REST, Python y FastAPI, SQL, POO y Git.
- La app: el cerebro (grafo de temas), el lector, el buscador de conceptos, los ejercicios, el despliegue automático con vistas previas por rama y la línea de versión visible.
- Todos los cambios de OpenSpec están archivados en `openspec/changes/archive/` (el último, `2026-12-13-pista-git`); `openspec/changes/` no tiene ninguno abierto. Las specs principales están en `openspec/specs/` y validan en estricto.
- `main` y `develop` están al día entre sí (pull requests #29 y #30 fusionados). La última verificación completa fue la del cierre de `pista-git`: typecheck, 437 pruebas, lint y build en verde.

## Qué falta, en el orden acordado

Ninguno de estos bloques está definido (no tienen propuesta, diseño ni tareas). El orden y el detalle están en la memoria del proyecto, `plan-de-cambios.md`.

1. **Demos y Casos.** Las piezas interactivas de las guías originales (`legacy/`), que no se migraron a propósito: 17 demos de REST, las de Python (con el simulador N+1 y el de `Depends`), 14 de SQL y el constructor "Arma la query", 11 de POO y los cinco laboratorios de Git. Con el rediseño que pidió el usuario: más interactivas, con ejemplos reales en código y texto. Más la sección "Casos": dos escenarios complejos (fintech y logística) que cruzan las pistas.
2. **Modos Repasar y Simulacro.** Incluye migrar el simulacro final (preguntas abiertas y test) de cada una de las cinco guías originales.
3. **Conexiones por semejanza con embeddings y, sobre ellas, IA para consultas.** Puede necesitar una función de servidor, y eso condiciona el hosting.
4. **Tema claro.**
5. **Despliegue final, `v1.0.0`.** Nombre del producto ("CEREBRO" es un marcador) y dominio: preguntárselos al usuario entonces.

La tabla "Compromisos pendientes entre pistas" de `plan-de-cambios.md` lista, fila por fila, qué demos y qué simulacros hay que retomar y de qué archivo de `legacy/` salen. Es obligatorio revisarla al definir cada bloque.

## Decisión del usuario sobre el alcance (2026-12-13)

Fable le propuso recortar para terminar antes (menos demos y sin rediseño, un solo caso, y dejar Repasar, la IA y el tema claro para después de la `v1.0.0`). El usuario lo rechazó: **"no hagamos recortes, mejor la calidad"**. Al retomar, el alcance es el completo del plan. No volver a proponer recortes salvo que él lo pida.

Estimación gruesa que se le dio para lo que falta, al ritmo de las pistas (dos o tres días cada una): tres o cuatro semanas de trabajo. Demos y Casos es, de lejos, el bloque más grande.

## Cómo retomar

1. Sesión de **Fable 5.2** (define; Opus 5.5 implementa). Antes de actuar, leer en la memoria del proyecto `reglas-fable-specs-opus-implementa.md`, `plan-de-cambios.md` y `explicaciones-sin-numeros-de-tarea.md`, y en el repositorio `openspec/git-workflow.md` y `openspec/guia-de-contenido.md`.
2. Preguntar al usuario si sigue valiendo el orden de arriba; tras una pausa puede querer otro.
3. Para el bloque elegido: acordar con él el nombre del cambio y crear la rama desde `develop`.

## Cabos sueltos

- Este archivo y la fila `v0.5.0` de la tabla de versiones de `openspec/git-workflow.md` están en la rama `chore/pausa-del-proyecto`, subida a GitHub el 2026-12-13. Si al retomar no está fusionada en `develop`, pedirle al usuario el pull request (con squash) antes de crear la rama del cambio siguiente.
- `openspec/aprendizaje-mcp-playwright.md` está sin seguimiento: es del usuario, no se toca ni entra en ningún commit.
- Ramas ya fusionadas que el usuario puede borrar: en local, `feature/pista-git`, `feature/pista-poo` y `feature/pista-sql`; en GitHub, esas y otras seis.
- REST muestra el título completo en la barra lateral y Python el corto; los títulos cortos de REST quedan para cuando el usuario los pida.

## Preguntas abiertas para Fable

Ninguna.

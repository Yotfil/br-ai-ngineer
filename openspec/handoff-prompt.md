Este prompt es para **Opus 5.5**. Te toca **el grupo 1 de `pista-poo`: marca, entorno y piloto**. Respóndeme en español.

**Reglas que te aplican.** Antes de actuar, lee en la memoria del proyecto:

- `reglas-fable-specs-opus-implementa.md`. Una sesión por grupo; grupos grandes y margen `[por ratificar]`; todo cambio que el usuario verá y que la ficha no cubre lleva la marca.
- `plan-de-cambios.md`, punto 4 y la lista "How to apply".
- `contenido-nivel-junior.md`, `explicaciones-sin-numeros-de-tarea.md` y `verificar-en-el-navegador.md`.

Lee también `openspec/git-workflow.md` y, del cambio, `openspec/changes/pista-poo/`: `tasks.md` (empieza por sus tres secciones de reglas), `design.md` y `content-map.md`. Y `openspec/guia-de-contenido.md` (sección "Temas de POO") y `openspec/proyecto-tienda.md` (sección "La tienda en la pista POO", al final).

## Dónde estamos (2026-12-10)

- Rama `feature/pista-poo`, solo en local. Compruébala con `git branch --show-current`.
- Fable definió el cambio hoy, con el usuario. **Nada de eso tiene commit.** `git status --short` debe mostrar: `openspec/changes/pista-poo/` sin seguimiento; modificados `openspec/guia-de-contenido.md`, `openspec/proyecto-tienda.md` y este relevo; y `openspec/aprendizaje-mcp-playwright.md` sin seguimiento, que es del usuario y no se toca. Cualquier otra diferencia, díselo al usuario.
- Pregúntale al usuario si quiere el commit `docs` de lo que dejó Fable antes de empezar; no lo hagas sin que lo pida.
- `openspec validate pista-poo --strict` pasa. 34 tareas, 0 hechas.

## Lo que el usuario decidió (2026-12-10, "Todo como recomiendas")

1. **La tienda no cambia**: sigue hecha con funciones. Un tema de POO tiene pasos con clases aisladas que la tienda no tiene, un paso "En el proyecto" con código ya publicado y, como mucho, un paso "Si la tienda lo hiciera" con ` {fuera}`. Ningún bloque sin marca define una clase con el nombre de una de la tienda.
2. **14 temas en tres grupos** y **2 entradas de proyecto**.
3. **Piloto**: `clases-y-objetos` y `solid`. El usuario los lee antes del resto; si `solid` le parece largo, se parte, y eso vuelve a Fable.
4. **La marca "No está en la tienda"** pasa, en todas las pistas, a un borde discontinuo de color neutro. El tono y el grosor los eliges tú mirándolo en el navegador; el usuario lo ve en el piloto.
5. **Puentes sin Angular ni RxJS.**
6. **Demos y simulacro no entran**; los tres cuestionarios del original sí, como ejercicios.
7. **Cinco temas de Python** ganan un enlace a POO (último grupo).

## Tu grupo

Las nueve tareas del grupo 1 de `tasks.md`, todas `[opus]`. No hay ninguna bloqueada por una pregunta para Fable. Termina con la parada del piloto: el guion de siete preguntas está en `design.md`, decisión 5.

Tres avisos:

- **`solid` se escribe antes que los temas que nombra** (herencia, protocolos, inyección de dependencias): van como frases sin enlace, y la lista de enlaces pendientes queda en `decisiones.md`.
- **La tabla "Lo que Fable ejecutó"** de `content-map.md` se vuelve a ejecutar; el resto de lo que dicen las fichas viene del original y está sin confirmar.
- **Fable añadió dos cosas que el original no tenía** y se las dijo al usuario: un paso avanzado de herencia múltiple en `herencia` (grupo 2) y los ejercicios nuevos de los temas sin cuestionario. Si al escribir alguna no se sostiene, es `[por ratificar]`.

Comprueba que el tipo de agente `repetidor` te aparece disponible, aunque este grupo no delega nada.

## Después de tu grupo

- Si el piloto es favorable: sesión de Opus para el grupo 2, sin pasar por Fable.
- Fable, en una sesión corta cuando el usuario quiera: revisar la bitácora del grupo 1, ratificar con el usuario las entradas `[por ratificar]` y añadir `clases-y-objetos` a los temas modelo de la guía.

# Metodología de relevo y retomar

> Versión 0.5 (2026-12-09); la primera se escribió el 2026-11-17 a partir de lo usado en este proyecto desde el 2026-11-13 (cambios `rendimiento-movil`, `despliegue-automatico` y los seis primeros grupos de `contenido-claro`). Es un documento para llevar a otro proyecto e iterar. La chuleta de uso diario de este proyecto es `openspec/sistema-de-modelos.md`; las reglas que obedecen los modelos están en la memoria (`reglas-fable-specs-opus-implementa`).

## Qué problema resuelve

Trabajar un proyecto largo con modelos de IA tiene tres costos que crecen solos:

1. **El contexto.** En una sesión larga, cada turno relee toda la conversación. El costo y los descuidos crecen con ella.
2. **Las decisiones por omisión.** Un modelo que implementa rellena los vacíos de la spec con "supuestos razonables", y una decisión de producto queda tomada sin que nadie la haya visto.
3. **El modelo equivocado para la tarea.** El modelo más caro copiando un patrón, o el más barato decidiendo diseño.

La metodología responde con tres ideas:

- **El estado vive en archivos, no en la conversación.** Cualquier sesión puede cerrarse en cualquier momento y otra, con otro modelo, arranca solo con lo escrito.
- **Sesiones cortas con un alcance fijo.** Una sesión, una unidad de trabajo.
- **Un rol por modelo**, con una regla explícita de qué puede decidir cada uno.

## Los tres roles

Los nombres de modelo cambian; los roles no. Entre paréntesis, el modelo que ocupa el rol en este proyecto hoy.

| Rol | Hace | Decide | Cómo se usa |
|---|---|---|---|
| **Definidor** (Fable 5.2) | Specs, diseño, resolver vacíos, revisar la bitácora | Lo crítico, siempre con el usuario | Sesión propia. No escribe código ni coordina la implementación |
| **Implementador** (Opus 5.5) | Código nuevo; coordina al repetidor y revisa su trabajo | Lo no crítico, y lo anota | Sesión propia, una por unidad de trabajo |
| **Repetidor** (Sonnet 5.5) | Copia un patrón que ya existe | Nada: devuelve lo que no encaje | Subagente que lanza el implementador. Nunca una sesión |

Por qué así:

- El definidor no coordina porque arrastraría toda la conversación de specs, a su precio, durante la implementación.
- El repetidor es subagente porque lo que lee y prueba no entra al contexto del implementador, que solo paga el encargo, el informe y revisar el diff.
- No se cambia de modelo con el selector dentro de una sesión: se conserva la conversación pero se pierde la caché.

## La regla que sostiene todo: decisión crítica

Una decisión es crítica si cumple **cualquiera** de estas. En la duda, es crítica.

1. Cambia lo que el usuario ve o usa: producto, contenido, textos, comportamiento visible.
2. Toca el modelo de datos o un contrato entre módulos.
3. Añade o cambia una dependencia, o afecta despliegue, seguridad o costo.
4. Contradice una spec, o la spec es ambigua o tiene un vacío en ese punto.
5. No se deshace con un solo commit.

| Si es… | El implementador |
|---|---|
| **No crítica** | La toma, la anota en la bitácora (tarea, qué, por qué, cómo deshacerla) y sigue. |
| **Crítica** | Se detiene en esa tarea, deja la pregunta exacta en el prompt de relevo y sigue con lo que no dependa de ella. No rellena el hueco. |

El criterio 1 es el que hay que adaptar a cada proyecto: aquí es "lo que el usuario estudia"; en otro será lo que su cliente ve.

## Los archivos de estado

| Archivo | Qué guarda | Quién lo escribe | Vida |
|---|---|---|---|
| Lista de tareas (`tasks.md` del cambio) | Qué falta, en grupos, y de qué rol es cada tarea | Definidor la crea; implementador marca lo hecho y verificado | Hasta archivar el cambio |
| Bitácora (`decisiones.md` del cambio) | Decisiones no críticas, fuentes consultadas, verificaciones, resoluciones del definidor con el usuario (con fecha) | Implementador; el definidor añade sus resoluciones | Hasta archivar; el definidor la revisa antes |
| Prompt de relevo (`openspec/handoff-prompt.md`) | El arranque de la sesión siguiente | Quien cierra la sesión | Se sobrescribe en cada relevo |
| Memoria del proyecto | Reglas, plan, preferencias del usuario: lo que dura más que un cambio | Cualquier rol, en el relevo | Permanente |
| Reglas del repetidor (`.claude/agents/repetidor.md`) | Sus reglas completas | Definidor | Permanente |

Dos reglas sobre estos archivos:

- **Nada se guarda en dos sitios.** La memoria no copia lo que ya dicen las tareas o el historial de Git.
- **El prompt de relevo nunca va en un `CLAUDE.md`**: se cargaría en todas las sesiones, también en las de los subagentes.

## Las etiquetas de las tareas

El definidor etiqueta cada tarea al escribirla:

```
## 3. Migración de temas
- [ ] 3.1 [opus] Migrar el primer tema
- [ ] 3.2 [sonnet: como 3.1] Migrar el segundo tema
```

- La etiqueta del implementador: es la primera vez que se hace algo así.
- La del repetidor cita la tarea o el archivo que sirve de patrón. Solo se usa si la referencia estará hecha antes y la tarea no pide ninguna decisión.
- El implementador puede corregir la etiqueta en los dos sentidos.
- Cada grupo (`## N.`) es una sesión del implementador. Conviene que cada grupo termine con una tarea de verificación.

## Los dos comandos

### `/relevo`, al cerrar una sesión

1. Comprueba el estado real (rama, árbol de Git, lista de cambios) y marca solo las tareas hechas **y verificadas**.
2. Actualiza la memoria con lo que deba durar.
3. Si es el implementador cerrando un grupo, muestra el **resumen de cierre**: tareas hechas y por quién, tareas devueltas por el repetidor, tareas bloqueadas con su pregunta exacta, decisiones nuevas, resultado de las pruebas.
4. Decide qué rol sigue: decisión crítica abierta o cambio por definir, definidor; tareas sin bloqueo, implementador; todo hecho, definidor para revisar la bitácora.
5. Sobrescribe el prompt de relevo.
6. Le dice al usuario la ruta, qué modelo abrir y qué queda.

No hace commits ni push.

### `/retomar`, al abrir una sesión

1. El modelo se identifica.
2. Lee, en orden: reglas, plan, prompt de relevo, flujo de Git, tareas y bitácora.
3. Compara la rama y el árbol de Git con lo que dice el relevo. Si no coinciden, se detiene.
4. Dice qué le toca. Si el relevo es para otro rol, lo dice y no sigue.
5. Espera confirmación. Hasta entonces no cambia ningún archivo.

Los dos aceptan una indicación del usuario (`/retomar y después haz X`).

## Qué lleva un buen prompt de relevo

Debe poder leerse sin la conversación. En este orden:

1. **Para qué modelo es** y qué cambio está en curso.
2. **Las reglas que le aplican**, resumidas, y qué memorias leer.
3. **Qué comprobar antes de escribir**: la rama, el último commit y el árbol de Git **esperado, archivo por archivo**; y el resultado de las pruebas en la última ejecución, con cifras (número de pruebas, avisos del linter), para tener con qué comparar.
4. **Estado**: qué está hecho, qué está sin commit, qué se verificó y qué no.
5. **Qué hacer, en orden**, con el número de cada tarea. Para el implementador, un solo grupo.
6. **Preguntas para el definidor**, cada una con el archivo, el requisito o la tarea exactos y, si se puede, las opciones.
7. **Entradas de la bitácora sin revisar.**
8. **Recordatorios** de lo que no debe perderse más adelante.

## Dónde está el control del usuario

- Confirma cada `/retomar` antes de que el modelo empiece.
- Lee el resumen de cierre de cada grupo.
- El definidor revisa la bitácora antes de archivar y señala lo que debió escalarse; después la lee el usuario.
- Commits, push y pull requests, solo cuando él los pide.
- No aprueba cada delegación al repetidor: el implementador revisa el diff y ejecuta la verificación. El informe de un subagente no es prueba.

## Lo aprendido hasta hoy

Prácticas que no estaban en el diseño inicial y salieron del uso. Las tres primeras ya están en los archivos del proyecto; las demás solo se ven en los relevos y en la bitácora, y habría que subirlas a los comandos.

1. **El relevo describe el árbol de Git esperado, archivo por archivo.** Así `/retomar` detecta cualquier cambio hecho entre sesiones. El comando solo pide "rama y pruebas en verde"; los relevos reales son más estrictos.
2. **Las marcas "para que Fable lo revise" en la bitácora.** Cuando una decisión no crítica fija un detalle que otra pieza tendrá que respetar (un nombre, una firma, un dato de ejemplo), el implementador la marca. El relevo siguiente las recoge como lista.
3. **Las resoluciones del definidor se escriben en la bitácora, con fecha**, en una sección propia: qué se decidió y dónde quedó escrito. La bitácora queda como historia completa del cambio.
4. **Sesión corta del definidor entre grupos, para adelantarse a los bloqueos.** Decidida por el usuario el 2026-11-17: en vez de esperar a que el implementador se detenga a mitad de un grupo, el definidor resuelve antes lo que lo bloquearía.
5. **El anexo para el relevo siguiente.** Cuando el implementador cierra y la sesión siguiente es del definidor, deja en el mismo prompt un anexo con lo que él sabe del grupo que viene (patrones, trampas, herramientas). El definidor lo actualiza y lo usa como base del relevo siguiente. Sin él, ese conocimiento se perdería en el salto.
6. **Un piloto con parada.** En un cambio grande y repetitivo, el primer grupo de contenido es un piloto que fija los patrones, y termina con una parada en la que el usuario revisa con un guion de preguntas. No se sigue hasta que las respuestas coinciden con lo esperado. Las correcciones entran como tareas nuevas, fechadas.
7. **Las herramientas de verificación se guardan en el repositorio.** Los scripts de comprobación escritos en una carpeta temporal se pierden entre sesiones; se movieron al repositorio y cada grupo los reutiliza.
8. **Las reglas que debe cumplir un subagente se copian en cada encargo.** Los subagentes no ven la memoria. Una regla transversal (aquí, "no se inventa información") va entera en cada encargo.
9. **Un documento vinculante de detalles fijados.** Lo que el trabajo ya publicado fijó se apunta en una tabla (detalle, dónde se ve, quién debe coincidir). Evita que dos sesiones sin memoria común se contradigan.
10. **Al usuario se le habla sin números de tarea.** Los números van en los archivos; el estado se explica con palabras.
11. **Los documentos de proceso se desactualizan.** El flujo de Git escrito dejó de reflejar lo que se hacía. Cuando la práctica cambia, alguien tiene que llevarlo como pregunta al definidor.
12. **El relevo para el definidor se escribe en cuanto aparece el bloqueo**, no al cerrar la sesión. Así el usuario puede abrir al definidor en paralelo mientras el implementador sigue con lo que no depende de la pregunta. Al cerrar, el implementador actualiza ese mismo relevo con el estado final.
13. **Un grupo a medias por un bloqueo lo termina una segunda sesión del implementador.** "Una sesión, un grupo" significa que una sesión no pasa al grupo siguiente, no que un grupo quepa siempre en una sesión. La segunda sesión cubre solo lo que quedó bloqueado y la verificación del grupo.
14. **El implementador lee todo el grupo antes de escribir y junta sus preguntas.** Antes de la primera tarea, repasa las fuentes de todas las tareas del grupo contra los documentos vinculantes. Así los bloqueos salen juntos, en un solo relevo, y el definidor los resuelve en una sesión cuidando que las respuestas encajen entre sí. Encontrarlos uno a uno habría costado una sesión del definidor por cada uno.
15. **Antes del detalle de una pregunta, el definidor sitúa al usuario.** Las preguntas llegan al definidor escritas para un modelo: con nombres de archivos, opciones A, B y C y datos de la bitácora. Presentadas así, el usuario no supo de qué se le hablaba. Primero van dos cosas en lenguaje llano: en qué parte del plan está el trabajo y a qué se refiere la pregunta (qué verá distinto según lo que elija). Después, la recomendación y la alternativa. El detalle queda en los archivos.
16. **Menos paradas, con el mismo control** (en prueba desde el 2026-12-07 en el cambio `pista-sql`; regla desde el 2026-12-09). El usuario pidió menos idas y vueltas entre el implementador y el definidor. Cuatro ajustes: (a) grupos de tareas más grandes, para que el cambio quepa en cuatro sesiones del implementador en lugar de ocho o más; un grupo que no cabe en una sesión lo sigue otra sesión del implementador, sin pasar por el definidor; (b) cuando la ejecución o la fuente oficial contradicen un detalle fijado por el definidor, el implementador escribe la versión fiel, la anota como `[por ratificar]` y sigue; solo se detiene si habría que cambiar lo ya publicado, quitar materia o cambiar el formato de la aplicación; (c) el usuario ratifica esas entradas una vez por pull request, en la misma sesión corta en que el definidor revisa la bitácora; (d) el definidor fija qué enseña cada pieza y qué no puede perderse, y deja la forma exacta a quien la ejecuta, en lugar de fijar detalles que no pudo ejecutar. Lo que lo hace seguro es una comprobación automática: un script ejecuta cada consulta del contenido y compara el resultado con el publicado.
17. **Resultado de la prueba, y la marca también para lo pequeño.** En las cuatro sesiones del cambio hubo diecisiete entradas `[por ratificar]`: el usuario las ratificó todas, en tres rondas, y ninguna obligó a deshacer nada. Lo que falló fue otra cosa: cinco cambios visibles pequeños que el definidor no había previsto (un ejercicio replanteado, una consulta con una columna menos para que quepa en el teléfono, un punto añadido a una sección) quedaron en la bitácora sin la marca, y solo salieron porque el definidor la leyó entera. La regla queda así: todo cambio que el usuario verá y que la ficha no cubre lleva la marca, aunque sea pequeño. Con la bitácora revisada por tandas (unas 150 líneas por grupo), el definidor la lee entera en una sesión corta.
18. **Varios fallos eran de la ficha, no del implementador.** Tres veces la ficha daba menos elementos de los que pide el formato, y una vez pedía mostrar código que lo publicado no tiene. Antes de dar una ficha por lista, el definidor cuenta sus elementos contra los mínimos del formato y busca en lo publicado el código que pide mostrar.

## Qué es de este proyecto y qué se lleva

| Se lleva tal cual | Hay que adaptar |
|---|---|
| Los tres roles y la regla de decisión crítica | Qué modelo ocupa cada rol |
| Los dos comandos y el subagente repetidor | Las rutas (aquí todo cuelga de `openspec/`) |
| Etiquetas, bitácora, resumen de cierre | El criterio 1 de decisión crítica |
| El orden de un prompt de relevo | Qué archivos puede tocar el definidor |
| Una sesión por grupo | Las comprobaciones (aquí: typecheck, test, lint, build) |

No depende de OpenSpec: hace falta una lista de tareas en grupos, una spec contra la que decidir si algo es un vacío y un sitio para la bitácora.

## Cómo instalarlo en otro proyecto

1. Copiar `.claude/commands/relevo.md`, `.claude/commands/retomar.md` y `.claude/agents/repetidor.md`, y cambiar las rutas.
2. Escribir la memoria de reglas con el usuario, pregunta por pregunta: roles, criterios de decisión crítica, qué archivos toca cada rol. Aquí cada mecanismo lo eligió él, y por eso las respeta.
3. Escribir el flujo de Git y decir en él qué puede hacer cada rol.
4. Definir el primer cambio con el definidor, con las tareas etiquetadas y en grupos.
5. Hacer el primer `/relevo` y abrir una sesión nueva con `/retomar`.

## Preguntas abiertas para iterar

Las cuatro primeras son las que el proyecto se propuso evaluar tras la pista SQL.

- ¿Cortar siempre por grupo es demasiado rígido? ¿Qué pasa con un grupo de una sola tarea corta?
- ¿Cuántas tareas devolvió el repetidor? Si son muchas, el definidor etiqueta mal.
- ¿Cuántas decisiones mal clasificadas encuentra el definidor en la bitácora? En `pista-sql`: ninguna que obligara a detenerse, y cinco cambios visibles sin la marca (práctica 17).
- ¿Se nota el ahorro frente a hacerlo todo con el implementador? Hoy no se mide: no hay registro del costo por sesión.
- La bitácora de `contenido-claro` pasa de 800 líneas y `/retomar` pide leerla entera. ¿Se parte por grupo, o `/retomar` lee solo las secciones que nombra el relevo?
- ¿La sesión corta del definidor entre grupos debería ser un paso fijo del ciclo y no una decisión de cada vez?
- ¿`/relevo` debería exigir el árbol de Git esperado y el anexo, que hoy dependen de que el modelo los escriba por costumbre?
- ¿Hace falta un tercer comando para la revisión de la bitácora antes de archivar?
- ¿Cómo se versiona la metodología cuando viva en más de un proyecto?

## Registro de cambios

| Versión | Fecha | Qué cambió |
|---|---|---|
| 0.1 | 2026-11-17 | Primera redacción, a partir de este proyecto. |
| 0.2 | 2026-11-23 | Dos prácticas nuevas en "Lo aprendido hasta hoy" (12 y 13): el relevo al definidor en cuanto aparece el bloqueo y la segunda sesión del implementador sobre un grupo a medias. |
| 0.3 | 2026-11-27 | Dos prácticas nuevas (14 y 15): leer todo el grupo antes de escribir para juntar las preguntas, y situar al usuario antes del detalle de una pregunta. |
| 0.4 | 2026-12-07 | Práctica 16, en prueba en `pista-sql`: grupos más grandes, margen `[por ratificar]`, ratificación por pull request y fichas que fijan el qué y no la forma. |
| 0.5 | 2026-12-09 | La práctica 16 pasa de prueba a regla. Prácticas 17 y 18: resultado de la prueba, la marca también para los cambios visibles pequeños, y qué comprobar en una ficha antes de darla por lista. |

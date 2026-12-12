# Tasks

Cada grupo (`## N.`) es una sesión de Opus. Documentos vinculantes: `design.md` y `content-map.md` de este cambio, `openspec/proyecto-tienda.md` (sobre todo su sección "El repositorio de la tienda en la pista Git") y `openspec/guia-de-contenido.md` (sobre todo "Temas de Git").

## Regla sin excepciones: no se inventa información

Pedida por el usuario el 2026-11-13. Vale para toda tarea que escriba o traduzca contenido, la haga Opus o un subagente; Opus la copia en cada encargo a Sonnet.

1. **Bajo ninguna circunstancia se inventa información.** Ni un dato, ni el nombre de un comando, una opción o una variable de configuración, ni un mensaje de Git, ni un hash, ni un número de versión, ni la salida de un comando, ni un comportamiento "que seguramente es así".
2. **Toda la información se confirma antes de escribirla.** Cada comando se ejecuta con el comprobador y se pega su salida real. Lo que no se puede ejecutar se comprueba en su fuente: la documentación de Git, la de GitHub o la de la herramienta de la que se habla (`content-map.md`, "Fuentes de lo que no se ejecuta").
3. **Si hay cualquier duda, se busca en internet y se confirma** en una fuente oficial y actual, antes de escribir. Recordar algo no es confirmarlo.
4. **Lo que dice una ficha de `content-map.md` sobre Git, GitHub u otra herramienta viene de la guía original y está sin confirmar**, salvo la tabla "Lo que Fable ejecutó", que Opus vuelve a ejecutar. Se confirma como todo lo demás.
5. **Lo que no se pueda confirmar no se escribe, y tampoco se quita en silencio.** Si es materia de entrevista de la ficha, es una pregunta para Fable 5.2. Las únicas excepciones están escritas en `content-map.md`: la nota de 2020 del autor de Git Flow, lo que dicen los informes DORA y el nombre de una herramienta de terceros; si no se confirman, el tema va sin ese dato.
6. Cada tarea de contenido deja en `decisiones.md`, por tema, las fuentes consultadas (dirección y fecha) para lo que no se pudo ejecutar.

## Cuándo sigue Opus y cuándo se detiene

Regla del proyecto desde el 2026-12-09. Si la ejecución o la fuente contradicen un detalle de una ficha, o la ficha tiene un hueco de forma, Opus escribe la versión fiel, la anota en `decisiones.md` con la marca `[por ratificar]` y sigue. **Todo cambio que el usuario verá y que la ficha no cubre lleva la marca, aunque sea pequeño** (un paso distinto del de la ficha, un estado de partida distinto, un ejemplo aparte que la tabla de la tienda no lista, un ejercicio replanteado, un tema sin `bad` y `good` que la ficha sí preveía). Lo que no la lleva está en `content-map.md`, sección 4, "Reglas que valen para todas las fichas".

Se detiene en esa tarea, y sigue con las demás, solo si habría que: (a) cambiar la tienda publicada o un tema de otra pista más allá de los enlaces de `design.md`, decisión 10; (b) quitar materia de entrevista que la ficha lista; (c) cambiar el modelo de contenido, la compilación o el formato de la app más allá de `design.md`, decisiones 3, 4 y 6; (d) partir, fundir o reordenar temas; (e) cambiar la historia de ejemplo de modo que deje de usar código publicado de la tienda.

## Qué significa cada tarea de contenido

**"Escribir un tema"** es: crear su carpeta en `content/git/` con `meta.yaml` (id, pista, orden, grupo, frecuencia, conceptos y `related` de `content-map.md`, secciones 1 y 2) y su `es.md` completo según la guía y `design.md`, decisión 5, con la ficha del tema (`content-map.md`, sección 4), su estado de partida y sus ejercicios (sección 6); escribir en el comprobador la preparación que el tema necesite; ejecutar cada bloque y pegar su salida real; comprobar que cada grafo dibujado corresponde a `git log --oneline --graph --all` en ese punto; confirmar en su fuente lo que no se ejecuta; comprobar que toda la "materia de entrevista que sigue" de la ficha quedó explicada; y pasar la lista de comprobación de la guía. Se verifica con `npm run content` en verde, con el comprobador de Git en verde sobre el `es.md`, y dejando en `decisiones.md` una entrada por tema con: las fuentes, dónde quedó cada punto de la materia de entrevista, los enlaces que quedan pendientes y, por cada ejercicio, en qué sección del tema está explicado lo que pregunta.

**"Traducir un tema"** es: escribir su `en.md` como traducción del `es.md` terminado, con la misma estructura, los mismos bloques y pasos, los comentarios `#` en inglés, y los comandos, los mensajes de commit, los nombres de rama y de archivo y las salidas sin tocar. La traducción no añade, quita ni cambia información. Se verifica con `npm run content` en verde, con el comprobador en verde sobre el `en.md` (que además avisa si una salida difiere de la del español) y revisando el diff.

**"Verificación del grupo"** es: ejecutar el comprobador sobre todas las piezas del grupo en los dos idiomas; ejecutar `npm run typecheck`, `npm test`, `npm run lint` y `npm run build`; anotar los resultados y el número de pruebas en `decisiones.md`; abrir en el navegador una pieza del grupo a 1280 px y a 390 px y comprobar que los grafos se leen sin desplazarse de lado y que ningún otro bloque obliga a desplazarse más que los de la pista Python; añadir los enlaces pendientes que ya se puedan; y listar en el resumen de cierre las entradas `[por ratificar]` de la sesión.

## 1. Entorno, sección nueva y piloto

- [ ] 1.1 [opus] Comprobar que la rama es `feature/pista-git` y que `npm run typecheck`, `npm test`, `npm run lint` y `npm run build` están en verde antes de tocar nada; verificar anotando el número de pruebas que pasan y la versión de Git de la máquina (`git --version`)
- [ ] 1.2 [opus] Escribir el comprobador de Git en `scripts/check/git/` con los nueve puntos de `design.md`, decisión 4, y la historia de ejemplo de `openspec/proyecto-tienda.md` ("El repositorio de la tienda en la pista Git") con sus estados `base`, `conflicto`, `remoto` y `vacio`; copiar el código de los archivos de los temas publicados que la ficha nombra; verificar ejecutándolo dos veces seguidas sobre una pieza de prueba que luego se borra y comprobando que las salidas, hash por hash, son idénticas, que `git status` del repositorio del proyecto no cambia y que la configuración de Git del usuario no se toca; anotar en `decisiones.md` los hashes de los commits A a F y cómo funciona por dentro
- [ ] 1.3 [opus] Añadir la sección opcional `team` al modelo de contenido, a la compilación y al lector, con su rótulo en los dos idiomas (`design.md`, decisión 6), siguiendo lo que se hizo para `engines`; verificar con pruebas los escenarios de "Prácticas de equipo" de specs/content-model y los tres escenarios nuevos de "Pestaña de entrevista en cada tema" de specs/app-shell
- [ ] 1.4 [opus] Comprobar con una prueba que un bloque `text grafo` se compila y se muestra como texto, sin la marca (escenario "Grafo dibujado" de specs/content-model); si la compilación o el lector lo rechazan, ajustarlos sin cambiar lo que hacen con los bloques publicados
- [ ] 1.5 [opus] Declarar los cinco grupos de la pista `git` en `content/tracks.yaml` (`content-map.md`, sección 1) y adaptar las pruebas que dan la pista Git por vacía o la usan como ejemplo de pista "Próximamente" (`design.md`, decisión 13); verificar que `npm test` sigue en verde y que los requisitos "Pistas próximamente" de specs/app-shell y "Pistas declaradas sin contenido" de specs/content-model siguen cubiertos por alguna prueba
- [ ] 1.6 [opus] Escribir y traducir `tres-areas`; es el primer tema de la pista y fija el patrón de un tema de Git y el de su traducción
- [ ] 1.7 [opus] Escribir y traducir `merge`, con los enlaces a temas que aún no existen como frases sin enlace (`design.md`, decisión 9) y la lista de pendientes en `decisiones.md`; es el primer tema con grafos dibujados
- [ ] 1.8 [opus] Actualizar `content/README.md` con lo propio de un tema de Git (el formato de un paso, las marcas `sin-ejecutar` y `grafo`, la sección `team`, el repositorio de ejemplo y el comando del comprobador); verificar que lo que dice coincide con lo que hay
- [ ] 1.9 [opus] Verificación del grupo; además, comprobar el escenario "La pista deja de estar pendiente" de specs/content-model y "La pista Git ya tiene contenido" de specs/concept-graph
- [ ] 1.10 [opus] Parada del piloto (`design.md`, decisión 9): pedir al usuario que publique la rama y lea los dos temas en la vista previa; leerle el guion de siete preguntas, una a una, y registrar sus respuestas en `decisiones.md`. Si todas son favorables, la sesión 2 puede empezar; si alguna no lo es, anotar el detalle, dejarlo en el relevo como pregunta para Fable 5.2 y no empezar el grupo 2

## 2. Modelo interno e Integrar cambios

- [ ] 2.1 [opus] Escribir `objetos-de-git`
- [ ] 2.2 [opus] Escribir `ramas-y-head`; fija el patrón del paso de rescate "Si te pasa: …"
- [ ] 2.3 [opus] Escribir `rebase`
- [ ] 2.4 [opus] Escribir `merge-rebase-squash`, después de `rebase` y enlazándolo
- [ ] 2.5 [opus] Escribir `conflictos`; su resolución tiene que dejar `calcular_total` como lo publica `proyecto-total-del-pedido`, sin el decorador
- [ ] 2.6 [sonnet: como 1.6] Traducir las cinco piezas del grupo; un subagente por pieza, lanzado al terminar el español de esa pieza. Solo Opus ejecuta el comprobador sobre el resultado
- [ ] 2.7 [opus] Poner en `merge` y en `tres-areas`, en los dos idiomas, los enlaces que quedaron pendientes en el piloto y que ya tienen destino, sin cambiar ninguna otra palabra; verificar con `git diff`
- [ ] 2.8 [opus] Verificación del grupo; además, comprobar el escenario "Mismos comandos en los dos idiomas" de specs/content-model sobre las siete piezas escritas

## 3. Deshacer y reescribir, y Remotos y equipo

- [ ] 3.1 [opus] Escribir `deshacer-cambios`
- [ ] 3.2 [opus] Escribir `reflog`
- [ ] 3.3 [opus] Escribir `reescribir-historia`; fija cómo se muestra y se ejecuta un comando que abre un editor
- [ ] 3.4 [opus] Escribir `remotos`; fija cómo se cuenta que el remoto es una carpeta y lo que hace Diego entre paso y paso
- [ ] 3.5 [opus] Escribir `estrategias-de-ramas`; fija el patrón del paso aparte "En otro equipo: …" en la pista
- [ ] 3.6 [opus] Escribir `pull-requests`
- [ ] 3.7 [opus] Escribir `tags-y-versiones`
- [ ] 3.8 [opus] Escribir la entrada `proyecto-un-cambio-de-la-rama-al-merge` en español, con el alcance, las partes y los `covers` de `content-map.md`, sección 5, copiando el código de la regla del stock del tema publicado que la ficha nombra; verificar el escenario "Entradas de proyecto de la pista" de specs/content-model para esta entrada y con `npx tsx scripts/check/project-entry.ts`
- [ ] 3.9 [sonnet: como 1.6] Traducir las ocho piezas del grupo; un subagente por pieza, lanzado al terminar el español de esa pieza. Solo Opus ejecuta el comprobador sobre el resultado
- [ ] 3.10 [opus] Verificación del grupo; además, comprobar el escenario "Ejemplo fuera de la tienda" de specs/content-model sobre `estrategias-de-ramas`, y en el navegador que sus pasos marcados muestran la etiqueta "No está en la tienda"

## 4. Herramientas, enlaces y cierre

- [ ] 4.1 [opus] Escribir `cherry-pick-y-stash`
- [ ] 4.2 [opus] Escribir `bisect-blame-y-log`, con su estado propio `largo` descrito en `decisiones.md`
- [ ] 4.3 [opus] Escribir `gitignore-y-secretos`
- [ ] 4.4 [opus] Escribir `hooks-y-ci`
- [ ] 4.5 [opus] Escribir `repos-grandes`
- [ ] 4.6 [opus] Escribir la entrada `proyecto-kit-de-rescate` en español, con el alcance, las partes y los `covers` de `content-map.md`, sección 5; verificar el escenario "Entradas de proyecto de la pista" de specs/content-model para esta entrada y con `npx tsx scripts/check/project-entry.ts`
- [ ] 4.7 [sonnet: como 1.6] Traducir las seis piezas del grupo; un subagente por pieza. Solo Opus ejecuta el comprobador sobre el resultado
- [ ] 4.8 [opus] Enlazar desde la pista Python (`design.md`, decisión 10): los dos temas de la tabla, cada uno con su `related` y su enlace en el texto, en los dos idiomas y sin cambiar ninguna otra palabra; añadir los enlaces pendientes de las sesiones anteriores y comprobar que la lista de `decisiones.md` quedó vacía; adaptar las pruebas que cuenten enlaces o relacionados de esos temas; verificar los escenarios "Hogar de .gitignore" y "Concepto compartido con Python" de specs/content-model y "Enlace entre Python y Git" de specs/concept-graph
- [ ] 4.9 [opus] Comprobar la pista entera contra specs/content-model: todos los escenarios de "Pista Git completa" y el escenario cambiado de "Pista POO completa"; añadir una prueba de la pista, como `scripts/content/pista-poo-completa.test.ts`, que fije el número de piezas, los grupos, el hogar de los conceptos, que ningún bloque `text` difiere entre idiomas y que los pasos marcados son los de la tabla de la tienda
- [ ] 4.10 [opus] Recorrer en el navegador, en español e inglés: desplegar la pista Git con sus cinco subtítulos, abrir un tema de cada grupo y las dos entradas de proyecto, responder un ejercicio de cada tipo y uno de grafo, buscar "commit" y comprobar el escenario "Concepto con el mismo nombre en otra pista", saltar a `gitignore-y-secretos` desde el panel de relacionados de `estructura-del-proyecto` y volver; repetir a 390 px; comprobar en el cerebro los escenarios de specs/concept-graph y que ninguna pista aparece atenuada; reanudar las animaciones al terminar
- [ ] 4.11 [opus] Actualizar `README.md` y `content/README.md` con la pista Git; verificar que lo que dicen coincide con lo que hay; y subir `version` en `package.json` a `0.5.0` (`design.md`, decisión 14)
- [ ] 4.12 [opus] Verificación del grupo, sobre la pista entera en los dos idiomas; dejar en el relevo, para Fable 5.2, la lista completa de entradas `[por ratificar]` que el usuario aún no haya ratificado

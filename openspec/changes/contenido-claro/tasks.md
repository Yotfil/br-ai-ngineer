# Tasks

Cada grupo (`## N.`) es una sesión de Opus. Documentos vinculantes: `design.md`, `content-map.md` y `proyecto-tienda.md` de este cambio, y `openspec/guia-de-contenido.md`.

## Regla sin excepciones: no se inventa información

Pedida por el usuario el 2026-11-13. Vale para toda tarea que escriba o traduzca contenido, la haga Opus o un subagente; Opus la copia en cada encargo a Sonnet.

1. **Bajo ninguna circunstancia se inventa información.** Ni un dato, ni el nombre de una función, un parámetro, una cabecera o un comando, ni un código de estado, ni un número de versión, ni la salida de un programa, ni un comportamiento "que seguramente es así".
2. **Toda la información se confirma antes de escribirla.** El código ejecutable se ejecuta y se pega su salida real. Lo que no se puede ejecutar (FastAPI, SQLModel, Alembic, HTTP, Docker, uv) se comprueba en su fuente: la documentación oficial de la librería o la especificación (RFC, MDN).
3. **Si hay cualquier duda, se busca en internet y se confirma** en una fuente oficial y actual, antes de escribir. Recordar algo no es confirmarlo: las librerías cambian de una versión a otra.
4. **Lo que no se pueda confirmar no se escribe.** Se deja fuera, se anota en `decisiones.md` qué faltó y dónde se buscó, y es una pregunta para Fable 5.2.
5. El texto que ya está en `content/` y los modelos de la guía tampoco se dan por buenos: si se conservan, se confirman igual. Un error encontrado en el contenido antiguo se corrige y se anota en `decisiones.md` con la fuente.
6. Cada tarea de verificación de grupo deja en `decisiones.md`, por tema, las fuentes consultadas (dirección y fecha) para lo que no se pudo ejecutar.

"Reescribir un tema" significa siempre: escribir su `es.md` completo según la guía (reglas, tabla por sección y modelo de su tipo), con el proyecto de `proyecto-tienda.md`; ejecutar cada bloque de Python ejecutable y pegar la salida real (design.md decisión 11); confirmar en su fuente todo lo que no se pueda ejecutar, según la regla anterior; repasar sus ejercicios con la sección "Los ejercicios" de la guía, ampliando el tema o reescribiendo el enunciado según `content-map.md` sección 7 (design.md decisión 17); y pasar la lista de comprobación de la guía. La tarea se verifica mostrando que las 14 preguntas de la lista son "sí", la salida de los bloques ejecutados y las fuentes consultadas.

"Traducir un tema" significa: escribir su `en.md` como traducción del `es.md` ya terminado, con la misma estructura, los mismos bloques y pasos, los comentarios y los textos impresos en inglés y los nombres del código sin tocar (design.md decisiones 4 y 10). La traducción no añade, quita ni cambia información respecto al español. Se verifica con `npm run content` en verde para ese tema y revisando el diff.

"Verificación del grupo, como 4.8" incluye además, desde el 2026-11-14 (design.md decisión 11): dejar en `decisiones.md`, por cada ejercicio de las piezas del grupo, en qué sección del tema está explicado lo que pregunta y qué se cambió para cumplirlo; y usar los scripts de verificación que la tarea 4.10 guarda en el repositorio.

## 1. Formato: pasos y paridad de código

- [x] 1.1 [opus] Comprobar que la rama es `feature/contenido-claro` y que `npm run typecheck`, `npm test`, `npm run lint` y `npm run build` están en verde antes de tocar nada; verificar anotando el número de pruebas que pasan
- [x] 1.2 [opus] Admitir títulos de paso (`###`) y texto en `code:example`, `code:wire` y `code:server`, y rechazarlos en las demás secciones de un tema (design.md decisión 2); verificar con pruebas los escenarios "Ejemplo principal con pasos", "Conversación por la red con momentos" y "Título de paso en una sección que no lo admite" de specs/content-model, y los cinco escenarios de "Ejemplo principal opcional"
- [x] 1.3 [opus] Mostrar en el lector los títulos de paso como subtítulo encima de su contenido, con el mismo estilo en las tres secciones, y anotar en `decisiones.md` el aspecto elegido (design.md decisión 2); verificar con pruebas los escenarios "Tema con pasos" y "Texto entre bloques" de specs/app-shell usando un tema de prueba, y en el navegador a 390 px de ancho el escenario "Teléfono"
- [x] 1.4 [opus] Añadir la comprobación de paridad de código entre idiomas (design.md decisión 4); verificar con pruebas los cuatro escenarios de "Paridad de código entre idiomas" y que el contenido actual completo sigue compilando
- [x] 1.5 [opus] Cambiar el rótulo de `code:example` a "Paso a paso" y "Step by step" en `src/locales/es.json` y `en.json` (design.md decisión 5); verificar que la prueba de paridad de textos de interfaz sigue en verde
- [x] 1.6 [opus] Ejecutar `npm run typecheck`, `npm test`, `npm run lint` y `npm run build`; verificar que los cuatro terminan en verde y anotar el número de pruebas

## 2. Modelo: entradas de proyecto

- [x] 2.1 [opus] Admitir `kind: project` y `covers` en `meta.yaml`, con las secciones `context` y `walkthrough` y todas las reglas de design.md decisión 6 (qué puede y qué no puede declarar, temas reunidos válidos, cada uno enlazado en el recorrido en ambos idiomas); verificar con pruebas los nueve escenarios de "Entradas de proyecto" de specs/content-model, usando entradas de prueba
- [x] 2.2 [opus] Generar la salida de una entrada de proyecto (tema con `kind` y `covers`, sin `freq`), indexarla en el buscador como un tema y conectarla en el grafo con cada tema de `covers` (design.md decisión 6); verificar con pruebas el escenario "Aparece sin cambios de código" y los escenarios "Vecinos de una entrada de proyecto" y "Más conexiones entre pistas" de specs/concept-graph sobre datos de prueba
- [x] 2.3 [opus] Mostrar una entrada de proyecto en el lector: sin pestañas ni frecuencia, con `context`, `walkthrough` y la lista de temas reunidos, y con los rótulos de design.md decisión 6 en ambos idiomas; verificar con pruebas los seis escenarios de "Lectura de una entrada de proyecto" de specs/app-shell
- [x] 2.4 [opus] Mostrar las entradas de proyecto en el sidebar y en la hoja de temas del teléfono, sin marca de frecuencia, y en el panel de relacionados sus temas reunidos (design.md decisión 6); verificar con pruebas los tres escenarios de "Entradas de proyecto en las listas de temas"
- [x] 2.5 [opus] Ejecutar `npm run typecheck`, `npm test`, `npm run lint` y `npm run build`; verificar que los cuatro terminan en verde, anotar el número de pruebas y comprobar en el navegador que un tema existente se ve y se navega igual que antes

## 3. Orden de la pista Python y FastAPI

- [x] 3.1 [opus] Dar a cada tema actual de Python su orden final o provisional de `content-map.md` sección 2 y adaptar la prueba de `pista-python.test.ts` que exige 21 órdenes consecutivos para que compruebe el orden relativo de los temas (design.md decisión 9); verificar que la lista de la pista en el sidebar conserva el mismo orden de temas que antes y que `npm test` y `npm run build` terminan en verde

## 4. Piloto

- [x] 4.1 [opus] Reescribir `decoradores` partiendo del Modelo 1 de la guía y traducirlo; es el primer tema y fija el patrón de reescritura y de traducción
- [x] 4.2 [opus] Partir `funciones-y-closures` en `funciones-y-parametros` y `closures-y-lambdas` según `content-map.md` sección 1 (conceptos, títulos, ejercicios, relaciones, órdenes 5 y 6) y reescribir ambos, `closures-y-lambdas` partiendo del Modelo 2; es la primera partición y fija su patrón; verificar además que la carpeta antigua ya no existe y que ningún `related` ni enlace `[[...]]` apunta a ella
- [x] 4.3 [opus] Reescribir `cache-http` partiendo del Modelo 3 de la guía
- [x] 4.4 [opus] Reescribir `codigos-de-estado` con el Modelo 3 como referencia
- [x] 4.5 [opus] Reescribir `inyeccion-con-depends` partiendo del Modelo 4 de la guía
- [x] 4.6 [opus] Escribir la entrada `proyecto-crear-pedido` en español y traducirla, con el alcance, los archivos y los `covers` de `content-map.md` sección 3 y el formato de design.md decisión 6; es la primera entrada de proyecto y fija su patrón; verificar los escenarios "Entrada de proyecto válida" de specs/content-model y "Abrir una entrada de proyecto" de specs/app-shell con el contenido real
- [x] 4.7 [sonnet: como 4.1] Traducir `funciones-y-parametros`, `closures-y-lambdas`, `cache-http`, `codigos-de-estado` e `inyeccion-con-depends`; un subagente por tema, en paralelo
- [x] 4.8 [opus] Verificación del grupo (design.md decisión 11): ejecutar el código de los ejercicios "¿Qué imprime?" de las piezas del piloto y comprobar su respuesta; dejar en `decisiones.md` una línea por pieza; ejecutar `npm run typecheck`, `npm test`, `npm run lint` y `npm run build` y anotar el resultado
- [x] 4.9 [opus] Parada del piloto (design.md decisión 12): pedir al usuario que publique la rama y lea las siete piezas en la vista previa; leerle el guion de 11 preguntas, una a una, y registrar sus respuestas en `decisiones.md`; verificar que las once coinciden con lo esperado. Si alguna no coincide, anotar el detalle que dé el usuario, dejarlo en el relevo como pregunta para Fable 5.2 y no empezar el grupo 5

Las tareas 4.10 a 4.16 las añadió Fable 5.2 el 2026-11-14, con las decisiones del usuario tras leer el piloto (design.md decisiones 11, 12 y 17; `content-map.md` secciones 3 y 7). Son una sesión de Opus. Cada corrección de contenido se hace en `es.md` y en `en.md` en la misma tarea, porque son pocas líneas.

- [x] 4.10 [opus] Guardar en el repositorio los scripts de verificación del piloto (design.md decisión 11, "Herramientas de verificación"): los cinco descritos en `decisiones.md`, secciones "Grupo 4", 4.2, 4.6 y 4.8, que están en el scratchpad que nombra esa sección; si ya no existen, escribirlos de nuevo con esa descripción. Sin rutas absolutas de una sesión ni dependencias nuevas; anotar en `decisiones.md` dónde quedan y cómo se ejecuta cada uno; verificar ejecutándolos sobre `decoradores` y sobre el contenido completo, y que `npm run typecheck`, `npm test` y `npm run lint` siguen en verde
- [x] 4.11 [opus] Corregir los ejercicios de `codigos-de-estado` según `content-map.md` sección 7: quitar el 8 y el 9 en los dos idiomas y ampliar el tema para que explique en prosa el 202 y el 409, confirmados en la RFC 9110; adaptar la prueba que exija esos dos ejercicios, si existe (design.md decisión 14); verificar el escenario "Ejercicios trasladados" de specs/content-model y la pregunta 14 de la lista para los siete ejercicios que quedan
- [x] 4.12 [opus] Corregir en `decoradores` el ejercicio de `@cache` según `content-map.md` sección 7, en los dos idiomas; verificar que la opción correcta sigue siendo la segunda y que el decorador que nombra está presentado en una frase del tema
- [x] 4.13 [opus] Ampliar `inyeccion-con-depends` según `content-map.md` sección 7, en los dos idiomas: una frase del paso 2 presenta `get_session` y una del paso 3 presenta `SessionDep`; verificar la pregunta 14 de la lista para sus dos ejercicios
- [x] 4.14 [opus] Quitar `errores-problem-details` de los `covers` de `proyecto-crear-pedido` (`content-map.md` sección 3), conservando el enlace `[[errores-problem-details]]` del texto, y adaptar las pruebas que cuenten sus temas reunidos; verificar los escenarios "Entrada de proyecto válida" de specs/content-model, "Abrir una entrada de proyecto" de specs/app-shell y "Vecinos de una entrada de proyecto" de specs/concept-graph, que ahora dicen siete temas, dos de ellos de HTTP y REST
- [x] 4.15 [opus] Verificación de las correcciones: repasar con la pregunta 14 los ejercicios de `funciones-y-parametros` y los de las tres piezas corregidas, y dejar en `decisiones.md` el registro por ejercicio; comprobar que las siete piezas del piloto coinciden con la sección "Detalles ya fijados por el contenido publicado" de `proyecto-tienda.md` y anotar cualquier diferencia como pregunta para Fable 5.2, sin corregirla; ejecutar `npm run typecheck`, `npm test`, `npm run lint` y `npm run build` y anotar el resultado
- [x] 4.16 [opus] Segunda parada del piloto (design.md decisión 12): pedir al usuario que publique la rama y relea la pestaña Practicar de `codigos-de-estado`, `decoradores` e `inyeccion-con-depends`; hacerle la pregunta de la segunda parada y registrar su respuesta en `decisiones.md`; verificar que es "sí". Si no lo es, anotar el detalle, dejarlo en el relevo como pregunta para Fable 5.2 y no empezar el grupo 5

## 5. Python: datos, comprehensions y primer proyecto

- [x] 5.1 [opus] Reescribir `tipado-y-type-hints`
- [x] 5.2 [opus] Reescribir `estructuras-de-datos`
- [x] 5.3 [opus] Partir `comprehensions-y-generadores` en `comprehensions` y `generadores` (como 4.2) y reescribir ambos
- [x] 5.4 [opus] Escribir la entrada `proyecto-total-del-pedido` en español (como 4.6); al ser Python puro, ejecutar su código completo y pegar la salida real; `calcular_total`, `crear_descuento` y `registrar` son los de "Versión final de `calcular_total` y de `registrar`" de `proyecto-tienda.md`, con la regla del descuento de "Reglas de negocio" (resuelto por Fable 5.2 con el usuario el 2026-11-17). La entrada dice en una frase que es el último paso de la función que muestran `estructuras-de-datos`, `comprehensions`, `generadores` y `decoradores`, que no se cambian; presenta `logging` en una frase confirmada en la documentación oficial; y sus ejemplos son un pedido de café y taza (63000, sin descuento) y uno de molinillo y café (142200). Cómo crear las líneas para ejecutar (el modelo real o una clase con los mismos cuatro campos de `LineaPedido`) es decisión no crítica de Opus, anotada en `decisiones.md`
- [x] 5.5 [sonnet: como 4.1] Traducir las cinco piezas del grupo; un subagente por pieza, en paralelo
- [x] 5.6 [opus] Verificación del grupo, como 4.8

## 6. Python: errores, módulos y entornos

- [x] 6.1 [opus] Partir `errores-y-context-managers` en `excepciones` y `context-managers` (como 4.2) y reescribir ambos
- [x] 6.2 [opus] Partir `modulos-y-entornos` en `modulos-y-paquetes` y `entornos-y-dependencias` (como 4.2) y reescribir ambos; actualizar el `related` de `estructura-del-proyecto` según `content-map.md`
- [x] 6.3 [sonnet: como 4.1] Traducir las cuatro piezas del grupo; un subagente por pieza, en paralelo
- [x] 6.4 [opus] Verificación del grupo, como 4.8

## 7. Python: concurrencia, modelos de datos y segundo proyecto

- [x] 7.0 [opus] Preparar con el usuario el entorno de verificación (decidido por el usuario el 2026-11-17: lo teclea él, guiado por Opus, para aprender). Opus da cada comando en su propio bloque, explica antes qué hace y por qué, espera a que el usuario lo ejecute en su terminal, lee la salida y la explica; no ejecuta él los comandos que instalan. Pasos: instalar uv en la máquina por uno de los métodos de su documentación oficial (https://docs.astral.sh/uv/getting-started/installation/), que elige el usuario; crear en el repositorio un proyecto de uv solo para verificar el contenido, con `httpx` y `pydantic`, con `pyproject.toml` y `uv.lock` versionados y `.venv` fuera de Git (la carpeta es decisión no crítica de Opus; se sugiere `scripts/check/entorno/`); y comprobar que `import httpx, pydantic` funciona dentro de él. No añade nada a `package.json` ni a la app. Dejar en `decisiones.md` los comandos ejecutados, las versiones instaladas y cómo se reconstruye el entorno; verificar que `git status` no muestra `.venv`. Si el usuario no está disponible para hacerlo, Opus sigue con 7.1 a 7.3 y deja 7.4 bloqueada
- [x] 7.1 [opus] Partir `concurrencia` en `async-y-event-loop` y `hilos-procesos-y-gil` (como 4.2) y reescribir ambos
- [x] 7.2 [opus] Reescribir `dataclasses-y-pydantic`; el tema explica la conversión de Pydantic, la sorpresa de `"25.000"` y su corrección con `field_validator` en modo `before`, según los cuatro puntos de `content-map.md` sección 3 (resuelto por Fable 5.2 con el usuario el 2026-11-23), y su paso de proyecto es el `ProductoImportado` de "El validador de `precio`" de `proyecto-tienda.md`
- [x] 7.3 [opus] Reescribir `identidad-copias-mutabilidad`
- [x] 7.4 [opus] Escribir la entrada `proyecto-importar-catalogo` en español (como 4.6); el script es el de "Versión final de `scripts/importar_catalogo.py`" de `proyecto-tienda.md` (resuelto por Fable 5.2 con el usuario el 2026-11-17): descarga asíncrona con `httpx` a disco, `leer_catalogo` sin cambios y `validar_filas` con el modelo de Pydantic `ProductoImportado`, que lleva el validador de "El validador de `precio`" del mismo archivo (resuelto el 2026-11-23). La entrada usa el modelo ya corregido y enlaza `dataclasses-y-pydantic`, sin repetir la sorpresa de `"25.000"`. La entrada dice en una frase que es la última versión del script que muestran `excepciones`, `context-managers` y `modulos-y-paquetes`, que no se cambian, y en otra que la dirección es de ejemplo. Ejecutar el script entero, con la descarga contra un servidor local, y pegar la salida real, que debe ser `descartada: taza` y `productos listos para guardar: 1`; si no sale así, detenerse: es una pregunta para Fable 5.2
- [x] 7.5 [sonnet: como 4.1] Traducir las cinco piezas del grupo; un subagente por pieza, en paralelo
- [x] 7.6 [opus] Verificación del grupo, como 4.8

## 8. FastAPI: rutas, modelos y errores

- [x] 8.1 [opus] Reescribir `rutas-y-parametros`. Hecho el 2026-11-23 salvo el orden de las rutas, resuelto por Fable 5.2 con el usuario el 2026-11-27: `bad`, `good`, un malentendido y una frase de la respuesta de entrevista lo cuentan con `GET /v1/clientes/me` y `GET /v1/clientes/{id}` (`id: int`), según la fila de `app/clientes/router.py` en "Detalles ya fijados por el contenido publicado" de `proyecto-tienda.md`. `bad` declara primero la ruta del parámetro y `good`, primero `/me`. Como el tema va antes que `inyeccion-con-depends`, los dos bloques usan código mínimo, sin `ClienteActual`. Qué responde exactamente `GET /v1/clientes/me` en `bad` (código y cuerpo) se confirma en la documentación de FastAPI antes de escribirlo
- [x] 8.2 [opus] Reescribir `modelos-y-response-model` con "Los modelos de clientes y el registro" de `proyecto-tienda.md` (resuelto por Fable 5.2 con el usuario el 2026-11-27): `ClienteBase`, `ClienteCrear` y `ClientePublico` en `app/clientes/schemas.py`, y `POST /v1/clientes`, que recibe una contraseña y no la devuelve. Antes de escribir, el usuario añade `email-validator` al entorno de verificación (`scripts/check/entorno/`) tecleando él, guiado por Opus, como en 7.0; Opus no ejecuta el comando que instala, y deja en `decisiones.md` el comando, la versión instalada y el cambio de `python-blocks.py` si hace falta. Si el usuario no está disponible, Opus sigue con 8.1 y 8.3 y deja 8.2 para cuando lo esté. El tema dice en una frase que `EmailStr` necesita esa librería y cómo se añade. Confirmar en la fuente lo de `from_attributes` que pide esa sección; si hace falta, detenerse
- [x] 8.3 [opus] Reescribir `errores-y-httpexception`. Hecho el 2026-11-23 salvo el `exception handler`, resuelto por Fable 5.2 con el usuario el 2026-11-27: un paso nuevo, antes del de proyecto (que pasa de 4 a 5), lo explica con "La regla del stock y su manejador" de `proyecto-tienda.md`: `StockInsuficiente` y `comprobar_stock` en `app/pedidos/service.py`, y el manejador de `app/main.py` que responde 409. Si no cabe en un paso sin pasar de 15 líneas por bloque, se parte en dos. Añadir la frase de la respuesta de entrevista (la lógica de negocio lanza excepciones propias y un solo lugar las convierte en respuestas) y, si la fuente los sostiene, los malentendidos que hablen del manejador. Una frase dice que esta comprobación se añade al `crear_pedido` de `[[proyecto-crear-pedido]]`, que no se cambia
- [x] 8.4 [opus] Reescribir `endpoints-async-vs-sync`
- [x] 8.5 [sonnet: como 4.1] Traducir las cuatro piezas del grupo; un subagente por pieza, en paralelo
- [x] 8.6 [opus] Verificación del grupo, como 4.8; comprobar además que `proyecto-crear-pedido` sigue siendo coherente con los cuatro temas reescritos (mismos nombres y mismas rutas)

## 9. FastAPI: base de datos, login y tercer proyecto

Antes de empezar, leer en `proyecto-tienda.md` las secciones que Fable fijó con el usuario el 2026-11-27 para este grupo: de "Base de datos, login y pago: lo que vale para las seis secciones siguientes" a "Dependencias de la tienda y entorno de verificación", más las reglas 3 y 4 y las filas nuevas de "Detalles ya fijados". Fable no ejecutó ninguno de esos bloques: cada tarea los ejecuta o los confirma en su fuente, y se detiene si la librería no permite algo de lo fijado.

- [x] 9.0 [opus] Preparar el entorno de verificación: guiar al usuario para que instale en `scripts/check/entorno/` `fastapi`, `sqlmodel`, `alembic`, `pyjwt`, `pwdlib[argon2]` y `python-multipart` (él teclea; Opus explica cada comando), y adaptar `scripts/check/python-blocks.py` si hace falta para ejecutar bloques con esas librerías contra SQLite. Como 7.0
- [x] 9.1 [opus] Partir `base-de-datos` en `orm-y-sesiones` y `migraciones-con-alembic` (como 4.2) y reescribir ambos; actualizar el `related` de `inyeccion-con-depends` según `content-map.md`. Las tablas, `app/db.py` y el paso de proyecto de `orm-y-sesiones` (el interior de `guardar_cliente`) son los de "Las tablas y la conexión" y "El hash, el registro y el email repetido"; el N+1 se cuenta con `Pedido.lineas` y, como la inyección SQL, se nombra sin enlace. `migraciones-con-alembic` sigue "Las migraciones": una sola migración, ejecutada de verdad contra SQLite
- [x] 9.2 [opus] Reescribir `autenticacion-en-fastapi` con "El hash, el registro y el email repetido" y "El login y el token": `pwdlib` con Argon2, el formulario de OAuth2 en `POST /v1/login`, el id del cliente en `sub`, el hash de relleno, los dos 401 y, como ejemplo de 403, `GET /v1/clientes/{id}` con el id de otro cliente; `requiere_admin` y `es_admin` no se conservan
- [x] 9.3 [opus] Partir `middleware-cors-background` en `middleware-y-cors` y `tareas-en-segundo-plano` (como 4.2) y reescribir ambos, con "CORS y el middleware" y "El pago y el correo de confirmación": el origen `https://app.tienda.co`, sin `allow_credentials`, y el correo de confirmación al pagar, no al crear el pedido
- [x] 9.4 [opus] Escribir la entrada `proyecto-pedidos-con-login` en español (como 4.6); `ClienteActual`, `get_cliente_actual`, `Pedido` y el monto del pago coinciden con "Detalles ya fijados por el contenido publicado" de `proyecto-tienda.md`, y el resto del código, con las secciones del 2026-11-27: las tablas, la migración, `security.py`, el login, el middleware de CORS y `crear_pago` con la regla 4, la clave de idempotencia y el correo
- [x] 9.5 [sonnet: como 4.1] Traducir las seis piezas del grupo; un subagente por pieza, en paralelo
- [x] 9.6 [opus] Verificación del grupo, como 4.8

## 10. FastAPI: estructura, pruebas, despliegue y cuarto proyecto

- [x] 10.0 [opus] Preparar el entorno de verificación: guiar al usuario para que instale en `scripts/check/entorno/` `pydantic-settings`, `uvicorn[standard]`, `pytest` y `httpx2` (él teclea; Opus explica cada comando), y comprobar que con `httpx2` el cliente de pruebas ya no avisa. Como 9.0. Construir la imagen y levantar Compose, cuando lleguen las tareas 10.3 y 10.4, también lo teclea el usuario
- [x] 10.1 [opus] Reescribir `estructura-del-proyecto`; su árbol de carpetas es el de `proyecto-tienda.md`, y su código, el de "La configuración", "`app/main.py`: la aplicación y sus routers" y "Las capas y `crear_pedido` con la regla del stock": `Settings` con `pydantic-settings`, los routers incluidos con su etiqueta y sin prefijo, las capas como funciones y módulos, sin `PedidoService`, sin el interior de `repository` y sin `lifespan`. El ejercicio del prefijo se reescribe según `content-map.md`, sección 7
- [x] 10.2 [opus] Reescribir `pytest-y-testclient` con "Las pruebas": `pytest` y `httpx2` como dependencias de desarrollo, las fixtures `session` y `client` de `tests/conftest.py`, y las pruebas del registro de clientes y de `GET /v1/clientes/me` de `tests/test_clientes.py`, ejecutadas de verdad con `uv run pytest`. Resuelto el 2026-12-03: `pyproject.toml` lleva `pythonpath = ["."]` en `[tool.pytest.ini_options]` y el tema lo explica en un paso ("Las pruebas"). En la misma tarea, dos retoques a piezas ya escritas, en español e inglés: el árbol de `estructura-del-proyecto` gana los `__init__.py` de `app/` y de `pedidos/` y la frase con el enlace a `modulos-y-paquetes` ("Carpetas"), y `proyecto-api-completa` gana la frase que dice cómo se ejecutan las pruebas
- [x] 10.3 [opus] Partir `openapi-y-despliegue` en `openapi-automatico` y `despliegue-uvicorn-docker` (como 4.2) y reescribir ambos, con "La documentación automática" y "El despliegue": el título, la versión y las etiquetas de `app/main.py` y el decorador de `obtener_pedido`; Uvicorn como dependencia de la tienda, `fastapi dev` y `fastapi run` en un paso, el `Dockerfile` de la guía de uv, `.dockerignore` y `compose.yaml` con la base de datos en `db`
- [x] 10.4 [opus] Escribir la entrada `proyecto-api-completa` en español (como 4.6); reúne también `errores-problem-details`, con los manejadores de "Los errores en formato Problem Details" (los tres, y los 422 sin convertir), y su listado de productos es el de "El listado de productos del cuarto proyecto", que coincide con "Detalles ya fijados por el contenido publicado" de `proyecto-tienda.md`; `app/main.py` es el de "`app/main.py`: la aplicación y sus routers", `crear_pedido` llama a `comprobar_stock` (resuelto el 2026-11-27) y sus archivos son los de `content-map.md`, sección 3 (resuelto el 2026-12-02)
- [x] 10.5 [sonnet: como 4.1] Traducir las cinco piezas del grupo; un subagente por pieza, en paralelo
- [x] 10.6 [opus] Verificación del grupo, como 4.8

## 11. HTTP y REST: de la URL a las cabeceras

- [ ] 11.1 [opus] Reescribir `url-a-respuesta`
- [ ] 11.2 [opus] Reescribir `anatomia-peticion-respuesta`
- [ ] 11.3 [opus] Reescribir `anatomia-url`
- [ ] 11.4 [opus] Reescribir `metodos-http`
- [ ] 11.5 [opus] Reescribir `metodos-seguros-idempotentes`
- [ ] 11.6 [opus] Reescribir `cabeceras`
- [ ] 11.7 [sonnet: como 4.1] Traducir las seis piezas del grupo; un subagente por pieza, en paralelo
- [ ] 11.8 [opus] Verificación del grupo, como 4.8

## 12. HTTP y REST: estado, seguridad del transporte y REST

- [ ] 12.1 [opus] Reescribir `http-sin-estado`
- [ ] 12.2 [opus] Reescribir `autenticacion-autorizacion`
- [ ] 12.3 [opus] Reescribir `cors`
- [ ] 12.4 [opus] Reescribir `https-tls`
- [ ] 12.5 [opus] Reescribir `versiones-http`
- [ ] 12.6 [opus] Reescribir `rest-richardson`
- [ ] 12.7 [sonnet: como 4.1] Traducir las seis piezas del grupo; un subagente por pieza, en paralelo
- [ ] 12.8 [opus] Verificación del grupo, como 4.8

## 13. HTTP y REST: diseño y operación de una API

- [ ] 13.1 [opus] Reescribir `diseno-api-rest`
- [ ] 13.2 [opus] Reescribir `errores-problem-details`
- [ ] 13.3 [opus] Reescribir `idempotencia-en-la-practica`
- [ ] 13.4 [opus] Reescribir `rate-limiting`
- [ ] 13.5 [opus] Reescribir `rest-vs-alternativas`
- [ ] 13.6 [opus] Reescribir `seguridad-api`
- [ ] 13.7 [sonnet: como 4.1] Traducir las seis piezas del grupo; un subagente por pieza, en paralelo
- [ ] 13.8 [opus] Verificación del grupo, como 4.8

## 14. Cierre

- [ ] 14.1 [opus] Comprobar contra `content-map.md` el estado final: 34 entradas en Python con orden consecutivo de 1 a 34 y el reparto por grupos de la sección 2, 20 temas en REST, los mismos conceptos que antes del cambio con su hogar de la sección 1, y ninguna de las ocho carpetas antiguas; dejar la prueba de `pista-python.test.ts` con esas cifras; verificar con pruebas los diez escenarios de "Pista Python y FastAPI completa" de specs/content-model
- [ ] 14.2 [opus] Activar la validación de mínimo dos pasos en `code:example` (design.md decisión 3); verificar con pruebas los dos escenarios de "Mínimo de pasos en el ejemplo principal" y que el contenido completo compila
- [ ] 14.3 [opus] Borrar `scripts/migrate/` y lo que dependa solo de él (design.md decisiones 13 y 14), sin tocar los scripts de verificación de la tarea 4.10, que se quedan; verificar que `npm run typecheck`, `npm test`, `npm run lint` y `npm run build` terminan en verde
- [ ] 14.4 [opus] Actualizar `content/README.md` (design.md decisión 15): pasos con título, paridad de código, `kind: project` con `covers` y sus dos secciones, y el enlace a la guía; verificar que ya no contiene la frase "El código de los ejemplos es idéntico en ambos idiomas" ni la restricción "sin texto entre ellos" de `code:example`
- [ ] 14.5 [opus] Comprobar en el navegador, en español e inglés, los escenarios de specs/app-shell y specs/concept-graph que dependen del contenido real: "Idioma inglés" y "Momentos en un tema de HTTP y REST" de "Pasos visibles en la pestaña En código"; "Ir de una parte a su tema", "Tema de otra pista" y "Siguiente desde una entrada de proyecto" de "Lectura de una entrada de proyecto"; "Sidebar"; y "Vecinos de una entrada de proyecto"
- [ ] 14.6 [opus] Comprobar con una búsqueda en `content/` que ningún texto fuera de los bloques de código menciona Angular, NestJS ni RxJS, y que ningún comentario de un `en.md` está en español en una muestra de diez temas; verificar anotando los temas revisados
- [ ] 14.7 [opus] Ejecutar `npm run typecheck`, `npm test`, `npm run lint`, `npm run build` y `openspec validate contenido-claro --strict`; verificar que todo termina en verde y anotar el número de pruebas

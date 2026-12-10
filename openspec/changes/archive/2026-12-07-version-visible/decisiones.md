# Decisiones de implementación de `version-visible`

Bitácora de Opus 5.5 (`openspec/changes/pista-sql/decisiones.md` usa el mismo formato): una entrada por decisión no crítica, con qué se decidió, por qué y cómo deshacerlo; y el resultado de cada verificación.

## Grupo 1 (2026-12-07)

### 1.1 Punto de partida

- Commit `docs` en `feature/pista-sql` de lo que dejó Fable, pedido por el usuario al confirmar el arranque: `c84b661` ("docs: resolver la parada del piloto de pista-sql y relevo para version-visible"), sin `openspec/changes/version-visible/` ni `openspec/aprendizaje-mcp-playwright.md`. Solo en local; no se ha subido.
- `develop` local actualizado desde GitHub con `git fetch origin develop:develop` (avance rápido de `f57a5b5` a `4481652`, sin cambiar de rama). `feature/version-visible` creada desde ahí.
- `git status --short` en la rama nueva: solo `openspec/aprendizaje-mcp-playwright.md` y `openspec/changes/version-visible/`, sin seguimiento.
- `npm run typecheck`, `npm test` (16 archivos, **339 pruebas**), `npm run lint` (0 errores y 14 avisos, todos anteriores a este cambio) y `npm run build`: en verde.

### 1.2 Variables de Workers Builds

- Fuente: <https://developers.cloudflare.com/workers/ci-cd/builds/configuration/>, leída el 2026-12-07 (fecha de modificación de la página: 2026-11-30). Sección "Default variables": "The following system environment variables are injected into the Workers Builds CI container by default". Filas de la tabla: `WORKERS_CI_COMMIT_SHA`, `<sha1-hash-of-current-commit>`; `WORKERS_CI_BRANCH`, `<branch-name-from-push-event>`.
- **Los nombres coinciden con `design.md`, decisión 2.**
- **Producción y vistas previas:** la página no distingue entre ellas para estas variables; las da como inyectadas "by default" en el contenedor de compilación, sin condición de rama. El ejemplo de uso de `WORKERS_CI_BRANCH` ("disabling debug logging on `production`") supone que la rama varía entre compilaciones. No contradice el diseño, así que se sigue; la confirmación de hecho es la vista previa de esta rama (escenario "Vista previa" de specs/deployment).
- La página no dice si el SHA es completo o corto. La línea toma los siete primeros caracteres, lo que vale en los dos casos.

### 1.3 Datos fijados al compilar

- Tres piezas: `scripts/build-info.ts` (`readGit` y `resolveBuildInfo`, en Node), `src/data/buildInfo.ts` (el tipo `BuildInfo`, la constante `BUILD_INFO` y `formatVersionLine`) y `vite.config.ts`, que calcula los datos una vez y los sustituye con `define: { __BUILD_INFO__ }`. El dato compilado guarda el commit ya corto y la fecha como `AAAA-MM-DD` en UTC; la app solo da formato. Se deshace quitando el `define` y los dos archivos.
- **Orden por dato, no por bloque.** Si están las dos variables de Workers Builds, no se pregunta a Git. Si falta una, el dato que falte sale de Git (por ejemplo, la rama si Cloudflare no la diera). Sin commit por ningún lado, la línea es la de "local" aunque se sepa la rama.
- **Commit suelto.** Con `HEAD` separado, Git responde `HEAD` a `rev-parse --abbrev-ref`: se toma como "sin rama" y la línea queda como la de producción. Solo pasaría al compilar a mano un commit suelto; en Cloudflare manda `WORKERS_CI_BRANCH`.
- **Fecha.** `Intl.DateTimeFormat(idioma, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })`: `7 dic 2026` y `Dec 7, 2026`, comprobado en Node 24.17 y en el navegador del panel.
- `npm version 0.2.4 --no-git-tag-version` sube también los dos campos `version` de `package-lock.json`; se dejan así para que no difieran.
- Verificación: 8 pruebas en `scripts/build-info.test.ts` (cada origen da la línea de la tabla de la decisión 1; variables vacías cuentan como ausentes; la fecha es el día UTC; `readGit` fuera de un repositorio devuelve `null` sin lanzar). Compilación con las variables simuladas (`WORKERS_CI_COMMIT_SHA=deadbee1234567890`, `WORKERS_CI_BRANCH=feature/prueba`): el paquete lleva `commit:"deadbee", branch:"feature/prueba"`. **Sin Git, de dos formas** (`GIT_DIR=/nonexistent` y un `PATH` sin el programa `git`): `vite build` termina con código 0 y el paquete lleva `commit:null`, la línea "local".

### 1.4 La línea en el sidebar y en la hoja del teléfono

- Un componente, `src/shell/VersionLine.tsx`: un `<p>` con el texto, sin enlace ni botón, `user-select: text`, 10 px de la fuente monoespaciada y el color `--faint` (el de los rótulos de grupo). Se parte en dos líneas si no cabe (`overflow-wrap: anywhere`), para que se lea completa con nombres de rama largos: en el sidebar de 268 px, `v0.2.4 · feature/version-visible · 4481652 · 7 dic 2026` ocupa dos líneas.
- **Sidebar.** El `nav` pasa a ser una columna flexible y la línea lleva `margin-top: auto`: queda al pie cuando las listas caben y, cuando no, después del último tema, desplazándose con la lista. Se descartó fijarla al pie con `position: sticky`, porque taparía los últimos temas al desplazar. Con el sidebar contraído la línea no se pinta (`!collapsed &&`), como ya pasa con los subtítulos de grupo.
- **Hoja del teléfono.** La línea va después del último tema, dentro de la hoja; también en la hoja de una pista "Próximamente".
- Sin rótulos nuevos en `src/locales/`: la línea no tiene texto que traducir (la propuesta los citaba entre lo que podía cambiar).
- Verificación: `src/test/version-visible.test.tsx`, los seis escenarios de "Versión visible" de specs/app-shell, con `BUILD_INFO` fijado en la prueba.

### 1.5 Número, flujo de Git y README

- `package.json` y `package-lock.json`: `0.2.4`.
- `openspec/git-workflow.md`: fila `v0.2.4`, `version-visible`, sin commit todavía, y la regla de la tarea, al final de "Versiones". **Además**, la fila `v0.2.3` pasa de `—` a `b62b587`: en `develop` faltaba (se anotó en `feature/pista-sql`, commit `d8addf1`, que aún no ha llegado a `develop`). Es un dato ya fijado y está en el archivo que la tarea toca. Al traer `develop` a `feature/pista-sql`, las dos ramas tendrán esa línea igual.
- `README.md`, sección "Despliegue": subsección nueva "Qué versión está publicada" (la tabla de la decisión 1, de dónde sale cada dato y cómo comprobar que producción está al día, con qué significa que no lo esté); la fila de `package.json` de "Archivos que lo configuran" nombra el campo `version`; `scripts/build-info.ts` en "Estructura".
- Escenario "Comprobar que producción está al día" de specs/deployment: verificado leyendo la subsección.

### 1.6 Verificación

- `npm run typecheck` en verde; `npm test`: 18 archivos, **353 pruebas** (339 + 14 nuevas); `npm run lint`: 0 errores y 14 avisos, ninguno en archivos de este cambio; `npm run build` en verde, con la línea real `v0.2.4 · feature/version-visible · 4481652 · 7 dic 2026` (todavía sin commit propio: `4481652` es `develop`).
- Navegador (servidor de desarrollo, puerto 5174), **1280 px**: en español, con HTTP y REST desplegada la línea queda después de POO y se alcanza desplazando el sidebar; con la pista plegada baja al pie (13 px por encima del borde del `nav`). Contraído, no está; al expandir, vuelve. En inglés, `Dec 7, 2026`. **390 px**: en español y en inglés, la hoja de HTTP y REST termina en la línea, debajo del último tema ("Seguridad básica de una API") y sin taparlo. Sin errores en la consola. Las animaciones no se detuvieron; la app quedó en `/en`, como estaba.

### 1.7 Vista previa

- Commit `220d50f` ("feat: línea de versión en la app (v0.2.4)") y push de `feature/version-visible`, pedidos por el usuario. Workers Builds: `completed`, `success` (comprobación "Workers Builds: br-ai-ngineer" del commit en GitHub).
- `https://feature-version-visible-br-ai-ngineer.jefryeguevarav.workers.dev/es`: la línea dice `v0.2.4 · feature/version-visible · 220d50f · 7 dic 2026`. **Las dos variables llegan a la vista previa**; escenario "Vista previa" de specs/deployment cumplido. Producción (`https://br-ai-ngineer.jefryeguevarav.workers.dev/es`) sigue sin línea de versión, como corresponde hasta el merge en `main`.

### 1.8 Archivado

- `openspec validate --specs --strict`: 6 de 6 válidas, antes y después. `openspec archive version-visible --yes`: un requisito añadido en `openspec/specs/app-shell/spec.md` ("Versión visible") y otro en `openspec/specs/deployment/spec.md` ("Versión identificable en lo publicado"); cambio movido a `openspec/changes/archive/2026-12-07-version-visible/`.
- Se archivó con tres tareas sin marcar (esta, el tag y traer `develop` a `feature/pista-sql`), porque por diseño van después del archivado. El archivado avisa y sigue con `--yes`. Se marcan en la copia archivada cuando estén hechas; las dos últimas, ya en `feature/pista-sql`, después de traer `develop`.
- Tras archivar: `npm run typecheck` y `npm run build` en verde; `npm test`, 353 pruebas.
- Commit `318dc29` ("docs: archivar version-visible") y push, pedidos por el usuario; pull request #22 a `develop`. **El usuario lo fusionó con merge commit (`26b2a9f`), no con squash** como pide `openspec/git-workflow.md` para un cambio de una tanda: `develop` tiene los dos commits de la rama y el del merge. El contenido es el mismo y deshacerlo exigiría reescribir `develop`, que está protegida; se deja así. La rama `feature/version-visible` siguió en GitHub tras el merge.
- Pull request #23 de `develop` a `main`, fusionado por el usuario con merge commit: `9e435e5`.

### 1.9 Tag y producción

- Tag anotado `v0.2.4` ("v0.2.4: version-visible") sobre `9e435e5`, subido.
- Workers Builds del merge: `completed`, `success`. Producción (`https://br-ai-ngineer.jefryeguevarav.workers.dev/es`) muestra `v0.2.4 · 9e435e5 · 7 dic 2026`: sin rama y con el commit del merge sobre el que va el tag. Escenario "Producción tras integrar en main" de specs/deployment cumplido; se le enseñó al usuario.

### 1.10 `develop` en `feature/pista-sql`

- El usuario aceptó traerlo con un merge. Antes se simuló con `git merge-tree`: un solo conflicto, en la tabla de versiones de `openspec/git-workflow.md`. Se resolvió conservando las dos filas, con `v0.2.4` y su commit `9e435e5`. Merge `d83340d`, solo en local.
- Tras el merge: `npm run typecheck`, `npm run lint` (0 errores) y `npm run build` en verde; `npm test`, **371 pruebas en 20 archivos** (las 357 de la rama más las 14 de este cambio). La compilación local da `v0.2.4 · feature/pista-sql · …`.

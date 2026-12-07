# Design

## Context

- Producción se publica sola con cada push a `main`; las demás ramas generan una vista previa (spec `deployment`). Lo hace Workers Builds de Cloudflare con `npm run build` y `npx wrangler deploy`.
- `package.json` dice `"version": "0.0.0"`. Los tags (`v0.1.0` a `v0.2.3`) están en `main`, pero la app compilada no sabe nada de ellos.
- La app ya tiene `src/data/newVersion.ts`, que compara el script de entrada de la página con el de `/index.html` cuando falla una carga diferida y recarga una vez. No muestra nada y no cambia en este cambio.
- Decidido por el usuario el 2026-12-07 ("Todo como recomiendas"), durante la revisión del piloto de `pista-sql`: son las decisiones 1 a 5 de abajo.

## Goals / Non-Goals

**Goals**

- Que el usuario vea en la app, en producción y en una vista previa, qué versión tiene delante.
- Que pueda comprobar si producción tiene lo último de `main`.
- Que llegue a producción ya, sin la pista SQL a medias.

**Non-Goals**

- Avisar dentro de la app de que hay una versión nueva.
- Enlazar el commit a GitHub.
- Leer los tags de Git al compilar.

## Decisions

### 1. Qué se ve y dónde

Una sola línea, pequeña y atenuada, que no compite con las listas de temas:

- **Tableta y escritorio:** al pie del sidebar, cuando está expandido. Con el sidebar contraído a iconos no se muestra.
- **Teléfono:** al pie de la hoja de temas que se despliega desde la barra inferior.

Contenido, con ` · ` como separador:

| Dónde se compiló | Qué muestra | Ejemplo |
|---|---|---|
| Rama `main` (producción) | `v` + número, commit corto, fecha | `v0.2.4 · b62b587 · 7 dic 2026` |
| Otra rama (vista previa) | `v` + número, rama, commit corto, fecha | `v0.2.4 · feature/pista-sql · 506ffa9 · 7 dic 2026` |
| Sin datos de commit (por ejemplo, una copia sin Git) | `v` + número y la palabra "local" | `v0.2.4 · local` |

- El commit corto son los siete primeros caracteres.
- La fecha es el día de la compilación, en UTC, con el formato de fecha del idioma de la app (`7 dic 2026` en español, `Dec 7, 2026` en inglés). El separador y el resto de la línea no se traducen.
- El texto se puede seleccionar y copiar. No es un enlace ni un botón.
- En el servidor de desarrollo (`npm run dev`) vale la misma tabla: con Git disponible muestra la rama y el commit de la copia de trabajo.

### 2. De dónde sale cada dato

Todo se fija al compilar, con constantes que Vite sustituye en el código; la app no pide nada en tiempo de ejecución.

- **Número:** el campo `version` de `package.json`.
- **Commit y rama:** las variables de entorno `WORKERS_CI_COMMIT_SHA` y `WORKERS_CI_BRANCH`, que Workers Builds define en cada compilación (documentación de Cloudflare, "Workers Builds: Configuration", consultada por Fable el 2026-12-07: la página lista `WORKERS_CI`, `WORKERS_CI_BUILD_UUID`, `WORKERS_CI_COMMIT_SHA` y `WORKERS_CI_BRANCH`). Si no están, se le pregunta a Git (`git rev-parse HEAD` y la rama actual). Si tampoco hay Git, la línea es la de "local".
- **Fecha:** el momento en que se ejecuta la compilación.

No se usa `git describe` ni se leen los tags: no está garantizado que la copia que Cloudflare compila los traiga.

Opus confirma en esa misma página de la documentación, antes de escribir el código, el nombre exacto de las dos variables y que valen tanto para producción como para las vistas previas. Si no fuera así, es una pregunta para Fable 5.2.

### 3. Regla de `package.json`

El último commit de cada cambio de OpenSpec sube `version` en `package.json` al número del tag que llevará (sin la `v`). Queda escrito en `openspec/git-workflow.md`, sección "Versiones".

- Este cambio lo deja en `0.2.4`.
- `pista-sql` lo dejará en `0.3.0` (ya está en su `design.md`, decisión 15, y en su tarea de cierre).
- Entre un cambio y el siguiente, una vista previa muestra el número del último cambio publicado más el nombre de su rama: así se sabe que es trabajo posterior a esa versión.

En producción, el commit que muestra la línea es el commit de merge de `develop` en `main`, el mismo sobre el que va el tag.

### 4. Cómo se comprueba que producción está al día

Es un paso manual y queda documentado en `README.md`, sección "Despliegue": el commit de la línea de versión de producción tiene que ser el último de `main` en GitHub. Si no lo es, la compilación de Cloudflare sigue en curso o falló. Si la página lleva tiempo abierta, se recarga primero: la página principal se revalida en cada visita.

### 5. Integración

- Rama `feature/version-visible`, desde `develop` actualizado. Es un cambio de una sola tanda: pull request con squash a `develop`, con el cambio ya archivado, y después pull request de `develop` a `main` con merge commit. Tag `v0.2.4` sobre ese merge. Los dos merges los hace el usuario en GitHub.
- `openspec/git-workflow.md` gana la fila `v0.2.4` de la tabla de versiones y la regla de la decisión 3. Lo edita Opus en esta rama, con el texto de la tarea correspondiente.
- **Traerlo a `feature/pista-sql`.** Para que la vista previa de la pista SQL muestre la línea, hace falta traer `develop` a esa rama. El flujo de Git no cubre ese caso: Opus le pregunta al usuario antes de hacerlo y propone un merge de `develop` en `feature/pista-sql` (sin rebase, porque la rama ya está en GitHub). La tabla de versiones de `git-workflow.md` puede dar un conflicto de una fila, que se resuelve conservando las dos.

## Risks / Trade-offs

- **Las variables de Cloudflare cambian de nombre o no llegan a las vistas previas.** La línea caería a Git o a "local", sin romper la compilación. Se detecta en la verificación sobre la vista previa.
- **Olvidar subir `package.json`.** La línea mostraría el número anterior con un commit nuevo. Lo mitiga la regla escrita en el flujo de Git y la tarea de cierre de cada cambio; el commit sigue siendo fiable.
- **La fecha en UTC** puede diferir un día de la hora local del usuario cerca de la medianoche. Se acepta: es un dato de apoyo.

## Migration Plan

No hay datos que migrar. Si hubiera que deshacerlo, se revierte el commit del cambio.

# Proposal

## Why

La app está publicada y no dice qué versión es. El usuario, con sus palabras el 2026-12-07: "me hace falta un versionado en la app en prod ya que no sé en qué versión estoy o si se publicó la última". Hoy la única forma de saberlo es entrar al panel de Cloudflare o comparar a ojo el contenido.

Lo pidió durante el cambio `pista-sql` y quiere verlo en producción "en cuanto se termine esta tarea", sin esperar a que la pista SQL esté completa. Por eso es un cambio aparte, pequeño, en su propia rama: producción se publica desde `main`, y `main` solo recibe cambios completos y archivados (`openspec/git-workflow.md`).

## What Changes

- **Línea de versión en la app.** Al pie del sidebar, en tableta y escritorio, y al pie de la hoja de temas, en teléfono, una línea pequeña con el número de versión, el commit corto y la fecha de compilación: `v0.2.4 · b62b587 · 7 dic 2026`.
- **En una vista previa**, la línea muestra además el nombre de la rama, para no confundirla con producción.
- **De dónde sale cada dato.** El número, del campo `version` de `package.json`. El commit y la rama, de las variables que Cloudflare da a cada compilación, con Git como alternativa al compilar en local. La fecha, del momento de compilar.
- **Regla nueva del flujo de Git.** El último commit de cada cambio sube `version` en `package.json` al número de su tag. Este cambio lo deja en `0.2.4`.
- **Documentación.** El `README.md` explica cómo comprobar que producción tiene la última versión: comparar el commit de la línea con el último de `main` en GitHub.

Fuera de este cambio: un aviso dentro de la app de que hay una versión nueva publicada (hoy la app solo se recarga sola si falla una carga, y eso no cambia); un enlace del commit a GitHub; y cualquier cambio de contenido.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `app-shell`: requisito nuevo "Versión visible".
- `deployment`: requisito nuevo "Versión identificable en lo publicado".

## Impact

- `package.json` (`version`), `vite.config.ts` (datos de compilación), el sidebar y la hoja de temas del teléfono, `src/locales/`, pruebas nuevas.
- `README.md` y `openspec/git-workflow.md` (fila `v0.2.4` y la regla de `package.json`).
- Ninguna dependencia nueva. Ningún ajuste nuevo en el panel de Cloudflare: las variables `WORKERS_CI_COMMIT_SHA` y `WORKERS_CI_BRANCH` las pone Workers Builds en todas las compilaciones.
- Versión `v0.2.4`: es un cambio fuera del plan numerado, así que lleva la versión del último cambio del plan con el tercer dígito incrementado.

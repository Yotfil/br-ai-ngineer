# Proposal: pista SQL

## Why

La pista SQL está declarada en la app pero vacía: aparece como "Próximamente". Es el punto 3 del plan de cambios. Su fuente es la guía original `legacy/SQL de Entrevista.html` (14 temas), que es una chuleta para quien ya sabe; el usuario decidió el 2026-11-13 que esta pista no se migra tal cual, sino que se redacta directamente con `openspec/guia-de-contenido.md`, a nivel junior, usando la tienda como proyecto de ejemplo.

Además, dos pistas ya publicadas tienen compromisos que solo se cierran aquí: `orm-y-sesiones` nombra el problema N+1, la inyección SQL y la transacción sin poder enlazarlos, y `seguridad-api` nombra la inyección SQL sin enlace.

## What Changes

- **Pista SQL completa:** 16 temas y 2 entradas de proyecto, en español e inglés, en cuatro grupos (Consultas, Diseño de tablas, Índices y transacciones, SQL en la aplicación). Los 14 temas del original se convierten en 16: "Comparaciones clásicas" se reparte entre los temas donde se explica cada par, se añade un tema para modificar datos, y subconsultas y transacciones se parten en dos cada uno. Ninguna materia de entrevista del original se pierde.
- **Resaltado de SQL:** un bloque de código puede declarar el lenguaje `sql`, también en el código de un ejercicio de opción múltiple.
- **Resultado bajo la consulta:** cada consulta muestra debajo, como bloque de texto, la tabla que devuelve PostgreSQL. Es una convención de redacción, no un cambio de formato.
- **Sección opcional "En otros motores"** en la pestaña En la entrevista: las diferencias con MySQL, SQL Server y Oracle que se preguntan en entrevista.
- **La tienda no cambia:** la pista usa sus cinco tablas con sus nombres reales y añade filas de ejemplo. Lo que la tienda no tiene se muestra como ejemplo aparte, con un título que lo dice.
- **Verificación automática:** un script ejecuta cada consulta del contenido contra PostgreSQL 17 con las filas de ejemplo y compara el resultado con el que el tema muestra.
- **Enlaces desde las otras pistas:** `orm-y-sesiones` y `seguridad-api` enlazan el N+1, la inyección SQL y la transacción a su nuevo hogar.
- **Proceso más corto:** cuatro sesiones de Opus, un margen para que Opus siga cuando la ejecución contradice un detalle de la ficha, y un piloto de dos temas que el usuario lee antes del resto.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `content-model`: lenguaje `sql` en los bloques de código; lenguaje del código de un ejercicio; sección opcional "En otros motores"; la pista SQL completa.
- `app-shell`: la pestaña En la entrevista muestra la sección "En otros motores" cuando el tema la tiene.
- `concept-graph`: la pista SQL deja de estar atenuada y queda conectada con las pistas Python y FastAPI y HTTP y REST.

## Impact

- **Contenido:** `content/sql/` (18 carpetas nuevas), `content/tracks.yaml` (grupos de la pista), y retoques de enlaces en `content/python/orm-y-sesiones` y `content/rest/seguridad-api`.
- **Código:** compilación de contenido (lenguaje `sql`, sección nueva, lenguaje del código de un ejercicio), lector (pestaña En la entrevista, resaltado), textos de interfaz en `src/locales/`, pruebas que hoy dan la pista SQL por vacía.
- **Verificación:** `scripts/check/sql/` (esquema, datos y script) y `psycopg` en `scripts/check/entorno/`. Necesita Docker en marcha en la máquina del usuario.
- **Documentación:** `content/README.md`, `openspec/proyecto-tienda.md` (ya ampliada) y `openspec/guia-de-contenido.md` (convenciones de SQL).
- **No entra:** las 14 demos interactivas del original y el constructor "Arma la query" (cambio de demos, punto 6 del plan); el simulacro final (modos Repasar y Simulacro, punto 7).
- **Versión:** `v0.3.0`. Integración por tandas: un pull request con merge commit por sesión de Opus.

# Proposal: pista Git

## Why

La pista Git está declarada en la app pero vacía: es la última que aparece como "Próximamente". Es el punto 5 del plan de cambios. Su fuente es `legacy/Git a fondo.html` (19 temas, cinco laboratorios, práctica y simulacro), una chuleta para quien ya usa Git de memoria, y sus ejemplos son de otra tienda: un repositorio en TypeScript con un carrito, IVA y cupones que el proyecto de ejemplo no tiene. El usuario decidió el 2026-11-13 que esta pista se redacta directamente con `openspec/guia-de-contenido.md`, a nivel junior, usando la tienda.

Ningún tema publicado explica Git: solo se nombra de pasada (`uv init` crea un repositorio; el `.env` "nunca va al repositorio"). Y hoy no hay forma de comprobar la salida de un comando de Git como se comprueban los bloques de Python y las consultas de SQL.

## What Changes

- **Pista Git completa:** 19 temas y 2 entradas de proyecto, en español e inglés, en cinco grupos (Modelo interno, Integrar cambios, Deshacer y reescribir, Remotos y equipo, Herramientas). Son los 19 temas del original, sin partir ni fundir. Ninguna materia de entrevista del original se pierde.
- **El repositorio de la tienda:** los ejemplos ocurren en una copia reducida del repositorio de `tienda-api`, con una historia corta y fija hecha con código ya publicado. La tienda no cambia. Lo que no tiene (Git Flow, ramas de versión, hooks, submódulos, LFS) va como ejemplo aparte, con la marca ` {fuera}`.
- **Comprobador de Git:** un script nuevo monta esa historia en una carpeta temporal, ejecuta los comandos de cada tema y compara la salida. Autor y fechas fijos: los hashes salen iguales en cada ejecución.
- **Grafo dibujado:** los pasos que cambian la historia la muestran con letras, antes y después, además de la salida real.
- **Sección nueva "En el equipo":** opcional, en la pestaña En la entrevista, para las prácticas de equipo que el original trae en cada tema.
- **Sin puente con TypeScript** en esta pista: Git es igual en cualquier lenguaje.
- **Enlaces desde la pista Python:** dos temas publicados enlazan con el tema de `.gitignore` y secretos, sin cambiar ninguna otra palabra.
- **Proceso:** cuatro sesiones de Opus, con un piloto de dos temas (`tres-areas` y `merge`) que el usuario lee antes del resto.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `content-model`: la pista Git completa, con la marca de un bloque que es un grafo dibujado, y la sección opcional de prácticas de equipo.
- `app-shell`: la pestaña En la entrevista muestra la sección "En el equipo"; ninguna pista queda como "Próximamente".
- `concept-graph`: la pista Git deja de estar atenuada y queda conectada con la pista Python y FastAPI.

## Impact

- **Contenido:** `content/git/` (21 carpetas nuevas), `content/tracks.yaml` (grupos de la pista) y retoques de enlaces en dos temas de `content/python/`.
- **Código:** el modelo de contenido y el lector (la sección `team` y su rótulo en los dos idiomas), y las pruebas que hoy dan la pista Git por vacía.
- **Verificación:** `scripts/check/git/`, nuevo. Usa el Git de la máquina (2.54.0 el 2026-12-11); no hace falta Docker ni instalar nada.
- **Documentación:** `content/README.md`, `README.md`, `openspec/proyecto-tienda.md` (sección del repositorio de ejemplo, ya escrita) y `openspec/guia-de-contenido.md` (sección "Temas de Git", ya escrita).
- **No entra:** los cinco laboratorios interactivos del original (cambio de demos, punto 6 del plan) ni su simulacro final (modos Repasar y Simulacro, punto 7).
- **Versión:** `v0.5.0`. Integración por tandas, con merge commit.

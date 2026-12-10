# Proposal: pista POO

## Why

La pista POO está declarada en la app pero vacía: aparece como "Próximamente". Es el punto 4 del plan de cambios. Su fuente es `legacy/POO en Python para entrevistas.html` (12 temas y un simulacro), que es una chuleta para quien ya sabe; el usuario decidió el 2026-11-13 que esta pista se redacta directamente con `openspec/guia-de-contenido.md`, a nivel junior, usando la tienda como proyecto de ejemplo.

Además, ningún tema publicado explica qué es una clase: la pista Python y FastAPI las usa (modelos, tablas, errores propios), pero `self` e `__init__` solo aparecen de pasada. Y hay cuatro compromisos pendientes que solo se cierran aquí: el hogar del principio de inyección de dependencias, la inmutabilidad como decisión de diseño, los enlaces con las dataclasses y el color de la marca "No está en la tienda", que hoy es el color de esta pista.

## What Changes

- **Pista POO completa:** 14 temas y 2 entradas de proyecto, en español e inglés, en tres grupos (Clases y pilares, Diseño de clases, Patrones de diseño). Los 12 temas del original se convierten en 14: se añade un tema de herencia, "Patrones de diseño" se parte en dos, "Los cuatro pilares" queda como tema corto de repaso, "Estático vs. de instancia" sube al principio y "Mutabilidad" pasa a ser la inmutabilidad como decisión de diseño. Ninguna materia de entrevista del original se pierde: la que ya vive en la pista Python se enlaza.
- **La tienda no cambia:** sigue hecha con funciones y módulos. Los primeros pasos de un tema usan clases pequeñas que la tienda no tiene; el paso "En el proyecto" muestra dónde la tienda ya usa la idea; lo que la tienda no tiene va como ejemplo aparte, con la marca ` {fuera}`.
- **Color de la marca "No está en la tienda":** deja de ser violeta, que es el color de la pista POO. En todas las pistas pasa a un borde discontinuo de color neutro.
- **Enlaces desde la pista Python:** cinco temas publicados enlazan con su nuevo vecino de POO, sin cambiar ninguna otra palabra.
- **Puentes sin frameworks de frontend:** los "Puente con Angular" del original se reescriben como comparaciones con clases e interfaces de TypeScript.
- **Proceso:** cuatro sesiones de Opus, con un piloto de dos temas (`clases-y-objetos` y `solid`) que el usuario lee antes del resto.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `content-model`: la pista POO completa, con sus grupos, sus entradas de proyecto y el hogar de sus conceptos.
- `app-shell`: el borde y la etiqueta del paso fuera de la tienda cambian de color y de trazo.
- `concept-graph`: la pista POO deja de estar atenuada y queda conectada con la pista Python y FastAPI.

## Impact

- **Contenido:** `content/oop/` (16 carpetas nuevas), `content/tracks.yaml` (grupos de la pista) y retoques de enlaces en cinco temas de `content/python/`.
- **Código:** estilos del lector (marca del paso fuera de la tienda) y pruebas que hoy dan la pista POO por vacía. Ningún cambio en el modelo de contenido ni en la compilación.
- **Verificación:** `scripts/check/python-blocks.py`, que ya existe. No hace falta Docker.
- **Documentación:** `content/README.md`, `README.md`, `openspec/proyecto-tienda.md` (sección de la pista POO, ya escrita) y `openspec/guia-de-contenido.md` (sección "Temas de POO", ya escrita).
- **No entra:** las demos interactivas del original (cambio de demos, punto 6 del plan) ni su simulacro final (modos Repasar y Simulacro, punto 7).
- **Versión:** `v0.4.0`. Integración por tandas, con merge commit.

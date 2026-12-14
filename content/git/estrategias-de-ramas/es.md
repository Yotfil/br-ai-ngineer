---
title: "Estrategias de ramas: Git Flow, GitHub Flow y trunk-based"
short: Estrategias de ramas
summary: "Una estrategia de ramas decide qué ramas hay, cuánto viven y cómo llega el código a producción. Se elige por cómo despliega el equipo."
concepts:
  git-flow:
    name: Git Flow
    aliases:
      - develop
      - release
      - hotfix
  github-flow:
    name: GitHub Flow
    aliases: []
  trunk-based:
    name: trunk-based development
    aliases:
      - desarrollo basado en el tronco
  feature-flag:
    name: feature flag
    aliases:
      - feature toggle
      - bandera de funcionalidad
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: El trunk-based development necesita, sobre todo…
        options:
          - Una rama `release/…` por cada versión
          - Una verificación automática muy fiable y feature flags
          - Una rama `develop`
          - Ramas que viven varias semanas
        answer: 1
        why: "Todos integran en `main` al menos una vez al día, así que lo que no está terminado va apagado tras un feature flag, y la verificación automática tiene que detectar lo que se rompe. Las ramas `develop` y `release/…`, y las que viven semanas, son de Git Flow."
  - type: classify
    prompt: ¿Qué estrategia le conviene a cada equipo?
    categories:
      - GitHub Flow
      - Git Flow
      - Trunk-based
    items:
      - text: Un equipo de seis personas que despliega una aplicación web todos los días.
        category: GitHub Flow
        why: "Despliega a menudo y solo hay una versión en producción: `main` siempre lista, ramas de pocos días y un pull request por cambio."
      - text: Una aplicación móvil que publica una versión al mes y corrige errores en las dos últimas.
        category: Git Flow
        why: "Tiene publicaciones con fecha y varias versiones con soporte a la vez: para eso existen `release/…` y `hotfix/…`."
      - text: Un equipo que integra en `main` varias veces al día, con pruebas automáticas muy fiables y feature flags para lo que no está terminado.
        category: Trunk-based
        why: "Integrar al menos una vez al día, con lo incompleto apagado y una verificación automática en la que se confía, es trunk-based development."
      - text: Un programa que los clientes instalan en sus servidores, del que hay que mantener tres versiones.
        category: Git Flow
        why: "Varias versiones instaladas a la vez necesitan ramas de versión y arreglos que lleguen a cada una."
---

## definition

Una estrategia de ramas decide qué ramas existen, cuánto viven y cómo llega el código a producción. Hay tres muy usadas:

- **Git Flow** tiene dos ramas permanentes, `main` y `develop`, y ramas para cada funcionalidad, cada versión (`release/…`) y cada arreglo urgente (`hotfix/…`). Se integra cuando toca publicar una versión.
- **GitHub Flow** tiene una sola rama permanente, `main`, siempre lista para desplegar, y ramas cortas que entran por un pull request. Se integra cada vez que un cambio está listo.
- **Trunk-based development** integra todo en `main`, el tronco (*trunk*), al menos una vez al día, con ramas que viven horas y lo que no está terminado apagado tras un feature flag.

## analogy

Git Flow es un tren de carga con horario: los vagones esperan en estaciones intermedias (`develop`, `release/…`) y salen en la fecha programada (una versión). GitHub Flow es un taxi: cada viaje sale cuando el pasajero está listo (cada cambio, cuando se aprueba). Trunk-based es una cinta transportadora que no para, con un control de calidad automático en cada tramo (la verificación de cada integración).

## problem

Cada estrategia resuelve otro problema, y copiar una sin mirar cómo trabaja el equipo sale caro: ramas que viven semanas y se separan cada vez más de `main`, ceremonias de versión que nadie necesita, o integrar a diario sin pruebas que avisen de lo que se rompe. La pregunta no es cuál es la buena, sino cada cuánto se despliega, cuántas versiones hay que mantener a la vez y cuánto se puede confiar en la verificación automática.

## code:example

### Paso 1. Qué decide una estrategia

Una estrategia responde tres cosas: qué ramas existen, cuánto vive cada una y cómo llega el código a producción. En el remoto de la tienda solo hay una rama, y `git branch -a`, que lista tus ramas y tus ramas de seguimiento remoto ([[remotos]]), lo muestra:

```bash
git branch -a
```

```text
  descuento
* main
  remotes/origin/main
```

`descuento` solo está en tu repositorio, y en `origin` solo existe `main`. Es la forma de GitHub Flow, que es como trabaja la tienda.

### Paso 2. GitHub Flow, como trabaja la tienda

`main` está siempre lista para desplegar, y cada cambio va en una rama corta que entra por un pull request. De punta a punta, empiezas poniéndote al día, con `--ff-only` para que `git pull` solo avance tu `main` y no cree nada:

```bash
git pull --ff-only
```

```text
Already up to date.
```

Creas la rama del cambio, con el tipo delante del nombre, como hace el equipo ([[ramas-y-head]]):

```bash
git switch -c feat/registro
```

```text
Switched to a new branch 'feat/registro'
```

Le pones a `calcular_total` el decorador `registrar`, como en [[tres-areas]], y haces el commit, G:

```bash
git add app/pedidos/service.py
git commit -m "feat(pedidos): registrar cada cálculo del total"
```

```text
[feat/registro ac6a011] feat(pedidos): registrar cada cálculo del total
 1 file changed, 2 insertions(+)
```

Y subes la rama, pronto, para que el equipo la vea (el número de hilos y la velocidad de la salida cambian en cada push, como en [[remotos]]):

```bash
git push -u origin feat/registro
```

```text
Enumerating objects: 9, done.
Counting objects: 100% (9/9), done.
Delta compression using up to 14 threads
Compressing objects: 100% (5/5), done.
Writing objects: 100% (5/5), 506 bytes | 506.00 KiB/s, done.
Total 5 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 * [new branch]      feat/registro -> feat/registro
branch 'feat/registro' set up to track 'origin/feat/registro'.
```

```text grafo
      C---D   descuento
     /
A---B---E     main, origin/main
         \
          G   feat/registro ← HEAD
              origin/feat/registro
```

Lo que sigue pasa en GitHub: abres un pull request ([[pull-requests]]), la verificación automática y otra persona lo revisan, y al aprobarlo se integra en `main` con squash, que se despliega. Después borras la rama: vivió horas o pocos días.

### Paso 3. En otro equipo: Git Flow {fuera}

La tienda no trabaja así: tiene una sola rama permanente, `main`, y ramas cortas. En un equipo con Git Flow, una funcionalidad entra en `develop`; cuando toca publicar, se abre una rama de versión desde `develop`, se estabiliza y se integra en `main`, con su tag (que se explica en un tema posterior de la pista, [[tags-y-versiones]]), y de vuelta en `develop`. Un arreglo urgente sale de `main` en una rama `hotfix/…` y vuelve a las dos. Es el recorrido de cada cambio, rama por rama:

```text
feature/registro --> develop
develop          --> release/1.2
release/1.2      --> main      v1.2.0
release/1.2      --> develop
main             --> hotfix/1.2.1
hotfix/1.2.1     --> main      v1.2.1
hotfix/1.2.1     --> develop
```

Sirve cuando hay publicaciones con fecha y varias versiones con soporte a la vez: una aplicación móvil, un programa que el cliente instala. Su autor, Vincent Driessen, añadió en 2020 una nota a su artículo: para un equipo que entrega de forma continua, como en las aplicaciones web, recomienda un flujo mucho más simple, como GitHub Flow.

### Paso 4. En otro equipo: trunk-based development {fuera}

La tienda tampoco trabaja así, aunque su forma se le parece: ramas cortas que entran en `main`. En trunk-based development, cada persona integra su trabajo en `main` al menos una vez al día. Las ramas, si las hay, viven horas, y siguen pasando por revisión y por la verificación automática antes de entrar. Lo que todavía no está terminado se integra igual, pero apagado tras un **feature flag**: una condición en el código que enciende o apaga una funcionalidad sin desplegar otra vez. Así se separa desplegar el código de publicar la funcionalidad. Exige una verificación automática muy fiable, porque `main` recibe cambios todo el día. Según los análisis de DORA, los equipos con mejores resultados de entrega tienen tres ramas activas o menos y las integran en el tronco al menos una vez al día.

### Paso 5. Cómo se elige

Tres preguntas deciden casi siempre:

- **¿Cada cuánto se despliega?** Varias veces por semana o a diario: GitHub Flow o trunk-based. Cada varias semanas, con fecha: Git Flow puede servir.
- **¿Cuántas versiones hay que mantener a la vez?** Una sola, la que está en producción: GitHub Flow o trunk-based. Varias, instaladas o publicadas: Git Flow, o al menos ramas de versión.
- **¿Cuánto se puede confiar en la verificación automática?** Mucho, con feature flags para lo incompleto: trunk-based. Si no, ramas cortas con revisión, como en GitHub Flow.

## bad

```text
main
develop
release/1.2
hotfix/1.2.1
feature/registro
```

Una aplicación web que se despliega a diario, con las ramas de Git Flow copiadas porque "es lo profesional": funcionalidades que viven semanas en su rama, versiones que nadie necesita y cada cambio integrado dos veces, en `main` y en `develop`.

## good

```text
main
feat/registro
```

La misma aplicación con GitHub Flow: `main` siempre lista y una rama corta por cambio, que entra por pull request y se borra al integrarla. La estrategia sale de cada cuánto se despliega y de cuántas versiones hay que mantener, no de la costumbre.

## interview

Depende de cómo se entrega el software. Git Flow, con `develop`, ramas de versión y de arreglo urgente, sirve cuando hay publicaciones con fecha y varias versiones con soporte, como una aplicación móvil. GitHub Flow, con `main` siempre desplegable y ramas cortas por pull request, encaja con una aplicación web que se despliega a menudo. Trunk-based lo lleva más lejos: todos integran en el tronco al menos a diario, y lo incompleto va tras feature flags; exige una verificación automática muy fiable. Para un equipo web propondría GitHub Flow con ramas de pocos días y squash, y avanzaría hacia trunk-based a medida que madure la verificación.

## myths

- **"Git Flow es el estándar profesional."** Es una opción para software con versiones. Su propio autor recomienda, desde 2020, algo más simple para equipos que entregan de forma continua (el paso 3).
- **"Trunk-based significa integrar sin revisión."** Puede haber ramas y pull requests, con revisión y verificación automática; lo que cambia es que viven horas, no semanas (el paso 4).
- **"Los feature flags son solo para experimentos."** También sirven para integrar código sin terminar, apagado, y separar desplegar de publicar (el paso 4).

## team

- Decidirlo con las tres preguntas del paso 5, por escrito, para que el equipo sepa por qué trabaja así.
- Revisar la política cada cierto tiempo: el equipo, la frecuencia de despliegue y la verificación automática cambian.
- Para un equipo web pequeño, GitHub Flow con ramas de pocos días: es lo que hace la tienda.

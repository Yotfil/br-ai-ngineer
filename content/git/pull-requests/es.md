---
title: "Pull requests, Conventional Commits y ramas protegidas"
short: Pull requests
summary: "Un pull request propone integrar una rama, con revisión y verificación automática. Conventional Commits da forma a los mensajes."
concepts:
  pull-request:
    name: pull request
    aliases:
      - PR
      - merge request
      - revisión de código
      - code review
  conventional-commits:
    name: Conventional Commits
    aliases:
      - feat
      - fix
      - mensaje de commit
  rama-protegida:
    name: rama protegida
    aliases:
      - protected branch
      - branch protection
      - CODEOWNERS
exercises:
  - type: classify
    prompt: ¿Qué tipo lleva el mensaje de cada cambio?
    categories:
      - feat
      - fix
      - refactor
    items:
      - text: Un cambio que añade a la tienda el descuento de los pedidos grandes.
        category: feat
        why: "Es una funcionalidad nueva para quien usa la tienda: `feat`, que sube la versión menor."
      - text: Un cambio que corrige un total que salía mal calculado.
        category: fix
        why: "Corrige un error: `fix`, que sube el parche."
      - text: Un cambio que hace que `calcular_total` sume sin crear la lista, con el mismo resultado.
        category: refactor
        why: "Cambia cómo está escrito el código sin cambiar lo que hace: `refactor`, que no es ni una funcionalidad ni un arreglo."
      - text: Un cambio que pone el decorador `registrar` a `calcular_total`, para que cada cálculo quede en el registro.
        category: feat
        why: "Añade algo que antes no había, el registro de cada cálculo: `feat`."
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: "`main` avanzó después de que saliera tu rama `descuento`. Quieres ver solo los cambios que hizo `descuento`, como los mostrará el pull request. ¿Qué usas?"
        options:
          - "`git diff --stat main..descuento`"
          - "`git diff --stat main...descuento`"
          - "`git log --oneline descuento..main`"
          - "`git diff --staged`"
        answer: 1
        why: "Con tres puntos, `git diff` compara `descuento` con la base común de las dos ramas: solo lo que hizo la rama. Con dos puntos compara las dos puntas, y lo que `main` añadió después sale como si la rama lo quitara. `descuento..main` lista los commits de `main` que la rama no tiene, y `--staged`, lo que está en el staging."
---

## definition

Tres ideas trabajan juntas para que los cambios lleguen bien a `main`:

- **Un pull request** es una propuesta para integrar una rama, que otra persona revisa y una verificación automática comprueba antes del merge. No es de Git, sino de la plataforma: GitHub lo llama así, y GitLab, *merge request*.
- **Conventional Commits** es una forma de escribir los mensajes de commit, `tipo(ámbito): descripción`, que hace la historia fácil de leer y permite calcular la versión siguiente.
- **Una rama protegida** es una rama, como `main`, con reglas que pone la plataforma: por ejemplo, que solo se integre por pull request, con aprobación y con la verificación en verde.

## analogy

Un pull request es la revisión de un artículo antes de publicarlo: la verificación automática es el corrector ortográfico, y quien revisa, el colega que entiende del tema. Un artículo de ochenta páginas nadie lo revisa a fondo; uno de cuatro, sí (un pull request pequeño). Las reglas de la rama protegida son las de la revista: no se publica nada sin esa revisión.

## problem

Sin reglas, `main` recibe pushes directos, pull requests de miles de líneas aprobados en un minuto y mensajes como "cambios". Un pull request pequeño, con un propósito y revisado con calma, deja pasar menos errores y reparte lo que sabe cada uno; unos mensajes con el mismo formato cuentan qué cambió sin abrir el código; y una rama protegida convierte esos acuerdos en reglas que nadie puede saltarse por descuido.

## code:example

### Paso 1. Un pull request es de la plataforma, no de Git

Estás en `descuento`, que ya subiste al remoto ([[remotos]]): tiene C y D, los dos commits del descuento de los pedidos grandes, encima de B. En la tienda, cada cambio entra así en `main`: abres un pull request de tu rama, la verificación automática ejecuta las comprobaciones, otra persona revisa y, cuando lo aprueba, se integra con squash ([[merge-rebase-squash]]). Git no tiene pull requests: los abres en la página de GitHub o con su herramienta de terminal, `gh`, que aquí no se ejecuta porque necesita una cuenta:

```bash sin-ejecutar
gh pr create --fill   # abre el pull request de tu rama, con el título y la descripción de tus commits
```

`--fill` toma el título y la descripción de los commits de la rama.

### Paso 2. Qué entra en el pull request

Los commits que entran son los de tu rama que `main` no tiene, y `git log` los lista con el rango de dos puntos ([[merge]]):

```bash
git log --oneline main..descuento
```

```text
f671a8a (HEAD -> descuento, origin/descuento) feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

Los cambios en los archivos, en cambio, se miran con tres puntos. `git diff --stat main...descuento` compara `descuento` con la base común de las dos ramas, B ([[merge-base]]), así que muestra solo lo que hizo la rama:

```bash
git diff --stat main...descuento
```

```text
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

Con dos puntos, `git diff` compara las dos puntas tal como están, y `main` tiene E, que llegó después de que saliera la rama:

```bash
git diff --stat main..descuento
```

```text
 app/core/__init__.py   |  0
 app/core/registro.py   | 12 ------------
 app/pedidos/service.py | 13 ++++++++++++-
 3 files changed, 12 insertions(+), 13 deletions(-)
```

Los archivos de `app/core`, que añadió E, salen como si la rama los borrara, aunque `descuento` nunca los tocó. Por eso un pull request muestra el cambio con tres puntos: es lo que se integra.

### Paso 3. Conventional Commits: tipo(ámbito): descripción

Los mensajes de la historia de ejemplo ya siguen Conventional Commits:

```bash
git log --oneline --all
```

```text
f2e6e9b (origin/main, main) feat(core): decorador registrar
f671a8a (HEAD -> descuento, origin/descuento) feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
328b2d1 feat(pedidos): calcular el total
bce4b0e chore: estructura inicial de la tienda
```

Cada mensaje empieza con un tipo, entre paréntesis la parte de la tienda que toca (el ámbito, opcional) y, tras los dos puntos, qué hace. Los tipos más usados:

- `feat`: una funcionalidad nueva. Sube la versión menor.
- `fix`: corrige un error. Sube el parche.
- `refactor`, `docs`, `test`, `chore`, `perf`, `build`, `ci` y `style`: cambios que no son ni una cosa ni la otra, como reescribir código sin cambiar lo que hace (`refactor`) o las tareas de mantenimiento (`chore`).
- Un `!` detrás del tipo o del ámbito (`feat(pedidos)!: …`) marca un cambio incompatible, que sube la versión mayor.

Las versiones mayor, menor y de parche son las del versionado semántico ([[semver]]), que se explica en el tema siguiente. Con los mensajes así, una herramienta puede leer la historia y decidir sola el número de la versión nueva.

### Paso 4. Ramas protegidas: lo que se exige antes de integrar

Una rama protegida es una regla de la plataforma, no de Git. En GitHub, para `main` se puede exigir, entre otras cosas:

- Que todo entre por pull request, con un número de aprobaciones, y que una aprobación se descarte si llegan commits nuevos después.
- Que la verificación automática esté en verde antes del merge.
- Que revisen los responsables de cada parte del código, que se declaran en un archivo `CODEOWNERS`: GitHub les pide la revisión cuando un pull request toca lo suyo.
- Que los pull requests pasen por una cola de merge (*merge queue*), que antes de integrar cada uno comprueba sus cambios sobre lo último de `main` y sobre los que ya están en la cola, para que `main` no se rompa.
- Que nadie haga un push forzado ni borre la rama.

La `main` de la tienda está protegida así: no admite push directo ni push forzado, y solo cambia por pull request.

## bad

```text
#57 feat: descuento, registro y suma sin lista
    app/core/__init__.py
    app/core/registro.py
    app/pedidos/service.py
```

Un solo pull request con tres cambios que no tienen que ver entre sí, aprobado con un "LGTM" (*looks good to me*). Cuantas más cosas mezcla, menos a fondo se revisa: los errores pasan, nadie aprende cómo funciona cada parte, y si algo falla después hay que deshacer los tres a la vez.

## good

```text
#57 feat(pedidos): descuento desde 100000
#58 feat(core): decorador registrar
#59 refactor(pedidos): sumar sin crear la lista
```

Tres pull requests pequeños, uno por propósito, que se revisan en minutos y se pueden integrar y desplegar cada uno por su cuenta. Sus títulos son mensajes de Conventional Commits, y con squash cada uno queda en `main` como un solo commit.

## interview

Un buen pull request es pequeño, tiene un solo propósito y llega con pruebas y con la verificación automática en verde. En el equipo protejo `main`: solo se integra por pull request, con al menos una aprobación que se descarta si llegan commits nuevos, con la verificación obligatoria, sin push forzado y con un solo método de merge. Uso Conventional Commits, tipo, ámbito y descripción, porque hace la historia legible y permite automatizar el registro de cambios y la versión: `fix` sube el parche, `feat` la menor y un cambio incompatible la mayor. Si una funcionalidad es grande, la parto en varios pull requests.

## myths

- **"Más aprobaciones es más calidad."** Más aprobaciones suelen ser más espera. La calidad sale de pull requests pequeños, de pruebas y de que revise quien conoce esa parte del código.
- **"El pull request es para encontrar errores."** También sirve para compartir contexto, para que más de una persona sepa cómo funciona cada parte y para mantener un diseño coherente. Los errores los encuentran mejor las pruebas.
- **"El pull request es de Git."** Es de la plataforma (el paso 1): Git solo sabe de ramas y commits, y GitHub o GitLab añaden encima la propuesta, la revisión y las reglas de la rama protegida.

## team

- Una plantilla de pull request en el repositorio, con qué cambia, por qué y cómo probarlo: GitHub la pone en la descripción de cada pull request nuevo.
- Una meta de tamaño (por ejemplo, unos cientos de líneas como mucho) y un plazo de respuesta para la revisión (por ejemplo, el mismo día).
- Comprobar el formato de los mensajes con un hook, un programa que Git ejecuta al hacer el commit, y otra vez en la verificación automática, para que la convención no dependa de la memoria. Los hooks se explican en un tema posterior de la pista ([[hook]]).
- Rotar quién revisa: así el conocimiento de cada parte no se queda en una sola persona.

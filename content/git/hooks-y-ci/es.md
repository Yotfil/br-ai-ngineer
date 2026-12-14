---
title: "Hooks e integración continua"
short: Hooks y CI
summary: "Un hook es un programa que Git ejecuta en tu máquina en un momento dado. La integración continua repite las comprobaciones en un servidor."
concepts:
  hook:
    name: hook
    aliases:
      - pre-commit
      - commit-msg
      - pre-push
      - --no-verify
      - core.hooksPath
  integracion-continua:
    name: integración continua
    aliases:
      - continuous integration
      - CI
      - pipeline
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Sobre los hooks de Git, ¿qué es cierto?
        options:
          - Se suben con el repositorio, porque viven en `.git/hooks`
          - Se pueden saltar con `--no-verify`
          - Hacen innecesaria la integración continua
          - Se ejecutan en el servidor de GitHub
        answer: 1
        why: "Son programas de tu máquina, y `git commit --no-verify` se salta el `pre-commit` y el `commit-msg`. `.git/hooks` no se versiona, así que no viajan con el repositorio. Por eso la comprobación definitiva es la integración continua, que se ejecuta en un servidor."
  - type: classify
    prompt: ¿Hook o integración continua?
    categories:
      - Hook
      - Integración continua
    items:
      - text: Comprobar en segundos el formato de los archivos que están en el staging, antes de crear el commit.
        category: Hook
        why: "Es rápido y solo mira lo que vas a confirmar: es lo que va en un `pre-commit`, que avisa antes de que el commit exista."
      - text: Comprobar que el mensaje del commit sigue Conventional Commits.
        category: Hook
        why: "Se comprueba al escribir el mensaje, con el hook `commit-msg`: es rápido y avisa en tu máquina."
      - text: Ejecutar todas las pruebas de la tienda, `uv run pytest`, en cada pull request.
        category: Integración continua
        why: "Es lo que importa y puede tardar: va en un servidor, en cada pull request, donde nadie se lo puede saltar."
      - text: Impedir que un cambio entre en `main` si sus comprobaciones fallan.
        category: Integración continua
        why: "Un hook se salta con `--no-verify`. Lo que no se puede saltar es una comprobación de la integración continua que la rama protegida exige para integrar."
---

## definition

Un **hook** es un programa que Git ejecuta en tu máquina en un momento concreto, por ejemplo justo antes de crear un commit: si el programa termina con error, Git no sigue. La **integración continua** (*continuous integration*, CI) es un servidor que, en cada cambio que llega al repositorio compartido, construye el proyecto y ejecuta sus comprobaciones, y que puede ser obligatoria antes de integrar.

## analogy

Un hook es el detector de metales en la puerta de tu oficina (tu máquina): útil, pero quien quiera puede entrar por la ventana (`--no-verify`). La integración continua es el control del aeropuerto (el servidor): nadie sube al avión (nadie integra en `main`) sin pasar por él.

## problem

Los hooks avisan al momento: un error de formato o un `.env` en el staging aparecen antes de crear el commit, no en la revisión. Pero son de cada máquina y se pueden saltar, así que no garantizan nada. Y si son lentos, el equipo se acostumbra a saltárselos y dejan de servir. Lo que tiene que cumplirse sí o sí se comprueba otra vez en la integración continua, que nadie se puede saltar.

## code:example

### Paso 1. Un hook es un programa que Git ejecuta en un momento concreto

Git busca los hooks en una carpeta de tu repositorio, `.git/hooks`, cada uno con el nombre del momento en que se ejecuta: `pre-commit`, antes de crear un commit; `commit-msg`, con el mensaje ya escrito; `pre-push`, antes de un push. Git crea esa carpeta con ejemplos:

```bash
ls .git/hooks
```

```text
applypatch-msg.sample		pre-push.sample
commit-msg.sample		pre-rebase.sample
fsmonitor-watchman.sample	pre-receive.sample
post-update.sample		prepare-commit-msg.sample
pre-applypatch.sample		push-to-checkout.sample
pre-commit.sample		sendemail-validate.sample
pre-merge-commit.sample		update.sample
```

Son ejemplos y no se ejecutan: los que acaban en `.sample` no tienen el nombre de ningún momento. Un hook tiene que llamarse exactamente como su momento, sin extensión, y tener permiso de ejecución: para activar uno de estos se le quita el `.sample`, como dice el propio archivo.

### Paso 2. Si la tienda lo hiciera: un pre-commit que impide confirmar el .env {fuera}

La tienda no tiene hooks: su `.env` no se sube porque está en `.gitignore` ([[gitignore-y-secretos]]). Pero `.gitignore` no impide añadirlo a la fuerza con `git add -f`, y un hook sí. Este `pre-commit` mira qué hay en el staging (`git diff --cached --name-only` lista sus archivos) y, si está `.env`, termina con error. Lo escribes en una carpeta `.githooks`, fuera de `.git`, para poder versionarlo:

```bash
mkdir .githooks
cat > .githooks/pre-commit <<'EOF'
#!/bin/sh
if git diff --cached --name-only | grep -qxF .env; then
  echo "pre-commit: .env está en el staging; sácalo con git rm --cached .env"
  exit 1
fi
EOF
chmod +x .githooks/pre-commit
```

`chmod +x` le da permiso de ejecución: sin él, Git no lo ejecuta.

### Paso 3. Si la tienda lo hiciera: compartirlo con el equipo {fuera}

`.git/hooks` no se versiona: lo que hay ahí no llega a nadie con un push. Por eso el hook va en `.githooks`, que sí se confirma como cualquier carpeta. En los dibujos de este tema, A, B y E son los commits de `main`, y C y D, los del descuento, en `descuento`. G es el commit del hook:

```bash
git add .githooks
git commit -m "chore: hook que impide confirmar el .env"
```

```text
[main 3acefe4] chore: hook que impide confirmar el .env
 1 file changed, 5 insertions(+)
 create mode 100755 .githooks/pre-commit
```

```text grafo
      C---D       descuento
     /
A---B---E---G     main ← HEAD
```

Cada persona le dice a Git, una vez en su copia, que busque los hooks ahí. La configuración no se versiona: es de cada repositorio.

```bash
git config core.hooksPath .githooks
```

Ahora intentas confirmar el `.env`, añadido a la fuerza:

```bash
git add -f .env
git commit -m "chore: configuración local"
```

```text
pre-commit: .env está en el staging; sácalo con git rm --cached .env
```

El mensaje es el del `echo` del hook, y el commit no se creó: `main` sigue en G.

```bash
git log --oneline -1
```

```text
3acefe4 (HEAD -> main) chore: hook que impide confirmar el .env
```

### Paso 4. Si la tienda lo hiciera: saltárselo {fuera}

`--no-verify` hace que `git commit` no ejecute el `pre-commit` ni el `commit-msg`:

```bash
git commit --no-verify -m "chore: configuración local"
```

```text
[main 1720338] chore: configuración local
 1 file changed, 3 insertions(+)
 create mode 100644 .env
```

El commit H se creó con el `.env` dentro. Por eso un hook no es una garantía: es una ayuda en tu máquina, y quien quiera se lo salta.

```text grafo
      C---D           descuento
     /
A---B---E---G---H     main ← HEAD
```

### Paso 5. La integración continua repite las comprobaciones

La integración continua se ejecuta en un servidor, en cada pull request o en cada push al repositorio compartido, y no depende de lo que cada persona tenga en su máquina. Con una rama protegida ([[rama-protegida]]), GitHub puede exigir que sus comprobaciones pasen antes de integrar un cambio en `main`: esa sí es obligatoria. Cada comprobación va donde tiene sentido:

- **Antes del commit (`pre-commit`):** lo rápido y solo sobre lo que está en el staging, como el formato de los archivos o un `.env` que no debe entrar. Segundos.
- **Al escribir el mensaje (`commit-msg`):** que siga Conventional Commits ([[conventional-commits]]).
- **Antes del push (`pre-push`):** las pruebas rápidas.
- **En la integración continua, en cada pull request:** todo lo que importa, otra vez, y obligatorio. En la tienda, `uv run pytest` ([[pytest-y-testclient]]).

## interview

Un hook es un programa que Git ejecuta en mi máquina en un momento concreto, como `pre-commit` antes de crear un commit, `commit-msg` con el mensaje o `pre-push` antes de un push. Los uso para avisos rápidos: el formato de lo que está en el staging o el formato del mensaje. `.git/hooks` no se versiona, así que se comparten con `core.hooksPath` y una carpeta versionada, o con una herramienta. Como se saltan con `--no-verify`, todo lo que importa se repite en la integración continua, que se ejecuta en un servidor en cada pull request y es obligatoria por la regla de la rama protegida.

## myths

- **"Con hooks no necesito integración continua."** Los hooks son de cada máquina y se saltan con `--no-verify`, como en el paso 4. La integración continua es la única comprobación que nadie se puede saltar.
- **"Los hooks se suben con el repositorio."** Lo que hay en `.git/hooks` no se versiona. Para compartirlos hay que guardarlos en una carpeta versionada y que cada persona configure `core.hooksPath`, como en el paso 3.
- **"Si el hook pasa, el cambio está bien."** El hook solo comprueba lo que su programa mira, y solo en esa máquina: el del paso 2 mira si `.env` está en el staging, nada más. Que el cambio funcione lo dicen las pruebas de la integración continua.

## team

- Hooks rápidos, de pocos segundos, y solo sobre lo que está en el staging: si son lentos, el equipo se acostumbra a `--no-verify` y dejan de servir.
- Para compartirlos hay herramientas que los instalan en cada copia: en Python, pre-commit, que se instala con pip; en proyectos de JavaScript, Husky; y Lefthook, para cualquier lenguaje.
- Todo lo que importa se repite en la integración continua, y la rama protegida exige que pase antes de integrar en `main`.

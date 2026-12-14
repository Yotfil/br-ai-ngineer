---
title: ".gitignore, archivos ya rastreados y secretos subidos por error"
short: .gitignore y secretos
summary: ".gitignore solo evita rastrear archivos nuevos. Un secreto que llegó a un commit publicado se da por visto: primero se cambia la clave."
concepts:
  gitignore:
    name: .gitignore
    aliases:
      - git rm --cached
      - check-ignore
      - archivo rastreado
      - tracked file
  secreto-filtrado:
    name: secreto filtrado
    aliases:
      - leaked secret
      - rotar la clave
      - git filter-repo
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Añadiste `.env` a `.gitignore`, pero `git status` lo sigue mostrando como modificado. ¿Qué haces?
        options:
          - "`git rm --cached .env` y un commit"
          - "`git check-ignore -v .env`"
          - Volver a guardar `.gitignore`
          - "`git rm .env` y un commit"
        answer: 0
        why: "`.gitignore` no afecta a los archivos que Git ya rastrea. `git rm --cached` saca `.env` del staging y deja el archivo en el disco; con el commit, Git deja de rastrearlo. `check-ignore` solo dice qué regla ignora un archivo, guardar `.gitignore` otra vez no cambia nada, y `git rm` sin `--cached` borra también tu archivo."
      - q: "`.gitignore` no tiene efecto sobre…"
        options:
          - Los archivos nuevos
          - La carpeta `.venv/`
          - Los archivos que Git ya rastrea
          - Los archivos cuyo nombre empieza por un punto
        answer: 2
        why: "Solo evita que Git empiece a rastrear archivos que aún no rastrea. Para dejar de rastrear uno que ya está en el repositorio hace falta `git rm --cached`. `.venv/` es una de sus reglas en la tienda, y un nombre que empieza por un punto, como `.env`, se ignora igual que cualquier otro."
      - q: Un secreto llegó a un commit que ya está en el remoto. ¿Qué haces primero?
        options:
          - Limpiar la historia con `git filter-repo`
          - Borrar el archivo y hacer un commit
          - Cambiar la clave en el proveedor
          - Hacer privado el repositorio
        answer: 2
        why: "Hay que dar la clave por vista: lo único que la deja sin valor es cambiarla. Borrarla en un commit nuevo la deja en la historia, limpiar la historia no llega a las copias que ya existen, y un repositorio privado lo ven todos los que tienen acceso."
---

## definition

**`.gitignore`** es un archivo con reglas que le dicen a Git qué archivos nuevos no debe mirar: los que coinciden no salen en `git status` ni entran con `git add .`. Solo vale para los archivos que Git aún no rastrea; uno que ya está en el repositorio (un archivo rastreado, *tracked*) sigue rastreado aunque una regla lo nombre, y para dejar de rastrearlo hace falta `git rm --cached`. Un **secreto filtrado** es una clave o una contraseña que llegó a un commit publicado: se da por vista, y lo primero es cambiarla en el servicio al que da acceso.

## analogy

`.gitignore` es un cartel en la puerta del almacén que dice "no recibimos más cajas de este tipo" (archivos nuevos que coinciden con una regla): no saca las cajas que ya están dentro (los archivos que Git ya rastrea). Y si metiste la llave de casa en una caja que ya enviaste en copia a veinte personas (un commit subido al remoto y a cada clon), lo urgente es cambiar la cerradura (la clave), no ir a buscar las copias.

## problem

La tienda guarda en `.env` la contraseña de la base de datos y la clave que firma los tokens ([[settings]]), y no lo sube al repositorio. Si el archivo llega a un commit que se sube, borrarlo en un commit nuevo no basta: sigue en la historia, en cada clon y en lo que guarda el servidor. Por eso un secreto que llegó a un commit publicado se da por comprometido: primero se cambia la clave, y solo después se piensa en la historia.

## code:example

### Paso 1. .gitignore le dice a Git qué archivos nuevos no mirar

Tienes el `.env` de la tienda en `tienda-api/`, con sus valores de ejemplo. Git no lo muestra:

```bash
git status -s
```

`git status -s` no imprime nada, aunque `.env` es un archivo nuevo para Git. `git check-ignore -v` dice qué regla lo ignora:

```bash
git check-ignore -v .env
```

```text
.gitignore:2:.env	.env
```

Es la regla de la línea 2 de `.gitignore`, `.env`, que está ahí desde el primer commit de la tienda. La línea 1 es `.venv/`, la carpeta del entorno de Python.

### Paso 2. No afecta a lo que ya está rastreado

Supón que `.env` llegó a un commit igual: lo añadiste con `git add -f`, que fuerza a añadir un archivo ignorado, lo confirmaste y lo subiste. En los dibujos de este tema, A, B y E son los commits de `main`, y C y D, los del descuento, en `descuento`. G es el commit que añadió `.env`:

```text grafo
      C---D       descuento
     /
A---B---E---G     main ← HEAD
              origin/main
```

Después cambiaste la contraseña de la base de datos en tu `.env`:

```bash
git status -s
```

```text
 M .env
```

Ahora `.env` sale como modificado, aunque `.gitignore` lo nombra: Git ya lo rastrea, y la regla no cambia eso.

### Paso 3. Dejar de rastrearlo sin borrarlo

`git rm --cached` lo saca del staging y deja el archivo en el disco:

```bash
git rm --cached .env
```

```text
rm '.env'
```

```bash
git status -s
```

```text
D  .env
```

`D` en la columna izquierda: el próximo commit lo quita del repositorio. El archivo sigue en tu disco:

```bash
ls .env
```

```text
.env
```

```bash
git commit -m "chore: dejar de versionar .env"
```

```text
[main 95663af] chore: dejar de versionar .env
 1 file changed, 3 deletions(-)
 delete mode 100644 .env
```

H es ese commit, y desde aquí `.gitignore` vuelve a ignorar tu `.env`.

```text grafo
      C---D       descuento
     /
A---B---E---G     origin/main
             \
              H   main ← HEAD
```

### Paso 4. Eso no lo quita de la historia

`git log` con `--` y un archivo lista los commits que lo tocaron:

```bash
git log --oneline -- .env
```

```text
95663af (HEAD -> main) chore: dejar de versionar .env
5cfb403 (origin/main) chore: configuración local
```

El de arriba, H, es el que lo quitó. G, el que lo añadió, sigue en la historia, y con él el archivo. `git show` con un commit, dos puntos y una ruta enseña ese archivo tal como estaba en ese commit; `HEAD~1` es G:

```bash
git show HEAD~1:.env
```

```text
DATABASE_URL=postgresql+psycopg://tienda:clave-de-ejemplo@localhost:5432/tienda
SECRET_KEY=clave-secreta-de-ejemplo-de-32-bytes
CORS_ORIGINS=["https://app.tienda.co","http://localhost:4200"]
```

La contraseña de antes y la clave de los tokens siguen ahí, en tu repositorio y en el remoto, porque G se subió, y en el clon de cualquiera que lo haya traído.

### Paso 5. Si te pasa: hice push de un secreto

El orden importa:

1. **Cambiar la clave, ya.** En el servicio al que da acceso: la base de datos, el proveedor de los tokens. Es lo único que protege, porque hay que dar por hecho que alguien la vio. Con la clave cambiada, la vieja ya no sirve, y según la documentación de GitHub en general ya no hace falta reescribir la historia.
2. **Dejar de rastrear el archivo,** como en el paso 3, con su regla en `.gitignore`.
3. **Limpiar la historia solo si hace falta,** cuando lo que se filtró no se puede cambiar, como datos personales. Se hace con `git filter-repo`, una herramienta aparte que no viene con Git, en un clon nuevo, y después se publica la historia limpia con un push forzado de todas las ramas. Todos los hashes desde el commit del secreto cambian, así que el equipo tiene que coordinarse: cada uno tira su clon y vuelve a clonar, porque un `git pull` y un `git push` desde una copia vieja lo vuelven a subir.
4. **Pedir a la plataforma que limpie lo suyo.** Aun así, el commit sigue visible en GitHub para quien sepa su hash, y en los pull requests que lo nombran: lo quita el soporte de GitHub, y solo si cambiar la clave no basta.

```bash sin-ejecutar
# quita .env de toda la historia
git-filter-repo --sensitive-data-removal --invert-paths --path .env
# reemplaza todas las ramas y tags del remoto
git push --force --mirror origin
```

## bad

```bash sin-ejecutar
git rm .env
git commit -m "chore: quitar .env"
git push
```

Borras el archivo y subes el commit, y das el problema por resuelto. La clave sigue en G, a la vista de cualquiera con acceso al repositorio, y sigue funcionando: nadie la cambió. Y `git rm` sin `--cached` borró también tu `.env`.

## good

```bash sin-ejecutar
# 1. cambiar la clave en el servicio al que da acceso (fuera de Git)
# 2. dejar de rastrear el archivo, sin borrarlo
git rm --cached .env
git commit -m "chore: dejar de versionar .env"
git push
```

Primero se cambia la clave: lo que protege es que la vieja ya no sirva. Después se deja de rastrear el archivo y se sube ese commit. La historia solo se limpia si lo filtrado no se puede cambiar, como en el paso 5.

## interview

`.gitignore` solo evita que Git rastree archivos nuevos; si el archivo ya estaba en el repositorio, hago `git rm --cached` y un commit, y el archivo se queda en mi disco. Si se subió un secreto, lo primero es cambiar la clave, porque hay que dar por hecho que alguien la vio: borrarlo en un commit nuevo no basta, sigue en la historia y en cada clon. Con la clave cambiada, en general no hace falta reescribir la historia; si hay que hacerlo, con `git filter-repo`, un push forzado coordinado y que el equipo vuelva a clonar. Para prevenirlo: un `.env.example` versionado, `.env` en `.gitignore` desde el primer commit, un escáner de secretos en un hook y la protección de push de la plataforma.

## myths

- **"Con añadirlo a `.gitignore`, deja de subirse."** Si ya estaba rastreado, no: en el paso 2, `.gitignore` nombra `.env` y Git lo muestra como modificado. Hace falta `git rm --cached` y un commit.
- **"`git rm` lo borra de la historia."** Solo lo quita del commit nuevo en adelante: en el paso 4, `git show` enseña el archivo entero tal como estaba en G.
- **"Si el repositorio es privado, no pasa nada."** Lo tienen todas las personas con acceso, las herramientas conectadas al repositorio y cada clon, también el de un portátil perdido. La clave se cambia igual.

## team

- Prevención, antes de que pase: un `.env.example` versionado, con los nombres de las variables y valores falsos; `.env` en `.gitignore` desde el primer commit; un escáner de secretos en un hook antes del commit (que se explica en el tema siguiente, [[hooks-y-ci]]), como gitleaks; y la protección de push de GitHub, que rechaza un push que trae un secreto antes de que llegue al repositorio.
- Una guía escrita de "secreto filtrado", con los pasos y a quién avisar, para que nadie improvise con prisa.

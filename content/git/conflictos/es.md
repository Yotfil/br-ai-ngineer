---
title: "Conflictos: por qué ocurren, cómo leerlos y cómo reducirlos"
short: Conflictos
summary: "Hay conflicto cuando dos ramas cambian la misma zona desde la base común. Git se detiene, marca el archivo y te deja combinar las dos."
concepts:
  marcadores-de-conflicto:
    name: marcadores de conflicto
    aliases:
      - conflict markers
      - zdiff3
      - diff3
  ours-y-theirs:
    name: ours y theirs
    aliases:
      - ours and theirs
      - --ours
      - --theirs
  conflicto-semantico:
    name: conflicto semántico
    aliases:
      - semantic conflict
  rerere:
    name: rerere
    aliases:
      - reuse recorded resolution
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Durante un `git rebase main`, ¿qué versión da `--ours`?
        options:
          - La de tu commit, el que se está volviendo a aplicar
          - La de `main`, la rama encima de la que aplicas tus commits
          - La de la base común
          - La que tenías sin confirmar en el disco
        answer: 1
        why: "En un rebase, Git se pone en la punta de `main` y aplica encima tus commits: HEAD es `main`, así que `--ours` da su versión, y tu commit es `--theirs`. En un merge es al revés."
  - type: classify
    prompt: ¿Git se detiene con un conflicto o integra sin avisar?
    categories:
      - Git se detiene
      - Git integra sin avisar
    items:
      - text: En `main`, Diego cambia la línea que suma; en `descuento`, tú cambias esa misma línea.
        category: Git se detiene
        why: "Los dos lados cambiaron la misma zona respecto de la base común: Git no sabe cuál quieres y marca el conflicto."
      - text: En `main`, Diego crea un archivo nuevo; en `descuento`, tú cambias `service.py`.
        category: Git integra sin avisar
        why: "Cada lado cambió un archivo distinto, así que no hay nada que decidir: Git toma los dos cambios."
      - text: En una rama, alguien cambia el nombre de `crear_descuento`; en la otra, otro archivo añade una llamada con el nombre viejo.
        category: Git integra sin avisar
        why: "Cada rama tocó líneas distintas, así que Git integra sin conflicto, y el programa falla al ejecutarse: es un conflicto semántico."
      - text: En una rama se borra un archivo; en la otra, se cambia ese mismo archivo.
        category: Git se detiene
        why: "Un lado lo quiere borrar y el otro lo modificó: Git no puede hacer las dos cosas y se detiene para que decidas."
---

## definition

Hay un **conflicto** cuando las dos ramas que integras cambiaron la misma zona de un archivo respecto de su base común, o cuando una borró un archivo que la otra modificó. En ese caso Git se detiene a mitad del merge o del rebase: no adivina qué querías, así que escribe en el archivo las versiones de los dos lados y te deja decidir a ti. Si cada rama cambió una zona distinta, o un archivo distinto, Git integra sin avisar: junta los dos cambios sin preguntar.

## analogy

Dos editores corrigieron la misma frase de un libro, cada uno a su manera (los dos lados). El editor jefe necesita ver la frase original y las dos correcciones (la base común y los dos lados) para escribir la versión final. Ver solo las dos correcciones, sin la original, es adivinar qué quiso cada uno.

## problem

Resolver un conflicto bien es reconstruir lo que quería cada lado, no elegir uno: si tomas uno entero sin leer, borras en silencio el trabajo del otro. Y no todos los choques son conflictos: si una rama cambia el nombre de una función y la otra la llama con el nombre viejo, Git integra sin avisar y el programa falla después.

## code:example

### Paso 1. Por qué ocurre

En los dibujos de este tema, A, B y E son los primeros commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`. Después, Diego hizo F en `main`: cambió la línea que suma para no crear la lista, como en [[generadores]]. Tú, en `descuento`, hiciste C y D, y D cambió esa misma zona para comparar la suma con el mínimo del descuento.

```text grafo
      C---D       descuento
     /
A---B---E---F     main ← HEAD
```

Estás en `main` e integras `descuento`. Antes, `git config` cambia una opción de Git en este repositorio: con `merge.conflictStyle zdiff3`, el archivo en conflicto muestra también la versión de la base común, como verás en el paso 2.

```bash
git config merge.conflictStyle zdiff3   # mostrar también la base común
git merge descuento
```

```text
Auto-merging app/pedidos/service.py
CONFLICT (content): Merge conflict in app/pedidos/service.py
Automatic merge failed; fix conflicts and then commit the result.
```

Git combinó lo que pudo y se detuvo en `app/pedidos/service.py`: D y F cambiaron las mismas líneas desde B, la base común. No crea el merge commit hasta que lo resuelvas.

```bash
git status -s
```

```text
UU app/pedidos/service.py
```

`UU` (de *unmerged*, sin combinar) dice que los dos lados cambiaron el archivo y que el conflicto sigue sin resolver.

### Paso 2. Leer los marcadores

Git escribió las versiones de los dos lados dentro del archivo, separadas por **marcadores de conflicto**. `tail -n 13` muestra las últimas 13 líneas de un archivo, donde está `calcular_total`:

```bash
tail -n 13 app/pedidos/service.py
```

```text
def calcular_total(lineas: list[LineaPedido]) -> int:
<<<<<<< HEAD
    return sum(linea.cantidad * linea.precio_unitario for linea in lineas)
||||||| 328b2d1
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    return sum(subtotales)
=======
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    subtotal = sum(subtotales)
    if subtotal >= MINIMO_PARA_DESCUENTO:
        return diez_por_ciento(subtotal)
    return subtotal
>>>>>>> descuento
```

Hay tres zonas:

- De `<<<<<<< HEAD` a `|||||||`: el lado de la rama en la que estás, `main`, con el cambio de Diego, la suma sin crear la lista.
- De `||||||| 328b2d1` a `=======`: la base común, B, como era la función antes de los dos cambios. Es lo que añade `zdiff3`.
- De `=======` a `>>>>>>> descuento`: el lado de la rama que integras, con tu cambio, el descuento.

Comparando cada lado con la base se ve qué hizo cada uno: Diego cambió las dos líneas por una, y tú guardaste la suma en `subtotal` para compararla con el mínimo. Si prefieres no resolverlo ahora, `git merge --abort` deja todo como antes del merge ([[merge]]).

### Paso 3. Resolver es reconstruir lo que quería cada lado

Ni el lado de Diego ni el tuyo bastan: uno pierde el descuento y el otro vuelve a crear la lista. Abres el archivo, borras los marcadores y dejas `calcular_total` con las dos cosas: la suma sin lista de Diego, guardada en `subtotal`, y tu descuento.

```python
# app/pedidos/service.py (sigue)
def calcular_total(lineas: list[LineaPedido]) -> int:
    subtotal = sum(linea.cantidad * linea.precio_unitario for linea in lineas)
    if subtotal >= MINIMO_PARA_DESCUENTO:
        return diez_por_ciento(subtotal)
    return subtotal
```

Es el `calcular_total` que publica [[proyecto-total-del-pedido]], sin el decorador. `git add` le dice a Git que el conflicto de ese archivo está resuelto, y `git commit --no-edit` crea el merge commit con el mensaje que Git propone:

```bash
git add app/pedidos/service.py
git commit --no-edit
```

```text
[main adb4c21] Merge branch 'descuento'
```

```text grafo
      C-------D     descuento
     /         \
A---B---E---F---M   main ← HEAD
```

### Paso 4. Quedarte con un lado entero, y cuál es cada lado

Este paso parte de una copia del repositorio en la que el mismo merge acaba de detenerse con el mismo conflicto. `git checkout --ours` deja el archivo entero como en la rama en la que estás, y `--theirs`, como en la que integras. Juntos se llaman *ours* y *theirs* (el nuestro y el suyo).

```bash
git checkout --ours app/pedidos/service.py   # el archivo entero, como en main
```

```text
Updated 1 path from the index
```

El archivo queda como en `main`, con la suma de Diego y sin tu descuento, sin ningún aviso. Quedarte con un lado entero solo es correcto cuando sabes que el otro no tiene que entrar; si no, borras su trabajo.

Ojo: en un rebase, los lados se invierten. En otra copia del repositorio, estás en `descuento` y haces `git rebase main`, que se detiene en D por el mismo conflicto ([[rebase]]):

```bash
git rebase main
```

```text
Auto-merging app/pedidos/service.py
CONFLICT (content): Merge conflict in app/pedidos/service.py
error: could not apply f671a8a... feat(pedidos): descuento desde 100000
hint: Resolve all conflicts manually, mark them as resolved with
hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
hint: You can instead skip this commit: run "git rebase --skip".
hint: To abort and get back to the state before "git rebase", run "git rebase --abort".
hint: Disable this message with "git config set advice.mergeConflict false"
Could not apply f671a8a... # feat(pedidos): descuento desde 100000
```

```bash
tail -n 13 app/pedidos/service.py
```

```text
def calcular_total(lineas: list[LineaPedido]) -> int:
<<<<<<< HEAD
    return sum(linea.cantidad * linea.precio_unitario for linea in lineas)
||||||| parent of f671a8a (feat(pedidos): descuento desde 100000)
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    return sum(subtotales)
=======
    subtotales = [linea.cantidad * linea.precio_unitario for linea in lineas]
    subtotal = sum(subtotales)
    if subtotal >= MINIMO_PARA_DESCUENTO:
        return diez_por_ciento(subtotal)
    return subtotal
>>>>>>> f671a8a (feat(pedidos): descuento desde 100000)
```

Ahora la zona de `HEAD` es la de `main`, y tu commit, D, es el otro lado: en un rebase, Git se pone en la punta de `main` y aplica tus commits encima. Por eso, durante un rebase, `--ours` da la versión de `main` y `--theirs`, la de tu commit.

### Paso 5. Los conflictos que Git no ve

Git solo compara líneas. Si Diego cambiara el nombre de `crear_descuento` en una rama y tú añadieras en otro archivo, en otra rama, una llamada con el nombre viejo, cada rama habría tocado líneas distintas: Git integraría sin ningún conflicto, y el programa fallaría al ejecutarse, porque llama a una función que ya no existe. Es un **conflicto semántico**: el código se contradice aunque las líneas no choquen. Solo lo atrapan las pruebas, ejecutadas sobre el resultado del merge ([[pytest]]).

## bad

Este ejemplo parte del merge detenido del paso 1.

```bash
git checkout --theirs .   # el lado de descuento, en todos los archivos, sin leer
```

```text
Updated 1 path from the index
```

```bash
git add .
git commit --no-edit
```

```text
[main 8d7ae37] Merge branch 'descuento'
```

Tomas en bloque el lado de `descuento` sin leer: Git cierra el merge sin quejarse, y la suma sin lista de Diego desaparece en silencio de `calcular_total`.

## good

Este ejemplo parte del merge detenido del paso 1, y ya combinaste a mano los dos lados, como en el paso 3.

```bash sin-ejecutar
uv run pytest   # las pruebas, sobre el código combinado
```

```bash
git add app/pedidos/service.py
git commit --no-edit
```

```text
[main fee18c4] Merge branch 'descuento'
```

Leíste las tres zonas con la base a la vista, combinaste lo que quería cada lado y ejecutaste las pruebas antes de cerrar el merge: un archivo sin marcadores no garantiza un programa que funcione.

## interview

Un conflicto aparece cuando las dos ramas cambiaron la misma zona respecto de la base común, o una borró un archivo que la otra modificó: Git no sabe cuál es la intención correcta y me pide decidir. Con `zdiff3`, entre `<<<<<<< HEAD` y `|||||||` está el lado de la rama en la que estoy, después la base y, tras `=======`, lo que llega de la otra rama. Combino lo que quería cada lado, quito los marcadores, ejecuto las pruebas y hago `git add` y el commit. En un rebase, ours y theirs se invierten. Y cuidado con los conflictos semánticos: integran sin aviso y solo los atrapan las pruebas.

## myths

- **"Un conflicto quiere decir que alguien hizo algo mal."** Es lo normal cuando dos personas trabajan en la misma zona, como Diego y tú en el paso 1. Lo que no es normal son ramas que viven semanas sin integrarse.
- **"Si no hubo conflicto, el merge está bien."** Puede haber un conflicto semántico (el paso 5): Git integra sin aviso y el programa falla. Por eso las pruebas se ejecutan sobre el resultado del merge.
- **"`--ours` siempre es mi código."** Es la rama en la que estás. En un rebase estás en la punta de `main`, así que `--ours` es `main`, y tu commit es `--theirs` (el paso 4).

## team

- Reducir los conflictos: cambios pequeños que se integran a menudo, traer `main` a tu rama cada día, los cambios de formato de todo el código en un commit aparte y acordado, y evitar los archivos que todos editan.
- Poner `zdiff3` y `rerere` en la guía de puesta en marcha del equipo. `rerere` (de *reuse recorded resolution*, reutilizar la resolución grabada) recuerda cómo resolviste un conflicto y lo vuelve a aplicar solo si se repite; se activa con la opción `rerere.enabled`.
- Quien pide integrar su rama resuelve los conflictos en ella, antes de integrar: es quien sabe qué quería su cambio.
- En GitHub, un archivo `CODEOWNERS` dice quién se encarga de cada zona del código, y GitHub le pide revisar los cambios que la tocan: así un conflicto en una zona delicada lo revisa quien la conoce.

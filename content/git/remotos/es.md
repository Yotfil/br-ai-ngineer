---
title: "Remotos: fetch, pull, push y force"
short: Remotos
summary: "Un remoto es otro repositorio con nombre. fetch trae lo nuevo sin tocar tus ramas, pull además lo integra, y push sube lo tuyo."
concepts:
  remoto:
    name: remoto
    aliases:
      - remote
      - git remote
      - upstream
      - fork
  fetch:
    name: git fetch
    aliases: []
  pull:
    name: git pull
    aliases:
      - pull --rebase
  rama-de-seguimiento:
    name: rama de seguimiento remoto
    aliases:
      - remote-tracking branch
      - origin/main
      - tracking
      - ahead
      - behind
  force-with-lease:
    name: push --force-with-lease
    aliases:
      - force push
      - push --force
      - --force-if-includes
exercises:
  - type: choice
    prompt: Pregunta rápida
    items:
      - q: Quieres ver qué subieron tus compañeros a `main` sin tocar tu rama. ¿Qué haces?
        options:
          - "`git pull`"
          - "`git fetch` y después `git log --oneline main..origin/main`"
          - "`git pull --rebase`"
          - "`git push`"
        answer: 1
        why: "`git fetch` trae lo nuevo y solo mueve `origin/main`, y el rango `main..origin/main` lista lo que llegó y tú no tienes. `git pull`, con o sin `--rebase`, además lo integra en tu rama, y `git push` sube lo tuyo."
      - q: Hiciste un rebase de una rama que ya estaba en el remoto, y `git push` se rechaza. ¿Qué haces?
        options:
          - "`git push --force`"
          - "`git push --force-with-lease`"
          - "`git pull` y después `git push`"
          - Borrar la rama del remoto y volver a subirla
        answer: 1
        why: "`--force-with-lease` sube la rama reescrita solo si el remoto sigue donde lo viste la última vez; si alguien subió algo, se niega. `--force` lo pisaría sin avisar, y un `git pull` juntaría la historia vieja con la nueva."
      - q: "`origin/main` es…"
        options:
          - La rama `main` del remoto, en tiempo real
          - Una copia local de dónde estaba `main` en el remoto en tu último fetch
          - Otro nombre de tu rama `main`
          - La rama del repositorio original, cuando trabajas con un fork
        answer: 1
        why: "Es una rama de seguimiento remoto: Git la mueve cuando habla con el remoto (`git fetch`, `git pull`, `git push`), así que puede estar atrasada. Para preguntarle al remoto cómo está ahora, `git ls-remote`."
---

## definition

Un **remoto** (*remote*) es otro repositorio, con un nombre, con el que el tuyo intercambia commits; el principal se llama `origin` por convención. `git fetch` trae de él lo nuevo y actualiza las **ramas de seguimiento remoto**, como `origin/main`, que son tu copia de dónde estaban sus ramas, sin tocar las tuyas. `git pull` es un `git fetch` más integrar lo que llegó en tu rama, y `git push` sube tus commits.

## analogy

`git fetch` es recoger las cartas del buzón y dejarlas sin abrir en la mesa (los commits nuevos llegan, y tus ramas no cambian). `git pull` es recogerlas y archivarlas de una vez en tu carpeta (los integra en tu rama). `origin/main` es una foto del buzón la última vez que fuiste: no es el buzón en vivo.

## problem

Trabajar en equipo es intercambiar commits con un repositorio compartido, y casi todos los sustos vienen de confundir lo que tienes con lo que hay allí. `origin/main` puede estar atrasada; `git pull` integra sin preguntarte; y un push forzado reemplaza la rama del remoto por la tuya, aunque alguien haya subido algo que no viste. Saber qué hace cada comando, y traer y mirar antes de integrar o de forzar, evita perder el trabajo de otro.

## code:example

### Paso 1. Un remoto es otro repositorio con nombre

En los dibujos de este tema, A, B y E son los commits de `main`: la estructura inicial, `calcular_total` y el decorador `registrar`. C y D, los que añaden el descuento de los pedidos grandes, están en `descuento`, que solo existe en tu repositorio.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
              origin/main
```

Tu repositorio tiene un remoto, `origin`, y `git remote -v` dice dónde está:

```bash
git remote -v
```

```text
origin	../tienda-api.git (fetch)
origin	../tienda-api.git (push)
```

Aquí el remoto es una carpeta de tu máquina, `../tienda-api.git`, al lado de la tuya; en un equipo sería una dirección de GitHub, y los comandos son los mismos. Las dos líneas dicen que de ahí traes (*fetch*) y ahí subes (*push*). Diego trabaja en otra copia del mismo remoto: lo que él hace entre un paso y otro te lo cuenta una frase, como en el trabajo, donde no ves su máquina, solo lo que sube.

`origin/main` es una **rama de seguimiento remoto**: tu copia de dónde estaba `main` en el remoto la última vez que hablaste con él. `git branch -vv` dice a cuál sigue cada rama tuya:

```bash
git branch -vv
```

```text
  descuento f671a8a feat(pedidos): descuento desde 100000
* main      f2e6e9b [origin/main] feat(core): decorador registrar
```

`main` sigue a `origin/main`, entre corchetes: es su rama *upstream*, la del remoto con la que se compara y de la que trae `git pull`. `descuento` no sigue a ninguna, porque nunca la subiste. "Upstream" también es, por convención, el nombre que se le da al repositorio original cuando trabajas en tu propia copia de él en GitHub, un *fork*; la tienda no trabaja con forks.

### Paso 2. git push, y por qué a veces se rechaza

Hiciste un commit en `main`, G: le pusiste a `calcular_total` el decorador `registrar`, como en [[tres-areas]]. Todavía no lo subiste:

```text grafo
      C---D   descuento
     /
A---B---E     origin/main
         \
          G   main ← HEAD
```

Mientras tanto, Diego subió desde su copia un commit, F, que cambia `calcular_total` para que sume sin crear la lista. Tú no lo tienes, y al subir G:

```bash
git push
```

```text
To ../tienda-api.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to '../tienda-api.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

Git se niega (`rejected`): el remoto tiene un commit que tú no tienes (`fetch first`), y aceptar G dejaría F fuera de `main`. Las sugerencias (`hint:`) dicen qué hacer: traer lo del remoto e integrarlo antes de volver a subir.

### Paso 3. git fetch trae lo nuevo sin tocar tus ramas

```bash
git fetch
```

```text
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (5/5), done.
remote: Total 5 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
Unpacking objects: 100% (5/5), 454 bytes | 227.00 KiB/s, done.
From ../tienda-api
   f2e6e9b..f386dee  main       -> origin/main
```

Las primeras líneas cuentan los objetos que llegaron (la velocidad de `Unpacking objects` cambia en cada ejecución); la última, que `origin/main` avanzó de E a F. Tu `main` no se movió:

```text grafo
      C---D     descuento
     /
A---B---E---F   origin/main
         \
          G     main ← HEAD
```

`git status -sb` compara tu rama con la que sigue:

```bash
git status -sb
```

```text
## main...origin/main [ahead 1, behind 1]
```

`ahead 1`: tienes un commit que el remoto no tiene, G. `behind 1`: el remoto tiene uno que tú no, F. Para ver cuáles llegaron, `git log --oneline main..origin/main` lista los commits de `origin/main` que no están en `main` ([[merge]]):

```bash
git log --oneline main..origin/main
```

```text
f386dee (origin/main, origin/HEAD) refactor(pedidos): sumar sin crear la lista
```

`origin/HEAD` dice cuál es la rama principal del remoto, y lo creó este `git fetch`, porque tu repositorio aún no lo tenía.

### Paso 4. git pull: traer e integrar

`git pull` hace un `git fetch` y después integra en tu rama lo que llegó. Con las dos ramas separadas, no elige por ti cómo:

```bash
git pull
```

```text
hint: You have divergent branches and need to specify how to reconcile them.
hint: You can do so by running one of the following commands sometime before
hint: your next pull:
hint:
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
hint:
hint: You can replace "git config" with "git config --global" to set a default
hint: preference for all repositories. You can also pass --rebase, --no-rebase,
hint: or --ff-only on the command line to override the configured default per
hint: invocation.
fatal: Need to specify how to reconcile divergent branches.
```

Las sugerencias dan las tres formas, con su configuración: `pull.rebase false` integra con un merge, `pull.rebase true` con un rebase, y `pull.ff only` solo acepta un fast-forward y se niega en este caso. Un merge aquí crearía un merge commit que solo dice que trajiste lo del remoto, y por eso se suele elegir el rebase, que pone tu commit encima de lo que llegó ([[rebase]]). Lo pides con `git pull --rebase`:

```bash
git pull --rebase
```

```text
Successfully rebased and updated refs/heads/main.
```

```text grafo
      C---D         descuento
     /
A---B---E---F       origin/main
             \
              G'    main ← HEAD
```

G' es la copia de G encima de F, con otro hash. Ahora `main` contiene todo lo del remoto, y el push entra:

```bash
git push
```

```text
Enumerating objects: 9, done.
Counting objects: 100% (9/9), done.
Delta compression using up to 14 threads
Compressing objects: 100% (5/5), done.
Writing objects: 100% (5/5), 511 bytes | 511.00 KiB/s, done.
Total 5 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
   f386dee..ad24b07  main -> main
```

Las primeras líneas son el trabajo de empaquetar y enviar los objetos: el número de hilos (*threads*) de `Delta compression` y la velocidad de `Writing objects` dependen de tu máquina y cambian en cada push. La última dice que `main` del remoto pasó de F a G'.

```text grafo
      C---D           descuento
     /
A---B---E---F---G'    main ← HEAD
                      origin/main
```

Para subir una rama por primera vez, `-u` la enlaza además con la del remoto, para que después `git push` y `git pull` sepan adónde ir:

```bash
git push -u origin descuento
```

```text
Enumerating objects: 14, done.
Counting objects: 100% (14/14), done.
Delta compression using up to 14 threads
Compressing objects: 100% (10/10), done.
Writing objects: 100% (10/10), 1.15 KiB | 1.15 MiB/s, done.
Total 10 (delta 1), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 * [new branch]      descuento -> descuento
branch 'descuento' set up to track 'origin/descuento'.
```

### Paso 5. Forzar con red: --force-with-lease

Cambias a `descuento`, que ya sigue a `origin/descuento`:

```bash
git switch descuento
```

```text
Switched to branch 'descuento'
Your branch is up to date with 'origin/descuento'.
```

Y le cambias el mensaje a D con `--amend`, como en [[reescribir-historia]]:

```bash
git commit --amend -m "feat(pedidos): descuento para pedidos grandes"
```

```text
[descuento d814684] feat(pedidos): descuento para pedidos grandes
 Date: Sun Oct 4 10:00:00 2026 +0000
 1 file changed, 7 insertions(+), 1 deletion(-)
```

D ya estaba en el remoto, y D' no viene después de él: es otro commit en su lugar. Por eso un push normal se rechaza:

```bash
git push
```

```text
To ../tienda-api.git
 ! [rejected]        descuento -> descuento (non-fast-forward)
error: failed to push some refs to '../tienda-api.git'
hint: Updates were rejected because the tip of your current branch is behind
hint: its remote counterpart. If you want to integrate the remote changes,
hint: use 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

`non-fast-forward` quiere decir que tu rama no contiene lo que hay en el remoto. `git push --force` la subiría igual y reemplazaría la del remoto, con lo que hubiera. `git push --force-with-lease` solo fuerza si la rama del remoto sigue donde la viste la última vez, es decir, en `origin/descuento`. Mientras tanto, Diego trajo `descuento` y subió encima un commit, H, que suma sin crear la lista:

```bash
git push --force-with-lease
```

```text
To ../tienda-api.git
 ! [rejected]        descuento -> descuento (stale info)
error: failed to push some refs to '../tienda-api.git'
```

`stale info`: lo que sabes del remoto está viejo, porque `descuento` ya no está allí donde la dejaste. Git se niega, y H sigue en el remoto. Con `--force`, H habría desaparecido sin aviso. Lo que toca es traerlo con `git fetch`, mirar qué llegó e integrarlo antes de volver a subir.

### Paso 6. Si te pasa: un push forzado borró commits de un compañero

El remoto no guarda los commits que un push forzado deja fuera, y el reflog es de cada copia ([[reflog]]): el rescate depende de alguien que todavía los tenga en la suya. Si Diego hubiera perdido H por un `--force` tuyo, en su copia H sigue en su rama `descuento`. Desde ahí lo vuelve a subir:

```bash sin-ejecutar
# en la copia de Diego, que todavía tiene H en su rama descuento
git fetch origin
git push --force-with-lease origin descuento
```

El `git fetch` pone su `origin/descuento` donde quedó tu push forzado, y el push con `--force-with-lease` vuelve a dejar en el remoto su `descuento`, con H, si nadie subió nada más entre tanto. Tu D' no se pierde, porque sigue en tu copia: después se integra con calma, sin forzar.

## bad

```bash
git push --force
```

```text
Enumerating objects: 14, done.
Counting objects: 100% (14/14), done.
Delta compression using up to 14 threads
Compressing objects: 100% (10/10), done.
Writing objects: 100% (10/10), 1.16 KiB | 1.16 MiB/s, done.
Total 10 (delta 1), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 + 9c81b70...3867b83 descuento -> descuento (forced update)
```

Reemplazas la rama del remoto por la tuya (`forced update`): H, el commit que Diego subió encima de D, desaparece del remoto sin que nadie lo avise. Si nadie más lo tiene, se pierde.

## good

```bash
git push --force-with-lease --force-if-includes
```

```text
To ../tienda-api.git
 ! [rejected]        descuento -> descuento (stale info)
error: failed to push some refs to '../tienda-api.git'
```

Git se niega, porque el remoto ya no está donde lo viste, y H sigue allí. `--force-if-includes` añade otra comprobación: que lo que hay en `origin/descuento` esté integrado en tu rama. Protege si algo hizo un `git fetch` por su cuenta, como algunos editores, y dejó `origin/descuento` al día sin que lo miraras.

## interview

`git fetch` descarga lo nuevo del remoto y actualiza las ramas de seguimiento, como `origin/main`, sin tocar mi trabajo; `git pull` hace eso y además integra en mi rama, con merge o con rebase según la configuración. Prefiero hacer fetch y mirar qué llegó antes de integrar. `origin/main` no es el remoto en vivo, sino mi copia del último fetch; para preguntarle al servidor uso `git ls-remote`. `origin` es por convención el remoto principal, y `upstream`, en un flujo de forks, el repositorio original; "upstream" también es la rama remota que sigue mi rama. Si tengo que forzar un push después de reescribir, uso `--force-with-lease`, que se niega si alguien subió algo que no vi, y nunca `--force` a secas, que lo pisa.

## myths

- **"`origin/main` es el remoto en vivo."** Es tu copia de dónde estaba `main` la última vez que hablaste con el remoto. En el paso 2 seguía en E aunque Diego ya había subido F: solo avanzó con el `git fetch` del paso 3.
- **"`git pull` siempre es seguro."** Integra en tu rama lo que llegó: con merge crea un merge commit, con rebase copia tus commits locales, y puede haber conflictos. Con las ramas separadas y sin configuración, Git ni siquiera elige (el paso 4). Primero `git fetch`, y mira qué llega.
- **"`git branch -a` muestra las ramas que hay ahora en el servidor."** Muestra tus ramas y tus ramas de seguimiento remoto, que son las del último fetch. Lo que hay ahora en el servidor lo dice `git ls-remote`.

## team

- `main` protegida: sin push forzado y sin push directo. Las ramas protegidas se explican en un tema posterior de la pista ([[rama-protegida]]).
- Nunca `--force` a secas. Un alias del equipo para la forma segura: `git config --global alias.pushf "push --force-with-lease --force-if-includes"`, y `git pushf` en su lugar.
- `fetch.prune true`, para que `git fetch` borre las ramas de seguimiento de ramas que ya no existen en el remoto, y `push.autoSetupRemote true`, para que el primer push de una rama nueva la enlace con la del remoto sin escribir `-u`.

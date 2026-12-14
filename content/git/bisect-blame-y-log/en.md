---
title: "Debugging with Git: bisect, blame and log"
short: Bisect, blame & log
summary: "git log searches the history, git blame says which commit touched each line and git bisect finds by halves the commit that introduced a bug."
concepts:
  bisect:
    name: git bisect
    aliases:
      - bisect
      - búsqueda binaria
      - binary search
      - bisect run
  blame:
    name: git blame
    aliases:
      - blame
  pickaxe:
    name: git log -S
    aliases:
      - pickaxe
      - log -G
      - log -L
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: Something broke between the last version that worked and today, with 300 commits in between. What do you use?
        options:
          - "`git blame`"
          - "`git bisect`"
          - "`git log -S`"
          - "`git log --graph`"
        answer: 1
        why: "`git bisect` searches by halves between a good commit and a bad one: about 9 steps for 300 commits (2 multiplied by itself 9 times is 512), or none by hand with `git bisect run`. `blame` says which commit touched each line, `-S` needs you to know which text to look for, and `--graph` only draws the history."
      - q: You want to know in which commit the function `crear_descuento` first appeared. What do you use?
        options:
          - "`git log -S \"crear_descuento\"`"
          - "`git blame`"
          - "`git log --grep \"crear_descuento\"`"
          - "`git bisect`"
        answer: 0
        why: "`-S` lists the commits that changed how many times that text appears: the oldest one is the one that added it. `blame` only says which commit last touched each line, `--grep` searches the commit messages, and `bisect` needs a good commit and a bad one."
      - q: What does `git log -S "MINIMO_PARA_DESCUENTO"` show?
        options:
          - The commits whose message contains MINIMO_PARA_DESCUENTO
          - The commits that changed how many times MINIMO_PARA_DESCUENTO appears in the files
          - The files that contain MINIMO_PARA_DESCUENTO
          - The branches with MINIMO_PARA_DESCUENTO in their name
        answer: 1
        why: "It's the pickaxe: it searches the changes of each commit, not the messages, and it only counts the ones that add or remove the text. To search the messages there is `--grep`."
      - q: About how many steps does `git bisect` need for 1,000 commits?
        options:
          - "10"
          - "100"
          - "500"
          - "30"
        answer: 0
        why: "Each step cuts in two what is left to look at, and 2 multiplied by itself 10 times is 1,024: with about 10 steps, 1,000 commits are down to one."
---

## definition

Three tools to answer questions about the history:

- **`git log`** searches it: with `-S` and a text, it lists the commits that added or removed that text, called the *pickaxe*.
- **`git blame`** says, for each line of a file, which commit last touched it, who did it and when.
- **`git bisect`** finds the first commit that introduced a bug by splitting the history in half again and again: you tell it whether each commit it shows you is good or bad.

## analogy

`git bisect` is looking up a word in the dictionary by opening it in the middle, and then in the middle of the middle: each time you say "further on" or "further back" (bad commit or good one), you discard half of the pages that were left (of the commits). `git blame` is the "last modified" note in the margin of each line of a contract: it says who changed that line and when, and lets you go read why.

## problem

Without these tools, finding when a bug came in means reading commits one by one. With `git bisect`, the work grows very slowly with the history: each step discards half, so a thousand commits are solved in about 10 steps, and with `git bisect run` without doing anything by hand. How useful it turns out depends on the history. With small commits that work, the commit it finds points to a concrete cause. With a 2,000-line squash, like the one you get from integrating a long branch all at once ([[squash-merge]]), it only says "it was this integration".

## code:example

### Step 1. git log answers questions about history

`main` has more history than in the other topics: the discount for large orders already came in with a squash, and after that there are five small commits. One of them has a bug: an order of 63000 pesos, like the one with the coffee and the mug ([[proyecto-total-del-pedido]]), already gets the discount. `git log --oneline --graph` shows all of it, from newest to oldest:

```bash
git log --oneline --graph
```

```text
* e613655 (HEAD -> main) docs(core): comentar registrar
* c18d820 chore: ignorar __pycache__
* d7b95f9 docs(pedidos): comentar el descuento
* a0d4eb2 feat(pedidos): registrar cada cálculo del total
* dd19c8d refactor(pedidos): el descuento sin crear la lista
* 6241fb5 feat(pedidos): descuento para pedidos grandes
* f2e6e9b feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

The discount is in `app/pedidos/service.py`: an order of `MINIMO_PARA_DESCUENTO` pesos or more pays 10 % less. `git log -S` with a text lists the commits that changed how many times it appears in the files, that is, the ones that added it or removed it:

```bash
git log -S "MINIMO_PARA_DESCUENTO" --oneline
```

```text
6241fb5 feat(pedidos): descuento para pedidos grandes
```

Only the commit that created it shows up. If a commit changes the value and not the name, `MINIMO_PARA_DESCUENTO` still appears the same number of times, and `-S` doesn't find it. That's what `-G` is for: it searches for the text in the lines that each commit added or removed. There are two more worth knowing: `--grep` searches the commit messages, not their content; and `-L` follows the history of a section of a file or of a function, like `git log -L :calcular_total:app/pedidos/service.py`.

### Step 2. git blame tells you which commit touched each line

You want to know since when `calcular_total` has had the `registrar` decorator. `git blame` writes in front of each line the commit that last touched it, its author and its date; `-L` picks a section, here lines 12 and 13, and `--date=short` shortens the date:

```bash
git blame -L 12,13 --date=short app/pedidos/service.py
```

```text
a0d4eb2d (Carla 2026-10-07 12) @registrar
328b2d19 (Carla 2026-10-02 13) def calcular_total(lineas: list[LineaPedido]) -> int:
```

The decorator line is from `a0d4eb2`, and the `def` line is still the one from the commit that created `calcular_total`, `328b2d1`. With the hash, `git show a0d4eb2` shows that whole commit: its message and what it changed. That's what `blame` is for: to find context, the commit and its message explain why a line exists, not to look for someone to blame. Two options help it not stop at changes that don't matter: `-w` doesn't count whitespace changes, and `-C` recognizes lines that were moved or copied from another file in the same commit.

### Step 3. git bisect searches by halves

You know the discount worked when it came in, in `6241fb5`, and that today it fails. `git bisect start` begins the search:

```bash
git bisect start
```

```text
status: waiting for both good and bad commits
```

`git bisect bad` marks the commit you're on, the last one on `main`, as bad:

```bash
git bisect bad
```

```text
status: waiting for good commit(s), bad commit known
```

And `git bisect good` with the hash of the commit that worked marks it as good:

```bash
git bisect good 6241fb5
```

```text
Bisecting: 2 revisions left to test after this (roughly 1 step)
[a0d4eb2da494375dce10a5c0f6c8f348763d48f0] feat(pedidos): registrar cada cálculo del total
```

Between the good one and the bad one there are four commits. Git leaves you on one in the middle, `a0d4eb2`, as a detached HEAD ([[detached-head]]), and says how many will be left to test after this one. Your directory now has the code of that commit, and it's up to you to say whether it's good or bad.

### Step 4. Marking each commit until you reach the first bad one

Here it's enough to look at the value of the minimum. `grep -o` prints only the part of the line that matches:

```bash
grep -o "MINIMO_PARA_DESCUENTO = [0-9]*" app/pedidos/service.py
```

```text
MINIMO_PARA_DESCUENTO = 100000
```

100000 is the right value, so this commit is good:

```bash
git bisect good
```

```text
Bisecting: 0 revisions left to test after this (roughly 1 step)
[c18d820969808c0557862f094a05c4a6be32e028] chore: ignorar __pycache__
```

Git discarded half of what was left and takes you to another commit. You look again:

```bash
grep -o "MINIMO_PARA_DESCUENTO = [0-9]*" app/pedidos/service.py
```

```text
MINIMO_PARA_DESCUENTO = 10000
```

Here the minimum is already 10000, one zero short: it's bad.

```bash
git bisect bad
```

```text
Bisecting: 0 revisions left to test after this (roughly 0 steps)
[d7b95f955775c0a144713129683a19016874e8a0] docs(pedidos): comentar el descuento
```

```bash
grep -o "MINIMO_PARA_DESCUENTO = [0-9]*" app/pedidos/service.py
```

```text
MINIMO_PARA_DESCUENTO = 10000
```

It's also bad, and it's the last one left:

```bash
git bisect bad
```

```text
d7b95f955775c0a144713129683a19016874e8a0 is the first bad commit
commit d7b95f955775c0a144713129683a19016874e8a0 (HEAD)
Author: Carla <carla@example.com>
Date:   Thu Oct 8 04:00:00 2026 +0000

    docs(pedidos): comentar el descuento

 app/pedidos/service.py | 6 +++---
 1 file changed, 3 insertions(+), 3 deletions(-)
```

`is the first bad commit`: the bug came in with `docs(pedidos): comentar el descuento`. When the comments for the discount were added, the value lost a zero. It changed three lines of `service.py`, as the last two lines of the output say, and `git show` with that hash shows them. `git bisect reset` ends the search and takes you back to the branch you were on:

```bash
git bisect reset
```

```text
Previous HEAD position was d7b95f9 docs(pedidos): comentar el descuento
Switched to branch 'main'
```

### Step 5. git bisect run does it on its own

If a command can say whether a commit is good, `git bisect run` runs it on each commit and marks for you: if the command exits with 0, the commit is good, and if it exits with a number from 1 to 127 (except 125, which means "can't be tested"), it's bad. `grep -q` prints nothing and exits with 0 if it finds the text, and with 1 if it doesn't. `git bisect start` accepts the bad commit and the good one, in that order:

```bash
git bisect start HEAD 6241fb5
```

```text
Bisecting: 2 revisions left to test after this (roughly 1 step)
[a0d4eb2da494375dce10a5c0f6c8f348763d48f0] feat(pedidos): registrar cada cálculo del total
```

```bash
git bisect run grep -q "MINIMO_PARA_DESCUENTO = 100000" app/pedidos/service.py
```

```text
running 'grep' '-q' 'MINIMO_PARA_DESCUENTO = 100000' 'app/pedidos/service.py'
Bisecting: 0 revisions left to test after this (roughly 1 step)
[c18d820969808c0557862f094a05c4a6be32e028] chore: ignorar __pycache__
running 'grep' '-q' 'MINIMO_PARA_DESCUENTO = 100000' 'app/pedidos/service.py'
Bisecting: 0 revisions left to test after this (roughly 0 steps)
[d7b95f955775c0a144713129683a19016874e8a0] docs(pedidos): comentar el descuento
running 'grep' '-q' 'MINIMO_PARA_DESCUENTO = 100000' 'app/pedidos/service.py'
d7b95f955775c0a144713129683a19016874e8a0 is the first bad commit
commit d7b95f955775c0a144713129683a19016874e8a0
Author: Carla <carla@example.com>
Date:   Thu Oct 8 04:00:00 2026 +0000

    docs(pedidos): comentar el descuento
[...]
```

It reaches the same commit without you marking anything. The output goes on with the files it changed and ends with `bisect found first bad commit`. In a project, the command is usually the tests: in the store, `uv run pytest` ([[pytest-y-testclient]]). When it finishes, `git bisect reset`, as in step 4.

## interview

If I know a version worked and the current one doesn't, I use `git bisect`: I mark a good commit and a bad one, and Git searches by halves, so a thousand commits are solved in about 10 steps; with `git bisect run` and a test I automate it. To understand why a line exists I use `git blame`, with `-w` and `-C` if needed, and then I read the commit and its message: it's context, not a culprit. To know when a text appeared or disappeared I use `git log -S`; `-G` if what changed is the line where it is, `--grep` for the messages and `-L` to follow the history of a function.

## myths

- **"`git blame` is for finding who's to blame."** It's for finding context: the commit, its message and its review explain why that line exists, and what whoever uses it is after is understanding the change.
- **"`git bisect` only works if I know roughly where the bug is."** It only needs a good commit and a bad one; the search by halves does the rest, even if there are hundreds of commits between them.
- **"`git log -S` searches the messages."** It searches the changes of each commit: in step 1, `-S "MINIMO_PARA_DESCUENTO"` found the commit that created the constant, whose message doesn't name it. For the messages there is `--grep`.

## team

- Small commits that work and pass the tests: it's what makes `git bisect` useful, because the commit it finds points to a concrete cause.
- A file with the hashes of the commits that only change the format of many files at once (for example, when running a formatter over the whole project), so that `git blame` skips them: `--ignore-revs-file` with that file, or the `blame.ignoreRevsFile` setting so that it always applies.

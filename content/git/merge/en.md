---
title: "Merge: fast-forward and three-way merge"
short: Merge
summary: "git merge brings in another branch: if they never split, it only moves the branch; if they did, it makes a merge commit with two parents."
concepts:
  fast-forward:
    name: fast-forward
    aliases:
      - avance rápido
      - --ff-only
      - --no-ff
  merge-commit:
    name: merge commit
    aliases:
      - commit de merge
      - merge de tres vías
      - three-way merge
  merge-base:
    name: merge base
    aliases:
      - base común
      - merge-base
      - ancestro común
      - common ancestor
exercises:
  - type: choice
    prompt: What does the graph look like?
    items:
      - q: You're on `main` and run `git merge --no-edit descuento`. What does `main` look like?
        code: |2
                C---D   descuento
               /
          A---B---E     main ← HEAD
        lang: text
        options:
          - A---B---E---M, and M has two parents, E and D
          - A---B---C---D, with main and descuento at D
          - A---B---E, because Git refuses to merge branches that have split
          - A---B---E---M, and M has a single parent, E
        answer: 0
        why: "The branches split at B: `main` has E and `descuento` has C and D, so it can't be a fast-forward. Git combines the two tips using the merge base and creates M, a merge commit with two parents. It would only refuse with `--ff-only`."
      - q: You're on `main` and run `git merge descuento`. What does it look like?
        code: |
          A---B         main ← HEAD
               \
                C---D   descuento
        lang: text
        options:
          - A new merge commit, M, with two parents, B and D
          - A---B---C---D, with main and descuento at D
          - Git refuses, because the branches split
          - Nothing changes, because main already has those commits
        answer: 1
        why: "`main` hasn't moved since B, so it's an ancestor of `descuento`: there's nothing to combine. Git does a fast-forward and only moves `main` to D, without creating any commit. With `--no-ff` it would have created a merge commit."
  - type: choice
    prompt: Quick question
    items:
      - q: A fast-forward happens when…
        options:
          - The two branches have no conflicts
          - The branch you're on is an ancestor of the one you're merging
          - You use --no-ff
          - The other branch has a single commit
        answer: 1
        why: "If your branch is an ancestor of the other one, they didn't split: it's enough to move your branch to the tip of the other. Having no conflicts isn't enough, and `--no-ff` does exactly the opposite: it creates the merge commit even when it could be a fast-forward."
---

## definition

`git merge` brings the commits of another branch into the branch you're on. If your branch hasn't moved since the other one split off, Git only moves it to the tip of the other (its last commit): that's a **fast-forward**, and it creates no commit. If both moved on separately, it does a **three-way merge**: it compares the **merge base** (the last commit the two have in common) with the two tips, combines the changes and creates a **merge commit**, a commit with two parents (the two commits it comes from).

## analogy

If your teammate only added pages at the end of the notebook and you touched nothing, it's enough to move the bookmark to the last page (the fast-forward). If both of you wrote in different copies starting from page 10, someone sits down with the original page 10 and the two versions (the merge base and the two tips), combines them and leaves a note: "these two copies were joined here" (the merge commit).

## problem

The three-way merge is what lets Git know who changed what: if a line changed on only one side compared to the merge base, that side wins without asking, and Git only stops if both changed the same area. Besides, the merge doesn't change any commit that already existed: it's safe on the branches the team shares, and its cost is a history with more forks.

## code:example

### Step 1. Two branches that split

A branch is a name that points to a commit and moves forward on its own with each commit you make on it; HEAD marks the branch you're on ([[ramas-y-head]]). In the drawing, each letter is a commit, from the oldest, on the left, to the newest. `main` has A, B and E: the initial structure, `calcular_total` and the `registrar` decorator, which Diego made. `descuento` split off from B and has C and D, the two commits that add the discount for large orders.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

`git log --oneline --graph --all` shows the same thing from Git: one commit per line, from the newest, at the top, to the oldest, with its hash ([[hash-de-git]]: its identifier, abbreviated here to seven characters) and its message; in parentheses, the branches that point to it.

```bash
git log --oneline --graph --all
```

```text
* f2e6e9b (HEAD -> main) feat(core): decorador registrar
| * f671a8a (descuento) feat(pedidos): descuento desde 100000
| * c43326f feat(pedidos): crear_descuento
|/
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

The two branches share A and B, and then they split. B is their merge base: the last commit the two have in common. `git merge-base` finds it and gives its full hash, which starts like the one for B in the output above.

```bash
git merge-base main descuento
```

```text
328b2d19c68bcad553b7ee55c9b7f5d84682e7fe
```

### Step 2. The three-way merge creates a commit with two parents

Since both branches moved on, Git compares three versions: the merge base, B, and the two tips, E and D. What changed on only one side compared to the base goes in without asking: E added `registro.py` and D changed `service.py`. `--no-edit` accepts the message Git proposes for the new commit; without it, Git opens an editor so you can change it.

```bash
git merge --no-edit descuento
```

```text
Merge made by the 'ort' strategy.
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

`ort` is the method Git uses by default to combine two branches. Below it, what changed in `main`: what C and D brought to `service.py`. The new commit, M, is a merge commit: it has two parents (the commits it comes from), E and D.

```text grafo
      C---D       descuento
     /     \
A---B---E---M     main ← HEAD
```

If both sides had changed the same area of a file, Git would have stopped with a **conflict**, so that you decide how to combine them; it's explained, with its example, in a later topic of the track ([[conflictos]]). While a merge is stopped like that, `git merge --abort` cancels it and leaves everything as it was before it started.

### Step 3. M has two parents

Without `--all`, `git log --graph` shows only the history of the branch you're on. There you can see the two lines that join at M:

```bash
git log --oneline --graph
```

```text
*   a1ec846 (HEAD -> main) Merge branch 'descuento'
|\
| * f671a8a (descuento) feat(pedidos): descuento desde 100000
| * c43326f feat(pedidos): crear_descuento
* | f2e6e9b feat(core): decorador registrar
|/
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

M's first parent is E, the commit `main` was on; the second is D, the tip of `descuento`. With `--first-parent`, `git log` follows only the first parent of each merge: it reads `main` as a list of what was merged in, without the commits inside each branch.

```bash
git log --oneline --first-parent
```

```text
a1ec846 (HEAD -> main) Merge branch 'descuento'
f2e6e9b feat(core): decorador registrar
328b2d1 feat(pedidos): calcular el total
bce4b0e chore: estructura inicial de la tienda
```

### Step 4. Fast-forward: if main hasn't moved, Git only moves the branch

Before this step you created a new branch from `main`, `registro-en-total`, made a commit on it, G, which puts the `registrar` decorator on `calcular_total`, and went back to `main`. Since then `main` hasn't moved: it's still at M, and M is an **ancestor** of G, because you get to M by following G's parents.

```text grafo
      C---D         descuento
     /     \
A---B---E---M       main ← HEAD
             \
              G     registro-en-total
```

```bash
git merge registro-en-total
```

```text
Updating a1ec846..75389ee
Fast-forward
 app/pedidos/service.py | 2 ++
 1 file changed, 2 insertions(+)
```

Since `main` is an ancestor of the other branch, there's nothing to combine: Git only moves `main` to G, without creating any commit. That's a fast-forward, and the output says so; `Updating` shows from which commit to which one `main` moved.

```text grafo
      C---D         descuento
     /     \
A---B---E---M---G   main ← HEAD
                    registro-en-total
```

### Step 5. Choosing: --no-ff and --ff-only

`--no-ff` creates the merge commit even when a fast-forward would be enough: that way the history records that there was a branch. `--ff-only` does the opposite: it accepts only a fast-forward and, if it isn't possible, it refuses. To see it you need two branches that have split, so this step starts from a copy of the repository as it was at the start of the topic.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

```bash
git merge --ff-only descuento
```

```text
hint: Diverging branches can't be fast-forwarded, you need to either:
hint:
hint: 	git merge --no-ff
hint:
hint: or:
hint:
hint: 	git rebase
hint:
hint: Disable this message with "git config set advice.diverging false"
fatal: Not possible to fast-forward, aborting.
```

Git refuses, on the last line, and changes nothing. Before that it suggests two ways out: a merge with `--no-ff`, or a rebase, another way to integrate that copies your commits on top of the other branch and is explained in a later topic of the track ([[rebase]]). The second-to-last line says how to stop seeing those suggestions.

## bad

```bash
git merge --no-edit descuento   # without looking at what it brings
```

```text
Merge made by the 'ort' strategy.
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

You merge without knowing which commits go in or which files change. If the branch brought something you didn't expect, you find out when it's already in `main`.

## good

```bash
git log --oneline main..descuento   # the commits that are going in
```

```text
f671a8a (descuento) feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

```bash
git diff --stat main...descuento    # what they change since the merge base
```

```text
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

```bash
git merge --no-edit descuento
```

```text
Merge made by the 'ort' strategy.
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

`main..descuento` lists the commits of `descuento` that `main` doesn't have, and `git diff --stat main...descuento` sums up what they change since the merge base (two dots and three dots mean different things: it's explained in a later topic of the track). With that in view, you merge.

## interview

If the branch I'm on is an ancestor of the one I'm merging, Git does a fast-forward: it only moves the branch and creates no commit. If they split, it does a three-way merge: it takes the merge base and the two tips, combines the changes and creates a merge commit with two parents. If both branches changed the same area since the base, there's a conflict and Git stops so I decide. With `--no-ff` I force the merge commit so the branch is on record, and with `--ff-only` I make sure I don't create a merge by accident. The merge doesn't change any commit that already existed, so it's safe on shared branches.

## myths

- **"The merge commit is an empty commit that only joins two branches."** It has its own version of all the files: the one that combines the two sides and, if there was a conflict, how it was resolved. Compared with E, its first parent, M brings everything C and D did.
- **"The merge compares the two tips."** It compares three versions: the merge base and the two tips. Thanks to the base it knows which side changed each line: if it changed on only one, that side wins without asking.
- **"The fast-forward loses commits."** It loses none: in step 4, G is in `main`. What is lost is the record that there was a separate branch, because the history ends up in a single line; `--no-ff` keeps it.

## team

- Decide which method changes use to get into `main` and allow only that one in the repository: a merge commit, like the one in this topic, or one of the other two ways to integrate, squash (all the branch's commits together in one) and rebase (your commits copied on top of the other branch), which are compared in a later topic of the track ([[merge-rebase-squash]]).
- Avoid merge commits that add nothing when you bring a teammate's changes into your branch; how to configure that is explained in a later topic of the track ([[remotos]]).

---
title: "Undoing changes: restore, reset and revert"
short: Undoing changes
summary: "restore discards file changes, reset moves the branch to an earlier commit and revert adds a commit that undoes another, rewriting nothing."
concepts:
  git-restore:
    name: git restore
    aliases:
      - restore --staged
      - git checkout
  git-reset:
    name: git reset
    aliases:
      - --soft
      - --mixed
      - --hard
  git-revert:
    name: git revert
    aliases:
      - revertir
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You need to undo a commit on `main` that the team already has in their copies. What do you do?
        options:
          - "`git reset --hard HEAD~1` and `git push --force`"
          - "`git revert` with that commit's hash"
          - "`git commit --amend`"
          - "`git restore app/pedidos/service.py`"
        answer: 1
        why: "On a shared branch you undo with `revert`: a new commit that does the opposite, rewriting nothing. `reset` and `--amend` change a history that others already have, and `restore` only touches changes that aren't in a commit yet."
      - q: What does `git reset --mixed HEAD~1` do?
        options:
          - It moves the branch and empties the staging area; the disk stays the same
          - It only moves the branch
          - It moves the branch and leaves the staging area and the disk like the previous commit
          - It creates a commit that undoes the last one
        answer: 0
        why: "`--mixed` is the mode of `git reset` with no option: the branch goes back to the previous commit and the staging area ends up like that commit, so the change stays only on disk. Only the branch is `--soft`; the branch, the staging area and the disk is `--hard`; and a new commit is `git revert`."
  - type: choice
    prompt: What does the graph look like?
    items:
      - q: You're on `descuento` and run `git reset --soft HEAD~1`. What does it look like?
        code: |2
                C---D   descuento ← HEAD
               /
          A---B---E     main
        lang: text
        options:
          - A---B---C, and D's changes are in the staging area
          - A---B---C, and D's changes are discarded
          - A---B---C---D---R, with a new commit that undoes D
          - A---B---C---D, with the staging area empty
        answer: 0
        why: "`--soft` only moves the branch: `descuento` goes back to C, and the staging area and the disk stay as they were, so what D changed ends up in the staging area, ready for another commit. `--hard` would discard them, and a new commit that undoes D is what `git revert` does."
      - q: You're on `descuento` and run `git revert --no-edit HEAD`. What does it look like?
        code: |2
                C---D   descuento ← HEAD
               /
          A---B---E     main
        lang: text
        options:
          - A---B---C, and D is no longer on the branch
          - A---B---C---D---R, and R undoes what D did
          - A---B---C---R, and R takes D's place
          - A---B---C---D, with D's changes out of the staging area
        answer: 1
        why: "`revert` doesn't move the branch back: it adds R, a new commit that does the opposite of D. D stays in the history and nothing is rewritten. D leaving the branch is what `git reset` does."
---

## definition

Git has three commands for undoing, and each one works on something different:

- **`git restore`** works on files: it discards a change from the working directory or, with `--staged`, takes it out of the staging area. It doesn't touch the history.
- **`git reset`** moves the branch you're on to another commit, usually an earlier one, and depending on the mode it also leaves the staging area and the disk like that commit. It rewrites the history: the commits it leaves behind are no longer on the branch.
- **`git revert`** creates a new commit that does the opposite of another one. It rewrites nothing: the original commit stays in the history.

## analogy

`restore` is the eraser on what you wrote today on a loose sheet that you haven't copied into the notebook yet (a change that isn't in any commit). `reset` is tearing out the last pages of the notebook (the last commits of the branch): with `--soft` you leave them in order on the table, ready to be glued back (the change stays in the staging area); with no option, scattered on the table (the change stays on disk); with `--hard`, in a trash can that empties itself after a while (the commit is left without a branch, and whatever wasn't in any commit is lost). `revert` is an errata note on the next page: the mistake stays in the notebook, but it's corrected in plain sight of everyone.

## problem

To undo properly you have to answer one question: is the commit already on a branch the team shares? If it is, you undo it with `revert`, because `reset` would remove it from a history that others already have in their copies, which would stop matching yours. If the commit is only on your machine, you can use `reset`, or `git commit --amend`, which replaces the last commit and is explained in a later topic of the track ([[reescribir-historia]]). And it's worth knowing what can't be undone: Git keeps what went through a commit or through the staging area, but a change that was only on disk and that you discard with `restore` or with `reset --hard` is lost.

## code:example

### Step 1. git restore: undoing in a file

You start on the `descuento` branch, and you've already changed `calcular_total` so it sums without creating the list, as in [[generadores]], without making the commit. `git restore --staged` takes out of the staging area what you added with `git add`, and the change stays on disk:

```bash
git add app/pedidos/service.py
git restore --staged app/pedidos/service.py   # takes it out of the staging area; the disk doesn't change
git status -s
```

```text
 M app/pedidos/service.py
```

The `M` is in the right column: the file has a change on disk and nothing in the staging area ([[tres-areas]]).

Without `--staged`, `git restore` discards the change from the disk and leaves the file as it is in the staging area, which is now the same as the last commit. That change wasn't in any commit or in the staging area, so Git didn't keep it anywhere: it can't be recovered.

```bash
git restore app/pedidos/service.py   # discards the change from the disk, without asking
git status
```

```text
On branch descuento
nothing to commit, working tree clean
```

Nothing is left to commit: the file is once again the one from D. Before Git 2.23, both things were done with `git checkout`, which switched branches and also restored files; since that version, `git switch` takes care of branches and `git restore` of files.

### Step 2. git reset --soft: the branch goes back and the change stays in the staging area

In this topic's drawings, A, B and E are the commits on `main`: the initial structure, `calcular_total` and the `registrar` decorator. C and D, the ones that add the discount for large orders, are on `descuento`.

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

`git reset` moves the branch you're on to the commit you give it, and `HEAD~1` is the one before HEAD ([[ramas-y-head]]). With `--soft`, it only moves the branch:

```bash
git reset --soft HEAD~1
git status -s
```

```text
M  app/pedidos/service.py
```

`descuento` now points to C, and what D changed is in the staging area (the `M`, in the left column), ready for another commit. D is no longer on any branch:

```text grafo
      C       descuento ← HEAD
     /
A---B---E     main
```

It's useful, for example, for squashing several commits into one: one `reset --soft` and a single `git commit` with everything.

### Step 3. With no option: the staging area is emptied too

This step starts again from `descuento` at D, like step 2. With no option, `git reset` uses the `--mixed` mode: it moves the branch to the commit and leaves the staging area like that commit, so the change stays only on disk.

```bash
git reset HEAD~1
```

```text
Unstaged changes after reset:
M	app/pedidos/service.py
```

The output says it: `service.py` has unstaged changes, the ones from D. The branch ends up at C, as in step 2:

```text grafo
      C       descuento ← HEAD
     /
A---B---E     main
```

### Step 4. git reset --hard: the disk too

Another copy of `descuento` at D, and once again with `calcular_total` changed without a commit, as at the start of step 1. With `--hard`, `git reset` leaves the disk like the commit too:

```bash
git reset --hard HEAD~1
```

```text
HEAD is now at c43326f feat(pedidos): crear_descuento
```

The output says which commit HEAD ended up on: C.

```text grafo
      C       descuento ← HEAD
     /
A---B---E     main
```

Two different things were lost. D is on no branch, but it's still in the repository:

```bash
git cat-file -t f671a8a   # D, by its hash
```

```text
commit
```

It's an [[commit-huerfano]]: Git keeps it for a while, and it's recovered with the reflog, the record of where HEAD has been, which is explained in the next topic of the track ([[reflog]]). The change to `calcular_total`, on the other hand, wasn't in any commit or in the staging area: `--hard` deleted it from the disk and there's no way to recover it.

In short, what each mode of `git reset` changes:

- `--soft`: only the branch.
- With no option, `--mixed`: the branch and the staging area.
- `--hard`: the branch, the staging area and the disk.

### Step 5. git revert: undoing with a new commit

Another copy of `descuento` at D, with no changes on disk. `git revert` doesn't move the branch back: it creates a new commit, R, that does the opposite of another one. Without `--no-edit` it would open an editor to write the message; with it, it accepts the one Git proposes, as in [[merge]].

```bash
git revert --no-edit HEAD
```

```text
[descuento b7a44d3] Revert "feat(pedidos): descuento desde 100000"
 Date: Sat Oct 10 10:01:00 2026 +0000
 1 file changed, 1 insertion(+), 7 deletions(-)
```

The output gives R's hash, its message, which is `Revert` and that of the commit it undoes, its date and what changed. R removes what D added, and `service.py` goes back to being the one from C. D stays in the history, with R on top:

```text grafo
      C---D---R   descuento ← HEAD
     /
A---B---E         main
```

```bash
git log --oneline -3
```

```text
b7a44d3 (HEAD -> descuento) Revert "feat(pedidos): descuento desde 100000"
f671a8a feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

Since nothing is rewritten, it's the way to undo a commit the team already has: they receive it like any other commit, and their history keeps matching yours.

### Step 6. If it happens to you: I made a commit on the wrong branch

This step starts from a copy of the repository as it was at the start of the topic, on `main`. You put the `registrar` decorator on `calcular_total`, as in [[tres-areas]], and made commit G. You meant to do it on a new branch, and it ended up on `main`:

```text grafo
      C---D   descuento
     /
A---B---E---G main ← HEAD
```

First you give G a branch, so you don't lose it, and then you move `main` back to E with `git reset --keep`:

```bash
git branch feat/registro-en-total   # a new branch, at G
git reset --keep HEAD~1             # main goes back to E
```

`--keep` moves the branch to the commit like `--hard`, but keeps the uncommitted changes and refuses to continue if it would have to overwrite any: that way you lose nothing that isn't in a commit.

```text grafo
      C---D     descuento
     /
A---B---E       main ← HEAD
         \
          G     feat/registro-en-total
```

G is now on its own branch, and `main` is as it was before the mistake. To keep working on it, `git switch feat/registro-en-total`.

### Advanced. Reverting a merge commit

This step starts from a copy in which you merged `descuento` into `main` with a three-way merge: M, which has two parents, E and D ([[merge]]).

```text grafo
      C---D     descuento
     /     \
A---B---E---M   main ← HEAD
```

To undo a merge commit, `git revert` needs to know which of its parents was the main line: `-m 1` says the first one, E. R then removes what the branch brought:

```bash
git revert -m 1 --no-edit HEAD
```

```text
[main 1922832] Revert "Merge branch 'descuento'"
 Date: Sat Oct 10 10:02:00 2026 +0000
 1 file changed, 1 insertion(+), 12 deletions(-)
```

```text grafo
      C---D         descuento
     /     \
A---B---E---M---R   main ← HEAD
```

Reverting a merge tells Git you don't want those changes. If you merge `descuento` again later, C and D don't come in again, because they're already in `main`'s history:

```bash
git merge descuento
```

```text
Already up to date.
```

## bad

```bash
git reset --hard HEAD~1   # on main, you remove E, which the team already has
```

```text
HEAD is now at 328b2d1 feat(pedidos): calcular el total
```

```bash sin-ejecutar
git push --force          # forces the shared repository to lose E
```

You remove from `main` a commit the team already has, and with `git push --force` you force the shared repository to forget it too. Whoever already had E still has it in their copy, which no longer matches the team's. The shared repository and `git push --force` are explained in a later topic of the track ([[remotos]]).

## good

```bash
git revert --no-edit HEAD   # on main, a new commit that undoes E
```

```text
[main 2b2cd03] Revert "feat(core): decorador registrar"
 Date: Sat Oct 10 10:01:00 2026 +0000
 2 files changed, 12 deletions(-)
 delete mode 100644 app/core/__init__.py
 delete mode 100644 app/core/registro.py
```

```bash sin-ejecutar
git push                    # a normal push: the team receives it like any commit
```

A new commit undoes E. A normal `git push` is enough: the team receives R without their history changing, and it's written down what was undone.

## interview

It depends on whether the commit is already on a shared branch. If it is, I use `git revert`, which creates a new commit that undoes the change without rewriting the history. If it's local, I use `git reset`: `--soft` moves only the branch and leaves the change in the staging area; with no option, which is `--mixed`, it also empties the staging area and the change stays on disk; and `--hard` also leaves the disk like the commit, so it's the only mode with which I can lose uncommitted work. The commits it leaves behind aren't deleted: they become orphans and I recover them with the reflog ([[reflog]]). For single files I use `git restore`: it discards a change from the disk or, with `--staged`, takes it out of the staging area.

## myths

- **"`git reset --hard` deletes commits forever."** It leaves them without a branch: in step 4, `git cat-file` still finds D after the reset, and the reflog ([[reflog]]) recovers it for a while. What it does destroy is what wasn't in any commit, like the change to `calcular_total`.
- **"`git revert` deletes the commit."** It adds a commit that undoes it. In step 5, `git log` shows D and, on top of it, R.
- **"`git checkout .` is harmless."** The dot means all the files in the folder, and `git checkout` copies onto them the version from the staging area: it discards without asking all the changes you hadn't added with `git add`, just like `git restore .`.

## team

- `main` protected against force push (`git push --force`): that way, what's already published can only be undone with `revert`. Protected branches are explained in a later topic of the track ([[rama-protegida]]).
- Teach whoever joins the rule: is it already published? `revert`; only on your machine? `reset`.
- Move a branch with `reset --keep` instead of `--hard`: the branch ends up in the same place, but uncommitted changes are kept, and if it would have to overwrite any, it refuses.

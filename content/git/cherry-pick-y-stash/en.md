---
title: "cherry-pick and stash"
summary: "cherry-pick copies a commit's change onto your branch as a new commit. stash saves your uncommitted changes and leaves the directory clean."
concepts:
  cherry-pick:
    name: cherry-pick
    aliases:
      - git cherry-pick
      - backport
  stash:
    name: stash
    aliases:
      - git stash
      - stash pop
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: On the `release/1.0` branch you need only one fix that has already gone into `main`. What do you do?
        options:
          - "`git merge main`"
          - "`git rebase main`"
          - "`git cherry-pick -x` with the fix's hash"
          - "`git switch main`"
        answer: 2
        why: "`cherry-pick` brings only the change from that commit, and `-x` notes in the message which commit it comes from. `git merge main` and `git rebase main` would bring everything that went into `main` onto the version branch, and `git switch main` only changes your branch."
      - q: You're asked for an urgent fix on another branch and you have half-done changes, including a new file. What do you do before switching branches?
        options:
          - "`git stash push -u -m \"wip\"`"
          - "`git stash apply`"
          - "`git stash drop`"
          - "`git cherry-pick -x`"
        answer: 0
        why: "`git stash push` saves your changes and leaves the directory clean; `-u` includes the new file, and `-m` gives it a name. `apply` does the opposite, bringing back a saved stash; `drop` deletes one from the stack; and `cherry-pick` copies a commit, it doesn't save uncommitted changes."
---

## definition

**cherry-pick** copies the change made by a specific commit and applies it on your branch as a new commit, with a different hash: the original stays where it was. **stash** saves your uncommitted changes aside and leaves the working directory as it was in the last commit, so you can do something else and get them back later.

## analogy

cherry-pick is photocopying a recipe from someone else's notebook (a commit on another branch) and pasting it into yours (your branch): it's a copy on another page, with a different number (a different hash), and the original sheet stays in its notebook. stash is putting what's on your desk (your uncommitted changes) into a drawer to deal with an emergency with a clear desk, and taking it out afterwards.

## problem

Both solve interruptions. cherry-pick is for bringing a fix to another branch without bringing anything else: the typical case is the branch of a version that is already published, which should receive only that fix and not the half-built features. Its risk is that the same change ends up twice, with two hashes, and if the branch it came from is integrated later, there can be conflicts or confusion: use it as an exception and with `-x`. stash is for setting a half-done change aside when you have to deal with something else right now. Its risks: it's local, without `-u` it leaves out new files, and forgotten stashes pile up.

## code:example

### Step 1. git stash saves your changes and leaves the directory clean

You're on the `descuento` branch, halfway through a change: `calcular_total` already sums without creating the list, and in a new file, `notas.txt`, you wrote down what you want to test. You're asked to deal with something else and you don't want to make a work-in-progress commit.

```bash
git status -s
```

```text
 M app/pedidos/service.py
?? notas.txt
```

`git stash push` saves those changes and leaves the directory as it was in the last commit. `-u` includes the new files that Git doesn't track yet, like `notas.txt`, and `-m` gives it a name so you can recognize it later:

```bash
git stash push -u -m "suma sin crear la lista, a medias"
```

```text
Saved working directory and index state On descuento: suma sin crear la lista, a medias
```

`git stash list` shows the stack of saved changes. The most recent one is `stash@{0}`, and each one says which branch you created it on:

```bash
git stash list
```

```text
stash@{0}: On descuento: suma sin crear la lista, a medias
```

```bash
git status -s
```

`git status -s` no longer prints anything: the directory is clean, and you can switch branches or do something else.

### Step 2. Getting the changes back: git stash pop

When you come back to your change, `git stash pop` applies the latest stash and deletes it from the stack:

```bash
git stash pop
```

```text
On branch descuento
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   app/pedidos/service.py

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	notas.txt

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (7d984bb4d4340a07b7d7d4b7011cb2e1dc570c98)
```

The output is that of `git status`: the change in `service.py` and `notas.txt` are back. The last line says the stash was deleted from the stack; the stack is now empty, so `git stash list` no longer prints anything:

```bash
git stash list
```

`git stash apply` does the same without deleting it from the stack, and `git stash drop` deletes one without applying it: `pop` is `apply` followed by `drop`.

### Step 3. The risks of stash

- **It's local.** The stack lives only in your repository: `git push` uploads branches, not stashes. If you lose your copy, you lose what you saved there.
- **Without `-u`, new files stay behind.** A plain `git stash` saves the changes to the files Git already tracks, and leaves in the directory the ones it doesn't track yet, like `notas.txt`.
- **If `pop` collides, the stash is not deleted.** When the saved change collides with what is now in the file, Git leaves you the conflict and keeps the stash in the stack: you resolve it and delete it yourself with `git stash drop`.
- **There is one stack for the whole repository.** There isn't one per branch: each entry only remembers which branch you created it on, and you can apply it on another. If the branch has changed so much that the stash no longer fits, `git stash branch` with a name creates a new branch from the commit where you made the stash and applies the changes there.

### Step 4. git cherry-pick copies the change from a commit

You finished the change and committed it on `descuento`: it's G. In the drawings of this topic, A, B and E are the commits of `main`: the initial structure, `calcular_total` and the `registrar` decorator, which Diego made. C and D, the ones that add the discount for large orders, and G, the one you just made, are on `descuento`.

```text grafo
      C---D---G   descuento ← HEAD
     /
A---B---E         main
```

You want the `registrar` decorator from E on `descuento`, without bringing anything else from `main`. `git cherry-pick` applies the change from a commit on your branch, and for that it needs its hash:

```bash
git log --oneline -1 main
```

```text
f2e6e9b (main) feat(core): decorador registrar
```

`-x` adds to the new commit's message a line that says which commit it comes from:

```bash
git cherry-pick -x f2e6e9b
```

```text
[descuento 25b788e] feat(core): decorador registrar
 Author: Diego <diego@example.com>
 Date: Mon Oct 5 10:00:00 2026 +0000
 2 files changed, 12 insertions(+)
 create mode 100644 app/core/__init__.py
 create mode 100644 app/core/registro.py
```

The new commit is E': the same change as E, with the same author and the same date, and a different hash, because its parent is G and not B. E is still on `main`, where it was: cherry-pick copies, it doesn't move.

```text grafo
      C---D---G---E'  descuento ← HEAD
     /
A---B---E             main
```

`git log -1` shows the new commit with the whole message:

```bash
git log -1
```

```text
commit 25b788ef921eb66e4991fdddeda1a0c9c618f600 (HEAD -> descuento)
Author: Diego <diego@example.com>
Date:   Mon Oct 5 10:00:00 2026 +0000

    feat(core): decorador registrar

    (cherry picked from commit f2e6e9b9c27523428699c2b8356e1897f17cbeac)
```

The last line is the one `-x` added, with the full hash of E. If the change collides with what your branch has, cherry-pick stops with a conflict, like a merge ([[conflictos]]): you resolve it, run `git add` and continue with `git cherry-pick --continue`, or go back to how you were with `git cherry-pick --abort`.

### Step 5. If the store maintained an older version: bringing a fix to release/1.0 {fuera}

The store doesn't maintain older versions: it has a single version in production, the one on `main`, and it has no version branches. A team that does maintain them has, for example, a `release/1.0` branch that was born from the published version, and into which only fixes go. It's the use of cherry-pick that people ask about most, the *backport*: the fix goes into `main` first and from there it's copied to the version branch.

```bash sin-ejecutar
git switch release/1.0
git cherry-pick -x <hash>   # the fix's hash, already merged into main
```

A `git merge main` would bring to `release/1.0` everything that went into `main` since that version, including what isn't published yet, and a `git rebase main` would put the version branch on top of all of `main`. cherry-pick brings only the fix, and `-x` leaves written in the version branch which commit of `main` it comes from.

## bad

```bash
git stash
```

```text
Saved working directory and index state WIP on descuento: f671a8a feat(pedidos): descuento desde 100000
```

```bash
git status -s
```

```text
?? notas.txt
```

The stash as a days-long storage room: without a name, Git calls it "WIP on" with the branch and the last commit, so three days from now you won't know what it was. Without `-u`, `notas.txt` stayed out. And since it exists only in your repository, a wrong `git stash drop` or a lost laptop takes it away.

## good

```bash
git switch -c wip/suma-sin-lista
```

```text
Switched to a new branch 'wip/suma-sin-lista'
```

```bash
git add -A
git commit -m "wip: suma sin crear la lista"
```

```text
[wip/suma-sin-lista 40fe974] wip: suma sin crear la lista
 2 files changed, 2 insertions(+), 2 deletions(-)
 create mode 100644 notas.txt
```

```bash sin-ejecutar
git push -u origin wip/suma-sin-lista   # backed up on the remote
```

For something that will last longer than an interruption, a work-in-progress commit on a branch of its own: it has a name, it also saves `notas.txt`, and pushed to the remote it has a backup.

## interview

cherry-pick applies the change from a specific commit as a new commit on my branch; the original stays where it was. I use it mostly to bring a fix from `main` to a version branch, with `-x` to leave written where it comes from. The risk is having the same change with two hashes, which confuses later integrations, so it's the exception. stash saves my uncommitted changes to deal with something else: I use it for short interruptions, with `-u` and a name. The stack is local and a single one for the whole repository; if it's going to last longer, I prefer a work-in-progress commit on a branch.

## myths

- **"cherry-pick moves the commit to my branch."** It copies its change as a new commit, with a different hash: in step 4, E is still on `main` and E' is another commit on `descuento`.
- **"Each branch has its own stashes."** There is one stack for the whole repository; each entry only remembers which branch you created it on ("On descuento") and can be applied on another.
- **"stash also saves my new files."** Without `-u`, no: in `bad`, after `git stash`, `notas.txt` is still in the directory.

## team

- On a team with version branches, the urgent fix goes into `main` first and from there it's taken to the version branch with `git cherry-pick -x`: that way there's no fix in one version that `main` is missing.
- stash, for minutes or hours. For longer, a branch with a work-in-progress commit, pushed to the remote.

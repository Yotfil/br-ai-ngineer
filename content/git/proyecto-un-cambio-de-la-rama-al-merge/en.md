---
title: "Project: a change to the store, from branch to merge"
summary: "The stock rule reaches main the way the store team works: a short branch, two commits, a pull request and a squash."
---

## context

We are going to bring the stock rule into `main`: the `StockInsuficiente` exception and the `comprobar_stock` function, which don't let anyone order more units than are left ([[errores-y-httpexception]]). You will do it the way the store team works: a short branch, two small commits, a pull request that Diego reviews and a squash when it is integrated. Everything happens in your repository, `tienda-api/`, with its remote `origin`, which in the examples is a folder, and the only file that changes is `app/pedidos/service.py`. The button that integrates a pull request belongs to GitHub, not to Git: part 5 does by hand, with Git, the same thing that button does.

## walkthrough

### Part 1. Catching up and creating the branch

```bash
# in tienda-api/, on the main branch
git switch main
```

```text
Already on 'main'
Your branch is up to date with 'origin/main'.
```

"Up to date" compares your `main` with `origin/main`, your copy of what you fetched last time, not with the remote as it is now ([[remotos]]), and Diego has already pushed F, the sum without creating the list. `--ff-only` lets `git pull` only advance your `main`, without creating any commit (the speed of `Unpacking objects` changes on every run):

```bash
git pull --ff-only
```

```text
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (5/5), done.
remote: Total 5 (delta 2), reused 0 (delta 0), pack-reused 0 (from 0)
Unpacking objects: 100% (5/5), 454 bytes | 227.00 KiB/s, done.
From ../tienda-api
   f2e6e9b..f386dee  main       -> origin/main
Updating f2e6e9b..f386dee
Fast-forward
 app/pedidos/service.py | 3 +--
 1 file changed, 1 insertion(+), 2 deletions(-)
```

`main` has reached F, and the branch for the change starts from there, with the type of change before the name ([[ramas-y-head]]):

```bash
git switch -c feat/comprobar-stock
```

```text
Switched to a new branch 'feat/comprobar-stock'
```

### Part 2. The change, in two small commits

```bash
# in tienda-api/, on feat/comprobar-stock,
# with StockInsuficiente at the end of app/pedidos/service.py
git add app/pedidos/service.py
git diff --staged --stat   # what will go into the commit
```

```text
 app/pedidos/service.py | 5 +++++
 1 file changed, 5 insertions(+)
```

You wrote the exception as [[errores-y-httpexception]] publishes it, without its comments, and the staging area has only those five lines ([[tres-areas]]). You make the first commit:

```bash
git commit -m "feat(pedidos): StockInsuficiente"
```

```text
[feat/comprobar-stock 837db1b] feat(pedidos): StockInsuficiente
 1 file changed, 5 insertions(+)
```

Then you write `comprobar_stock` below it, with the `import` of `Producto` at the top, and make the second:

```bash
git add app/pedidos/service.py
git commit -m "feat(pedidos): comprobar_stock"
```

```text
[feat/comprobar-stock 8e63b68] feat(pedidos): comprobar_stock
 1 file changed, 5 insertions(+)
```

One commit per idea, each with a [[conventional-commits]] message: they are reviewed and undone separately.

### Part 3. Pushing the branch

```bash
# in tienda-api/, on feat/comprobar-stock, with the two commits
git push -u origin feat/comprobar-stock
```

```text
Enumerating objects: 14, done.
Counting objects: 100% (14/14), done.
Delta compression using up to 14 threads
Compressing objects: 100% (10/10), done.
Writing objects: 100% (10/10), 1.07 KiB | 1.07 MiB/s, done.
Total 10 (delta 3), reused 0 (delta 0), pack-reused 0 (from 0)
To ../tienda-api.git
 * [new branch]      feat/comprobar-stock -> feat/comprobar-stock
branch 'feat/comprobar-stock' set up to track 'origin/feat/comprobar-stock'.
```

`-u` links your branch with `origin/feat/comprobar-stock`, so that afterwards `git push` and `git pull` know where to go ([[remotos]]). The number of threads in `Delta compression` and the speed of `Writing objects` change on every push.

### Part 4. What the reviewer will see

```bash
# in tienda-api/, on feat/comprobar-stock, already pushed
git log --oneline main..feat/comprobar-stock
```

```text
8e63b68 (HEAD -> feat/comprobar-stock, origin/feat/comprobar-stock) feat(pedidos): comprobar_stock
837db1b feat(pedidos): StockInsuficiente
```

These are the commits of your branch that `main` doesn't have. With three dots, the change is compared with the common base of the two branches, F, so you see only what your branch did:

```bash
git diff --stat main...feat/comprobar-stock
```

```text
 app/pedidos/service.py | 10 ++++++++++
 1 file changed, 10 insertions(+)
```

The pull request is opened on GitHub ([[pull-requests]]) and shows these two commits and this change: there Diego reviews it and the automated checks verify it.

### Part 5. Integrating with squash, like the GitHub button

```bash
# in tienda-api/, on feat/comprobar-stock, with the pull request approved
git switch main
```

```text
Switched to branch 'main'
Your branch is up to date with 'origin/main'.
```

```bash
git merge --squash feat/comprobar-stock
```

```text
Updating f386dee..8e63b68
Fast-forward
Squash commit -- not updating HEAD
 app/pedidos/service.py | 10 ++++++++++
 1 file changed, 10 insertions(+)
```

Git sees that a fast-forward would be enough, but with `--squash` it doesn't move `main`: it leaves the whole change in the staging area, and you make the commit yourself ([[merge-rebase-squash]]):

```bash
git commit -m "feat(pedidos): regla del stock"
```

```text
[main 7266d27] feat(pedidos): regla del stock
 1 file changed, 10 insertions(+)
```

```bash
git log --oneline --graph
```

```text
* 7266d27 (HEAD -> main) feat(pedidos): regla del stock
* f386dee (origin/main, origin/HEAD) refactor(pedidos): sumar sin crear la lista
* f2e6e9b feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

`main` has a single new commit, S, with the two from the branch, and `origin/main` is still at F. In the store you don't push it: `main` is protected and doesn't accept a direct push, so this commit is created on GitHub by the *Squash and merge* button of the pull request, and you bring it in with `git pull`.

### Part 6. Deleting the branch, on the remote and in your repository

```bash
# in tienda-api/, on main, with the squash done
git push origin --delete feat/comprobar-stock
```

```text
To ../tienda-api.git
 - [deleted]         feat/comprobar-stock
```

The remote branch is no longer needed: on GitHub, the *Delete branch* button of the integrated pull request deletes it, or GitHub does it by itself if the repository is configured that way.

```bash
git branch -d feat/comprobar-stock
```

```text
error: the branch 'feat/comprobar-stock' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feat/comprobar-stock'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

`-d` only deletes a branch whose commits are already in its remote branch, while it exists, or in the branch you are on ([[ramas-y-head]]). The remote one no longer exists, and `main` doesn't have the two commits of the branch, but S, a new commit with the same change. With `-D` it deletes it anyway, without losing anything: the whole change is in S.

```bash
git branch -D feat/comprobar-stock
```

```text
Deleted branch feat/comprobar-stock (was 8e63b68).
```

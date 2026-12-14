---
title: "What a branch is: a pointer. HEAD and detached HEAD"
short: Branches & HEAD
summary: "A branch is a file with a commit's hash, and HEAD says which one you're on. If it points to a commit with no branch, it's a detached HEAD."
concepts:
  rama:
    name: branch
    aliases:
      - rama
      - git branch
      - git switch
      - puntero
  head:
    name: HEAD
    aliases: []
  detached-head:
    name: detached HEAD
    aliases:
      - HEAD separado
  commit-huerfano:
    name: orphaned commit
    aliases:
      - commit huérfano
      - commit inalcanzable
      - dangling commit
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: You delete with `git branch -D` a branch that has two commits that are in no other branch. What happens to those two commits?
        options:
          - They are deleted right away, along with the branch
          - They stay in the repository, with no branch that reaches them
          - They move to the branch you're on
          - Nothing, because Git refuses to delete the branch
        answer: 1
        why: "Deleting a branch deletes only the name, the pointer. The commits become orphaned and Git keeps them for a while: with the hash that the output of `-D` gives, you put a branch on them again. The one that would refuse is `-d`, not `-D`."
  - type: verdict
    prompt: "Detached HEAD: is each statement correct or does it have an error?"
    items:
      - statement: Being in detached HEAD is an error that you must fix as soon as possible.
        ok: false
        why: "It is a normal state for looking at how the project was at a commit. There is only a risk if you make commits there and leave without giving them a branch."
      - statement: In detached HEAD, HEAD points directly to a commit and not to a branch.
        ok: true
        why: "Correct: the `.git/HEAD` file stores the hash of a commit, instead of `ref:` and the name of a branch."
      - statement: If you make a commit in detached HEAD and then switch to `main`, that commit is left with no branch that reaches it.
        ok: true
        why: "Correct: no branch moved forward with it, so you can only find it by its hash. Git warns you when you switch branches and gives you the hash."
      - statement: If `main` points to the same commit as HEAD, a commit made in detached HEAD moves `main` forward.
        ok: false
        why: "A branch only moves forward if HEAD points to it. In detached HEAD, HEAD points to the commit, not to `main`, even if they are in the same place: `main` does not move."
---

## definition

A **branch** is a name that points to a commit. Git stores it as a file with the hash of that commit, and when you make a commit while on it, it moves forward by itself to the new commit. **HEAD** says where you are: it usually points to a branch, and that is the one that moves forward. If it points directly to a commit, with no branch, you are in **detached HEAD**.

## analogy

A branch is a bookmark: creating it or moving it doesn't copy any page (creating a branch doesn't copy files). HEAD is your finger, which usually rests on a bookmark that moves forward with you when you write (the branch you're on). In detached HEAD your finger is on a page with no bookmark: if you write new pages and leave, nothing marks where they ended up (commits with no branch).

## problem

Since a branch is just a name that points to a commit, creating it is instant and takes no space: that's why you use one branch per task. Knowing that HEAD is another pointer explains `HEAD~1` and why the commits you make in detached HEAD don't stay in any branch: if you leave without giving them a name, nothing marks them.

## code:example

### Step 1. A branch is a file with a hash

In the drawings of this topic, A, B and E are the commits of `main`: the initial structure, `calcular_total` and the `registrar` decorator. C and D, the ones that add the discount for large orders, are in the `descuento` branch.

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

Git stores each branch as a small file inside `.git/refs/heads/`. Its content is the full hash of the commit it points to; `cat` shows a file in the terminal.

```bash
cat .git/refs/heads/descuento
```

```text
f671a8a0da02e6b9fa8c50a1a54f80da88d67e1b
```

It's the hash of D, the last commit of `descuento`. Git sometimes gathers the branches into a single file, `.git/packed-refs`, to save space, so the safe way is to ask Git: `git rev-parse` gives the hash a name points to, and `--short` abbreviates it.

```bash
git rev-parse --short descuento
```

```text
f671a8a
```

### Step 2. HEAD says where you are

HEAD is another file in `.git`. It doesn't store a hash, but the name of a branch:

```bash
cat .git/HEAD
```

```text
ref: refs/heads/main
```

You're on `main`. That's why, when you make a commit, `main` moves forward: Git looks at which branch HEAD points to and moves that one.

### Step 3. Creating a branch copies nothing

`git switch` changes branch, and with `-c` (for *create*) it first creates the new branch at the commit you're on. It exists since Git 2.23; before, it was done with `git checkout -b`, which does the same.

```bash
git switch -c registro-en-total
```

```text
Switched to a new branch 'registro-en-total'
```

The new branch points to E, like `main`: no file was copied, only a hash was written into a new file. HEAD now points to `registro-en-total`.

```text grafo
      C---D   descuento
     /
A---B---E     main
              registro-en-total ← HEAD
```

Now you add the `registrar` decorator to `calcular_total`, as in [[tres-areas]], and make the commit:

```bash
git add app/pedidos/service.py
git commit -m "feat(pedidos): registrar cada cálculo del total"
```

```text
[registro-en-total 394cf07] feat(pedidos): registrar cada cálculo del total
 1 file changed, 2 insertions(+)
```

The output starts with the name of the branch where the new commit, G, ended up. `registro-en-total` moved forward, the branch HEAD points to; `main` stays at E.

```text grafo
      C---D    descuento
     /
A---B---E      main
         \
          G  registro-en-total ← HEAD
```

### Step 4. Detached HEAD: looking at a commit with no branch

`HEAD~1` is the commit before HEAD, its first parent, and `HEAD~2`, the one before that. A [[merge-commit]], the commit that joins two branches, has two parents, and `HEAD^2` is the second; it's explained in a later topic of the track. `--detach` takes HEAD to a commit without going through any branch:

```bash
git switch --detach HEAD~1
```

```text
HEAD is now at f2e6e9b feat(core): decorador registrar
```

HEAD now points directly to E, the parent of G. In the drawing it has no arrow, separated by a comma: `main` is also at E, but HEAD is not on `main`, and a commit you made now wouldn't move any branch.

```text grafo
      C---D    descuento
     /
A---B---E      main, HEAD
         \
          G  registro-en-total
```

```bash
cat .git/HEAD
```

```text
f2e6e9b9c27523428699c2b8356e1897f17cbeac
```

It no longer says `ref:` and the name of a branch, but the hash of E. This is how you look at how the project was at a commit, and it's a normal state. To leave, you go back to a branch:

```bash
git switch main
```

```text
Switched to branch 'main'
```

### Step 5. Renaming and deleting a branch

The store's team puts the type of change in front of the name of each branch, like `feat/`. `git branch -m` renames a branch, and `git branch -d` deletes it:

```bash
git branch -m registro-en-total feat/registro-en-total
git branch -d feat/registro-en-total
```

```text
error: the branch 'feat/registro-en-total' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feat/registro-en-total'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

`-d` only deletes a branch if its commits are already integrated, here into the branch you're on, and G is not in `main`: Git refuses and says how to force it. With `-D` it deletes it anyway:

```bash
git branch -D feat/registro-en-total
```

```text
Deleted branch feat/registro-en-total (was 394cf07).
```

The name was deleted, not the commit. No branch reaches G anymore, so the drawing doesn't show it, but it's still in the repository, and the output gives its hash:

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

```bash
git cat-file -t 394cf07   # commit G is still there
```

```text
commit
```

A commit that no branch reaches is an **orphaned commit**. Git keeps it for a while and then deletes it when it cleans up the repository. In the meantime you recover it with its hash or with the reflog, the record of where HEAD has been, which is explained in a later topic of the track ([[reflog]]).

### Step 6. If it happens to you: I made commits in detached HEAD and switched branch

This step starts from a copy of the repository as it was when the topic began. With `git switch --detach HEAD~1` you took HEAD to B, changed `calcular_total` so that it sums without creating the list, as in [[generadores]], and made the commit: H, which is in no branch.

```text grafo
      C---D   descuento
     /
A---B---E     main
     \
      H       HEAD
```

Then you switch to `main`, and Git warns you:

```bash
git switch main
```

```text
Warning: you are leaving 1 commit behind, not connected to
any of your branches:

  6d80a86 refactor(pedidos): sumar sin crear la lista

If you want to keep it by creating a new branch, this may be a good time
to do so with:

 git branch <new-branch-name> 6d80a86

Switched to branch 'main'
```

The warning says you're leaving behind a commit that is in no branch, gives its hash and its message, and suggests creating a branch for it. No branch reaches H, so the drawing no longer shows it:

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

With the hash from the warning you give it a branch, and H has a name again:

```bash
git branch rescate 6d80a86
```

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
     \
      H       rescate
```

If the warning is no longer in sight, you look for the hash in the reflog, which is explained in a later topic of the track ([[reflog]]).

## bad

```bash
git add app/pedidos/service.py   # you're in detached HEAD, at B
git commit -m "refactor(pedidos): sumar sin crear la lista"
```

```text
[detached HEAD 6d80a86] refactor(pedidos): sumar sin crear la lista
 1 file changed, 1 insertion(+), 2 deletions(-)
```

You make the commit in detached HEAD and carry on as if nothing happened. The output says `detached HEAD` where the branch name usually goes: the commit is in no branch, and as soon as you switch branch nothing will mark it (step 6).

## good

```bash
git add app/pedidos/service.py   # you're in detached HEAD, at B
git commit -m "refactor(pedidos): sumar sin crear la lista"
```

```text
[detached HEAD 6d80a86] refactor(pedidos): sumar sin crear la lista
 1 file changed, 1 insertion(+), 2 deletions(-)
```

```bash
git switch -c suma-sin-lista     # before leaving, a branch for the commit
```

```text
Switched to a new branch 'suma-sin-lista'
```

Before leaving, you give the commit a branch: `suma-sin-lista` points to it, and now you can switch to `main` without losing anything.

## interview

A branch is a movable pointer to a commit: a file with a hash, so creating it is instant and copies nothing. HEAD indicates where I am: it usually points to a branch, and that's why that branch is the one that moves forward when I make a commit. `HEAD~1` is the first parent of HEAD. If I move HEAD to a commit with `git switch --detach`, it points directly to the commit: that's a detached HEAD, a normal state for looking around. If I make commits there and leave without creating a branch, they become orphaned; I recover them with the hash that Git's warning gives. And deleting a branch deletes the pointer, not the commits.

## myths

- **"Creating a branch is expensive, so it's better to have few."** Creating a branch is writing a hash into a file (step 1), without copying anything. What costs is letting it live for a long time: the more it drifts from `main`, the harder it is to join them.
- **"Deleting a branch deletes its commits."** It deletes the pointer. In step 5, after `git branch -D`, `git cat-file` still finds G: the commit becomes orphaned and you can recover it for a while with its hash.
- **"Detached HEAD is an error."** It's a normal state for looking at how the project was at a commit (step 4). It's only a risk if you make commits there and leave without giving them a branch (step 6).

## team

- Branch names with the type of change and the subject, like `feat/registro-en-total` or `fix/…`: they are easy to filter and automate.
- Short-lived branches: a branch that lives for many days drifts further and further from `main`, and joining them costs more.
- Delete each branch as soon as it's integrated. With the `fetch.prune` option on, Git removes on its own the local copies of the branches that were already deleted in the team's shared repository, which is explained in a later topic of the track ([[remotos]]).

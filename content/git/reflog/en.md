---
title: "Reflog: recovering lost commits"
short: Reflog
summary: "The reflog records every position HEAD and your branches went through. It recovers commits after a reset, a rebase or a deleted branch."
concepts:
  orig-head:
    name: ORIG_HEAD
    aliases: []
exercises:
  - type: choice
    prompt: Quick question
    items:
      - q: After a `git reset --hard HEAD~2`, two commits disappeared from `git log`. What do you use to find them?
        options:
          - "`git log --oneline --all`"
          - "`git reflog`"
          - "`git branch rescate`, at the commit you're on"
          - Nothing, there's no way to recover them any more
        answer: 1
        why: "`git reflog` keeps every position HEAD went through, including the one from before the reset: the hash of the last of the two is there, and with it you create a branch or go back with `git reset --hard`. `git log --all` only shows the commits some branch reaches, and a branch at the commit you're on doesn't reach them. The commits are still in the repository."
      - q: Which statement about the reflog is correct?
        options:
          - It's pushed to the shared repository with every `git push`
          - It's local and its entries expire
          - It also keeps the changes that never went into a commit
          - It only records commits
        answer: 1
        why: "It belongs to your copy of the repository: it doesn't travel with `git push`, and Git deletes its entries after a while (90 days by default, and 30 for those of commits the branch no longer reaches). It doesn't keep what never went into a commit, and it records much more than commits: resets, rebases, merges and branch switches."
---

## definition

The **reflog** is a local record of every position HEAD and each of your branches went through: every commit, reset, rebase, merge or branch switch leaves a line in it with the hash of the commit they ended up at. A commit that no branch reaches any more stays in the repository until Git cleans it up, and the reflog keeps its hash: with it, you recover it.

## analogy

The reflog is the browser history: even though you closed the tab (you moved or deleted the branch), the page is still in the history (the reflog keeps where HEAD was), and from there you open it again (you give the commit a branch). Like the history, it belongs to your computer and not anyone else's (it's local), and it clears itself after a while (its entries expire).

## problem

Almost nothing that made it into a commit is really lost: a `reset --hard`, a rebase or a deleted branch leave the commits without a branch, but they're still there. Without the reflog you'd have to know their hash by heart; with it, it's enough to look at where HEAD was before the accident. And it's worth knowing its limits so you don't rely on it too much: it's on your machine, it expires and it doesn't keep what never went into a commit.

## code:example

### Step 1. The accident: a commit that disappears

In this topic's drawings, A, B and E are the commits on `main`: the initial structure, `calcular_total` and the `registrar` decorator. C and D, the ones that add the discount for large orders, are on `descuento`, which is the branch you're on.

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

One `git reset --hard HEAD~1` too many, as in [[deshacer-cambios]], takes `descuento` back to C:

```bash
git reset --hard HEAD~1
```

```text
HEAD is now at c43326f feat(pedidos): crear_descuento
```

```text grafo
      C       descuento ← HEAD
     /
A---B---E     main
```

D no longer shows up in the history: `git log --oneline --all`, which shows the commits of all the branches, doesn't find it.

```bash
git log --oneline --all
```

```text
f2e6e9b (main) feat(core): decorador registrar
c43326f (HEAD -> descuento) feat(pedidos): crear_descuento
328b2d1 feat(pedidos): calcular el total
bce4b0e chore: estructura inicial de la tienda
```

### Step 2. Git wrote down every move of HEAD

`git reflog` shows, from the most recent to the oldest, every position HEAD went through:

```bash
git reflog
```

```text
c43326f (HEAD -> descuento) HEAD@{0}: reset: moving to HEAD~1
f671a8a HEAD@{1}: checkout: moving from main to descuento
f2e6e9b (main) HEAD@{2}: commit: feat(core): decorador registrar
328b2d1 HEAD@{3}: checkout: moving from descuento to main
f671a8a HEAD@{4}: commit: feat(pedidos): descuento desde 100000
c43326f (HEAD -> descuento) HEAD@{5}: commit: feat(pedidos): crear_descuento
328b2d1 HEAD@{6}: checkout: moving from main to descuento
328b2d1 HEAD@{7}: commit: feat(pedidos): calcular el total
bce4b0e HEAD@{8}: commit (initial): chore: estructura inicial de la tienda
```

Each line has the hash of the commit HEAD ended up at, a name for that position and what moved it; in parentheses, the branches that point to that commit today, which is why they also show up on an old line with the same hash. `HEAD@{0}` is where it is now, `HEAD@{1}` where it was one move earlier, and so on backwards. The oldest ones are the commits of the example history and the branch switches (`checkout: moving from main to descuento`); the first one, the reset from step 1. `HEAD@{1}` is D, `f671a8a`: the commit that disappeared.

### Step 3. Going back to the lost commit

`HEAD@{1}` works as the name of a commit in any command. With `git reset --hard HEAD@{1}`, `descuento` goes back to where it was before the accident:

```bash
git reset --hard HEAD@{1}
```

```text
HEAD is now at f671a8a feat(pedidos): descuento desde 100000
```

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

D is on the branch again. If you'd rather not move anything, `git branch rescate f671a8a` creates a new branch at D and leaves `descuento` where it is, as in step 6.

### Step 4. A branch's reflog, and ORIG_HEAD

Each branch also has its own reflog, with what happened to it alone:

```bash
git reflog show descuento
```

```text
f671a8a (HEAD -> descuento) descuento@{0}: reset: moving to HEAD@{1}
c43326f descuento@{1}: reset: moving to HEAD~1
f671a8a (HEAD -> descuento) descuento@{2}: commit: feat(pedidos): descuento desde 100000
c43326f descuento@{3}: commit: feat(pedidos): crear_descuento
328b2d1 descuento@{4}: branch: Created from HEAD
```

These are the five times `descuento` moved: when it was created, its two commits and the two resets. The branch switches don't show up here, because they move HEAD and not `descuento`.

`ORIG_HEAD` is another name Git writes on its own: the commands that move the branch in one go (`reset`, `merge`, `rebase`) save in it where it was before. After the reset in step 3, it points to C:

```bash
git rev-parse --short ORIG_HEAD
```

```text
c43326f
```

That's why `git reset --hard ORIG_HEAD` undoes the last reset, merge or rebase, without looking for anything in the reflog.

### Step 5. What the reflog doesn't do

The reflog has three limits:

- **It's local.** It doesn't travel with `git push` and it isn't in the team's shared repository, which is explained in a later topic of the track ([[remotos]]). A new clone starts a reflog of its own, with a single entry: the clone's.
- **It expires.** Git deletes on its own the entries older than 90 days, and those of commits the branch no longer reaches, at 30. These are the default values of `gc.reflogExpire` and `gc.reflogExpireUnreachable`. When no entry points to an orphan commit any more, Git deletes it when it cleans up the repository.
- **It doesn't keep what never went into a commit.** A change that was only on disk didn't go through HEAD. If you got as far as `git add`, the file's content is in the repository, and `git fsck --lost-found` finds it: it copies it into `.git/lost-found/other/`.

### Step 6. If it happens to you: I deleted a branch that wasn't merged

This step starts from a copy of the repository as it was at the start of the topic, on `main`. You delete `descuento` with `-D`, without having merged it:

```bash
git branch -D descuento
```

```text
Deleted branch descuento (was f671a8a).
```

```text grafo
A---B---E     main ← HEAD
```

The output says which commit it pointed to: `was f671a8a`, which is D. With that hash you give it its branch back, and C and D reappear:

```bash
git branch descuento f671a8a
```

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

If the output is no longer in view, the hash is in `git reflog`: HEAD went through D when you made that commit. The reflog of `descuento` itself, on the other hand, was deleted along with it.

## interview

With the reflog. Git records in my repository every position HEAD goes through, and each branch has its own, also after a `reset --hard`, a rebase or when deleting a branch. I run `git reflog`, look for the entry from before the accident, for example `HEAD@{1}`, and I create a branch at that hash or do a `git reset --hard` to that point; if it was the last reset, merge or rebase, `ORIG_HEAD` already points there. It works because the commit stays in the repository until its reflog entry expires, 30 days by default for a commit with no branch. The limit is that the reflog is local and doesn't save changes that never went into a commit.

## myths

- **"If I did `reset --hard`, I lost everything."** You lost what wasn't in any commit. The commits are still there and the reflog has their hashes: in step 3, D comes back with `HEAD@{1}`.
- **"The reflog is on GitHub."** It belongs only to your copy of the repository: it doesn't travel with `git push`, and a new clone starts its own with a single entry. If a commit was only on a teammate's machine, only their reflog has it.
- **"The reflog keeps everything."** It keeps positions of HEAD and of the branches, that is, commits. A change that never went into a commit isn't in it; at most, if you did `git add`, `git fsck --lost-found` finds the file's content (step 5).

## team

- A message for whoever joins: before panicking or deleting the repository, `git reflog`.
- Before a risky operation, such as a big rebase, a backup branch at the commit you're on: `git branch respaldo/antes-del-rebase` takes a second, and it doesn't expire.
- The reflog isn't on GitHub: it belongs to each copy. If a commit that only someone else had was lost, they do the rescue, on their machine.

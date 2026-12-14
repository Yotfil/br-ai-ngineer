---
title: "Merge, rebase or squash: when to use each"
short: Merge, rebase or squash
summary: "Merge, rebase and squash bring the same code into main and leave different histories. What each one leaves, and which one the store picks."
concepts:
  squash-merge:
    name: squash merge
    aliases:
      - merge --squash
      - squash and merge
exercises:
  - type: choice
    prompt: What does the graph look like?
    items:
      - q: On `main` you run `git merge --squash descuento` and then you make the commit. What does it look like?
        code: |2
                C---D   descuento
               /
          A---B---E     main ← HEAD
        lang: text
        options:
          - A---B---E---M, and M has two parents, E and D
          - A---B---E---S in main, and descuento is still at D
          - A---B---E---C'--D', with main and descuento at D'
          - A---B---E---S in main, and descuento deletes itself
        answer: 1
        why: "The squash creates S, a normal commit, with a single parent, which carries all the changes of C and D. `descuento` doesn't move and isn't deleted, and Git doesn't consider it integrated: to delete it you need `-D`."
  - type: choice
    prompt: Quick question
    items:
      - q: You integrated `descuento` into `main` with a squash, you keep making commits on `descuento` and you integrate it again. What happens?
        options:
          - Nothing odd, because Git knows the branch was already integrated
          - It brings the old commits back, and there can be conflicts with its own code
          - The branch brings itself up to date with a rebase
          - Git refuses to integrate the same branch twice
        answer: 1
        why: "C and D aren't ancestors of `main`: Git doesn't know their change already went in inside S. The new integration brings them back, and if the new commit touches the same lines, it clashes with the version in S."
---

## definition

There are three ways to bring a branch's work into `main`. All three leave the same code, and each one leaves a different history:

- **Merge commit**: keeps all the commits of the branch and adds one that joins the two, with two parents. It rewrites nothing, and the history of `main` ends up with forks.
- **Rebase and fast-forward**: copies the branch's commits on top of `main` and then moves `main` to them. The history ends up in a single line, with all the commits, at the cost of rewriting the branch.
- **Squash**: puts all the branch's changes into a single new commit on top of `main`. `main` ends up with one commit per integration, but it loses the detail of each commit, and the branch has to be deleted.

## analogy

They're three ways to file a meeting. The merge commit is the full minutes, with every contribution and the time the groups came together (all the commits and the one that joins them). The rebase is the same minutes written up cleanly and in order (all the commits, in a single line). The squash is only the summary: "the discount was approved" (one commit with the whole change).

## problem

Each way changes what you can do later with the history of `main`: how you undo a whole integration, how much detail is left to look for the commit that introduced a bug, and whether someone has to force a push. If everyone integrates their own way, `main` mixes all three and nobody knows what to expect from its history.

## code:example

### Step 1. The same starting point

In this topic's drawings, A, B and E are the commits of `main`: the initial structure, `calcular_total` and the `registrar` decorator. C and D, which add the discount for large orders, are in `descuento`. Steps 2, 3 and 4 integrate `descuento` into `main` in the three ways, and each one starts from a copy of the repository at this same point:

```text grafo
      C---D   descuento
     /
A---B---E     main ← HEAD
```

### Step 2. Merge commit: all the commits and one that joins them

`--no-ff` asks for the merge commit even when a fast-forward would be enough; here it wouldn't be enough, because the branches split, but it's the option a team that always wants the merge commit uses.

```bash
git merge --no-ff --no-edit descuento
```

```text
Merge made by the 'ort' strategy.
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

```text grafo
      C---D       descuento
     /     \
A---B---E---M     main ← HEAD
```

```bash
git log --oneline --graph   # the history left in main
```

```text
*   b5a81d8 (HEAD -> main) Merge branch 'descuento'
|\
| * f671a8a (descuento) feat(pedidos): descuento desde 100000
| * c43326f feat(pedidos): crear_descuento
* | f2e6e9b feat(core): decorador registrar
|/
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

`main` has all the commits, C and D included, and M, which joins them. No hash changed.

### Step 3. Rebase and fast-forward: all the commits, in one line

`git rebase main descuento` is the same as switching to `descuento` and running `git rebase main`: it copies C and D on top of E ([[rebase]]).

```bash
git rebase main descuento
```

```text
Successfully rebased and updated refs/heads/descuento.
```

```bash
git switch main
```

```text
Switched to branch 'main'
```

```bash
git merge --ff-only descuento
```

```text
Updating f2e6e9b..e5421f3
Fast-forward
 app/pedidos/service.py | 13 ++++++++++++-
 1 file changed, 12 insertions(+), 1 deletion(-)
```

```text grafo
A---B---E---C'--D'  main ← HEAD
                    descuento
```

```bash
git log --oneline --graph   # the history left in main
```

```text
* e5421f3 (HEAD -> main, descuento) feat(pedidos): descuento desde 100000
* 37f92a4 feat(pedidos): crear_descuento
* f2e6e9b feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

A single line, with the branch's two commits, but as copies, C' and D', with new hashes: the branch was rewritten.

### Step 4. Squash: a single commit with the whole change

`git merge --squash` puts the changes of C and D in your working directory and in the staging area, as if it did a merge, but it doesn't make the commit or move `main`. The output says so:

```bash
git merge --squash descuento
```

```text
Squash commit -- not updating HEAD
Automatic merge went well; stopped before committing as requested
```

You make the commit yourself, with a message that describes the whole change:

```bash
git commit -m "feat(pedidos): descuento para pedidos grandes"
```

```text
[main 781081f] feat(pedidos): descuento para pedidos grandes
 1 file changed, 12 insertions(+), 1 deletion(-)
```

S is a normal commit, with a single parent, E, and it carries everything C and D did. `descuento` didn't move.

```text grafo
      C---D       descuento
     /
A---B---E---S     main ← HEAD
```

```bash
git log --oneline --graph   # the history left in main
```

```text
* 781081f (HEAD -> main) feat(pedidos): descuento para pedidos grandes
* f2e6e9b feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

One commit per integration, and `main` has neither C nor D.

### Step 5. After the squash, Git doesn't see the branch as integrated

With the branch already in `main`, the usual thing is to delete it:

```bash
git branch -d descuento
```

```text
error: the branch 'descuento' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D descuento'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

Git refuses: C and D aren't ancestors of `main`, because S is a new commit and Git doesn't know it carries their change. You have to force the deletion with `-D`:

```bash
git branch -D descuento
```

```text
Deleted branch descuento (was f671a8a).
```

```text grafo
A---B---E---S     main ← HEAD
```

### Step 6. Which one to choose

All three leave the same code in `main`. What changes:

- **Merge commit.** `main` ends up with forks and all the commits. It rewrites nothing. A whole integration is undone by reverting M with `git revert -m 1`, which says which of its two parents is the one from `main`. The tools that look for which commit introduced a bug get to the exact commit. Its risk is a history with a lot of noise; it works well for branches that live a long time.
- **Rebase and fast-forward.** `main` ends up in one line with all the commits. It rewrites the branch, so its risk is the forced push and the duplicates if the branch was shared. Undoing the whole integration means reverting commit by commit. The bug search gets to the exact commit; it works well for teams that take care of every commit.
- **Squash.** `main` ends up in one line with one commit per integration. It doesn't rewrite `main`, but the branch's commits don't reach it. Undoing the integration means reverting a single commit, S. The bug search gets to S, not to the exact commit inside. Its risk is continuing to use the branch afterwards; it works well for small changes.

Undoing a commit with `git revert` and looking for the commit that introduced a bug are explained in later topics of the track ([[git-revert]], [[bisect-blame-y-log]]).

## bad

After the squash in step 4, you stayed on `descuento`, made another commit, G, which adds up without creating the list, and went back to `main` to integrate it again. `main..descuento` lists the commits of `descuento` that `main` doesn't have ([[merge]]).

```bash
git log --oneline main..descuento   # what the integration would bring
```

```text
717f876 (descuento) refactor(pedidos): sumar sin crear la lista
f671a8a feat(pedidos): descuento desde 100000
c43326f feat(pedidos): crear_descuento
```

```bash
git merge descuento
```

```text
Auto-merging app/pedidos/service.py
CONFLICT (content): Merge conflict in app/pedidos/service.py
Automatic merge failed; fix conflicts and then commit the result.
```

The new integration brings C and D back, which already went in inside S, and G changes the same lines as S: Git stops with a conflict against the branch's own code.

## good

After the squash in step 4 you deleted `descuento`. The next change starts from `main`, which already has S:

```bash
git switch -c suma-sin-lista
```

```text
Switched to a new branch 'suma-sin-lista'
```

```bash
git add app/pedidos/service.py
git commit -m "refactor(pedidos): sumar sin crear la lista"
```

```text
[suma-sin-lista 23d5de2] refactor(pedidos): sumar sin crear la lista
 1 file changed, 1 insertion(+), 2 deletions(-)
```

```bash
git log --oneline main..suma-sin-lista   # what the integration would bring
```

```text
23d5de2 (HEAD -> suma-sin-lista) refactor(pedidos): sumar sin crear la lista
```

The new branch starts from S, so its integration brings only the new commit.

## interview

All three integrate the same code and change the history that's left. The merge keeps all the commits and adds a merge commit: it's safe because it rewrites nothing, but the history ends up branched. The rebase applies my commits again on top of `main` and leaves a linear history, at the cost of rewriting my branch, so I only use it on branches I don't share. The squash puts the whole branch into one commit: `main` ends up very clean and undoing an integration means reverting a single commit, but the detail of each commit is lost, and the branch has to be deleted afterwards. A policy that holds up well: squash to integrate changes into `main`, local rebase to keep the branch up to date and merge commit for long-lived branches.

## myths

- **"The rebase is the modern way and the merge is the old one."** They're for different things: the merge keeps the context, when the branches came together and what each one brought; the rebase tidies a history that only you have.
- **"With squash the branch's work is lost."** The detail is lost, not the work: S carries all the changes of C and D (step 4), but in a single commit, so `main` no longer says what each one changed. Whoever looks for the commit that introduced a bug will get to S, not to C or D.
- **"A linear history is a correct history."** Linear is easier to read. Correct means that every commit works and its message describes its change well, and none of the three guarantees that.

## team

- Choose one method, configure the repository so it only allows that one and write it down: what matters is that the whole team integrates the same way. GitHub lets you choose which methods each repository allows.
- The store's team integrates with squash: one commit per change in `main`, with a Conventional Commits message, which is undone with a single revert.
- Local rebase to keep each branch up to date with `main` before integrating it, and merge commit only for long-lived branches, where it matters to keep when they came together.

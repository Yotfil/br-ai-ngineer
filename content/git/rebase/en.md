---
title: "Rebase: what it does and why it rewrites history"
short: Rebase
summary: "git rebase copies your branch's commits on top of another's tip. The copies are new commits: that's why it rewrites history."
concepts:
  historia-lineal:
    name: linear history
    aliases:
      - historia lineal
exercises:
  - type: choice
    prompt: What does the graph look like?
    items:
      - q: You're on `descuento` and you run `git rebase main`. What does it look like?
        code: |2
                C---D   descuento ← HEAD
               /
          A---B---E     main
        lang: text
        options:
          - A---B---E---M, with a new merge commit on main
          - A---B---E---C'--D', with descuento at D' and main at E
          - A---B---E---C---D, with main and descuento at D
          - Nothing changes, because main doesn't move
        answer: 1
        why: "The rebase copies C and D on top of E: the copies, C' and D', are new commits, because they have another parent. Only `descuento` moves; `main` stays at E until you integrate it. A merge commit doesn't appear in a rebase."
  - type: verdict
    prompt: "Diego already has commits C and D of your `descuento` branch in his repository. Is each statement correct or does it have an error?"
    items:
      - statement: You can run `git rebase main` on `descuento` with no consequences for Diego.
        ok: false
        why: "Your branch now has C' and D', and Diego still has C and D: the same change in different commits. When his work and yours are joined, the history carries both versions."
      - statement: After the rebase, your commits have different hashes from the ones Diego has.
        ok: true
        why: "Correct: each copy has another parent, and a commit's hash includes its parent's."
      - statement: To push your branch after the rebase you need to force the push.
        ok: true
        why: "Correct: the shared repository has C and D, which your branch no longer contains, and Git rejects the push if you don't force it."
      - statement: Your rebase also deletes C and D from Diego's repository.
        ok: false
        why: "A rebase only changes your repository. Diego keeps C and D, and that's why the two versions live side by side."
---

## definition

`git rebase main` takes the commits of your branch that `main` doesn't have and applies them again, one by one, on top of the last commit of `main`. Each copy makes the same change as the original, but it has another parent, so it's a new commit, with another hash: that's why we say the rebase **rewrites history**. The originals are left with no branch. The golden rule: don't rebase commits that other people already have.

## analogy

It's like rewriting your proposal as if you had started it after reading the latest version of the official document (your branch's commits, applied on the tip of `main`). The content is almost the same, but it's a new copy, with another date (new commits, with another hash). If you had already handed out the previous version, now two circulate with the same content and nobody knows which one counts (duplicate commits).

## problem

The rebase leaves a **linear history**: a single line of commits, as if your branch had started at the current tip of `main`, and the final integration can be a [[fast-forward]]. Also, conflicts are resolved in your branch, before integrating, and not in `main`. The price is that it rewrites: if someone already had your original commits, when their work and yours are joined they show up duplicated, or someone forces the push of their branch and deletes other people's work.

## code:example

### Step 1. git rebase copies your commits on top of main

You're on `descuento`. In the drawings of this topic, A, B and E are the commits of `main`: the initial structure, `calcular_total` and the `registrar` decorator, which Diego made. C and D, the ones that add the discount for large orders, are your branch's. Since `descuento` left B, `main` moved forward with E.

```text grafo
      C---D   descuento ← HEAD
     /
A---B---E     main
```

`git rebase main` takes C and D, your branch's commits that `main` doesn't have, and applies them again one by one on top of E:

```bash
git rebase main
```

```text
Successfully rebased and updated refs/heads/descuento.
```

The output says it finished and that it updated the `descuento` branch. C' and D' are the copies: they make the same change as C and D, but on top of E. `descuento` now points to D', and `main` did not move. No branch reaches C or D anymore, so the drawing doesn't show them.

```text grafo
          C'--D'  descuento ← HEAD
         /
A---B---E         main
```

### Step 2. The copies are new commits

`git log --oneline --graph --all` now shows a single line, as if your branch had started at E:

```bash
git log --oneline --graph --all
```

```text
* e5421f3 (HEAD -> descuento) feat(pedidos): descuento desde 100000
* 37f92a4 feat(pedidos): crear_descuento
* f2e6e9b (main) feat(core): decorador registrar
* 328b2d1 feat(pedidos): calcular el total
* bce4b0e chore: estructura inicial de la tienda
```

The hashes of C' and D', `37f92a4` and `e5421f3`, are not those of C and D, `c43326f` and `f671a8a`. Each commit stores the hash of its parent ([[hash-de-git]]), and the parent of C' is no longer B, but E: the change is the same, but the commit is another.

### Step 3. The originals were not deleted

`git reflog descuento` shows where the branch has been, from the most recent move to the oldest; `--no-decorate` leaves out the branch names, so the lines are shorter. The reflog is explained in a later topic of the track ([[reflog]]).

```bash
git reflog --no-decorate descuento
```

```text
e5421f3 descuento@{0}: rebase (finish): refs/heads/descuento onto f2e6e9b9c27523428699c2b8356e1897f17cbeac
f671a8a descuento@{1}: commit: feat(pedidos): descuento desde 100000
c43326f descuento@{2}: commit: feat(pedidos): crear_descuento
328b2d1 descuento@{3}: branch: Created from HEAD
```

The first line is the rebase, which says which commit it was done onto: E. Below, `descuento@{1}` and `descuento@{2}` are D and C, the originals, with their old hashes. They are still in the repository, but no branch marks them: they became orphaned ([[commit-huerfano]]).

### Step 4. With the branch up to date, integrating it is a fast-forward

Since `descuento` now starts from the tip of `main`, `main` is an ancestor of `descuento`: integrating it doesn't need a merge commit.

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

`--ff-only` accepts only a fast-forward ([[merge]]): `main` moves forward to D', and the history ends up in a single line, with all the branch's commits.

```text grafo
A---B---E---C'--D'  main ← HEAD
                    descuento
```

### Step 5. The golden rule: don't rebase commits that others already have

This step starts from a copy of the repository in another situation. Before the rebase you had pushed `descuento` to `origin`, the team's shared repository, and Diego already has C and D; then you did the same rebase as in step 1. `origin/descuento` is the copy of your branch that the team has; the shared repository is explained in a later topic of the track ([[remotos]]).

```text grafo
      C---D       origin/descuento
     /
A---B---E         main
         \
          C'--D'  descuento ← HEAD
```

The team has C and D, and you have C' and D': the same change in different commits. Git doesn't let you push your branch like this, because it would replace C and D, and to push it you would have to force the push, which is explained in a later topic of the track ([[force-with-lease]]). And if Diego keeps working on C and D and then joins his work with yours, the history carries both versions of the same change. That's why the rebase is for commits that only you have.

### Step 6. If it happens to you: the rebase stopped halfway

This step starts from a copy of the repository in which Diego already changed, in `main`, the line that adds up, with commit F, and you changed that same area in `descuento`, with D. You're on `descuento`.

```text grafo
      C---D       descuento ← HEAD
     /
A---B---E---F     main
```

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

C was applied on top of F with no problem, but D clashed: D and F changed the same lines of `calcular_total`. It's a **conflict**, and Git stops halfway through the rebase for you to decide; how it's resolved is explained in a later topic of the track ([[conflictos]]). The suggestions (`hint:`) give the three ways out: `git rebase --continue` goes on after you resolve the conflict, `--skip` skips that commit and `--abort` cancels everything. `git status` says where it is:

```bash
git status
```

```text
interactive rebase in progress; onto f386dee
Last commands done (2 commands done):
   pick c43326f # feat(pedidos): crear_descuento
   pick f671a8a # feat(pedidos): descuento desde 100000
No commands remaining.
You are currently rebasing branch 'descuento' on 'f386dee'.
  (fix conflicts and then run "git rebase --continue")
  (use "git rebase --skip" to skip this patch)
  (use "git rebase --abort" to check out the original branch)
[...]
```

The first line says there's a rebase in progress onto `f386dee`, which is F; Git writes *interactive rebase* also for a normal rebase like this one. Below, the commits it already tried to apply: the last one, D, is the one that clashed. The output goes on with the file in conflict. If you're lost, `--abort` takes everything back exactly to how it was before the rebase:

```bash
git rebase --abort
```

```text grafo
      C---D       descuento ← HEAD
     /
A---B---E---F     main
```

If the rebase already finished and you don't like the result, `git reset --hard ORIG_HEAD` takes your branch back to where it was: when a rebase starts, Git saves in `ORIG_HEAD` the last commit of your branch. `git reset` and the reflog, which also works for this, are explained in later topics of the track ([[git-reset]], [[reflog]]).

## bad

```bash
git rebase descuento   # you're on main, the whole team's branch
```

```text
Successfully rebased and updated refs/heads/main.
```

```bash sin-ejecutar
git push --force       # to push it, you have to force
```

You do the rebase the wrong way round: Git copies E, the commit of `main`, on top of D, and `main` now has E', a new commit. You rewrote the branch that the whole team has, and the forced push replaces in the shared repository everyone else's `main`, with whatever they have pushed on top.

## good

```bash
git switch descuento   # your branch, which nobody else has
```

```text
Switched to branch 'descuento'
```

```bash
git rebase main
```

```text
Successfully rebased and updated refs/heads/descuento.
```

You rebase only your branch, which nobody else has: `main` doesn't change. To bring the changes of `main` into a branch you share, use a merge, which doesn't rewrite anything.

## interview

The rebase takes the commits of my branch that aren't in the base branch and applies them again one by one on its tip. Since the parent changes, each commit is new and has another hash, and that's why we say it rewrites history. I use it to keep my branch up to date with a linear history, so that integrating it is a fast-forward, and I resolve the conflicts in my branch. The rule is not to rebase commits that other people already have: they keep the originals, and when they're joined they show up duplicated or you have to force the push and you can delete other people's work. If it stops halfway, `git rebase --abort` undoes it.

## myths

- **"The rebase moves your commits."** It copies them: it creates new commits, with other hashes (step 2). The originals stay in the repository, with no branch, and the reflog shows them (step 3).
- **"The rebase avoids conflicts."** The same conflicts show up, in the commit that causes them (D, in step 6). With several commits, you may have to resolve one in each, in turns; a merge resolves them all at once.
- **"The rebase is always dangerous."** It only is on commits that other people already have (step 5). In your branch, before sharing it, it's useful to tidy it up and bring it up to date.

## team

- One rule for the whole team: "rebase your branch as much as you want; never `main` or a branch that several people share".
- If you have to push a branch of yours after a rebase, use `git push --force-with-lease`, which refuses if someone pushed something you don't have, and with `main` protected against the forced push. Both are explained in later topics of the track ([[force-with-lease]], [[rama-protegida]]).
- Turn on `rerere`, which remembers how you resolved a conflict and applies it again if it repeats, as sometimes happens when you repeat a rebase; it's explained in a later topic of the track ([[rerere]]).
